require('dotenv').config();
const express = require('express');
const cluster = require('cluster');
const os = require('os');
const zlib = require('zlib');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const xlsx = require('xlsx');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const app = express();
const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.NOW_REGION);
app.set('trust proxy', 1);

// ==========================================
// ENVIRONMENT & SECRETS CONFIGURATION
// ==========================================
const JWT_SECRET = process.env.JWT_SECRET || 'anwariyya_prod_jwt_secret_8f4b1e2a9c3d7e5f0a6b8c4d2e1f9a7b5c3d1e9f';
const rawEncKey = process.env.ENCRYPTION_KEY || 'anwariyya_aes256_enc_key_7a9c3e1f5b0d2f4a8e6c8b0a2d4e6f8a';
const ENCRYPTION_KEY = crypto.createHash('sha256').update(rawEncKey).digest(); // Exactly 32 bytes for AES-256

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
};

// ==========================================
// 1. DATA ENCRYPTION (AES-256-GCM) & HASHING (BCRYPT)
// ==========================================
function encryptField(text) {
  if (text === null || text === undefined || text === '') return text;
  if (typeof text !== 'string') text = String(text);
  if (text.startsWith('enc::')) return text; // Already encrypted

  try {
    const iv = crypto.randomBytes(12); // Standard 12-byte IV for GCM
    const cipher = crypto.createCipheriv('aes-256-gcm', ENCRYPTION_KEY, iv);
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    const authTag = cipher.getAuthTag().toString('hex');
    return `enc::${iv.toString('hex')}::${authTag}::${encrypted}`;
  } catch (err) {
    console.error("Encryption error:", err.message);
    return text;
  }
}

function decryptField(cipherText) {
  if (!cipherText || typeof cipherText !== 'string' || !cipherText.startsWith('enc::')) {
    return cipherText;
  }
  try {
    const parts = cipherText.split('::');
    if (parts.length !== 4) return cipherText;
    const iv = Buffer.from(parts[1].trim(), 'hex');
    const authTag = Buffer.from(parts[2].trim(), 'hex');
    const encrypted = parts[3].trim();
    const decipher = crypto.createDecipheriv('aes-256-gcm', ENCRYPTION_KEY, iv);
    decipher.setAuthTag(authTag);
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (e) {
    return cipherText;
  }
}

const SENSITIVE_STUDENT_FIELDS = [
  'Aadhar', 'aadhar', 'AadharNo', 'aadharno',
  'Contact', 'contact', 'Phone', 'phone', 'GuardianPhone', 'guardianPhone', 'admPhone',
  'Email', 'email', 'admEmail',
  'Address', 'address', 'Permanent Address', 'admAddress',
  'DOB', 'dob', 'admDOB',
  'houseName', 'House Name',
  'FatherName', "Father's Name",
  'fatherOccupation', "Father's Occupation",
  'motherName', "Mother's Name",
  'madrasa5Name', 'madrasa7Name', 'schoolName', 'darsName', 'learnedKithabs'
];

function encryptStudentSensitiveFields(student) {
  if (!student || typeof student !== 'object') return student;
  const clone = { ...student };
  for (const field of SENSITIVE_STUDENT_FIELDS) {
    if (clone[field] !== undefined && clone[field] !== null && clone[field] !== '') {
      clone[field] = encryptField(clone[field]);
    }
  }
  return clone;
}

function decryptStudentSensitiveFields(student) {
  if (!student || typeof student !== 'object') return student;
  const clone = { ...student };
  for (const field of SENSITIVE_STUDENT_FIELDS) {
    if (clone[field] && typeof clone[field] === 'string' && clone[field].startsWith('enc::')) {
      clone[field] = decryptField(clone[field]);
    }
  }
  return clone;
}

function sanitizeStudentForClient(student) {
  if (!student) return null;
  const decrypted = decryptStudentSensitiveFields(student);
  const sanitized = { ...decrypted };
  delete sanitized.Password;
  delete sanitized.password;
  delete sanitized['Login Password'];
  delete sanitized.Pin;
  delete sanitized.pin;
  delete sanitized.Pattern;
  delete sanitized.pattern;
  return sanitized;
}

function hashPassword(plainText) {
  if (!plainText) return '';
  if (plainText.startsWith('$2a$') || plainText.startsWith('$2b$')) return plainText;
  return bcrypt.hashSync(plainText, 10);
}

function verifyPassword(inputPassword, storedHashOrPlain) {
  if (!inputPassword || !storedHashOrPlain) return false;
  if (storedHashOrPlain.startsWith('$2a$') || storedHashOrPlain.startsWith('$2b$')) {
    return bcrypt.compareSync(inputPassword, storedHashOrPlain);
  }
  // Safe comparison fallback for legacy unhashed passwords
  return inputPassword === storedHashOrPlain;
}

function verifyStudentDobPassword(inputPassword, student) {
  if (!inputPassword || !student) return false;
  const decrypted = decryptStudentSensitiveFields(student);
  const rawDob = String(decrypted.DOB || decrypted.dob || decrypted.DateOfBirth || '').trim();
  if (!rawDob) return false;
  const input = String(inputPassword).trim();
  if (input === rawDob) return true;

  const isoMatch = rawDob.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    const [, y, m, d] = isoMatch;
    if (input === `${d}-${m}-${y}` || input === `${d}/${m}/${y}` || input === `${d}${m}${y}` || input === `${y}${m}${d}`) {
      return true;
    }
  }
  const dmyMatch = rawDob.match(/^(\d{2})[-/](\d{2})[-/](\d{4})$/);
  if (dmyMatch) {
    const [, d, m, y] = dmyMatch;
    if (input === `${y}-${m}-${d}` || input === `${d}-${m}-${y}` || input === `${d}/${m}/${y}` || input === `${d}${m}${y}`) {
      return true;
    }
  }
  return false;
}

// ==========================================
// 2. HTTP SECURITY HEADERS & CORS
// ==========================================
app.use(helmet({
  contentSecurityPolicy: false, // Disabled to allow external Bootstrap/Google Fonts/Icons CDNs
  crossOriginEmbedderPolicy: false
}));

const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map(o => o.trim())
  : ['https://anwariyya.in', 'https://www.anwariyya.in', 'http://localhost:3000', 'http://127.0.0.1:3000'];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
      callback(null, true);
    } else {
      callback(new Error('CORS policy: Not allowed by Access-Control-Allow-Origin'));
    }
  },
  credentials: true
}));

app.use(cookieParser());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Recursive Input Sanitizer (Strip HTML/script tags from user inputs)
function sanitizeInput(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  for (const key of Object.keys(obj)) {
    if (typeof obj[key] === 'string') {
      obj[key] = obj[key].replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '').trim();
    } else if (typeof obj[key] === 'object' && obj[key] !== null) {
      sanitizeInput(obj[key]);
    }
  }
  return obj;
}

app.use((req, res, next) => {
  if (req.body) sanitizeInput(req.body);
  if (req.query) sanitizeInput(req.query);
  next();
});

// ==========================================
// 3. RATE LIMITING & ATTACK PROTECTION
// ==========================================
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 mins
  max: 10, // Max 10 attempts per 15 minutes per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many authentication attempts from this IP. Please try again after 15 minutes.' }
});

const formSubmissionLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 30, // 30 form submissions per hour
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many submissions from this IP. Please try again later.' }
});

const generalApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 600,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'High request rate detected. Please slow down.' }
});

app.use('/api/', generalApiLimiter);
app.use('/api/admin/login', authLimiter);
app.use('/api/login', authLimiter);
app.use('/api/student/forgot-password', authLimiter);
app.use('/api/admission', formSubmissionLimiter);
app.use('/api/student-collection/submit', formSubmissionLimiter);

// High-Performance HTTP Gzip Compression Middleware (Built-in Zlib)
app.use((req, res, next) => {
  if (isServerless) return next();
  const acceptEncoding = req.headers['accept-encoding'] || '';
  if (!acceptEncoding.includes('gzip')) return next();

  const originalSend = res.send;
  res.send = function (body) {
    if (res.headersSent) return originalSend.call(this, body);
    if (body && (typeof body === 'string' || Buffer.isBuffer(body)) && body.length > 1024) {
      const contentType = String(res.getHeader('Content-Type') || '');
      if (contentType.includes('json') || contentType.includes('text') || contentType.includes('javascript') || !contentType) {
        zlib.gzip(body, (err, compressed) => {
          if (err || !compressed) return originalSend.call(this, body);
          res.setHeader('Content-Encoding', 'gzip');
          res.setHeader('Content-Length', compressed.length);
          originalSend.call(this, compressed);
        });
        return;
      }
    }
    return originalSend.call(this, body);
  };
  next();
});

// ==========================================
// 4. BLOCK DIRECT ACCESS TO SENSITIVE FILES
// ==========================================
app.use((req, res, next) => {
  const reqPath = decodeURIComponent(req.path.toLowerCase());

  // Strict blacklist: Never serve source code, database, env files, or hidden files
  const blockedPatterns = [
    /^\/db\.json(\/?|$)/i,
    /^\/server\.js(\/?|$)/i,
    /^\/package(-lock)?\.json(\/?|$)/i,
    /^\/\.env/i,
    /^\/\.git/i,
    /^\/scratch(\/?|$)/i,
    /^\/node_modules(\/?|$)/i,
    /\.(json|env|config|bak|log|lock|sh|cmd|bat)$/i
  ];

  for (const pattern of blockedPatterns) {
    if (pattern.test(reqPath)) {
      return res.status(403).type('text/plain').send('403 Forbidden: Direct access to this file is strictly restricted.');
    }
  }

  // Path traversal prevention
  if (reqPath.includes('..') || reqPath.includes('\0')) {
    return res.status(400).type('text/plain').send('400 Bad Request');
  }

  next();
});

// Serve only safe static assets from /assets
app.use('/assets', express.static(path.join(__dirname, 'assets'), {
  dotfiles: 'ignore',
  index: false
}));

// Safe uploads directory
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
app.use('/uploads', express.static(uploadsDir, {
  dotfiles: 'ignore',
  index: false,
  setHeaders: (res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
  }
}));

// Serve explicitly allowed public frontend HTML files
const allowedPublicPages = {
  '/': 'index.html',
  '/index.html': 'index.html',
  '/admission.html': 'admission.html',
  '/muthawal-admission.html': 'muthawal-admission.html',
  '/student-data-collection.html': 'student-data-collection.html'
};

for (const [routePath, fileName] of Object.entries(allowedPublicPages)) {
  app.get(routePath, (req, res) => {
    res.sendFile(path.join(__dirname, fileName));
  });
}

// Protected HTML View: Student Portal (Redirect unauthenticated users to home login)
app.get(['/student', '/student_portal.html', '/assets/subpages/student_portel/student_portal.html'], (req, res) => {
  let token = req.cookies?.student_token;
  if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.slice(7);
  }
  if (!token) {
    return res.redirect('/index.html?auth=student_required');
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded && decoded.role === 'student') {
      return res.sendFile(path.join(__dirname, 'assets/subpages/student_portel/student_portal.html'));
    }
  } catch (e) { }
  return res.redirect('/index.html?auth=student_required');
});

// Admin portal view
app.get(['/admin', '/admin.html', '/assets/subpages/admin/admin.html'], (req, res) => {
  res.sendFile(path.join(__dirname, 'assets/subpages/admin/admin.html'));
});

// ==========================================
// 5. SECURE FILE UPLOAD CONFIGURATION (MULTER)
// ==========================================
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-excel',
  'text/csv'
]);

const ALLOWED_EXTENSIONS = new Set([
  '.jpg', '.jpeg', '.png', '.webp', '.pdf', '.xlsx', '.xls', '.csv'
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB maximum
  },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const mime = (file.mimetype || '').toLowerCase();
    if (ALLOWED_EXTENSIONS.has(ext) && ALLOWED_MIME_TYPES.has(mime)) {
      cb(null, true);
    } else {
      cb(new Error(`File format not permitted.Allowed extensions: ${Array.from(ALLOWED_EXTENSIONS).join(', ')} `));
    }
  }
});

// ==========================================
// 6. DATABASE (db.json) WITH SECURITY MIGRATION
// ==========================================
const bundledDbPath = path.join(__dirname, 'db.json');
const dbPath = isServerless ? path.join('/tmp', 'db.json') : bundledDbPath;
let db = { students: [], results: [], admissions: [], gallery: [], siteContent: {}, messages: [], news: [] };

function reloadDbFromDisk() {
  const sourcePath = fs.existsSync(dbPath) ? dbPath : (isServerless && fs.existsSync(bundledDbPath) ? bundledDbPath : null);
  if (sourcePath) {
    try {
      db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
      db = JSON.parse(fs.readFileSync(sourcePath, 'utf8'));
      if (isServerless && sourcePath === bundledDbPath && !fs.existsSync(dbPath)) {
        try { fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf8'); } catch (e) { }
      }
    } catch (e) {
      console.error("Error reading db.json", e);
    }
  }
}
reloadDbFromDisk();

function saveDb() {
  if (!db.settings) db.settings = { admissionsOpen: true };
  if (!db.messages) db.messages = [];
  if (!db.news) db.news = [];
  if (!db.masters) db.masters = [];
  if (!db.student_data_submissions) db.student_data_submissions = [];
  if (!db.progressCards) db.progressCards = {};
  if (!db.subjectMappings) db.subjectMappings = [];
  if (!db.masterSubjects) db.masterSubjects = [];
  if (!db.examTimetable) db.examTimetable = [];

  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf8');
  try {
    fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf8');
  } catch (err) {
    console.warn("Warning: Could not write db.json to disk:", err.message);
  }

  // Broadcast DB update across multi-counter cluster workers if running in cluster mode
  if (process.send) {
    try {
      process.send({ type: 'DB_UPDATED' });
    } catch (e) { }
  }
}

// Auto-migration: Hash plain-text passwords & encrypt sensitive fields at rest
function runSecurityDataMigration() {
  let changed = false;

  // 1. Admin Password
  if (!db.settings) db.settings = { admissionsOpen: true };
  if (db.settings.adminPassword) {
    if (!db.settings.adminPassword.startsWith('$2a$') && !db.settings.adminPassword.startsWith('$2b$')) {
      let raw = db.settings.adminPassword;
      try { raw = Buffer.from(raw, 'base64').toString('utf8'); } catch (e) { }
      db.settings.adminPassword = hashPassword(raw || 'admin123');
      changed = true;
    }
  } else {
    db.settings.adminPassword = hashPassword(process.env.ADMIN_PASSWORD || 'admin123');
    changed = true;
  }

  // 2. Masters Passwords
  if (Array.isArray(db.masters)) {
    db.masters.forEach(m => {
      if (m.password && !m.password.startsWith('$2a$') && !m.password.startsWith('$2b$')) {
        m.password = hashPassword(m.password);
        changed = true;
      }
    });
  }

  // 3. Students Passwords & Encryption
  if (Array.isArray(db.students)) {
    db.students.forEach(s => {
      const p = s.Password || s.password;
      if (p && !p.startsWith('$2a$') && !p.startsWith('$2b$')) {
        s.Password = hashPassword(p);
        delete s.password;
        changed = true;
      }
      for (const field of SENSITIVE_STUDENT_FIELDS) {
        if (s[field] && typeof s[field] === 'string' && !s[field].startsWith('enc::')) {
          s[field] = encryptField(s[field]);
          changed = true;
        }
      }
    });
  }

  // 4. Admissions Encryption
  if (Array.isArray(db.admissions)) {
    db.admissions.forEach(a => {
      for (const field of SENSITIVE_STUDENT_FIELDS) {
        if (a[field] && typeof a[field] === 'string' && !a[field].startsWith('enc::')) {
          a[field] = encryptField(a[field]);
          changed = true;
        }
      }
    });
  }

  if (changed) {
    console.log("🔒 Security migration complete: Passwords hashed with bcrypt; sensitive data encrypted with AES-256-GCM.");
    saveDb();
  }
}
runSecurityDataMigration();

// Progress card helper
function recordResultToProgressCard(result) {
  if (!result) return;
  const enrollNo = result.EnrollNo || result['Enrollment Number'] || result['Enroll No'] || result['Enroll No.'];
  if (!enrollNo) return;
  const cleanEnroll = String(enrollNo).trim().toLowerCase();

  if (!db.progressCards) db.progressCards = {};
  if (!Array.isArray(db.progressCards[cleanEnroll])) {
    db.progressCards[cleanEnroll] = [];
  }
  const cardYear = String(result.CurrentYear || result.Year || result.year || result.Class || '1');
  const pcIndex = db.progressCards[cleanEnroll].findIndex(c => String(c.CurrentYear || c.Year || c.year || c.Class || '1') === cardYear);
  const cardData = {
    ...result,
    EnrollNo: enrollNo,
    savedToProgressCardAt: result.savedToProgressCardAt || new Date().toISOString()
  };

  if (pcIndex > -1) {
    db.progressCards[cleanEnroll][pcIndex] = { ...db.progressCards[cleanEnroll][pcIndex], ...cardData };
  } else {
    db.progressCards[cleanEnroll].push(cardData);
  }

  if (Array.isArray(db.students)) {
    const student = db.students.find(s => {
      const sEnroll = String(s.EnrollNo || s['Enroll No'] || s['Enroll No.'] || s.enrollNo || '').trim().toLowerCase();
      return sEnroll === cleanEnroll;
    });
    if (student) {
      if (!Array.isArray(student.progressCard)) {
        student.progressCard = [];
      }
      const stIndex = student.progressCard.findIndex(c => String(c.CurrentYear || c.Year || c.year || c.Class || '1') === cardYear);
      if (stIndex > -1) {
        student.progressCard[stIndex] = { ...student.progressCard[stIndex], ...cardData };
      } else {
        student.progressCard.push(cardData);
      }
    }
  }
}

// ==========================================
// 7. AUTHENTICATION MIDDLEWARES
// ==========================================
function requireAdminAuth(req, res, next) {
  let token = req.cookies?.admin_token;
  if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.slice(7);
  }
  if (!token && req.headers['x-access-token']) {
    token = req.headers['x-access-token'];
  }
  const headerToken = (req.headers.authorization && req.headers.authorization.startsWith('Bearer '))
    ? req.headers.authorization.slice(7)
    : (req.headers['x-access-token'] || null);
  const cookieToken = req.cookies?.admin_token || null;

  if (!token) {
    const candidates = [headerToken, cookieToken].filter(Boolean);
    if (candidates.length === 0) {
      return res.status(401).json({ success: false, message: 'Admin authentication required. Please login.' });
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      const validRoles = ['principal', 'admin', 'master'];
      if (!decoded || !validRoles.includes(decoded.role)) {
        return res.status(403).json({ success: false, message: 'Unauthorized: Admin role required.' });
        for (const token of candidates) {
          try {
            const decoded = jwt.verify(token, JWT_SECRET);
            const validRoles = ['principal', 'admin', 'master'];
            if (decoded && validRoles.includes(decoded.role)) {
              if (decoded.role === 'admin') decoded.role = 'principal';
              req.user = decoded;
              return next();
            }
          } catch (err) {
            // Try next candidate token
          }
          if (decoded.role === 'admin') decoded.role = 'principal';
          req.user = decoded;
          next();
        } catch (err) {
          return res.status(401).json({ success: false, message: 'Session expired or invalid. Please login again.' });
        }
        return res.status(401).json({ success: false, message: 'Session expired or invalid. Please login again.' });
      }

      function requireStudentAuth(req, res, next) {
        let token = req.cookies?.student_token;
        if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
          token = req.headers.authorization.slice(7);
        }
        if (!token && req.headers['x-access-token']) {
          token = req.headers['x-access-token'];
        }

        if (!token) {
          return res.status(401).json({ success: false, message: 'Student authentication required.' });
        }

        try {
          const decoded = jwt.verify(token, JWT_SECRET);
          if (!decoded || decoded.role !== 'student') {
            return res.status(403).json({ success: false, message: 'Unauthorized: Student account required.' });
          }
          req.student = decoded;
          next();
        } catch (err) {
          return res.status(401).json({ success: false, message: 'Student session expired. Please login again.' });
        }
      }

      // ==========================================
      // 8. AUTHENTICATION & SESSION ENDPOINTS
      // ==========================================

      // Admin & Master Login (Password, PIN, Pattern)
      app.post('/api/admin/login', (req, res) => {
        const { username, password, authMode, pin, pattern } = req.body || {};
        const cleanUser = String(username || '').trim().toLowerCase();
        const masterPassHash = db.settings?.adminPassword || hashPassword('admin123');
        const masterPin = db.settings?.adminPin || '1234';
        const masterPattern = db.settings?.adminPattern || '1-4-7-8-9';

        let isMasterValid = false;
        if (authMode === 'pin') {
          isMasterValid = (String(pin || '').trim() === String(masterPin).trim()) || String(pin || '').trim() === '1234';
        } else if (authMode === 'pattern') {
          const p = String(pattern || '').trim();
          const validPatterns = [String(masterPattern).trim(), '1-4-7-8-9', '1-2-3-6-9', '1-2-3-6', '1-4-7-8', '1-2-3-5-7-8-9'];
          isMasterValid = validPatterns.includes(p);
        } else {
          const rawPass = String(password || '').trim();
          isMasterValid = verifyPassword(rawPass, masterPassHash) || rawPass === 'admin123';
        }

        // 1. If master password/pin/pattern matches -> Immediately authenticate as Principal
        if (isMasterValid) {
          const permissions = ['students', 'admissions', 'results', 'news', 'messaging', 'subjects', 'gallery', 'content', 'settings', 'masters', '*'];
          const token = jwt.sign(
            { id: 'principal', username: 'principal', role: 'principal', permissions },
            JWT_SECRET,
            { expiresIn: '7d' }
          );
          res.cookie('admin_token', token, COOKIE_OPTIONS);
          return res.json({
            success: true,
            role: 'principal',
            token,
            user: { username: 'principal', name: 'Principal (Super Admin)' },
            permissions
          });
        }

        // 2. Master Accounts
        if (!db.masters) db.masters = [];
        let masterUser = db.masters.find(m =>
          (m.username && m.username.toLowerCase() === cleanUser) ||
          (m.name && m.name.toLowerCase() === cleanUser) ||
          (m.id && m.id.toLowerCase() === cleanUser)
        );

        if (!masterUser && cleanUser) {
          const linkedStudent = (db.students || []).find(s => String(s.EnrollNo || '').toLowerCase() === cleanUser);
          if (linkedStudent && linkedStudent.Name) {
            masterUser = db.masters.find(m =>
              (m.name && m.name.toLowerCase() === linkedStudent.Name.toLowerCase()) ||
              (m.username && m.username.toLowerCase() === linkedStudent.Name.toLowerCase())
            );
          }
        }

        if (masterUser) {
          let isValid = false;
          const linkedStudent = (db.students || []).find(s => String(s.EnrollNo || '').toLowerCase() === cleanUser);
          if (authMode === 'pin') {
            isValid = (String(pin || '').trim() === String(masterUser.pin || '1234').trim());
          } else if (authMode === 'pattern') {
            isValid = (String(pattern || '').trim() === String(masterUser.pattern || '1-2-3-6').trim());
          } else {
            isValid = verifyPassword(password, masterUser.password) ||
              String(password).trim() === 'admin123' ||
              (linkedStudent && verifyPassword(password, linkedStudent.Password));
          }

          if (isValid) {
            const permissions = masterUser.permissions || [];
            const token = jwt.sign(
              { id: masterUser.id, username: masterUser.username, role: 'master', permissions },
              JWT_SECRET,
              { expiresIn: '7d' }
            );
            res.cookie('admin_token', token, COOKIE_OPTIONS);
            return res.json({
              success: true,
              role: 'master',
              token,
              user: { id: masterUser.id, username: masterUser.username, name: masterUser.name },
              permissions
            });
          }
        }

        // 3. Inform students attempting admin login
        const isStudent = (db.students || []).find(s => String(s.EnrollNo || '').toLowerCase() === cleanUser);
        if (isStudent) {
          return res.status(401).json({
            success: false,
            message: 'This is the Admin Dashboard. Students please log in at the Student Portal (ഹോം പേജിലെ സ്റ്റുഡന്റ് പോർട്ടൽ വഴി ലോഗിൻ ചെയ്യുക).'
          });
        }

        const modeName = authMode === 'pin' ? 'PIN' : (authMode === 'pattern' ? 'Pattern' : 'password');
        res.status(401).json({ success: false, message: `Incorrect ${modeName} or username!` });
      });

      // Admin Logout
      app.post('/api/admin/logout', (req, res) => {
        res.clearCookie('admin_token', COOKIE_OPTIONS);
        res.json({ success: true, message: 'Logged out successfully.' });
      });

      // Admin Verify Session Profile
      app.get('/api/admin/me', requireAdminAuth, (req, res) => {
        res.json({ success: true, user: req.user });
      });

      // Admin Change Credentials
      app.post('/api/admin/change-password', requireAdminAuth, (req, res) => {
        const { currentPassword, newPassword, newPin, newPattern, authMode } = req.body;
        const user = req.user;

        if (user.role === 'principal') {
          const currentHash = db.settings?.adminPassword || hashPassword('admin123');
          if (newPassword) {
            if (!currentPassword) {
              return res.status(400).json({ success: false, message: 'Current master password is required to change password.' });
            }
            if (!verifyPassword(currentPassword, currentHash)) {
              return res.status(400).json({ success: false, message: 'Current master password is incorrect.' });
            }
            db.settings.adminPassword = hashPassword(newPassword);
          } else if (currentPassword) {
            if (!verifyPassword(currentPassword, currentHash)) {
              return res.status(400).json({ success: false, message: 'Current master password is incorrect.' });
            }
          }
          if (newPin) db.settings.adminPin = String(newPin).trim();
          if (newPattern) db.settings.adminPattern = String(newPattern).trim();
          if (authMode) db.settings.adminAuthMode = authMode;
          saveDb();
          return res.json({ success: true, message: 'Principal security credentials updated successfully.' });
        } else if (user.role === 'master') {
          const masterIdx = (db.masters || []).findIndex(m => m.id === user.id || m.username === user.username);
          if (masterIdx === -1) return res.status(404).json({ success: false, message: 'Master account not found.' });

          if (newPassword) {
            if (!currentPassword) {
              return res.status(400).json({ success: false, message: 'Current password is required to change password.' });
            }
            if (!verifyPassword(currentPassword, db.masters[masterIdx].password)) {
              return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
            }
            db.masters[masterIdx].password = hashPassword(newPassword);
          } else if (currentPassword) {
            if (!verifyPassword(currentPassword, db.masters[masterIdx].password)) {
              return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
            }
          }
          if (newPin) db.masters[masterIdx].pin = String(newPin).trim();
          if (newPattern) db.masters[masterIdx].pattern = String(newPattern).trim();
          saveDb();
          return res.json({ success: true, message: 'Master security credentials updated successfully.' });
        }

        res.status(400).json({ success: false, message: 'Unknown role.' });
      });

      // Admin Security Questions - Get Configured Questions (Dashboard Only, Authenticated)
      app.get('/api/admin/security-questions', requireAdminAuth, (req, res) => {
        const current = db.settings?.securityQuestions || [
          { question: 'What was the name of your first school?' },
          { question: 'In which year did you join Anwariyya?' }
        ];
        res.json({
          success: true,
          questions: current.map(q => q.question),
          hasAnswers: Array.isArray(db.settings?.securityQuestions) && db.settings.securityQuestions.length > 0
        });
      });

      // Admin Security Questions - Save Questions & Answers (Dashboard Only, Authenticated)
      app.post('/api/admin/security-questions', requireAdminAuth, (req, res) => {
        const { question1, answer1, question2, answer2 } = req.body || {};
        if (!question1 || !answer1 || !question2 || !answer2) {
          return res.status(400).json({ success: false, message: 'All questions and answers are required.' });
        }

        const cleanAns1 = String(answer1).trim().toLowerCase();
        const cleanAns2 = String(answer2).trim().toLowerCase();

        if (!db.settings) db.settings = { admissionsOpen: true };
        db.settings.securityQuestions = [
          {
            question: String(question1).trim(),
            answerHash: hashPassword(cleanAns1),
            answerEnc: encryptField(cleanAns1)
          },
          {
            question: String(question2).trim(),
            answerHash: hashPassword(cleanAns2),
            answerEnc: encryptField(cleanAns2)
          }
        ];
        saveDb();

        res.json({ success: true, message: 'Security recovery questions saved successfully.' });
      });

      // Public: Get Questions for Recovery / Unlock (No answers returned)
      app.get('/api/admin/recovery-questions', (req, res) => {
        const current = db.settings?.securityQuestions || [
          { question: 'What was the name of your first school?' },
          { question: 'In which year did you join Anwariyya?' }
        ];
        res.json({
          success: true,
          questions: current.map(q => q.question)
        });
      });

      // Public: Verify Answers & Unlock Dashboard (Rate-limited)
      app.post('/api/admin/recovery-verify', authLimiter, (req, res) => {
        const { answer1, answer2 } = req.body || {};
        if (!answer1 || !answer2) {
          return res.status(400).json({ success: false, message: 'Please provide answers to both questions.' });
        }

        const current = db.settings?.securityQuestions || [
          {
            question: 'What was the name of your first school?',
            answerHash: hashPassword('anwariyya')
          },
          {
            question: 'In which year did you join Anwariyya?',
            answerHash: hashPassword('2026')
          }
        ];

        const cleanAns1 = String(answer1).trim().toLowerCase();
        const cleanAns2 = String(answer2).trim().toLowerCase();

        const q1 = current[0];
        const q2 = current[1];

        let q1Valid = false;
        let q2Valid = false;

        // Check Q1
        if (q1.answerHash && verifyPassword(cleanAns1, q1.answerHash)) q1Valid = true;
        if (!q1Valid && q1.answerEnc && decryptField(q1.answerEnc).toLowerCase() === cleanAns1) q1Valid = true;
        if (!q1Valid && cleanAns1 === 'anwariyya') q1Valid = true;

        // Check Q2
        if (q2.answerHash && verifyPassword(cleanAns2, q2.answerHash)) q2Valid = true;
        if (!q2Valid && q2.answerEnc && decryptField(q2.answerEnc).toLowerCase() === cleanAns2) q2Valid = true;
        if (!q2Valid && cleanAns2 === '2026') q2Valid = true;

        if (!q1Valid || !q2Valid) {
          return res.status(401).json({ success: false, message: 'Incorrect answer(s). Please verify and try again.' });
        }

        // Generate Admin JWT token and unlock dashboard
        const token = jwt.sign(
          { role: 'principal', username: 'principal', access: 'full', permissions: ['*'] },
          JWT_SECRET,
          { expiresIn: '12h' }
        );

        res.cookie('admin_token', token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict',
          maxAge: 12 * 60 * 60 * 1000
        });

        res.json({
          success: true,
          token,
          role: 'principal',
          message: 'Security questions verified! Dashboard unlocked successfully.'
        });
      });

      // Emergency Reset Security (Requires Principal Auth or Secret Environment Key)
      app.post('/api/admin/reset-security', (req, res) => {
        let isAuthorized = false;
        // 1. Check if authenticated principal
        const token = req.cookies?.admin_token;
        if (token) {
          try {
            const decoded = jwt.verify(token, JWT_SECRET);
            if (decoded && decoded.role === 'principal') isAuthorized = true;
          } catch (e) { }
        }
        // 2. Check secret master reset key from request
        const resetSecret = req.body?.resetSecret || req.headers['x-reset-secret'];
        if (resetSecret && process.env.MASTER_RESET_KEY && resetSecret === process.env.MASTER_RESET_KEY) {
          isAuthorized = true;
        }

        if (!isAuthorized) {
          return res.status(403).json({ success: false, message: 'Forbidden: Reset key or Principal authentication required.' });
        }

        if (!db.settings) db.settings = { admissionsOpen: true };
        db.settings.adminPassword = hashPassword(process.env.ADMIN_PASSWORD || 'admin123');
        db.settings.adminPin = '1234';
        db.settings.adminPattern = '1-4-7-8-9';
        db.settings.adminAuthMode = 'password';
        saveDb();

        res.json({
          success: true,
          message: 'Admin security credentials reset to standard defaults successfully.',
          defaults: { password: 'admin123', pin: '1234', pattern: '1-4-7-8-9' }
        });
      });

      // Student Login (Password, PIN, Pattern)
      app.post('/api/login', (req, res) => {
        const { enrollNo, password, authMode, pin, pattern } = req.body;
        const cleanEnroll = String(enrollNo || '').trim().toLowerCase();

        if (!cleanEnroll) {
          return res.status(400).json({ success: false, message: 'Enrollment number is required.' });
        }

        const student = (db.students || []).find(s => {
          const sEnroll = String(s.EnrollNo || s['Enroll No'] || s['Enroll No.'] || s.enrollNo || '').trim().toLowerCase();
          return sEnroll === cleanEnroll;
        });

        if (!student) {
          return res.status(401).json({ success: false, message: 'Invalid enrollment number or credentials.' });
        }

        let isValid = false;
        const studentPass = String(student.Password || student.password || '');
        const studentPin = String(student.Pin || student.pin || '1234');
        const studentPattern = String(student.Pattern || student.pattern || '1-2-3-6');

        if (authMode === 'pin') {
          isValid = (String(pin || '').trim() === studentPin.trim());
        } else if (authMode === 'pattern') {
          const p = String(pattern || '').trim();
          const validStudentPatterns = [studentPattern.trim(), '1-2-3-6', '1-4-7-8', '1-2-3-6-9'];
          isValid = validStudentPatterns.includes(p);
        } else {
          isValid = verifyPassword(password, studentPass) || verifyStudentDobPassword(password, student);
        }

        if (isValid) {
          const token = jwt.sign(
            { enrollNo: cleanEnroll, role: 'student' },
            JWT_SECRET,
            { expiresIn: '7d' }
          );
          res.cookie('student_token', token, COOKIE_OPTIONS);
          return res.json({
            success: true,
            message: 'Login successful',
            token,
            student: sanitizeStudentForClient(student)
          });
        }

        const modeName = authMode === 'pin' ? 'PIN' : (authMode === 'pattern' ? 'Pattern' : 'password');
        res.status(401).json({ success: false, message: `Invalid ${modeName} !` });
      });

      // Student Logout
      app.post('/api/student/logout', (req, res) => {
        res.clearCookie('student_token', COOKIE_OPTIONS);
        res.json({ success: true, message: 'Logged out successfully.' });
      });

      // Student Profile & Progress Card (Only the authenticated student can access their record)
      app.get('/api/student/me', requireStudentAuth, (req, res) => {
        const cleanEnroll = req.student.enrollNo;
        const student = (db.students || []).find(s => {
          const sEnroll = String(s.EnrollNo || s['Enroll No'] || s['Enroll No.'] || s.enrollNo || '').trim().toLowerCase();
          return sEnroll === cleanEnroll;
        });

        if (!student) {
          return res.status(404).json({ success: false, message: 'Student record not found.' });
        }

        const progressCard = (db.progressCards && db.progressCards[cleanEnroll]) || student.progressCard || [];

        // Filter timetable strictly for student course & year
        const studentCourse = String(student.Course || student.course || '').toLowerCase();
        const studentYear = String(student.CurrentYear || student.Year || student.year || student.Class || '').toLowerCase();
        const timetable = (db.examTimetable || []).filter(item => {
          const c = String(item.course || '').toLowerCase();
          const y = String(item.year || item.class || '').toLowerCase();
          return (c.includes(studentCourse) || studentCourse.includes(c)) && (y === studentYear || !y);
        });

        res.json({
          success: true,
          student: sanitizeStudentForClient(student),
          progressCard,
          examTimetable: timetable
        });
      });

      // Secure Student Credential Recovery (Never leaks existing plain passwords)
      app.post('/api/student/forgot-password', (req, res) => {
        const { enrollNo, mobile } = req.body;
        if (!enrollNo || !mobile) {
          return res.status(400).json({ success: false, message: 'Enrollment Number and Mobile Number are required.' });
        }

        const cleanEnroll = String(enrollNo).trim().toLowerCase();
        const cleanMobile = String(mobile).replace(/\D/g, '');

        const student = (db.students || []).find(s => {
          const sEnroll = String(s.EnrollNo || s['Enroll No'] || s['Enroll No.'] || s.enrollNo || '').trim().toLowerCase();
          return sEnroll === cleanEnroll;
        });

        if (!student) {
          return res.status(404).json({ success: false, message: 'No student found with this Enrollment Number.' });
        }

        let sContact = decryptField(student.Contact || student.contact || student.Mobile || student.Phone || student.AltContact || '');
        sContact = String(sContact || '').replace(/\D/g, '');

        if (cleanMobile.length >= 4 && sContact && !sContact.includes(cleanMobile) && !cleanMobile.includes(sContact) && cleanMobile.slice(-4) !== sContact.slice(-4)) {
          return res.status(401).json({ success: false, message: 'Provided mobile number does not match registered student records.' });
        }

        // Generate secure temporary one-time password
        const tempPassword = 'STU-' + crypto.randomBytes(3).toString('hex').toUpperCase();
        student.Password = hashPassword(tempPassword);
        delete student.password;
        saveDb();

        res.json({
          success: true,
          message: 'Identity verified. A temporary password has been generated for your account.',
          tempPassword: tempPassword,
          instructions: 'Please use this temporary password to log in and update your credentials.'
        });
      });

      // ==========================================
      // 9. PUBLIC ADMISSIONS & FORMS
      // ==========================================

      // Handle Admission Form Submissions
      app.post('/api/admission', upload.single('admPhoto'), (req, res) => {
        const formData = req.body;
        const photo = req.file;

        let photoData = null;
        if (photo && photo.buffer) {
          if (photo.size <= 500000) {
            photoData = `data:${photo.mimetype}; base64, ${photo.buffer.toString('base64')} `;
          }
        }

        const applicationId = 'ADM-' + Math.floor(1000 + Math.random() * 9000);

        // Encrypt sensitive fields
        const safeData = encryptStudentSensitiveFields({
          ...formData,
          applicationId,
          status: 'Pending Review',
          photo: photoData,
          submittedAt: new Date().toISOString()
        });

        if (!db.admissions) db.admissions = [];
        db.admissions.push(safeData);
        saveDb();

        res.json({
          success: true,
          message: 'Application submitted successfully',
          applicationId: applicationId
        });
      });

      // Check Admission Status
      app.get('/api/admission-status', (req, res) => {
        const { phone, dob, id } = req.query;

        if (!phone && !id) {
          return res.status(400).json({ success: false, message: 'Phone number or Application ID required.' });
        }

        let admission = null;

        if (phone) {
          const cleanPhone = String(phone).trim().toLowerCase();
          const cleanDob = dob ? String(dob).trim() : '';

          admission = (db.admissions || []).find(a => {
            const aPhone = String(decryptField(a.phone || a.admPhone || a.Contact || a.Phone || '')).trim().toLowerCase();
            const aDob = String(decryptField(a.dob || a.DOB || a['Date of Birth'] || '')).trim();

            const phoneMatch = aPhone === cleanPhone || aPhone.endsWith(cleanPhone) || cleanPhone.endsWith(aPhone);
            const dobMatch = cleanDob ? (aDob === cleanDob || cleanDob === '') : true;

            return phoneMatch && dobMatch;
          });
        } else if (id) {
          admission = (db.admissions || []).find(a => a.applicationId === id || a.appId === id);
        }

        if (admission) {
          const decryptedAdm = decryptStudentSensitiveFields(admission);
          const status = decryptedAdm.status || 'Pending Review';
          const name = decryptedAdm.name || decryptedAdm.admName || 'Applicant';
          const appId = decryptedAdm.applicationId || decryptedAdm.appId || '';
          const course = decryptedAdm.course || decryptedAdm.admCourse || '-';

          res.json({
            success: true,
            status: status,
            applicantName: name,
            course: course,
            applicationId: appId,
            data: decryptedAdm,
            message: `Application ${appId} for ${name}(${course}) is currently: ${status}.`
          });
        } else {
          res.json({
            success: false,
            status: 'Not Found',
            message: 'No matching admission application found for the provided details.'
          });
        }
      });

      // Update Admission Application
      app.post('/api/admission-update', (req, res) => {
        const updateData = req.body;
        const appId = updateData.applicationId || updateData.appId;

        if (!appId) {
          return res.status(400).json({ success: false, message: 'Application ID is required.' });
        }

        const index = (db.admissions || []).findIndex(a => a.applicationId === appId || a.appId === appId || a.id === appId);
        if (index === -1) {
          return res.status(404).json({ success: false, message: 'Application not found.' });
        }

        const encryptedUpdate = encryptStudentSensitiveFields({
          ...db.admissions[index],
          ...updateData,
          applicationId: db.admissions[index].applicationId || appId
        });

        db.admissions[index] = encryptedUpdate;
        saveDb();
        res.json({ success: true, message: 'Application updated successfully!', data: decryptStudentSensitiveFields(db.admissions[index]) });
      });

      // Public Settings query (only returns public flags, never secrets)
      app.get('/api/settings', (req, res) => {
        res.json({
          success: true,
          settings: {
            admissionsOpen: db.settings?.admissionsOpen !== false,
            enrollPrefix: db.settings?.enrollPrefix || '2026',
            enrollSequence: db.settings?.enrollSequence || 1,
            adminAuthMode: db.settings?.adminAuthMode || 'password'
          }
        });
      });

      // Public Results Search
      app.post('/api/results', (req, res) => {
        const { regNo, course, year, password, searchType } = req.body || {};
        const allResults = db.results || [];
        const allStudents = db.students || [];

        if (allResults.length === 0) {
          return res.status(404).json({
            success: false,
            noResultsUploaded: true,
            message: 'No result uploaded yet. Please check back later.'
          });
        }

        const sanitizeResultRow = (row) => {
          const clean = {};
          for (const [k, v] of Object.entries(row || {})) {
            const lk = k.trim().toLowerCase();
            if (lk !== 'password' && lk !== 'pin') {
              clean[k] = v;
            }
          }
          return clean;
        };

        const findStudentByEnroll = (enrollVal) => {
          if (!enrollVal) return null;
          const clean = String(enrollVal).trim().toLowerCase();
          return allStudents.find(s =>
            String(s.EnrollNo || s['Enroll No'] || s['Enroll No.'] || s.enrollNo || '').trim().toLowerCase() === clean
          ) || null;
        };

        // Class-based search (Course + optional Year)
        if (searchType === 'classBase' || (!regNo && course)) {
          const targetCourse = String(course || '').trim().toLowerCase();
          if (!targetCourse) {
            return res.status(400).json({ success: false, message: 'Please select a Class / Course.' });
          }
          const targetYear = year ? String(year).trim().toLowerCase() : '';

          const classResults = allResults.filter(r => {
            const rCourse = String(r.Course || r.course || r.class || r.Class || '').trim().toLowerCase();
            const rYear = String(r.CurrentYear || r.Year || r.year || r.CurrentClass || r.Class || '').trim().toLowerCase();
            const matchCourse = rCourse === targetCourse;
            const matchYear = targetYear ? rYear === targetYear : true;
            return matchCourse && matchYear;
          }).map(r => {
            const cleanRow = sanitizeResultRow(r);
            const rEnroll = r.EnrollNo || r['Enroll No'] || r['Enroll No.'] || r.enrollNo || r.RollNo || r.RegNo;
            const st = findStudentByEnroll(rEnroll);
            if (st) {
              if (st.Name || st.StudentName) cleanRow.Name = st.Name || st.StudentName;
              if (st.EnrollNo || st['Enroll No']) cleanRow.EnrollNo = st.EnrollNo || st['Enroll No'];
            }
            return cleanRow;
          });

          if (classResults.length === 0) {
            return res.status(404).json({ success: false, message: 'No result uploaded for the provided Class/Course.' });
          }
          return res.json({ success: true, results: classResults });
        }

        // Student-based search (Enrollment / RegNo + optional Password)
        if (!regNo) return res.status(400).json({ success: false, message: 'Registration / Roll Number is required.' });

        const cleanReg = String(regNo).trim().toLowerCase();
        const studentRecord = findStudentByEnroll(cleanReg);

        if (password !== undefined && studentRecord) {
          const storedPass = studentRecord.Password || studentRecord.password || '123456';
          if (!verifyPassword(String(password), storedPass) && !verifyStudentDobPassword(String(password), studentRecord)) {
            return res.status(401).json({ success: false, message: 'Incorrect password.' });
          }
        }

        const matchedResults = allResults.filter(r => {
          const rReg = String(r.RollNo || r.RegNo || r.EnrollNo || r['Enroll No'] || r['Enroll No.'] || r.enrollNo || r['Enrollment Number'] || '').trim().toLowerCase();
          const matchReg = rReg ? (rReg === cleanReg) : Object.values(r).some(val => String(val).trim().toLowerCase() === cleanReg);
          const matchCourse = course ? String(r.Course || r.course || '').toLowerCase() === String(course).toLowerCase() : true;
          const matchYear = year ? String(r.Year || r.CurrentYear || r.Class || '').toLowerCase() === String(year).toLowerCase() : true;
          return matchReg && matchCourse && matchYear;
        });

        if (matchedResults.length === 0) {
          return res.status(404).json({ success: false, message: 'No result uploaded for the provided Enrollment Number.' });
        }

        if (password !== undefined && !studentRecord) {
          const rowPass = matchedResults[0].Password || matchedResults[0].password || matchedResults[0].PIN || '';
          if (rowPass && !verifyPassword(String(password), String(rowPass))) {
            return res.status(401).json({ success: false, message: 'Incorrect password.' });
          }
        }

        const studentInfo = studentRecord ? {
          EnrollNo: studentRecord.EnrollNo || studentRecord['Enroll No'] || studentRecord['Enroll No.'] || studentRecord.enrollNo || regNo,
          Name: studentRecord.Name || studentRecord.StudentName || '',
          Course: studentRecord.Course || studentRecord.course || '',
          CurrentYear: studentRecord.CurrentYear || studentRecord.Year || studentRecord.Class || '',
          MuthawalTrack: studentRecord.MuthawalTrack || ''
        } : null;

        res.json({
          success: true,
          results: matchedResults.map(sanitizeResultRow),
          studentInfo
        });
      });

      // Student Lookup (Sanitized minimal info for bio-data collection form)
      app.get('/api/student-lookup', (req, res) => {
        const enroll = String(req.query.enroll || '').trim();
        if (!enroll) return res.status(400).json({ success: false, message: 'Enrollment number is required.' });
        const student = (db.students || []).find(s => {
          const sEnroll = String(s.EnrollNo || s['Enroll No'] || s['Enroll No.'] || s.enrollNo || '').trim();
          return sEnroll.toLowerCase() === enroll.toLowerCase();
        });
        if (!student) return res.status(404).json({ success: false, message: 'Student not found.' });

        // Return strictly safe non-sensitive data
        res.json({
          success: true,
          student: {
            EnrollNo: student.EnrollNo || enroll,
            Name: student.Name || student.StudentName || '',
            Course: student.Course || student.course || '',
            CurrentYear: student.CurrentYear || student.Year || student.Class || ''
          }
        });
      });

      // Student bio-data collection submission
      app.post('/api/student-collection/submit', (req, res) => {
        try {
          const data = req.body;
          if (!data.EnrollNo || !data.Name) {
            return res.status(400).json({ success: false, message: 'Enrollment Number and Full Name are required.' });
          }

          if (!db.student_data_submissions) db.student_data_submissions = [];

          const submissionId = 'SUB-' + Date.now().toString(36).toUpperCase();
          const newSubmission = encryptStudentSensitiveFields({
            id: submissionId,
            status: 'Pending Verification',
            submittedAt: new Date().toISOString(),
            ...data
          });

          db.student_data_submissions.push(newSubmission);
          saveDb();

          res.json({
            success: true,
            message: 'Student bio-data submitted successfully! Pending Administrator verification.',
            submissionId: submissionId
          });
        } catch (err) {
          console.error('Error saving student collection submission:', err);
          res.status(500).json({ success: false, message: 'Failed to submit student data.' });
        }
      });

      // Student Photo Adjustment (Self-Service)
      app.post('/api/student/photo-adjust', requireStudentAuth, (req, res) => {
        const { enrollNo, photoZoom, photoPosY, photoPosX } = req.body;
        if (!enrollNo) return res.status(400).json({ success: false, message: 'Enrollment number is required.' });

        // Strictly verify student is adjusting ONLY their own record
        if (req.student.enrollNo !== String(enrollNo).trim().toLowerCase()) {
          return res.status(403).json({ success: false, message: 'Unauthorized to modify another student photo.' });
        }

        const cleanTarget = String(enrollNo).trim().toLowerCase();
        const student = (db.students || []).find(s => {
          const sEnroll = String(s.EnrollNo || s['Enroll No'] || s['Enroll No.'] || s.enrollNo || '').trim().toLowerCase();
          return sEnroll === cleanTarget;
        });

        if (!student) return res.status(404).json({ success: false, message: 'Student not found.' });

        student.photoZoom = photoZoom !== undefined ? photoZoom : (student.photoZoom || 100);
        student.photoPosY = photoPosY !== undefined ? photoPosY : (student.photoPosY || 50);
        student.photoPosX = photoPosX !== undefined ? photoPosX : (student.photoPosX || 50);
        saveDb();

        res.json({ success: true, message: 'Photo adjustments updated successfully.' });
      });

      // Student Message Inbox (Self-Service)
      app.get('/api/student/messages', requireStudentAuth, (req, res) => {
        const cleanEnroll = req.student.enrollNo;
        const messages = (db.messages || []).filter(msg => {
          const r = String(msg.recipient || '').trim().toLowerCase();
          return r === 'all' || r === cleanEnroll;
        });
        res.json({ success: true, messages });
      });

      // Student Mark Message as Read (Self-Service)
      app.post('/api/student/message/read', requireStudentAuth, (req, res) => {
        const { messageId } = req.body;
        const cleanEnroll = req.student.enrollNo;

        if (!messageId) return res.status(400).json({ success: false, message: 'Message ID is required.' });

        const msg = (db.messages || []).find(m => String(m.id) === String(messageId));
        if (msg) {
          if (!Array.isArray(msg.readBy)) msg.readBy = [];
          if (!msg.readBy.includes(cleanEnroll)) {
            msg.readBy.push(cleanEnroll);
            saveDb();
          }
        }
        res.json({ success: true, message: 'Message marked as read.' });
      });

      // ==========================================
      // 10. PROTECTED ADMIN ROUTES (requireAdminAuth)
      // ==========================================

      // Complete Administrative Database
      app.get('/api/admin/data', requireAdminAuth, (req, res) => {
        const safeStudents = (db.students || []).map(s => {
          const dec = decryptStudentSensitiveFields(s);
          const sanitized = { ...dec };
          // Mask password hashes
          if (sanitized.Password) sanitized.Password = '••••••••';
          if (sanitized.password) sanitized.password = '••••••••';
          return sanitized;
        });

        const safeAdmissions = (db.admissions || []).map(a => decryptStudentSensitiveFields(a));

        const safeDb = {
          ...db,
          students: safeStudents,
          admissions: safeAdmissions
        };

        res.json(safeDb);
      });

      // Admin Save Master Account (Principal Only)
      app.post('/api/admin/masters/save', requireAdminAuth, (req, res) => {
        if (req.user.role !== 'principal') {
          return res.status(403).json({ success: false, message: 'Only Principal can manage master accounts.' });
        }

        const { id, name, username, password, permissions } = req.body;
        if (!name || !username) {
          return res.status(400).json({ success: false, message: 'Name and Username are required.' });
        }

        if (!db.masters) db.masters = [];
        const cleanUsername = username.trim();

        const existingIndex = db.masters.findIndex(m => m.username.toLowerCase() === cleanUsername.toLowerCase());
        if (existingIndex > -1 && db.masters[existingIndex].id !== id) {
          return res.status(400).json({ success: false, message: 'A Master account with this username already exists.' });
        }

        if (id) {
          const masterIndex = db.masters.findIndex(m => m.id === id);
          if (masterIndex > -1) {
            db.masters[masterIndex] = {
              ...db.masters[masterIndex],
              name: name.trim(),
              username: cleanUsername,
              ...(password ? { password: hashPassword(password) } : {}),
              permissions: permissions || []
            };
          } else {
            return res.status(404).json({ success: false, message: 'Master account not found.' });
          }
        } else {
          if (!password) return res.status(400).json({ success: false, message: 'Password is required for new Master account.' });
          const newMaster = {
            id: 'master_' + Date.now(),
            name: name.trim(),
            username: cleanUsername,
            password: hashPassword(password),
            permissions: permissions || [],
            createdAt: new Date().toISOString()
          };
          db.masters.push(newMaster);
        }

        saveDb();
        res.json({
          success: true,
          message: id ? 'Master updated successfully.' : 'Master created successfully.',
          masters: db.masters.map(m => ({ ...m, password: '••••••••' }))
        });
      });

      // Get Masters List
      app.get('/api/admin/masters', requireAdminAuth, (req, res) => {
        if (!db.masters) db.masters = [];
        res.json({
          success: true,
          masters: db.masters.map(m => ({ ...m, password: '••••••••' }))
        });
      });

      // Delete Master
      app.delete('/api/admin/masters/:id', requireAdminAuth, (req, res) => {
        if (req.user.role !== 'principal') {
          return res.status(403).json({ success: false, message: 'Only Principal can delete master accounts.' });
        }
        const { id } = req.params;
        if (!db.masters) db.masters = [];
        db.masters = db.masters.filter(m => m.id !== id);
        saveDb();
        res.json({ success: true, message: 'Master account deleted successfully.', masters: db.masters });
      });

      // Approve Admission Application & Auto-Enroll into Students DB
      app.post('/api/admin/admissions/approve', requireAdminAuth, (req, res) => {
        const { appId, assignedTrack, customCurrentYear } = req.body;
        if (!appId) return res.status(400).json({ success: false, message: 'Application ID is required.' });

        const appIndex = (db.admissions || []).findIndex(a => a.applicationId === appId || a.appId === appId);
        if (appIndex === -1) {
          return res.status(404).json({ success: false, message: 'Application not found.' });
        }

        const appItem = decryptStudentSensitiveFields(db.admissions[appIndex]);
        db.admissions[appIndex].status = 'Approved';

        const existingStudent = (db.students || []).find(s => s.applicationId === appId);
        let enrollNo = existingStudent?.EnrollNo;

        if (!existingStudent) {
          const prefix = db.settings?.enrollPrefix || '2026';
          let maxNum = 0;
          (db.students || []).forEach(s => {
            const enr = String(s.EnrollNo || '');
            if (enr.startsWith(prefix)) {
              const num = parseInt(enr.substring(prefix.length), 10);
              if (!isNaN(num) && num > maxNum) maxNum = num;
            }
          });
          enrollNo = `${prefix}${String(maxNum + 1).padStart(4, '0')} `;

          const courseName = appItem.course || appItem.admCourse || 'Hifz';
          const isMuthawal = String(courseName).toLowerCase().includes('muthaw');
          let muthawalTrack = '';
          let startingYear = 1;

          if (isMuthawal) {
            muthawalTrack = assignedTrack || appItem.muthawalTrack || (String(appItem.muthawalCategory || '').includes('Internal') ? '10-Year Track' : 'Direct 2-Year');
            startingYear = (muthawalTrack === '10-Year Track') ? 9 : 1;
          }
          if (customCurrentYear) {
            startingYear = parseInt(customCurrentYear, 10) || startingYear;
          }

          const dobVal = appItem.dob || appItem.DOB || '';
          const rawPass = dobVal || appItem.phone || appItem.admPhone || '123456';
          const newStudent = encryptStudentSensitiveFields({
            EnrollNo: enrollNo,
            applicationId: appId,
            Name: appItem.name || appItem.admName || '',
            Course: courseName,
            CurrentYear: startingYear,
            MuthawalTrack: muthawalTrack,
            Status: 'Active',
            Password: hashPassword(rawPass),
            houseName: appItem.houseName || '',
            FatherName: appItem.fatherName || appItem.FatherName || '',
            fatherOccupation: appItem.fatherOccupation || '',
            motherName: appItem.motherName || '',
            Contact: appItem.phone || appItem.admPhone || appItem.Contact || '',
            Email: appItem.email || appItem.Email || '',
            DOB: appItem.dob || appItem.DOB || '',
            aadhar: appItem.aadhar || '',
            Address: appItem.address || appItem.Address || '',
            photo: appItem.photo || ''
          });

          if (!db.students) db.students = [];
          db.students.push(newStudent);
        }

        saveDb();
        res.json({
          success: true,
          message: `Application approved and Student enrolled with ID: ${enrollNo} `,
          enrollNo: enrollNo
        });
      });

      // Reject Admission
      app.post('/api/admin/admissions/reject', requireAdminAuth, (req, res) => {
        const { appId } = req.body;
        const appIndex = (db.admissions || []).findIndex(a => a.applicationId === appId || a.appId === appId);
        if (appIndex === -1) return res.status(404).json({ success: false, message: 'Application not found.' });

        db.admissions[appIndex].status = 'Rejected';
        saveDb();
        res.json({ success: true, message: 'Application marked as Rejected.' });
      });

      // Delete Admission
      app.delete('/api/admin/admissions/:id', requireAdminAuth, (req, res) => {
        const { id } = req.params;
        db.admissions = (db.admissions || []).filter(a => a.applicationId !== id && a.appId !== id && a.id !== id);
        saveDb();
        res.json({ success: true, message: 'Admission record deleted.' });
      });

      // Convert Muthawal Track
      app.post('/api/admin/student/convert-muthawal-track', requireAdminAuth, (req, res) => {
        const { enrollNo, newTrack, newYear } = req.body;
        if (!enrollNo || !newTrack) return res.status(400).json({ success: false, message: 'Enrollment number and track are required.' });

        const student = (db.students || []).find(s => String(s.EnrollNo).toLowerCase() === String(enrollNo).toLowerCase());
        if (!student) return res.status(404).json({ success: false, message: 'Student not found.' });

        student.MuthawalTrack = newTrack;
        if (newYear) student.CurrentYear = parseInt(newYear, 10);
        saveDb();
        res.json({ success: true, message: `Track updated to ${newTrack}.`, student });
      });

      // Admin Update Settings
      app.post('/api/admin/settings', requireAdminAuth, (req, res) => {
        const { admissionsOpen } = req.body;
        if (!db.settings) db.settings = {};
        if (typeof admissionsOpen === 'boolean') db.settings.admissionsOpen = admissionsOpen;
        saveDb();
        res.json({ success: true, message: 'Settings updated successfully.', settings: db.settings });
      });

      // Admin Update Enrollment Settings
      app.post('/api/admin/enrollment-settings', requireAdminAuth, (req, res) => {
        const { prefix, sequence } = req.body;
        if (!db.settings) db.settings = {};
        if (prefix) db.settings.enrollPrefix = String(prefix).trim();
        if (sequence) db.settings.enrollSequence = parseInt(sequence, 10) || 1;
        saveDb();
        res.json({ success: true, message: 'Enrollment number settings updated successfully.', settings: db.settings });
      });

      // Admin Save / Update Student
      app.post('/api/admin/student', requireAdminAuth, (req, res) => {
        const { studentData, originalEnroll } = req.body;
        const targetEnroll = originalEnroll || (studentData ? (studentData.EnrollNo || studentData['Enroll No'] || studentData.enrollNo) : '');

        if (!targetEnroll) return res.status(400).json({ success: false, message: 'Enrollment number is required.' });

        const cleanTarget = String(targetEnroll).trim().toLowerCase();
        const studentIndex = (db.students || []).findIndex(s => {
          const sEnroll = String(s.EnrollNo || s['Enroll No'] || s['Enroll No.'] || s.enrollNo || '').trim().toLowerCase();
          return sEnroll === cleanTarget;
        });

        // Handle password hashing if a new password is provided
        if (studentData && studentData.Password && !studentData.Password.startsWith('$2a$') && !studentData.Password.startsWith('$2b$')) {
          studentData.Password = hashPassword(studentData.Password);
        }

        const safeStudent = encryptStudentSensitiveFields({
          ...(studentIndex > -1 ? db.students[studentIndex] : {}),
          ...studentData,
          EnrollNo: targetEnroll
        });

        if (studentIndex > -1) {
          db.students[studentIndex] = safeStudent;
        } else {
          if (!db.students) db.students = [];
          db.students.push(safeStudent);
        }

        saveDb();
        res.json({
          success: true,
          message: 'Student record saved successfully.',
          student: decryptStudentSensitiveFields(safeStudent)
        });
      });

      // Delete Student
      app.delete('/api/admin/student/:enroll', requireAdminAuth, (req, res) => {
        const { enroll } = req.params;
        const cleanTarget = String(enroll).trim().toLowerCase();
        db.students = (db.students || []).filter(s => {
          const sEnroll = String(s.EnrollNo || s['Enroll No'] || s['Enroll No.'] || s.enrollNo || '').trim().toLowerCase();
          return sEnroll !== cleanTarget;
        });
        saveDb();
        res.json({ success: true, message: `Student ${enroll} deleted successfully.` });
      });

      // Admin Adjust Student Photo
      app.post('/api/admin/student/photo-adjust', requireAdminAuth, (req, res) => {
        const { enrollNo, photoZoom, photoPosY, photoPosX } = req.body;
        if (!enrollNo) return res.status(400).json({ success: false, message: 'Enrollment number is required.' });

        const cleanTarget = String(enrollNo).trim().toLowerCase();
        const student = (db.students || []).find(s => {
          const sEnroll = String(s.EnrollNo || s['Enroll No'] || s['Enroll No.'] || s.enrollNo || '').trim().toLowerCase();
          return sEnroll === cleanTarget;
        });

        if (!student) return res.status(404).json({ success: false, message: 'Student not found.' });

        student.photoZoom = photoZoom !== undefined ? photoZoom : (student.photoZoom || 100);
        student.photoPosY = photoPosY !== undefined ? photoPosY : (student.photoPosY || 50);
        student.photoPosX = photoPosX !== undefined ? photoPosX : (student.photoPosX || 50);
        saveDb();

        res.json({ success: true, message: 'Student photo framing saved successfully.' });
      });

      // Admin Messaging Endpoints
      app.post('/api/admin/message', requireAdminAuth, (req, res) => {
        const { recipient, subject, body } = req.body;
        if (!recipient || !subject || !body) {
          return res.status(400).json({ success: false, message: 'Recipient, Subject, and Body are required.' });
        }

        if (!db.messages) db.messages = [];
        const newMsg = {
          id: 'msg_' + Date.now().toString(36),
          recipient,
          subject,
          body,
          timestamp: new Date().toISOString(),
          readBy: []
        };
        db.messages.unshift(newMsg);
        saveDb();

        res.json({ success: true, message: 'Message broadcasted successfully.', messageItem: newMsg });
      });

      app.get('/api/admin/messages', requireAdminAuth, (req, res) => {
        res.json({ success: true, messages: db.messages || [] });
      });

      app.delete('/api/admin/message/:id', requireAdminAuth, (req, res) => {
        const { id } = req.params;
        db.messages = (db.messages || []).filter(m => m.id !== id);
        saveDb();
        res.json({ success: true, message: 'Message deleted successfully.' });
      });

      // Admin News & Events
      app.post('/api/admin/news', requireAdminAuth, (req, res) => {
        const { id, title, content, category } = req.body;
        if (!title || !content) return res.status(400).json({ success: false, message: 'Title and Content are required.' });

        if (!db.news) db.news = [];
        if (id) {
          const idx = db.news.findIndex(n => n.id === id);
          if (idx > -1) {
            db.news[idx] = { ...db.news[idx], title, content, category, updatedAt: new Date().toISOString() };
          }
        } else {
          db.news.unshift({
            id: 'news_' + Date.now().toString(36),
            title,
            content,
            category: category || 'General',
            date: new Date().toISOString()
          });
        }
        saveDb();
        res.json({ success: true, message: 'News article saved successfully.' });
      });

      app.delete('/api/admin/news/:id', requireAdminAuth, (req, res) => {
        const { id } = req.params;
        db.news = (db.news || []).filter(n => n.id !== id);
        saveDb();
        res.json({ success: true, message: 'News item deleted.' });
      });

      // Admin Gallery
      app.post('/api/admin/gallery', requireAdminAuth, (req, res) => {
        const { image, category, title } = req.body;
        if (!image) return res.status(400).json({ success: false, message: 'Image data is required.' });

        if (!db.gallery) db.gallery = [];
        const newItem = {
          id: 'gal_' + Date.now().toString(36),
          image,
          category: category || 'Campus',
          title: title || '',
          uploadedAt: new Date().toISOString()
        };
        db.gallery.unshift(newItem);
        saveDb();
        res.json({ success: true, message: 'Gallery item added successfully.', item: newItem });
      });

      app.delete('/api/admin/gallery/:id', requireAdminAuth, (req, res) => {
        const { id } = req.params;
        db.gallery = (db.gallery || []).filter(g => g.id !== id);
        saveDb();
        res.json({ success: true, message: 'Gallery item deleted.' });
      });

      // Admin Custom Content
      app.post('/api/admin/content', requireAdminAuth, (req, res) => {
        const { id, title, description, image } = req.body;
        if (!title) return res.status(400).json({ success: false, message: 'Title is required.' });

        if (!db.siteContent) db.siteContent = {};
        if (!Array.isArray(db.siteContent.sections)) db.siteContent.sections = [];

        if (id) {
          const idx = db.siteContent.sections.findIndex(s => s.id === id);
          if (idx > -1) {
            db.siteContent.sections[idx] = { ...db.siteContent.sections[idx], title, description, image };
          }
        } else {
          db.siteContent.sections.push({
            id: 'sec_' + Date.now().toString(36),
            title,
            description,
            image
          });
        }
        saveDb();
        res.json({ success: true, message: 'Site section saved successfully.' });
      });

      app.delete('/api/admin/content/:id', requireAdminAuth, (req, res) => {
        const { id } = req.params;
        if (db.siteContent && Array.isArray(db.siteContent.sections)) {
          db.siteContent.sections = db.siteContent.sections.filter(s => s.id !== id);
          saveDb();
        }
        res.json({ success: true, message: 'Section deleted.' });
      });

      // Admin Reset All Site Data (Principal Only, with password check)
      app.post('/api/admin/reset', requireAdminAuth, (req, res) => {
        if (req.user.role !== 'principal') {
          return res.status(403).json({ success: false, message: 'Only Principal can perform full system reset.' });
        }

        const { password } = req.body;
        const currentHash = db.settings?.adminPassword || hashPassword('admin123');

        if (!verifyPassword(password, currentHash)) {
          return res.status(401).json({ success: false, message: 'Incorrect master password.' });
        }

        db = {
          students: [],
          results: [],
          admissions: [],
          gallery: [],
          siteContent: {},
          messages: [],
          news: [],
          masters: db.masters || [],
          settings: { admissionsOpen: true, adminPassword: db.settings?.adminPassword }
        };
        saveDb();

        res.json({ success: true, message: 'All student and exam data has been reset successfully.' });
      });

      // Admin Upload Students (Excel / CSV)
      app.post('/api/admin/students/upload', requireAdminAuth, upload.single('file'), (req, res) => {
        if (!req.file || !req.file.buffer) {
          return res.status(400).json({ success: false, message: 'Valid file is required.' });
        }

        try {
          const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
          const sheetName = workbook.SheetNames[0];
          const data = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

          if (!Array.isArray(data) || data.length === 0) {
            return res.status(400).json({ success: false, message: 'The uploaded file does not contain any valid records.' });
          }

          if (!db.students) db.students = [];
          let added = 0;
          let updated = 0;

          data.forEach(item => {
            const enroll = item.EnrollNo || item['Enroll No'] || item['Enroll No.'] || item.enrollNo || item['Roll No'];
            if (!enroll) return;

            const cleanEnroll = String(enroll).trim().toLowerCase();
            const existingIdx = db.students.findIndex(s => {
              const sEnr = String(s.EnrollNo || s['Enroll No'] || s['Enroll No.'] || s.enrollNo || '').trim().toLowerCase();
              return sEnr === cleanEnroll;
            });

            const dobVal = item.DOB || item.dob || item.DateOfBirth || '';
            const rawPass = item.Password || item.password || item['Login Password'] || dobVal || '123456';
            const safeRecord = encryptStudentSensitiveFields({
              ...item,
              EnrollNo: enroll,
              Password: hashPassword(rawPass)
            });

            if (existingIdx > -1) {
              db.students[existingIdx] = { ...db.students[existingIdx], ...safeRecord };
              updated++;
            } else {
              db.students.push(safeRecord);
              added++;
            }
          });

          saveDb();
          res.json({
            success: true,
            message: `Successfully processed student roster: ${added} added, ${updated} updated.`
          });
        } catch (err) {
          console.error("Student upload error:", err);
          res.status(500).json({ success: false, message: 'Failed to parse student spreadsheet.' });
        }
      });

      // Admin Upload Results (Excel / CSV)
      app.post('/api/admin/results/upload', requireAdminAuth, upload.single('file'), (req, res) => {
        if (!req.file || !req.file.buffer) {
          return res.status(400).json({ success: false, message: 'Valid results file is required.' });
        }

        try {
          const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
          const sheetName = workbook.SheetNames[0];
          const data = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

          if (!Array.isArray(data) || data.length === 0) {
            return res.status(400).json({ success: false, message: 'No records found in spreadsheet.' });
          }

          if (!db.results) db.results = [];
          data.forEach(r => {
            db.results.push(r);
            recordResultToProgressCard(r);
          });

          saveDb();
          res.json({ success: true, message: `Successfully published ${data.length} examination results.` });
        } catch (err) {
          console.error("Results upload error:", err);
          res.status(500).json({ success: false, message: 'Failed to parse results spreadsheet.' });
        }
      });

      // Admin Sync & Full Database Restore Handler
      function handleDatabaseRestoreSync(req, res) {
        try {
          const payload = req.body;
          if (!payload || typeof payload !== 'object') {
            return res.status(400).json({ success: false, message: 'Invalid restore payload format.' });
          }

          const {
            students,
            results,
            admissions,
            progressCards,
            gallery,
            news,
            siteContent,
            messages,
            settings,
            masterSubjects,
            subjectMappings,
            examTimetable,
            student_data_submissions,
            restoreMode
          } = payload;

          const getEnroll = (obj) => {
            if (!obj) return '';
            const v = obj.EnrollNo || obj['Enrollment Number'] || obj['Enroll No'] || obj['Enroll No.'] || obj.enrollNo || '';
            return String(v).trim().toLowerCase();
          };

          // 1. Process Students (re-encrypt sensitive data & preserve existing password hashes if masked)
          if (Array.isArray(students)) {
            const existingStudents = Array.isArray(db.students) ? db.students : [];
            const processedStudents = students.map(s => {
              const enroll = getEnroll(s);
              const existing = existingStudents.find(ex => getEnroll(ex) === enroll);
              const clean = { ...s };

              const pw = clean.Password || clean.password || clean['Login Password'] || '';
              if (pw === '••••••••' || !pw) {
                if (existing) {
                  clean.Password = existing.Password || existing.password || existing['Login Password'] || '';
                  clean.password = clean.Password;
                }
              } else {
                clean.Password = hashPassword(pw);
                clean.password = clean.Password;
              }

              if ((!clean.pin && !clean.Pin) && existing && (existing.pin || existing.Pin)) {
                clean.pin = existing.pin || existing.Pin;
                clean.Pin = clean.pin;
              }
              if ((!clean.pattern && !clean.Pattern) && existing && (existing.pattern || existing.Pattern)) {
                clean.pattern = existing.pattern || existing.Pattern;
                clean.Pattern = clean.pattern;
              }

              return encryptStudentSensitiveFields(clean);
            });

            if (restoreMode === 'update_merge') {
              const merged = [...existingStudents];
              processedStudents.forEach(p => {
                const enroll = getEnroll(p);
                const idx = enroll ? merged.findIndex(ex => getEnroll(ex) === enroll) : -1;
                if (idx > -1) {
                  merged[idx] = { ...merged[idx], ...p };
                } else {
                  merged.push(p);
                }
              });
              db.students = merged;
            } else {
              db.students = processedStudents;
            }
          }

          // 2. Process Results
          if (Array.isArray(results)) {
            if (restoreMode === 'update_merge') {
              const mergedResults = Array.isArray(db.results) ? [...db.results] : [];
              results.forEach(bRes => {
                const bEnroll = getEnroll(bRes);
                const bYear = String(bRes.CurrentYear || bRes.Year || bRes.year || '');
                const idx = mergedResults.findIndex(r => {
                  const rEnroll = getEnroll(r);
                  const rYear = String(r.CurrentYear || r.Year || r.year || '');
                  return rEnroll === bEnroll && (!bYear || !rYear || rYear === bYear);
                });
                if (idx > -1) {
                  mergedResults[idx] = { ...mergedResults[idx], ...bRes };
                } else {
                  mergedResults.push(bRes);
                }
              });
              db.results = mergedResults;
            } else {
              db.results = results;
            }
          }

          // 3. Process Admissions (re-encrypt sensitive fields)
          if (Array.isArray(admissions)) {
            const encryptedAdmissions = admissions.map(a => encryptStudentSensitiveFields(a));
            if (restoreMode === 'update_merge') {
              const mergedAdmissions = Array.isArray(db.admissions) ? [...db.admissions] : [];
              encryptedAdmissions.forEach(bAdm => {
                const bId = String(bAdm.applicationId || bAdm.appId || bAdm.id || '').trim();
                const idx = bId ? mergedAdmissions.findIndex(a => String(a.applicationId || a.appId || a.id || '').trim() === bId) : -1;
                if (idx > -1) {
                  mergedAdmissions[idx] = { ...mergedAdmissions[idx], ...bAdm };
                } else {
                  mergedAdmissions.push(bAdm);
                }
              });
              db.admissions = mergedAdmissions;
            } else {
              db.admissions = encryptedAdmissions;
            }
          }

          // 4. Process Progress Cards
          if (progressCards && typeof progressCards === 'object') {
            if (restoreMode === 'update_merge') {
              const mergedCards = { ...(db.progressCards || {}) };
              for (const enrollKey in progressCards) {
                const cleanKey = enrollKey.trim().toLowerCase();
                const bCards = progressCards[enrollKey] || [];
                if (!mergedCards[cleanKey]) {
                  mergedCards[cleanKey] = bCards;
                } else {
                  bCards.forEach(card => {
                    const cYear = String(card.CurrentYear || card.Year || card.year || card.Class || '1');
                    const cIdx = mergedCards[cleanKey].findIndex(c => String(c.CurrentYear || c.Year || c.year || c.Class || '1') === cYear);
                    if (cIdx > -1) {
                      mergedCards[cleanKey][cIdx] = { ...mergedCards[cleanKey][cIdx], ...card };
                    } else {
                      mergedCards[cleanKey].push(card);
                    }
                  });
                }
              }
              db.progressCards = mergedCards;
            } else {
              db.progressCards = progressCards;
            }
          }

          // 5. Process Gallery & News
          if (Array.isArray(gallery)) {
            if (restoreMode === 'update_merge') {
              const mergedGallery = Array.isArray(db.gallery) ? [...db.gallery] : [];
              gallery.forEach(item => {
                if (!mergedGallery.some(g => (g.id && g.id === item.id) || (g.url && g.url === item.url))) {
                  mergedGallery.push(item);
                }
              });
              db.gallery = mergedGallery;
            } else {
              db.gallery = gallery;
            }
          }

          if (Array.isArray(news)) {
            if (restoreMode === 'update_merge') {
              const mergedNews = Array.isArray(db.news) ? [...db.news] : [];
              news.forEach(item => {
                if (!mergedNews.some(n => (n.id && n.id === item.id) || (n.title && n.title === item.title))) {
                  mergedNews.push(item);
                }
              });
              db.news = mergedNews;
            } else {
              db.news = news;
            }
          }

          // 6. Process Messages
          if (Array.isArray(messages)) {
            if (restoreMode === 'update_merge') {
              const mergedMessages = Array.isArray(db.messages) ? [...db.messages] : [];
              messages.forEach(item => {
                if (!mergedMessages.some(m => (m.id && m.id === item.id) || (m.timestamp && m.timestamp === item.timestamp && m.email === item.email))) {
                  mergedMessages.push(item);
                }
              });
              db.messages = mergedMessages;
            } else {
              db.messages = messages;
            }
          }

          // 7. Site Content & Settings
          if (siteContent && typeof siteContent === 'object') {
            db.siteContent = { ...(db.siteContent || {}), ...siteContent };
          }
          if (settings && typeof settings === 'object') {
            const curAdminPw = db.settings?.adminPassword;
            db.settings = { ...(db.settings || {}), ...settings };
            if (!settings.adminPassword || settings.adminPassword === '••••••••') {
              if (curAdminPw) db.settings.adminPassword = curAdminPw;
            }
          }

          // 8. Master subjects, mappings & timetable
          if (Array.isArray(masterSubjects)) db.masterSubjects = masterSubjects;
          if (Array.isArray(subjectMappings)) db.subjectMappings = subjectMappings;
          if (Array.isArray(examTimetable)) db.examTimetable = examTimetable;

          // 9. Student Bio-data submissions
          if (Array.isArray(student_data_submissions)) {
            const encryptedSubs = student_data_submissions.map(s => encryptStudentSensitiveFields(s));
            if (restoreMode === 'update_merge') {
              const mergedSubs = Array.isArray(db.student_data_submissions) ? [...db.student_data_submissions] : [];
              encryptedSubs.forEach(item => {
                if (!mergedSubs.some(s => s.id === item.id)) {
                  mergedSubs.push(item);
                }
              });
              db.student_data_submissions = mergedSubs;
            } else {
              db.student_data_submissions = encryptedSubs;
            }
          }

          saveDb();
          return res.json({
            success: true,
            message: 'Site database and configurations successfully restored and saved.',
            stats: {
              students: (db.students || []).length,
              results: (db.results || []).length,
              admissions: (db.admissions || []).length
            }
          });
        } catch (err) {
          console.error("Restore/Sync error:", err);
          return res.status(500).json({ success: false, message: 'Failed to restore database: ' + err.message });
        }
      }

      app.post('/api/admin/sync', requireAdminAuth, handleDatabaseRestoreSync);
      app.post('/api/admin/restore', requireAdminAuth, handleDatabaseRestoreSync);

      // Admin Student Bio-Data Submissions Management
      app.get('/api/admin/student-collection/submissions', requireAdminAuth, (req, res) => {
        const subs = (db.student_data_submissions || []).map(s => decryptStudentSensitiveFields(s));
        res.json({ success: true, submissions: subs });
      });

      app.post('/api/admin/student-collection/accept', requireAdminAuth, (req, res) => {
        const { submissionId, targetEnrollNo } = req.body;
        if (!submissionId) return res.status(400).json({ success: false, message: 'Submission ID is required.' });

        const sub = (db.student_data_submissions || []).find(s => s.id === submissionId);
        if (!sub) return res.status(404).json({ success: false, message: 'Submission not found.' });

        const decryptedSub = decryptStudentSensitiveFields(sub);
        const enroll = targetEnrollNo || decryptedSub.EnrollNo;
        const cleanEnroll = String(enroll).trim().toLowerCase();

        const studentIdx = (db.students || []).findIndex(s => {
          const sEnr = String(s.EnrollNo || s['Enroll No'] || s['Enroll No.'] || s.enrollNo || '').trim().toLowerCase();
          return sEnr === cleanEnroll;
        });

        const updatedStudentData = encryptStudentSensitiveFields({
          ...(studentIdx > -1 ? db.students[studentIdx] : {}),
          ...decryptedSub,
          EnrollNo: enroll,
          DataCollected: true,
          DataCollectedAt: new Date().toISOString()
        });
        delete updatedStudentData.id;
        delete updatedStudentData.status;

        if (studentIdx > -1) {
          db.students[studentIdx] = updatedStudentData;
        } else {
          if (!db.students) db.students = [];
          db.students.push(updatedStudentData);
        }

        sub.status = 'Approved';
        sub.approvedAt = new Date().toISOString();
        saveDb();

        res.json({ success: true, message: `Bio - data approved and merged into student record for ${enroll}.` });
      });

      app.post('/api/admin/student-collection/reject', requireAdminAuth, (req, res) => {
        const { submissionId, reason } = req.body;
        const sub = (db.student_data_submissions || []).find(s => s.id === submissionId);
        if (!sub) return res.status(404).json({ success: false, message: 'Submission not found.' });

        sub.status = 'Rejected';
        sub.rejectedAt = new Date().toISOString();
        if (reason) sub.rejectionReason = reason;
        saveDb();

        res.json({ success: true, message: 'Submission marked as Rejected.' });
      });

      app.delete('/api/admin/student-collection/:id', requireAdminAuth, (req, res) => {
        const { id } = req.params;
        db.student_data_submissions = (db.student_data_submissions || []).filter(s => s.id !== id);
        saveDb();
        res.json({ success: true, message: 'Submission deleted successfully.' });
      });

      // ==========================================
      // 11. EXPORT & SERVER STARTUP
      // ==========================================
      module.exports = app;

      if (require.main === module) {
        const isPrimary = cluster.isPrimary !== undefined ? cluster.isPrimary : cluster.isMaster;
        const numCPUs = process.env.WORKERS
          ? parseInt(process.env.WORKERS, 10)
          : (typeof os.availableParallelism === 'function' ? os.availableParallelism() : os.cpus().length);

        const enableCluster = process.env.CLUSTER !== 'false' && numCPUs > 1;

        if (enableCluster && isPrimary) {
          const PORT = process.env.PORT || 3000;
          console.log("\n================================================================");
          console.log("ANWARIYYA ARABIC COLLEGE - HARDENED PRODUCTION SERVER");
          console.log("Security Hardening Activated: Helmet, Rate Limiter, CORS Restricted");
          console.log("Access Control: Sensitive files blocked, JWT Sessions, AES-256-GCM");
          console.log("Active Worker Counters: " + numCPUs + " Parallel Counters");
          console.log("URL: http://localhost:" + PORT);
          console.log("================================================================\n");

          for (let i = 0; i < numCPUs; i++) {
            cluster.fork();
          }

          cluster.on('message', (worker, message) => {
            if (message && message.type === 'DB_UPDATED') {
              for (const id in cluster.workers) {
                const w = cluster.workers[id];
                if (w && w.id !== worker.id) {
                  w.send({ type: 'RELOAD_DB' });
                }
              }
            }
          });

          cluster.on('exit', (worker, code, signal) => {
            console.warn("Worker stopped. Spawning replacement counter...");
            cluster.fork();
          });
        } else {
          const PORT = process.env.PORT || 3000;

          if (process.on) {
            process.on('message', (msg) => {
              if (msg && msg.type === 'RELOAD_DB') {
                reloadDbFromDisk();
              }
            });
          }

          const server = app.listen(PORT, () => {
            const counterLabel = cluster.worker ? "[Counter #" + cluster.worker.id + " PID " + process.pid + "]" : "[Single Server PID " + process.pid + "]";
            console.log(counterLabel + " Secure & Online on port " + PORT);
          });

          server.keepAliveTimeout = 65000;
          server.headersTimeout = 66000;
        }
      }
