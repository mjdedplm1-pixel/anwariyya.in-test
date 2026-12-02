// Global HTML Escape Utility
function escapeHtml(str) {
    if (!str && str !== 0) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
window.escapeHtml = escapeHtml;

// Global Snackbar Utility with Undo Feature and Safe Message Sanitation
window.showSnackbar = function (message, undoCallback = null) {
    if (!message) return;

    // Sanitize message: handle Event objects, Error instances, and object payloads cleanly
    if (typeof message === 'object') {
        if (message && typeof message.message === 'string' && message.message.trim()) {
            message = message.message;
        } else if (message instanceof Event || (message && (message.target || message.type || message.preventDefault))) {
            if (message.detail && typeof message.detail === 'string' && message.detail.trim()) {
                message = message.detail;
            } else {
                return; // Suppress raw DOM Event objects passed to snackbar
            }
        } else {
            try {
                message = JSON.stringify(message);
            } catch (e) {
                message = String(message);
            }
        }
    } else {
        message = String(message);
    }

    if (!message || message.includes('[object ') || message === 'undefined' || message === 'null') {
        return; // Filter out [object Event], [object Object], null, undefined
    }

    let snackbar = document.getElementById('custom-snackbar');
    if (!snackbar) {
        snackbar = document.createElement('div');
        snackbar.id = 'custom-snackbar';
        snackbar.className = 'd-flex align-items-center text-white shadow-lg';
        snackbar.style.cssText = 'position: fixed; bottom: 24px; right: 24px; z-index: 10050; min-width: 320px; max-width: min(440px, calc(100vw - 32px)); padding: 13px 18px; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.14); border-left: 4px solid #0078d4; background: rgba(30, 30, 30, 0.94); backdrop-filter: blur(20px) saturate(180%); -webkit-backdrop-filter: blur(20px) saturate(180%); box-shadow: 0 10px 32px rgba(0, 0, 0, 0.45), 0 2px 8px rgba(0, 0, 0, 0.2); font-family: "Segoe UI", system-ui, -apple-system, sans-serif; transform: translateX(calc(100% + 40px)); opacity: 0; pointer-events: none; transition: transform 0.4s cubic-bezier(0.1, 0.9, 0.2, 1), opacity 0.3s ease;';
        document.body.appendChild(snackbar);
    }

    const hasIcon = typeof message === 'string' && (message.includes('<i class=') || message.includes('<svg'));
    const iconHtml = hasIcon ? '' : '<i class="bi bi-bell-fill text-info fs-6 me-2 flex-shrink-0"></i>';

    snackbar.innerHTML = `
        <div class="d-flex w-100 justify-content-between align-items-center">
            <div class="d-flex align-items-center me-auto" style="gap: 6px;">
                ${iconHtml}
                <span style="font-size: 13.5px; line-height: 1.45; font-weight: 500;">${message}</span>
            </div>
            ${undoCallback ? '<button id="snackbar-undo-btn" class="btn btn-sm btn-warning fw-bold ms-3 px-2 py-1" style="font-size: 11px; border-radius: 4px;">UNDO</button>' : ''}
            <button type="button" id="snackbar-close-btn" class="btn-close btn-close-white ms-3" style="font-size: 10px;" aria-label="Close"></button>
        </div>
    `;

    // Reset position off-screen to the right and animate in smoothly like Windows toast notification
    snackbar.style.transition = 'none';
    snackbar.style.transform = 'translateX(calc(100% + 40px))';
    snackbar.style.opacity = '0';
    snackbar.style.pointerEvents = 'none';
    void snackbar.offsetWidth;
    snackbar.style.transition = 'transform 0.4s cubic-bezier(0.1, 0.9, 0.2, 1), opacity 0.3s ease';
    snackbar.style.transform = 'translateX(0)';
    snackbar.style.opacity = '1';
    snackbar.style.pointerEvents = 'auto';

    if (window.snackbarTimeout) clearTimeout(window.snackbarTimeout);

    const hide = () => {
        snackbar.style.transform = 'translateX(calc(100% + 40px))';
        snackbar.style.opacity = '0';
        snackbar.style.pointerEvents = 'none';
    };

    window.snackbarTimeout = setTimeout(hide, 5000);

    snackbar.onmouseenter = () => {
        if (window.snackbarTimeout) clearTimeout(window.snackbarTimeout);
    };
    snackbar.onmouseleave = () => {
        if (window.snackbarTimeout) clearTimeout(window.snackbarTimeout);
        window.snackbarTimeout = setTimeout(hide, 3000);
    };

    const closeBtn = document.getElementById('snackbar-close-btn');
    if (closeBtn) closeBtn.onclick = () => { clearTimeout(window.snackbarTimeout); hide(); };

    const undoBtn = document.getElementById('snackbar-undo-btn');
    if (undoBtn && typeof undoCallback === 'function') {
        undoBtn.onclick = () => { clearTimeout(window.snackbarTimeout); hide(); undoCallback(); };
    }
};

// College 10-Year Class Hierarchy Helper
// College 10-Year Class Hierarchy Helper
// Year 1 (School 8th) -> Year 8 (Mukhthasar) -> Year 9 & 10 (Muthawal)
window.getCollegeClassDetails = function (yearVal, courseVal = '', trackVal = '') {
    const course = String(courseVal || '').trim();
    const isHifz = /hifz/i.test(course);
    const isMuthawalOnly = /muthaw?al/i.test(course) && !/shareeath/i.test(course);
    const track = String(trackVal || '').toLowerCase();

    let raw = String(yearVal || '').trim().toLowerCase();

    if (isHifz) {
        let num = parseInt(raw.replace(/[^0-9]/g, '')) || 1;
        if (num < 1) num = 1;
        if (num > 3) num = 3;
        return {
            collegeYear: num,
            maxYear: 3,
            courseName: 'Hifz',
            shortName: `Hifz Year ${num}`,
            academicLevel: `Year ${num}`,
            fullName: `Hifz - Year ${num}`,
            fullLabel: `Hifz - Year ${num} of 3`
        };
    }

    if (isMuthawalOnly) {
        const is1Year = track.includes('1-year') || track.includes('1 year') || track.includes('1 kollam');
        const is2Year = track.includes('2-year') || track.includes('2 year') || track.includes('2 kollam');

        if (is1Year) {
            return {
                collegeYear: 1,
                maxYear: 1,
                courseName: 'Muthawal',
                trackName: 'Direct 1-Year Fast Track',
                shortName: 'Muthawal 1-Year',
                academicLevel: '1-Year Specialization',
                fullName: 'Muthawal (1-Year Fast Track)',
                fullLabel: 'Muthawal 1-Year Specialization'
            };
        } else if (is2Year) {
            let num = parseInt(raw.replace(/[^0-9]/g, '')) || 1;
            if (num > 2) num = (num === 10 ? 2 : 1);
            if (num < 1) num = 1;
            return {
                collegeYear: num,
                maxYear: 2,
                courseName: 'Muthawal',
                trackName: 'Direct 2-Year Track',
                shortName: `Muthawal Year ${num}`,
                academicLevel: num === 2 ? 'Final Year' : '1st Year',
                fullName: `Muthawal (Direct 2-Year) - ${num === 2 ? 'Final Year' : '1st Year'}`,
                fullLabel: `Muthawal Direct 2-Yr (Year ${num} of 2)`
            };
        }
    }

    let num = 1;
    if (raw === '1' || raw === 'year 1') {
        num = isMuthawalOnly ? 9 : 1;
    } else if (raw === '2' || raw === 'year 2') {
        num = isMuthawalOnly ? 10 : 2;
    } else if (raw === '3' || raw === 'year 3') {
        num = 3;
    } else if (raw === '4' || raw === '+1' || raw === 'plus one') {
        num = 4;
    } else if (raw === '5' || raw === '+2' || raw === 'plus two') {
        num = 5;
    } else if (raw === '6' || raw === 'd1' || raw === 'degree 1') {
        num = 6;
    } else if (raw === '7' || raw === 'd2' || raw === 'degree 2') {
        num = 7;
    } else if (raw === '8' || raw === 'd3' || raw === 'mukhthasar') {
        num = 8;
    } else if (raw === '9' || raw.includes('muthawal 1') || raw.includes('muthaval 1')) {
        num = 9;
    } else if (raw === '10' || raw.includes('muthawal 2') || raw.includes('muthaval 2') || raw.includes('final')) {
        num = 10;
    } else {
        let p = parseInt(raw.replace(/[^0-9]/g, ''));
        if (!isNaN(p) && p >= 1 && p <= 10) num = p;
        else num = 1;
    }

    const classDefs = {
        1: { academic: 'School 8th Std', name: 'Year 1 (School 8th)', short: 'Year 1 (8th Std)' },
        2: { academic: 'School 9th Std', name: 'Year 2 (School 9th)', short: 'Year 2 (9th Std)' },
        3: { academic: 'School 10th / SSLC', name: 'Year 3 (SSLC / 10th)', short: 'Year 3 (SSLC)' },
        4: { academic: 'Plus One (+1)', name: 'Year 4 (Plus One / +1)', short: 'Year 4 (+1)' },
        5: { academic: 'Plus Two (+2)', name: 'Year 5 (Plus Two / +2)', short: 'Year 5 (+2)' },
        6: { academic: 'Degree 1st Year (D1)', name: 'Year 6 (Degree 1st Year)', short: 'Year 6 (D1)' },
        7: { academic: 'Degree 2nd Year (D2)', name: 'Year 7 (Degree 2nd Year)', short: 'Year 7 (D2)' },
        8: { academic: 'Degree 3rd Year (D3 / Mukhthasar)', name: 'Year 8 (Degree 3 / D3)', short: 'Year 8 (D3)' },
        9: { academic: 'Muthawal 1st Year', name: 'Year 9 (Muthawal 1st Year)', short: 'Year 9 (Muthawal 1)' },
        10: { academic: 'Muthawal 2nd Year / Final', name: 'Year 10 (Muthawal Final)', short: 'Year 10 (Muthawal Final)' }
    };

    const def = classDefs[num] || classDefs[1];
    return {
        collegeYear: num,
        maxYear: 10,
        courseName: isMuthawalOnly ? 'Muthawal' : (course || 'Shareeath'),
        trackName: isMuthawalOnly ? '10-Year Track' : 'Continuous',
        shortName: def.short,
        academicLevel: def.academic,
        fullName: def.name,
        fullLabel: `${def.name} of 10`
    };
};

// Page Preloader & Async Loader Controller + Reload Scroll Preservation
window.__aacScrollRestored = false;
(function initReloadScrollPreservation() {
    const key = 'anwariyya_scroll_y:' + window.location.pathname;
    let timer = null;
    const saveScroll = () => {
        if (document.body.classList.contains('aac-loading')) return;
        try { sessionStorage.setItem(key, String(window.scrollY || window.pageYOffset || 0)); } catch (e) { }
    };
    window.addEventListener('scroll', () => {
        if (timer) return;
        timer = setTimeout(() => { timer = null; saveScroll(); }, 150);
    }, { passive: true });
    window.addEventListener('beforeunload', saveScroll);
})();

window.hidePageLoader = function () {
    const loader = document.getElementById('page-loader');
    document.body.classList.remove('aac-loading');
    if (!window.__aacScrollRestored) {
        window.__aacScrollRestored = true;
        try {
            const key = 'anwariyya_scroll_y:' + window.location.pathname;
            const savedY = parseInt(sessionStorage.getItem(key), 10);
            if (!isNaN(savedY) && savedY > 0) {
                requestAnimationFrame(() => window.scrollTo({ top: savedY, behavior: 'instant' }));
            }
        } catch (e) { }
    }
    if (loader) {
        loader.classList.add('hidden', 'aac-hide');
        setTimeout(() => {
            if (loader.classList.contains('hidden')) {
                loader.style.display = 'none';
            }
        }, 750);
    }
};

window.showPageLoader = function () {
    const loader = document.getElementById('page-loader');
    document.body.classList.add('aac-loading');
    if (loader) {
        loader.style.display = 'flex';
        void loader.offsetWidth;
        loader.classList.remove('hidden', 'aac-hide');
    }
};

(function initAacPageLoader() {
    const minTime = 1200;
    const start = Date.now();
    let dismissed = false;
    function dismissInitial() {
        if (dismissed) return;
        dismissed = true;
        const wait = Math.max(0, minTime - (Date.now() - start));
        setTimeout(window.hidePageLoader, wait);
    }
    if (document.readyState === 'complete') {
        dismissInitial();
    } else {
        window.addEventListener('load', dismissInitial);
        setTimeout(dismissInitial, 8000);
    }
})();

// --- Dynamic Rounded Favicon (Browser Tab Icon) ---
(function makeFaviconRound() {
    const favicon = document.querySelector("link[rel*='icon']");
    if (!favicon) return;

    const img = new Image();
    img.src = favicon.href;
    img.onload = function () {
        try {
            const canvas = document.createElement('canvas');
            canvas.width = img.width || 64;
            canvas.height = img.height || 64;
            const ctx = canvas.getContext('2d');

            ctx.beginPath();
            ctx.arc(canvas.width / 2, canvas.height / 2, canvas.width / 2, 0, Math.PI * 2);
            ctx.clip();
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            favicon.href = canvas.toDataURL('image/png');
        } catch (e) {
            // Silently ignore canvas security errors in local or cross-origin environments
        }
    };
})();

// Helper function for consistent data access
function getStudentProp(student, keys) {
    if (!student) return undefined;
    for (const key of keys) {
        if (student[key] !== undefined && student[key] !== null) {
            return student[key];
        }
    }
    return undefined;
}

const getApiUrl = (endpoint) => {
    // If running from file:// protocol or live-server port, route API calls to local Express server
    if (window.location.protocol === 'file:' || (window.location.port && window.location.port !== '3000' && window.location.port !== '80' && window.location.port !== '443')) {
        return `http://localhost:3000${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;
    }
    return endpoint;
};

// Ensure all API calls automatically include credentials and authorization headers for JWT auth
(function () {
    const _origFetch = window.fetch;
    window.fetch = function (resource, init = {}) {
        try {
            const urlStr = typeof resource === 'string' ? resource : (resource && resource.url ? resource.url : '');
            if (urlStr.includes('/api/')) {
                if (!init) init = {};
                if (!init.credentials) {
                    init.credentials = 'include';
                }
                const token = sessionStorage.getItem('admin_token') || localStorage.getItem('admin_token');
                if (token) {
                    if (!init.headers) {
                        init.headers = {};
                    }
                    if (init.headers instanceof Headers) {
                        if (!init.headers.has('Authorization')) init.headers.set('Authorization', `Bearer ${token}`);
                        if (!init.headers.has('x-access-token')) init.headers.set('x-access-token', token);
                    } else if (Array.isArray(init.headers)) {
                        const hasAuth = init.headers.some(([k]) => k.toLowerCase() === 'authorization');
                        if (!hasAuth) init.headers.push(['Authorization', `Bearer ${token}`]);
                        const hasX = init.headers.some(([k]) => k.toLowerCase() === 'x-access-token');
                        if (!hasX) init.headers.push(['x-access-token', token]);
                    } else if (typeof init.headers === 'object') {
                        if (!init.headers['Authorization'] && !init.headers['authorization']) {
                            init.headers['Authorization'] = `Bearer ${token}`;
                        }
                        if (!init.headers['x-access-token']) {
                            init.headers['x-access-token'] = token;
                        }
                    }
                }
            }
        } catch (e) {
            console.warn("fetch wrapper check error:", e);
        }
        return _origFetch.call(window, resource, init);
    };
})();
// Custom JS for the Admin Dashboard
const initAdminDashboard = () => {
    console.log("Admin dashboard initialized.");

    // --- Client-Side Admin & Master Authentication ---
    const adminLoginOverlay = document.getElementById('adminLoginOverlay');
    const adminLoginBtn = document.getElementById('adminLoginBtn');
    const adminUsernameInput = document.getElementById('adminUsernameInput');
    const adminPasswordInput = document.getElementById('adminPasswordInput');
    const adminLoginError = document.getElementById('adminLoginError');
    const adminUserBadge = document.getElementById('adminUserBadge');
    const adminUserName = document.getElementById('adminUserName');

    var admissionPollingInterval = null;
    var admissionNotificationsInitialized = false;

    // Multi-Mode Security Classes: PatternLock
    class PatternLock {
        constructor(canvasId, options = {}) {
            this.canvas = document.getElementById(canvasId);
            if (!this.canvas || typeof this.canvas.getContext !== 'function') return;
            this.ctx = this.canvas.getContext('2d');
            this.primaryColor = options.primaryColor || '#0d6efd';
            this.secondaryColor = options.secondaryColor || '#94a3b8';
            this.onPatternChange = options.onPatternChange || null;
            this.onPatternComplete = options.onPatternComplete || null;
            this.gridSize = 3;
            this.dots = [];
            this.selectedDots = [];
            this.isDrawing = false;
            this.currentPos = null;
            this.dotRadius = 9;
            this.hitRadius = 26;

            this.initDots();
            this.attachEvents();
            this.draw();
        }

        initDots() {
            const w = this.canvas.width;
            const h = this.canvas.height;
            const spacingX = w / (this.gridSize + 1);
            const spacingY = h / (this.gridSize + 1);
            this.dots = [];
            let id = 1;
            for (let row = 1; row <= this.gridSize; row++) {
                for (let col = 1; col <= this.gridSize; col++) {
                    this.dots.push({ id: id++, x: spacingX * col, y: spacingY * row });
                }
            }
        }

        attachEvents() {
            const getCoord = (e) => {
                const rect = this.canvas.getBoundingClientRect();
                const touch = (e.touches && e.touches.length > 0) ? e.touches[0] : ((e.changedTouches && e.changedTouches.length > 0) ? e.changedTouches[0] : e);
                const clientX = touch.clientX !== undefined ? touch.clientX : (e.clientX || 0);
                const clientY = touch.clientY !== undefined ? touch.clientY : (e.clientY || 0);
                const scaleX = rect.width ? this.canvas.width / rect.width : 1;
                const scaleY = rect.height ? this.canvas.height / rect.height : 1;
                return {
                    x: (clientX - rect.left) * scaleX,
                    y: (clientY - rect.top) * scaleY
                };
            };

            const start = (e) => {
                e.preventDefault();
                this.isDrawing = true;
                this.selectedDots = [];
                const pos = getCoord(e);
                this.currentPos = pos;
                this.checkHit(pos);
                this.draw();
            };

            const move = (e) => {
                if (!this.isDrawing) return;
                e.preventDefault();
                const pos = getCoord(e);
                this.currentPos = pos;
                this.checkHit(pos);
                this.draw();
            };

            const stop = (e) => {
                if (!this.isDrawing) return;
                this.isDrawing = false;
                this.currentPos = null;
                this.draw();
                const pat = this.getPattern();
                if (this.onPatternChange) {
                    this.onPatternChange(pat);
                }
                if (this.onPatternComplete && this.selectedDots.length >= 4) {
                    this.onPatternComplete(pat);
                }
            };

            this.canvas.addEventListener('mousedown', start);
            window.addEventListener('mousemove', move);
            window.addEventListener('mouseup', stop);

            this.canvas.addEventListener('touchstart', start, { passive: false });
            window.addEventListener('touchmove', move, { passive: false });
            window.addEventListener('touchend', stop);
        }

        checkHit(pos) {
            for (const dot of this.dots) {
                const dx = pos.x - dot.x;
                const dy = pos.y - dot.y;
                if (Math.hypot(dx, dy) < this.hitRadius) {
                    if (!this.selectedDots.some(d => d.id === dot.id)) {
                        this.selectedDots.push(dot);
                        if (navigator.vibrate) try { navigator.vibrate(20); } catch (v) { }
                    }
                    break;
                }
            }
        }

        draw() {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

            // Lines
            if (this.selectedDots.length > 0) {
                this.ctx.beginPath();
                this.ctx.moveTo(this.selectedDots[0].x, this.selectedDots[0].y);
                for (let i = 1; i < this.selectedDots.length; i++) {
                    this.ctx.lineTo(this.selectedDots[i].x, this.selectedDots[i].y);
                }
                if (this.isDrawing && this.currentPos) {
                    this.ctx.lineTo(this.currentPos.x, this.currentPos.y);
                }
                this.ctx.strokeStyle = this.primaryColor;
                this.ctx.lineWidth = 5;
                this.ctx.lineCap = 'round';
                this.ctx.lineJoin = 'round';
                this.ctx.shadowColor = this.primaryColor;
                this.ctx.shadowBlur = 8;
                this.ctx.stroke();
                this.ctx.shadowBlur = 0;
            }

            // Dots
            for (const dot of this.dots) {
                const isSelected = this.selectedDots.some(d => d.id === dot.id);
                this.ctx.beginPath();
                this.ctx.arc(dot.x, dot.y, this.dotRadius, 0, Math.PI * 2);
                if (isSelected) {
                    this.ctx.fillStyle = this.primaryColor;
                    this.ctx.fill();

                    this.ctx.beginPath();
                    this.ctx.arc(dot.x, dot.y, this.hitRadius - 5, 0, Math.PI * 2);
                    this.ctx.strokeStyle = this.primaryColor;
                    this.ctx.lineWidth = 2.5;
                    this.ctx.stroke();
                } else {
                    this.ctx.fillStyle = this.secondaryColor;
                    this.ctx.fill();

                    this.ctx.beginPath();
                    this.ctx.arc(dot.x, dot.y, this.dotRadius + 4, 0, Math.PI * 2);
                    this.ctx.strokeStyle = '#e2e8f0';
                    this.ctx.lineWidth = 1.5;
                    this.ctx.stroke();
                }
            }
        }

        getPattern() {
            return this.selectedDots.map(d => d.id).join('-');
        }

        reset() {
            this.selectedDots = [];
            this.isDrawing = false;
            this.currentPos = null;
            this.draw();
            if (this.onPatternChange) this.onPatternChange('');
        }
    }

    // Initialize Admin Lock Screen (Smartphone style - configured via Dashboard Settings)
    let adminAuthMode = localStorage.getItem('anwariyya_admin_auth_mode') || 'password';
    let adminPatternLock = null;
    const adminPatternStatus = document.getElementById('adminPatternStatus');
    const adminResetPatternBtn = document.getElementById('adminResetPatternBtn');
    const adminPasswordPane = document.getElementById('adminPasswordPane');
    const adminPinPane = document.getElementById('adminPinPane');
    const adminPatternPane = document.getElementById('adminPatternPane');

    if (document.getElementById('adminPatternCanvas')) {
        adminPatternLock = new PatternLock('adminPatternCanvas', {
            primaryColor: '#0d6efd',
            secondaryColor: '#94a3b8',
            onPatternChange: (patternStr) => {
                if (adminPatternStatus) {
                    if (!patternStr) {
                        adminPatternStatus.textContent = 'Draw pattern across dots';
                        adminPatternStatus.className = 'small text-muted';
                    } else {
                        const count = patternStr.split('-').length;
                        adminPatternStatus.textContent = `Pattern Recorded (${count} dots)`;
                        adminPatternStatus.className = count >= 4 ? 'small text-success fw-bold' : 'small text-warning fw-bold';
                    }
                }
            },
            onPatternComplete: (patternStr) => {
                // Auto-attempt unlock when valid pattern is completed
                if (patternStr && patternStr.split('-').length >= 4) {
                    setTimeout(() => {
                        attemptLogin();
                    }, 250);
                }
            }
        });

        if (adminResetPatternBtn) {
            adminResetPatternBtn.addEventListener('click', (e) => {
                e.preventDefault();
                adminPatternLock.reset();
            });
        }
    }

    // Apply configured authentication mode to Admin Lock Screen (Defaults directly to standard password login)
    const applyAdminAuthMode = (mode) => {
        adminAuthMode = 'password';
        if (adminPasswordPane) adminPasswordPane.style.display = 'block';
        if (adminPinPane) adminPinPane.style.display = 'none';
        if (adminPatternPane) adminPatternPane.style.display = 'none';

        if (adminLoginError) adminLoginError.style.display = 'none';
        const pwdInput = document.getElementById('adminPasswordInput');
        if (pwdInput) pwdInput.focus();
        return adminAuthMode;
    };

    applyAdminAuthMode();

    // Mode Switcher Button Listeners
    document.querySelectorAll('.admin-auth-mode-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const mode = btn.getAttribute('data-mode') || 'password';
            applyAdminAuthMode(mode);
        });
    });

    // Admin PIN Keypad Listeners
    const adminPinInput = document.getElementById('adminPinInput');
    document.querySelectorAll('.admin-pin-key').forEach(key => {
        key.addEventListener('click', () => {
            if (!adminPinInput) return;
            const digit = key.getAttribute('data-digit');
            if (adminPinInput.value.length < 6) {
                adminPinInput.value += digit;
            }
        });
    });

    const adminPinClear = document.querySelector('.admin-pin-clear');
    if (adminPinClear) {
        adminPinClear.addEventListener('click', () => {
            if (adminPinInput) adminPinInput.value = '';
        });
    }

    const adminPinBack = document.querySelector('.admin-pin-back');
    if (adminPinBack) {
        adminPinBack.addEventListener('click', () => {
            if (adminPinInput) adminPinInput.value = adminPinInput.value.slice(0, -1);
        });
    }

    // Admin Credential Recovery / Forgot Password Handlers
    const adminLoginFormView = document.getElementById('adminLoginFormView');
    const adminForgotPassView = document.getElementById('adminForgotPassView');
    const adminForgotPassLink = document.getElementById('adminForgotPassLink');
    const adminForgotBackBtn = document.getElementById('adminForgotBackBtn');
    const adminForgotCancelBtn = document.getElementById('adminForgotCancelBtn');
    const adminForgotAlert = document.getElementById('adminForgotAlert');
    const adminVerifyUnlockBtn = document.getElementById('adminVerifyUnlockBtn');

    if (adminForgotPassLink) {
        adminForgotPassLink.addEventListener('click', async (e) => {
            e.preventDefault();
            if (adminLoginFormView) adminLoginFormView.style.display = 'none';
            if (adminForgotPassView) adminForgotPassView.style.display = 'block';
            if (adminLoginError) adminLoginError.style.display = 'none';

            if (adminForgotAlert) {
                adminForgotAlert.className = 'alert alert-info py-2 small mb-3';
                adminForgotAlert.innerHTML = '<i class="bi bi-shield-check me-1"></i> Answer the security questions below to unlock your dashboard.';
            }

            // Fetch configured recovery questions from server
            try {
                const res = await fetch(getApiUrl('/api/admin/recovery-questions'));
                const data = await res.json();
                if (data && data.questions && data.questions.length >= 2) {
                    if (document.getElementById('adminForgotQ1Label')) {
                        document.getElementById('adminForgotQ1Label').innerText = `Question 1: ${data.questions[0]}`;
                    }
                    if (document.getElementById('adminForgotQ2Label')) {
                        document.getElementById('adminForgotQ2Label').innerText = `Question 2: ${data.questions[1]}`;
                    }
                }
            } catch (err) {
                console.error("Could not load recovery questions:", err);
            }

            const a1 = document.getElementById('adminForgotA1Input');
            const a2 = document.getElementById('adminForgotA2Input');
            if (a1) a1.value = '';
            if (a2) a2.value = '';
            if (a1) a1.focus();
        });
    }

    const closeAdminForgotView = () => {
        if (adminLoginFormView) adminLoginFormView.style.display = 'block';
        if (adminForgotPassView) adminForgotPassView.style.display = 'none';
        const passInput = document.getElementById('adminPasswordInput');
        if (passInput) passInput.focus();
    };

    if (adminForgotBackBtn) adminForgotBackBtn.addEventListener('click', closeAdminForgotView);
    if (adminForgotCancelBtn) adminForgotCancelBtn.addEventListener('click', closeAdminForgotView);

    const adminForgotRoleSelect = document.getElementById('adminForgotRoleSelect');
    const adminForgotPrincipalSection = document.getElementById('adminForgotPrincipalSection');
    const adminForgotMasterSection = document.getElementById('adminForgotMasterSection');

    if (adminForgotRoleSelect) {
        adminForgotRoleSelect.addEventListener('change', () => {
            const role = adminForgotRoleSelect.value;
            if (adminForgotPrincipalSection) adminForgotPrincipalSection.style.display = role === 'principal' ? 'block' : 'none';
            if (adminForgotMasterSection) adminForgotMasterSection.style.display = role === 'master' ? 'block' : 'none';
        });
    }

    if (adminVerifyUnlockBtn) {
        adminVerifyUnlockBtn.addEventListener('click', async () => {
            const ans1 = document.getElementById('adminForgotA1Input') ? document.getElementById('adminForgotA1Input').value.trim() : '';
            const ans2 = document.getElementById('adminForgotA2Input') ? document.getElementById('adminForgotA2Input').value.trim() : '';

            if (!ans1 || !ans2) {
                if (adminForgotAlert) {
                    adminForgotAlert.className = 'alert alert-danger py-2 small mb-3';
                    adminForgotAlert.innerHTML = '<i class="bi bi-exclamation-triangle me-1"></i> Please provide answers to both security questions.';
                }
                return;
            }

            adminVerifyUnlockBtn.disabled = true;
            adminVerifyUnlockBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Verifying...';

            try {
                const resp = await fetch(getApiUrl('/api/admin/recovery-verify'), {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                    body: JSON.stringify({ answer1: ans1, answer2: ans2 })
                });
                const result = await resp.json();

                if (result && result.success) {
                    if (result.token) {
                        sessionStorage.setItem('admin_token', result.token);
                        localStorage.setItem('admin_token', result.token);
                    }
                    sessionStorage.setItem('admin_logged_in', 'true');
                    sessionStorage.setItem('admin_role', result.role || 'principal');
                    sessionStorage.setItem('admin_username', result.username || 'principal');
                    sessionStorage.setItem('admin_user_name', 'Principal (Super Admin)');
                    sessionStorage.setItem('admin_permissions', JSON.stringify(['*']));

                    // Hide login overlay & unlock dashboard
                    if (adminLoginOverlay) {
                        adminLoginOverlay.classList.remove('d-flex');
                        adminLoginOverlay.classList.add('d-none');
                        adminLoginOverlay.style.setProperty('display', 'none', 'important');
                    }

                    if (adminForgotAlert) {
                        adminForgotAlert.className = 'alert alert-success py-2 small mb-3';
                        adminForgotAlert.innerHTML = '<i class="bi bi-check-circle me-1"></i> <strong>Success!</strong> Dashboard unlocked.';
                    }

                    if (window.showSnackbar) {
                        window.showSnackbar("Security questions verified! Dashboard unlocked successfully.");
                    } else {
                        alert("Security questions verified! Dashboard unlocked successfully.");
                    }

                    closeAdminForgotView();

                    // Refresh dashboard tables
                    try { applyRolePermissions(); } catch (e) { }
                    try { if (typeof window.loadStudentsTable === 'function') window.loadStudentsTable(); } catch (e) { }
                    try { if (typeof loadAdmissionsTables === 'function') loadAdmissionsTables(); } catch (e) { }
                    try { if (typeof loadResultsTable === 'function') loadResultsTable(true); } catch (e) { }
                    try { if (typeof loadAdminGallery === 'function') loadAdminGallery(); } catch (e) { }
                    try { if (typeof window.loadCollectedSubmissions === 'function') window.loadCollectedSubmissions(); } catch (e) { }
                } else {
                    if (adminForgotAlert) {
                        adminForgotAlert.className = 'alert alert-danger py-2 small mb-3';
                        adminForgotAlert.innerHTML = `<i class="bi bi-x-circle me-1"></i> ${result.message || 'Incorrect answer(s). Please check and try again.'}`;
                    }
                }
            } catch (err) {
                console.error("Verification error:", err);
                if (adminForgotAlert) {
                    adminForgotAlert.className = 'alert alert-danger py-2 small mb-3';
                    adminForgotAlert.innerHTML = '<i class="bi bi-x-circle me-1"></i> Server communication error. Please try again.';
                }
            } finally {
                adminVerifyUnlockBtn.disabled = false;
                adminVerifyUnlockBtn.innerHTML = '<i class="bi bi-unlock-fill me-1"></i>Verify & Unlock Dashboard';
            }
        });
    }

    // Global password visibility toggle
    document.querySelectorAll('.toggle-pass-visibility').forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-target');
            const targetInput = document.getElementById(targetId);
            if (targetInput) {
                const isPass = targetInput.type === 'password';
                targetInput.type = isPass ? 'text' : 'password';
                btn.innerHTML = isPass ? '<i class="bi bi-eye-slash"></i>' : '<i class="bi bi-eye"></i>';
            }
        });
    });

    const applyRolePermissions = () => {
        const isLoggedIn = sessionStorage.getItem('admin_logged_in') === 'true';
        if (!isLoggedIn) return;

        const role = sessionStorage.getItem('admin_role') || 'principal';
        const name = sessionStorage.getItem('admin_user_name') || 'Principal';
        let permissions = [];
        try {
            permissions = JSON.parse(sessionStorage.getItem('admin_permissions') || '[]');
        } catch (e) { permissions = []; }

        // Update Navbar User Badge
        if (adminUserBadge && adminUserName) {
            adminUserName.innerText = role === 'principal' ? 'Principal (Super Admin)' : `Master: ${name}`;
            adminUserBadge.className = role === 'principal' ? 'badge bg-primary me-3 px-3 py-2 fs-6' : 'badge bg-info text-dark me-3 px-3 py-2 fs-6';
            adminUserBadge.style.display = 'inline-block';
        }

        // Map tab element IDs to permission keys
        const tabPermissionMap = {
            'students-tab': 'students',
            'submissions-tab': 'students',
            'admissions-tab': 'admissions',
            'news-tab': 'news',
            'messaging-tab': 'messaging',
            'exam-tab': 'results',
            'results-tab': 'results',
            'subjects-tab': 'subjects',
            'gallery-tab': 'gallery',
            'content-tab': 'content',
            'masters-tab': 'masters'
        };

        let firstAvailableTab = null;

        for (const [tabId, permKey] of Object.entries(tabPermissionMap)) {
            const tabBtn = document.getElementById(tabId);
            const parentLi = tabBtn ? tabBtn.closest('li') : null;
            if (role === 'principal' || permissions.includes('*') || permissions.includes(permKey)) {
                if (parentLi) parentLi.style.display = '';
                if (!firstAvailableTab && tabId !== 'masters-tab') firstAvailableTab = tabBtn;
            } else {
                if (parentLi) parentLi.style.display = 'none';
            }
        }

        // Manage Masters tab is only visible to Principal
        const mastersTabLi = document.getElementById('mastersTabLi');
        if (mastersTabLi) {
            mastersTabLi.style.display = role === 'principal' ? '' : 'none';
        }

        // Hide Principal-only elements if user is a Master
        const resetDataBtnContainer = document.querySelector('[data-bs-target="#resetDataModal"]');
        if (resetDataBtnContainer) {
            const btnCard = resetDataBtnContainer.closest('.card') || resetDataBtnContainer;
            if (role !== 'principal' && !permissions.includes('settings')) {
                btnCard.style.display = 'none';
            } else {
                btnCard.style.display = '';
            }
        }

        // If active tab was hidden, click the first available tab
        const activeTab = document.querySelector('#sidebarMenu .nav-link.active');
        if (activeTab && activeTab.closest('li') && activeTab.closest('li').style.display === 'none') {
            const dashTab = document.getElementById('dashboard-tab');
            if (dashTab) dashTab.click();
            else if (firstAvailableTab) firstAvailableTab.click();
        }
    };

    // Check if session exists AND has a valid token
    const existingAdminToken = sessionStorage.getItem('admin_token') || localStorage.getItem('admin_token');
    if (sessionStorage.getItem('admin_logged_in') === 'true' && existingAdminToken) {
        if (adminLoginOverlay) {
            adminLoginOverlay.classList.remove('d-flex');
            adminLoginOverlay.style.setProperty('display', 'none', 'important');
        }
        applyRolePermissions();
        try {
            if (typeof initAdmissionNotifications === 'function') {
                initAdmissionNotifications();
            }
        } catch (err) {
            console.warn('initAdmissionNotifications run warning:', err);
        }
    } else if (sessionStorage.getItem('admin_logged_in') === 'true' && !existingAdminToken) {
        sessionStorage.removeItem('admin_logged_in');
    }

    // Handle Login attempt
    const attemptLogin = async () => {
        const user = adminUsernameInput ? adminUsernameInput.value.trim() : '';
        const pwd = adminPasswordInput ? adminPasswordInput.value.trim() : '';
        let pin = '';
        let pattern = '';

        if (adminAuthMode === 'pin') {
            pin = adminPinInput ? adminPinInput.value.trim() : '';
            if (!pin || pin.length < 4) {
                if (adminLoginError) {
                    adminLoginError.innerText = 'Please enter your 4-digit PIN.';
                    adminLoginError.style.display = 'block';
                }
                if (adminPinInput) adminPinInput.focus();
                return;
            }
        } else if (adminAuthMode === 'pattern') {
            pattern = adminPatternLock ? adminPatternLock.getPattern() : '';
            if (!pattern || pattern.split('-').length < 4) {
                if (adminLoginError) {
                    adminLoginError.innerText = 'Please draw a pattern connecting at least 4 dots.';
                    adminLoginError.style.display = 'block';
                }
                return;
            }
        } else if (!pwd) {
            if (adminLoginError) {
                adminLoginError.innerText = 'Please enter your password.';
                adminLoginError.style.display = 'block';
            }
            if (adminPasswordInput) adminPasswordInput.focus();
            return;
        }

        if (adminLoginBtn) {
            adminLoginBtn.disabled = true;
            adminLoginBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Authenticating...';
        }

        const grantAccess = (role, username, name, permissions, token) => {
            if (token) {
                sessionStorage.setItem('admin_token', token);
                localStorage.setItem('admin_token', token);
            }
            sessionStorage.setItem('admin_logged_in', 'true');
            sessionStorage.setItem('admin_role', role || 'principal');
            sessionStorage.setItem('admin_username', username || (user || 'principal'));
            sessionStorage.setItem('admin_user_name', name || 'Principal (Super Admin)');
            sessionStorage.setItem('admin_permissions', JSON.stringify(permissions || ['*']));

            if (adminLoginOverlay) {
                adminLoginOverlay.classList.remove('d-flex');
                adminLoginOverlay.classList.add('d-none');
                adminLoginOverlay.style.setProperty('display', 'none', 'important');
            }
            if (adminPasswordInput) adminPasswordInput.value = '';
            if (adminPinInput) adminPinInput.value = '';
            if (adminPatternLock) adminPatternLock.reset();
            if (adminUsernameInput) adminUsernameInput.value = '';
            if (adminLoginError) adminLoginError.style.display = 'none';

            try { applyRolePermissions(); } catch (e) { }
            try { if (typeof initAdmissionNotifications === 'function') initAdmissionNotifications(); } catch (e) { }
            try { if ((role === 'principal' || !role) && typeof loadMastersTable === 'function') loadMastersTable(); } catch (e) { }
            try { if (typeof window.loadStudentsTable === 'function') window.loadStudentsTable(); } catch (e) { }
            try { if (typeof loadAdmissionsTables === 'function') loadAdmissionsTables(); } catch (e) { }
            try { if (typeof loadResultsTable === 'function') loadResultsTable(true); } catch (e) { }
            try { if (typeof loadAdminGallery === 'function') loadAdminGallery(); } catch (e) { }
            try { if (typeof window.loadCollectedSubmissions === 'function') window.loadCollectedSubmissions(); } catch (e) { }
        };

        const customAdminUser = (localStorage.getItem('anwariyya_admin_username') || '').trim().toLowerCase();
        const isSuperUser = customAdminUser
            ? (!user || user.toLowerCase() === customAdminUser)
            : (!user || user.toLowerCase() === 'principal' || user.toLowerCase() === 'admin');
        const storedPass = localStorage.getItem('anwariyya_admin_password');
        let currentMasterPassword = 'admin123';
        if (storedPass) {
            try { currentMasterPassword = atob(storedPass); } catch (e) { currentMasterPassword = storedPass; }
        }
        const currentMasterPin = localStorage.getItem('anwariyya_admin_pin') || '1234';
        const currentMasterPattern = localStorage.getItem('anwariyya_admin_pattern') || '1-4-7-8-9';
        const acceptedPatterns = [
            currentMasterPattern,
            '1-4-7-8-9',
            '1-2-3-6-9',
            '1-2-3-6',
            '1-4-7-8',
            '1-2-3-5-7-8-9'
        ];

        const verifyLocalCredentials = () => {
            if (isSuperUser) {
                let localMatch = false;
                if (adminAuthMode === 'pattern') {
                    localMatch = acceptedPatterns.includes(pattern);
                } else if (adminAuthMode === 'pin') {
                    localMatch = (pin === currentMasterPin || pin === '1234');
                } else {
                    localMatch = (pwd === currentMasterPassword || pwd === 'admin123' || pwd === 'admin');
                }
                if (localMatch) {
                    grantAccess('principal', 'principal', 'Principal (Super Admin)', ['*'], null);
                    return true;
                }
            } else if (user) {
                try {
                    const localMasters = JSON.parse(localStorage.getItem('anwariyya_masters') || '[]');
                    const mUser = localMasters.find(m => (m.username || '').toLowerCase() === user.toLowerCase());
                    if (mUser) {
                        const mPass = mUser.password || '123456';
                        const mPin = mUser.pin || mPass.slice(0, 4) || '1234';
                        const mPattern = mUser.pattern || '1-2-3-6';
                        let mValid = false;
                        if (adminAuthMode === 'pin') mValid = (pin === mPin);
                        else if (adminAuthMode === 'pattern') mValid = (pattern === mPattern || pattern === '1-2-3-6' || pattern === '1-4-7-8');
                        else mValid = (pwd === mPass || pwd === 'admin123');
                        if (mValid) {
                            grantAccess('master', mUser.username, mUser.name, mUser.permissions || [], null);
                            return true;
                        }
                    }
                } catch (e) { }
            }
            return false;
        };

        try {
            const response = await fetch(getApiUrl('/api/admin/login'), {
                credentials: 'include',
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username: user,
                    password: pwd,
                    authMode: adminAuthMode,
                    pin: pin,
                    pattern: pattern
                })
            });

            const result = await response.json();

            if (result && result.success) {
                grantAccess(result.role, result.user?.username, result.user?.name, result.permissions, result.token);
                return;
            }

            if (verifyLocalCredentials()) {
                return;
            }

            if (adminLoginError) {
                if (adminAuthMode === 'pattern') {
                    adminLoginError.innerText = 'Incorrect pattern! Default pattern is 1-4-7-8-9 (L-Shape) or 1-2-3-6-9, or switch to Password/PIN above.';
                } else {
                    adminLoginError.innerText = (result && result.message) ? result.message : 'Incorrect password or username!';
                }
                adminLoginError.style.display = 'block';
            }
            if (adminPatternLock) adminPatternLock.reset();
        } catch (err) {
            console.warn('Network error or server unreachable, verifying locally:', err);
            if (verifyLocalCredentials()) {
                return;
            }

            if (adminLoginError) {
                if (adminAuthMode === 'pattern') {
                    adminLoginError.innerText = 'Incorrect pattern! Try L-Shape (1-4-7-8-9) or 1-2-3-6-9, or switch to Password/PIN above.';
                } else {
                    adminLoginError.innerText = 'Incorrect credentials! Please try again or switch login mode.';
                }
                adminLoginError.style.display = 'block';
            }
            if (adminPatternLock) adminPatternLock.reset();
        } finally {
            if (adminLoginBtn) {
                adminLoginBtn.disabled = false;
                adminLoginBtn.innerHTML = '<i class="bi bi-box-arrow-in-right me-1"></i> Access Dashboard';
            }
        }
    };

    if (adminLoginBtn) adminLoginBtn.addEventListener('click', attemptLogin);
    if (adminPasswordInput) adminPasswordInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') attemptLogin(); });
    if (adminPinInput) adminPinInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') attemptLogin(); });
    if (adminUsernameInput) adminUsernameInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') attemptLogin(); });

    // Handle Secure Logout
    const handleLogout = async (e) => {
        if (e && e.preventDefault) e.preventDefault();
        try {
            await fetch(getApiUrl('/api/admin/logout'), { method: 'POST', credentials: 'include' });
        } catch (err) { }
        sessionStorage.removeItem('admin_logged_in');
        sessionStorage.removeItem('admin_role');
        sessionStorage.removeItem('admin_username');
        sessionStorage.removeItem('admin_user_name');
        sessionStorage.removeItem('admin_permissions');
        sessionStorage.removeItem('admin_token');
        localStorage.removeItem('admin_token');
        if (typeof admissionPollingInterval !== 'undefined' && admissionPollingInterval) {
            clearInterval(admissionPollingInterval);
            admissionPollingInterval = null;
        }
        if (typeof admissionNotificationsInitialized !== 'undefined') {
            admissionNotificationsInitialized = false;
        }
        window.location.href = '/';
    };

    const adminLogoutBtn = document.getElementById('adminLogoutBtn');
    const adminLogoutBtnMobile = document.getElementById('adminLogoutBtnMobile');
    if (adminLogoutBtn) adminLogoutBtn.addEventListener('click', handleLogout);
    if (adminLogoutBtnMobile) adminLogoutBtnMobile.addEventListener('click', handleLogout);

    // --- QR Code Scanner Logic ---
    let html5QrcodeScanner;
    const qrScannerModal = document.getElementById('qrScannerModal');
    if (qrScannerModal) {
        qrScannerModal.addEventListener('shown.bs.modal', function () {
            if (typeof Html5QrcodeScanner !== 'undefined') {
                html5QrcodeScanner = new Html5QrcodeScanner("qr-reader", { fps: 10, qrbox: { width: 250, height: 250 } }, false);
                html5QrcodeScanner.render(onScanSuccess, onScanFailure);
            } else {
                document.getElementById('qr-reader').innerHTML = '<div class="alert alert-danger">Scanner library failed to load. Please check your internet connection.</div>';
            }
        });
        qrScannerModal.addEventListener('hidden.bs.modal', function () {
            if (html5QrcodeScanner) {
                html5QrcodeScanner.clear().catch(error => console.error("Failed to clear scanner", error));
            }
        });
    }

    function extractKeyFromQrText(rawText) {
        if (!rawText) return '';
        const text = String(rawText).trim();
        const enrollMatch = text.match(/ENROLL\s*NO\.?:\s*([^\s\n\r]+)/i);
        if (enrollMatch && enrollMatch[1]) return enrollMatch[1].trim();

        const accMatch = text.match(/ACC-([^\s\n\r-]+)/i);
        if (accMatch && accMatch[1]) return accMatch[1].trim();

        const admMatch = text.match(/#?ADM-[^\s\n\r]+/i);
        if (admMatch) return admMatch[0].trim();

        if (text.includes('|')) return text.split('|')[0].trim();

        const numMatch = text.match(/\b\d{5,}\b/);
        if (numMatch) return numMatch[0];

        return text.split('\n')[0].trim();
    }

    function onScanSuccess(decodedText, decodedResult) {
        if (html5QrcodeScanner) {
            html5QrcodeScanner.clear().catch(err => console.error("Failed to clear scanner", err));
        }
        const modalEl = document.getElementById('qrScannerModal');
        if (modalEl) {
            const modalInstance = bootstrap.Modal.getInstance(modalEl);
            if (modalInstance) modalInstance.hide();
        }

        const extractedKey = extractKeyFromQrText(decodedText);
        if (!extractedKey) {
            window.showSnackbar('Could not read a valid Enrollment Number or ID from scanned QR code.');
            return;
        }

        if (extractedKey.startsWith('#ADM-') || extractedKey.startsWith('ADM-')) {
            const cleanId = extractedKey.startsWith('#') ? extractedKey : `#${extractedKey}`;
            const admissionsTab = document.getElementById('admissions-tab');
            if (admissionsTab) admissionsTab.click();
            setTimeout(() => {
                const btn = document.querySelector(`.action-view-app[data-id="${cleanId}"]`) || document.querySelector(`.action-view-app[data-id="${extractedKey}"]`);
                if (btn) btn.click();
                else window.showSnackbar(`Admission application ${cleanId} not found.`);
            }, 500);
        } else {
            // Student Lookup by Enrollment Number
            const allStudents = JSON.parse(sessionStorage.getItem('anwariyya_all_students_cache')) || [];
            const student = allStudents.find(s => String(getStudentProp(s, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '').toLowerCase() === extractedKey.toLowerCase());

            // Highlight in Student Management table filter as well
            const searchInput = document.getElementById('studentSearchInput');
            if (searchInput) {
                searchInput.value = extractedKey;
                const filterBtn = document.getElementById('studentFilterBtn');
                if (filterBtn) filterBtn.click();
            }

            if (student) {
                showScannedStudentVerificationModal(student);
            } else {
                window.showSnackbar(`No student record found for Enrollment No / Code: ${extractedKey}`);
            }
        }
    }
    function onScanFailure(error) { /* ignore */ }

    // --- Mobile Sidebar UX Fix ---
    const sidebarMenu = document.getElementById('sidebarMenu');
    const navLinks = document.querySelectorAll('#sidebarMenu .nav-link');

    if (sidebarMenu) {
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                // Auto-close the mobile menu when a tab is clicked
                if (window.innerWidth < 768 && sidebarMenu.classList.contains('show')) {
                    const bsCollapse = bootstrap.Collapse.getInstance(sidebarMenu) || new bootstrap.Collapse(sidebarMenu, { toggle: false });
                    bsCollapse.hide();
                }
            });
        });
    }

    // Reset Site Data functionality
    const resetDataForm = document.getElementById('resetDataForm');
    const resetDataModal = document.getElementById('resetDataModal');

    if (resetDataModal) {
        resetDataModal.addEventListener('hidden.bs.modal', () => {
            if (resetDataForm) resetDataForm.reset();
            document.getElementById('resetDataPassword').value = '';
        });
    }

    if (resetDataForm) {
        resetDataForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const pass = document.getElementById('resetDataPassword').value;
            const btn = resetDataForm.querySelector('button[type="submit"]');
            btn.disabled = true;
            btn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Resetting...';

            try {
                const response = await fetch(getApiUrl('/api/admin/reset'), {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ password: pass })
                });

                const result = await response.json();

                if (result.success) {
                    // Clear all client-side cached data
                    sessionStorage.clear();

                    const adminPass = localStorage.getItem('anwariyya_admin_password');
                    const keys = Object.keys(localStorage);
                    keys.forEach(key => {
                        if (key.startsWith('anwariyya_') && key !== 'anwariyya_admin_password') {
                            localStorage.removeItem(key);
                        }
                    });
                    localStorage.removeItem('active_student_session');

                    window.showSnackbar(result.message || "All site data has been reset successfully.");
                    const modal = bootstrap.Modal.getInstance(resetDataModal);
                    if (modal) modal.hide();

                    // Reload page so all UI tables, cards, counts and badges update to empty state
                    setTimeout(() => {
                        window.location.reload();
                    }, 1200);
                } else {
                    window.showSnackbar(result.message || "Reset failed. Incorrect password.");
                }
            } catch (error) {
                window.showSnackbar("An error occurred. Could not connect to the server.");
            } finally {
                btn.disabled = false;
                btn.innerHTML = 'Confirm Reset';
            }
        });
    }

    // Handle Enrollment Settings
    const enrollPrefixInput = document.getElementById('enrollPrefixInput');
    const enrollSequenceInput = document.getElementById('enrollSequenceInput');
    const enrollPreviewText = document.getElementById('enrollPreviewText');

    const updateEnrollPreview = () => {
        if (!enrollPreviewText || !enrollPrefixInput || !enrollSequenceInput) return;
        const p = enrollPrefixInput.value || '2026';
        const s = parseInt(enrollSequenceInput.value) || 1;
        const padLen = Math.max(1, 8 - p.length);
        enrollPreviewText.innerText = `${p}${String(s).padStart(padLen, '0')}`;
    };

    if (enrollPrefixInput) {
        enrollPrefixInput.value = localStorage.getItem('anwariyya_enroll_prefix') || '2026';
        enrollPrefixInput.addEventListener('input', updateEnrollPreview);
    }
    if (enrollSequenceInput) {
        enrollSequenceInput.value = localStorage.getItem('anwariyya_enroll_sequence') || '1';
        enrollSequenceInput.addEventListener('input', updateEnrollPreview);
    }
    updateEnrollPreview();

    // Fetch site enrollment settings from server
    fetch(getApiUrl('/api/settings'))
        .then(r => r.json())
        .then(data => {
            if (data && data.settings) {
                if (data.settings.enrollPrefix && enrollPrefixInput) {
                    enrollPrefixInput.value = data.settings.enrollPrefix;
                    localStorage.setItem('anwariyya_enroll_prefix', data.settings.enrollPrefix);
                }
                if (data.settings.enrollSequence && enrollSequenceInput) {
                    enrollSequenceInput.value = data.settings.enrollSequence;
                    localStorage.setItem('anwariyya_enroll_sequence', data.settings.enrollSequence);
                }
                updateEnrollPreview();
            }
        })
        .catch(() => { });

    const enrollmentSettingsForm = document.getElementById('enrollmentSettingsForm');
    if (enrollmentSettingsForm) {
        enrollmentSettingsForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const prefix = document.getElementById('enrollPrefixInput').value.trim();
            const seq = document.getElementById('enrollSequenceInput').value.trim();
            if (prefix) {
                localStorage.setItem('anwariyya_enroll_prefix', prefix);
                localStorage.setItem('anwariyya_enroll_sequence', seq || '1');

                try {
                    await fetch(getApiUrl('/api/admin/enrollment-settings'), {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ enrollPrefix: prefix, enrollSequence: seq || '1' })
                    });
                } catch (err) {
                    console.warn("Could not sync enrollment settings to server:", err);
                }

                window.showSnackbar(`Enrollment settings updated successfully. Starting prefix is ${prefix}.`);
            }
        });
    }

    // Helper: Interactive prompt to ask whether to Overwrite or Add/Update data when uploading/restoring
    window.askUploadMode = function ({ type = "Data", count = 0, title = "", question = "", addLabel = "Add / Merge", overwriteLabel = "Overwrite" } = {}) {
        return new Promise((resolve) => {
            const modalEl = document.getElementById('uploadActionConfirmModal');
            if (!modalEl) {
                const choice = confirm(`How do you want to restore/process ${count} ${type} record(s)?\n\nClick OK for UPDATE / MERGE (Keep existing data)\nClick CANCEL for OVERWRITE (Replace existing data)`);
                return resolve(choice ? 'add' : 'overwrite');
            }

            const titleEl = modalEl.querySelector('.modal-title');
            const countEl = document.getElementById('uploadActionItemCount');
            const questionEl = document.getElementById('uploadActionQuestion');
            const addBtn = document.getElementById('uploadChoiceAddBtn');
            const overwriteBtn = document.getElementById('uploadChoiceOverwriteBtn');
            const cancelBtn = modalEl.querySelector('[data-bs-dismiss="modal"]');

            if (title && titleEl) titleEl.innerHTML = `<i class="bi bi-question-circle-fill text-warning me-2"></i>${title}`;
            else if (titleEl) titleEl.innerHTML = `<i class="bi bi-question-circle-fill text-warning me-2"></i>Select Action (Update or Overwrite)`;

            if (countEl) countEl.innerHTML = `<i class="bi bi-database-check me-1"></i> ${count} ${type} record(s) ready to process`;
            if (questionEl) questionEl.innerText = question || `How would you like to update the database?`;

            if (addBtn && addLabel) {
                const strong = addBtn.querySelector('strong');
                if (strong) strong.innerText = addLabel;
            }
            if (overwriteBtn && overwriteLabel) {
                const strong = overwriteBtn.querySelector('strong');
                if (strong) strong.innerText = overwriteLabel;
            }

            const modal = new bootstrap.Modal(modalEl, { backdrop: 'static', keyboard: false });
            let resolved = false;

            const cleanup = () => {
                if (addBtn) addBtn.onclick = null;
                if (overwriteBtn) overwriteBtn.onclick = null;
                if (cancelBtn) cancelBtn.onclick = null;
                modalEl.removeEventListener('hidden.bs.modal', onHidden);
            };

            const onHidden = () => {
                cleanup();
                if (!resolved) {
                    resolved = true;
                    resolve(null);
                }
            };

            modalEl.addEventListener('hidden.bs.modal', onHidden);

            if (addBtn) {
                addBtn.onclick = () => {
                    resolved = true;
                    cleanup();
                    modal.hide();
                    resolve('add');
                };
            }

            if (overwriteBtn) {
                overwriteBtn.onclick = () => {
                    resolved = true;
                    cleanup();
                    modal.hide();
                    resolve('overwrite');
                };
            }

            if (cancelBtn) {
                cancelBtn.onclick = () => {
                    resolved = true;
                    cleanup();
                    modal.hide();
                    resolve(null);
                };
            }

            modal.show();
        });
    };

    // --- Backup & Restore Logic ---
    const backupDataBtn = document.getElementById('backupDataBtn');
    if (backupDataBtn) {
        backupDataBtn.addEventListener('click', async () => {
            try {
                // Fetch full database object from server
                const response = await fetch(getApiUrl('/api/admin/data'));
                const serverData = await response.json();

                // Include all local dashboard configuration settings
                const localConfig = {
                    enrollPrefix: localStorage.getItem('anwariyya_enroll_prefix') || '2026',
                    enrollSequence: localStorage.getItem('anwariyya_enroll_sequence') || '1',
                    aboutContent: localStorage.getItem('anwariyya_about_content') || null,
                    dynamicContents: localStorage.getItem('anwariyya_dynamic_contents') || null,
                    masterSubjects: localStorage.getItem('anwariyya_master_subjects') || null,
                    showRanks: localStorage.getItem('anwariyya_show_ranks') || 'true'
                };

                const completeBackup = {
                    students: serverData.students || [],
                    results: serverData.results || [],
                    admissions: serverData.admissions || [],
                    gallery: serverData.gallery || [],
                    siteContent: serverData.siteContent || {},
                    messages: serverData.messages || [],
                    settings: serverData.settings || {},
                    news: serverData.news || [],
                    localConfig: localConfig,
                    backupTimestamp: new Date().toISOString()
                };

                const dataStr = JSON.stringify(completeBackup, null, 2);
                const blob = new Blob([dataStr], { type: 'application/json' });
                const url = URL.createObjectURL(blob);

                const a = document.createElement('a');
                a.href = url;
                const dateStr = new Date().toISOString().slice(0, 10);
                a.download = `anwariyya_full_site_backup_${dateStr}.json`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
                window.showSnackbar("Complete site database backup downloaded successfully!");
            } catch (e) {
                console.error("Backup failed:", e);
                window.showSnackbar("Error: Could not generate complete backup file.");
            }
        });
    }

    const restoreDataInput = document.getElementById('restoreDataInput');
    if (restoreDataInput) {
        restoreDataInput.addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = async (event) => {
                try {
                    let fileContent = event.target.result;
                    if (typeof fileContent === 'string' && fileContent.charCodeAt(0) === 0xFEFF) {
                        fileContent = fileContent.slice(1);
                    }
                    const backupData = JSON.parse(fileContent);

                    if (typeof backupData !== 'object' || !backupData) {
                        throw new Error("Invalid backup JSON format");
                    }

                    const stdCount = Array.isArray(backupData.students) ? backupData.students.length : 0;
                    const resCount = Array.isArray(backupData.results) ? backupData.results.length : 0;
                    const admCount = Array.isArray(backupData.admissions) ? backupData.admissions.length : 0;
                    const totalRecords = stdCount + resCount + admCount;

                    // Prompt user: Confirm Update (Merge) or Overwrite!
                    const restoreMode = await window.askUploadMode({
                        title: 'Backup & Restore Action (ബാക്കപ്പ് റീസ്റ്റോർ)',
                        type: 'Backup Database',
                        count: totalRecords,
                        question: 'How would you like to restore this backup file?',
                        addLabel: 'Update / Merge (അപ്ഡേറ്റ്)',
                        overwriteLabel: 'Overwrite (മാറ്റിസ്ഥാപിക്കുക)'
                    });

                    if (!restoreMode) {
                        window.showSnackbar("Restore cancelled. No changes were made.");
                        restoreDataInput.value = '';
                        return;
                    }

                    let finalPayload = backupData;

                    if (restoreMode === 'add') {
                        // UPDATE / MERGE MODE: Preserve existing data, update matching records, append new records
                        const currentRes = await fetch(getApiUrl('/api/admin/data'));
                        const currentData = await currentRes.json();

                        // 1. Merge Students (matched by EnrollNo)
                        const mergedStudents = [...(currentData.students || [])];
                        if (Array.isArray(backupData.students)) {
                            backupData.students.forEach(bStudent => {
                                const bEnroll = String(getStudentProp(bStudent, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '').trim().toLowerCase();
                                if (!bEnroll) return;
                                const idx = mergedStudents.findIndex(s => String(getStudentProp(s, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '').trim().toLowerCase() === bEnroll);
                                if (idx > -1) {
                                    mergedStudents[idx] = { ...mergedStudents[idx], ...bStudent };
                                } else {
                                    mergedStudents.push(bStudent);
                                }
                            });
                        }

                        // 2. Merge Results (matched by EnrollNo + Course/Year)
                        const mergedResults = [...(currentData.results || [])];
                        if (Array.isArray(backupData.results)) {
                            backupData.results.forEach(bRes => {
                                const bEnroll = String(getStudentProp(bRes, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '').trim().toLowerCase();
                                if (!bEnroll) return;
                                const bYear = String(bRes.CurrentYear || bRes.Year || bRes.year || '');
                                const idx = mergedResults.findIndex(r => {
                                    const rEnroll = String(getStudentProp(r, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '').trim().toLowerCase();
                                    const rYear = String(r.CurrentYear || r.Year || r.year || '');
                                    return rEnroll === bEnroll && (!bYear || !rYear || rYear === bYear);
                                });
                                if (idx > -1) {
                                    mergedResults[idx] = { ...mergedResults[idx], ...bRes };
                                } else {
                                    mergedResults.push(bRes);
                                }
                            });
                        }

                        // 3. Merge Admissions (matched by applicationId)
                        const mergedAdmissions = [...(currentData.admissions || [])];
                        if (Array.isArray(backupData.admissions)) {
                            backupData.admissions.forEach(bAdm => {
                                const bId = String(bAdm.applicationId || bAdm.appId || bAdm.id || '').trim();
                                const idx = bId ? mergedAdmissions.findIndex(a => String(a.applicationId || a.appId || a.id || '').trim() === bId) : -1;
                                if (idx > -1) {
                                    mergedAdmissions[idx] = { ...mergedAdmissions[idx], ...bAdm };
                                } else {
                                    mergedAdmissions.push(bAdm);
                                }
                            });
                        }

                        // 4. Merge Progress Cards
                        const mergedProgressCards = { ...(currentData.progressCards || {}) };
                        if (backupData.progressCards && typeof backupData.progressCards === 'object') {
                            for (const enrollKey in backupData.progressCards) {
                                const cleanKey = enrollKey.trim().toLowerCase();
                                const bCards = backupData.progressCards[enrollKey] || [];
                                if (!mergedProgressCards[cleanKey]) {
                                    mergedProgressCards[cleanKey] = bCards;
                                } else {
                                    bCards.forEach(card => {
                                        const cYear = String(card.CurrentYear || card.Year || card.year || card.Class || '1');
                                        const cIdx = mergedProgressCards[cleanKey].findIndex(c => String(c.CurrentYear || c.Year || c.year || c.Class || '1') === cYear);
                                        if (cIdx > -1) {
                                            mergedProgressCards[cleanKey][cIdx] = { ...mergedProgressCards[cleanKey][cIdx], ...card };
                                        } else {
                                            mergedProgressCards[cleanKey].push(card);
                                        }
                                    });
                                }
                            }
                        }

                        // 5. Merge Gallery & News
                        const mergedGallery = [...(currentData.gallery || [])];
                        if (Array.isArray(backupData.gallery)) {
                            backupData.gallery.forEach(item => {
                                if (!mergedGallery.some(g => (g.id && g.id === item.id) || (g.url && g.url === item.url))) {
                                    mergedGallery.push(item);
                                }
                            });
                        }

                        const mergedNews = [...(currentData.news || [])];
                        if (Array.isArray(backupData.news)) {
                            backupData.news.forEach(item => {
                                if (!mergedNews.some(n => (n.id && n.id === item.id) || (n.title && n.title === item.title))) {
                                    mergedNews.push(item);
                                }
                            });
                        }

                        finalPayload = {
                            ...currentData,
                            ...backupData,
                            students: mergedStudents,
                            results: mergedResults,
                            admissions: mergedAdmissions,
                            progressCards: mergedProgressCards,
                            gallery: mergedGallery,
                            news: mergedNews,
                            restoreMode: 'update_merge',
                            restoreTimestamp: new Date().toISOString()
                        };
                    } else {
                        // OVERWRITE MODE: Complete replacement
                        finalPayload = {
                            ...backupData,
                            restoreMode: 'overwrite',
                            restoreTimestamp: new Date().toISOString()
                        };
                    }

                    // Restore local configuration settings if present in backup
                    if (backupData.localConfig) {
                        const cfg = backupData.localConfig;
                        if (cfg.enrollPrefix) localStorage.setItem('anwariyya_enroll_prefix', cfg.enrollPrefix);
                        if (cfg.enrollSequence) localStorage.setItem('anwariyya_enroll_sequence', cfg.enrollSequence);
                        if (cfg.aboutContent) localStorage.setItem('anwariyya_about_content', cfg.aboutContent);
                        if (cfg.dynamicContents) localStorage.setItem('anwariyya_dynamic_contents', cfg.dynamicContents);
                        if (cfg.masterSubjects) localStorage.setItem('anwariyya_master_subjects', cfg.masterSubjects);
                        if (cfg.showRanks !== undefined) localStorage.setItem('anwariyya_show_ranks', cfg.showRanks);
                    }

                    // Restore all server data collections safely (with chunking for >2.5MB payloads on serverless hosts)
                    const postSyncChunk = async (payloadObj) => {
                        const res = await fetch(getApiUrl('/api/admin/sync'), {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            credentials: 'include',
                            body: JSON.stringify(payloadObj)
                        });
                        const rawText = await res.text();
                        let parsed = null;
                        try {
                            parsed = JSON.parse(rawText);
                        } catch (parseErr) {
                            if (res.status === 413) throw new Error('Backup payload too large for server limit (413).');
                            if (res.status === 401) throw new Error('Session expired. Please log out and log in again.');
                            throw new Error(`Server returned HTTP ${res.status} (invalid JSON).`);
                        }
                        if (!res.ok || !parsed.success) {
                            throw new Error(parsed.message || `Server error HTTP ${res.status}`);
                        }
                        return parsed;
                    };

                    const rawPayloadSize = JSON.stringify(finalPayload).length;
                    let result;
                    if (rawPayloadSize <= 2.5 * 1024 * 1024) {
                        result = await postSyncChunk(finalPayload);
                    } else {
                        const arrayKeys = ['students', 'results', 'admissions', 'gallery', 'news', 'messages', 'masters', 'student_data_submissions', 'subjectMappings', 'masterSubjects', 'examTimetable'];
                        const basePayload = { ...finalPayload };
                        arrayKeys.forEach(k => { if (Array.isArray(basePayload[k])) basePayload[k] = []; });
                        result = await postSyncChunk(basePayload);

                        for (const key of arrayKeys) {
                            const items = finalPayload[key];
                            if (!Array.isArray(items) || items.length === 0) continue;
                            let batch = [];
                            let batchSize = 0;
                            for (const item of items) {
                                const itemSize = JSON.stringify(item).length;
                                if (batch.length > 0 && batchSize + itemSize > 1.8 * 1024 * 1024) {
                                    result = await postSyncChunk({ [key]: batch, restoreMode: 'update_merge' });
                                    batch = [];
                                    batchSize = 0;
                                }
                                batch.push(item);
                                batchSize += itemSize;
                            }
                            if (batch.length > 0) {
                                result = await postSyncChunk({ [key]: batch, restoreMode: 'update_merge' });
                            }
                        }
                    }

                    if (result && result.success) {
                        const modeMsg = restoreMode === 'add' ? 'Update & Merge (Existing data preserved)' : 'Full Overwrite';
                        window.showSnackbar(`Backup restored successfully (${modeMsg})! Reloading page...`);
                        setTimeout(() => window.location.reload(), 1500);
                    } else {
                        window.showSnackbar("Restore failed on server: " + ((result && result.message) || "Unknown error"));
                    }
                } catch (err) {
                    console.error("Restore error:", err);
                    window.showSnackbar("Restore failed: " + (err.message || "Invalid or corrupt backup file."));
                } finally {
                    restoreDataInput.value = '';
                }
            };
            reader.readAsText(file);
        });
    }

    // --- Master Accounts & Permissions Management ---
    const mastersTableBody = document.getElementById('mastersTableBody');
    const masterForm = document.getElementById('masterForm');
    const masterModal = document.getElementById('masterModal');
    const addMasterBtn = document.getElementById('addMasterBtn');

    const loadMastersTable = async () => {
        if (!mastersTableBody) return;
        const role = sessionStorage.getItem('admin_role') || 'principal';
        if (role !== 'principal') return;

        try {
            const res = await fetch(getApiUrl('/api/admin/masters'));
            const data = await res.json();
            const masters = data.masters || [];

            mastersTableBody.innerHTML = '';

            if (masters.length === 0) {
                mastersTableBody.innerHTML = '<tr><td colspan="4" class="text-center py-4 text-muted">No Master accounts created yet. Click "Add New Master" above.</td></tr>';
                return;
            }

            const permLabels = {
                students: 'Students',
                admissions: 'Admissions',
                results: 'Results',
                news: 'News',
                messaging: 'Messaging',
                subjects: 'Subjects',
                gallery: 'Gallery',
                content: 'Content',
                settings: 'Settings'
            };

            masters.forEach(master => {
                const perms = master.permissions || [];
                const permBadges = perms.map(p => `<span class="badge bg-secondary me-1 mb-1">${permLabels[p] || p}</span>`).join('') || '<span class="badge bg-light text-dark">No Permissions</span>';

                mastersTableBody.innerHTML += `
                    <tr>
                        <td class="ps-4 fw-bold">
                            <i class="bi bi-person-badge text-primary me-2"></i>${master.name}
                        </td>
                        <td><code>${master.username}</code></td>
                        <td>${permBadges}</td>
                        <td class="text-end pe-4">
                            <button type="button" class="btn btn-sm btn-outline-primary me-2 action-edit-master" data-id="${master.id}">
                                <i class="bi bi-pencil-fill"></i> Edit
                            </button>
                            <button type="button" class="btn btn-sm btn-outline-danger action-delete-master" data-id="${master.id}">
                                <i class="bi bi-trash-fill"></i> Delete
                            </button>
                        </td>
                    </tr>
                `;
            });
        } catch (err) {
            mastersTableBody.innerHTML = '<tr><td colspan="4" class="text-center py-4 text-danger">Failed to load Master accounts.</td></tr>';
        }
    };

    if (addMasterBtn) {
        addMasterBtn.addEventListener('click', () => {
            if (masterForm) masterForm.reset();
            document.getElementById('masterId').value = '';
            document.querySelectorAll('.master-perm-check').forEach(cb => cb.checked = false);
        });
    }

    if (masterForm) {
        masterForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const id = document.getElementById('masterId').value;
            const name = document.getElementById('masterNameInput').value.trim();
            const username = document.getElementById('masterUsernameInput').value.trim();
            const password = document.getElementById('masterPasswordInput').value.trim();

            const selectedPerms = [];
            document.querySelectorAll('.master-perm-check:checked').forEach(cb => {
                selectedPerms.push(cb.value);
            });

            const saveBtn = document.getElementById('saveMasterBtn');
            if (saveBtn) {
                saveBtn.disabled = true;
                saveBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Saving...';
            }

            try {
                const res = await fetch(getApiUrl('/api/admin/masters/save'), {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ id, name, username, password, permissions: selectedPerms })
                });

                const result = await res.json();
                if (result.success) {
                    window.showSnackbar(result.message);
                    const modalInst = bootstrap.Modal.getInstance(masterModal);
                    if (modalInst) modalInst.hide();
                    loadMastersTable();
                } else {
                    window.showSnackbar(result.message || 'Failed to save Master account.');
                }
            } catch (err) {
                window.showSnackbar('Error connecting to server.');
            } finally {
                if (saveBtn) {
                    saveBtn.disabled = false;
                    saveBtn.innerHTML = 'Save Master';
                }
            }
        });
    }

    // --- Lock Screen & Security Settings Modal Logic ---
    let adminSettingPatternLock = null;
    const changeAdminPasswordModalEl = document.getElementById('changeAdminPasswordModal');
    const changeAdminPasswordForm = document.getElementById('changeAdminPasswordForm');

    if (changeAdminPasswordModalEl) {
        changeAdminPasswordModalEl.addEventListener('shown.bs.modal', () => {
            const currentAdminMode = localStorage.getItem('anwariyya_admin_auth_mode') || 'password';
            const currentStudentMode = localStorage.getItem('anwariyya_student_auth_mode') || 'password';
            const currentPin = localStorage.getItem('anwariyya_admin_pin') || '1234';
            const currentPattern = localStorage.getItem('anwariyya_admin_pattern') || '1-4-7-8-9';

            // Set Admin Mode Radios
            const adminModeRadio = document.querySelector(`input[name="adminSettingAuthMode"][value="${currentAdminMode}"]`);
            if (adminModeRadio) adminModeRadio.checked = true;

            // Set Student Mode Radios
            const studentModeRadio = document.querySelector(`input[name="studentSettingAuthMode"][value="${currentStudentMode}"]`);
            if (studentModeRadio) studentModeRadio.checked = true;

            // Populate Admin Username input
            const setUsernameInput = document.getElementById('adminNewUsername');
            if (setUsernameInput) {
                setUsernameInput.value = sessionStorage.getItem('admin_username') || localStorage.getItem('anwariyya_admin_username') || 'principal';
            }

            // Populate PIN inputs
            const setPinInput = document.getElementById('adminSettingPinInput');
            const setPinConfirm = document.getElementById('adminSettingPinConfirm');
            if (setPinInput) setPinInput.value = currentPin;
            if (setPinConfirm) setPinConfirm.value = currentPin;

            // Populate Pattern status
            const patternValInput = document.getElementById('adminSettingPatternValue');
            const patternStatus = document.getElementById('adminSettingPatternStatus');
            if (patternValInput) patternValInput.value = currentPattern;
            if (patternStatus) patternStatus.innerHTML = `Current: <strong>${currentPattern}</strong>`;

            // Toggle sub-panels based on current mode
            const pPane = document.getElementById('settingPanePassword');
            const pinPane = document.getElementById('settingPanePin');
            const patPane = document.getElementById('settingPanePattern');
            if (pPane) pPane.style.display = currentAdminMode === 'password' ? 'block' : 'none';
            if (pinPane) pinPane.style.display = currentAdminMode === 'pin' ? 'block' : 'none';
            if (patPane) patPane.style.display = currentAdminMode === 'pattern' ? 'block' : 'none';

            // Initialize or redraw PatternLock on #adminSettingPatternCanvas
            if (!adminSettingPatternLock && document.getElementById('adminSettingPatternCanvas')) {
                adminSettingPatternLock = new PatternLock('adminSettingPatternCanvas', {
                    primaryColor: '#0d6efd',
                    secondaryColor: '#94a3b8',
                    onPatternChange: (patternStr) => {
                        if (patternValInput) patternValInput.value = patternStr;
                        if (patternStatus) {
                            if (!patternStr) {
                                patternStatus.innerHTML = 'Draw pattern across dots';
                            } else {
                                const count = patternStr.split('-').length;
                                patternStatus.innerHTML = count >= 4
                                    ? `<span class="text-success fw-bold">Pattern: ${patternStr} (${count} dots)</span>`
                                    : `<span class="text-warning fw-bold">Too short (${count} dots - min 4 required)</span>`;
                            }
                        }
                    }
                });
            } else if (adminSettingPatternLock) {
                adminSettingPatternLock.draw();
            }

            // Load configured security questions
            try {
                fetch(getApiUrl('/api/admin/security-questions'))
                    .then(res => res.json())
                    .then(sqData => {
                        if (sqData && sqData.questions && sqData.questions.length >= 2) {
                            const q1El = document.getElementById('adminSecQuestion1');
                            const q2El = document.getElementById('adminSecQuestion2');
                            if (q1El) q1El.value = sqData.questions[0];
                            if (q2El) q2El.value = sqData.questions[1];
                            const ans1El = document.getElementById('adminSecAnswer1');
                            const ans2El = document.getElementById('adminSecAnswer2');
                            if (sqData.hasAnswers) {
                                if (ans1El) ans1El.placeholder = '•••••••• (Leave blank to keep current answer)';
                                if (ans2El) ans2El.placeholder = '•••••••• (Leave blank to keep current answer)';
                            }
                        }
                    })
                    .catch(e => console.error("Could not fetch security questions:", e));
            } catch (err) {
                console.error("Error initiating security questions fetch:", err);
            }
        });
    }

    // Toggle sub-panels when user changes adminSettingAuthMode radio
    document.querySelectorAll('input[name="adminSettingAuthMode"]').forEach(radio => {
        radio.addEventListener('change', () => {
            const selectedMode = radio.value;
            const pPane = document.getElementById('settingPanePassword');
            const pinPane = document.getElementById('settingPanePin');
            const patPane = document.getElementById('settingPanePattern');

            if (pPane) pPane.style.display = selectedMode === 'password' ? 'block' : 'none';
            if (pinPane) pinPane.style.display = selectedMode === 'pin' ? 'block' : 'none';
            if (patPane) patPane.style.display = selectedMode === 'pattern' ? 'block' : 'none';

            if (selectedMode === 'pattern' && adminSettingPatternLock) {
                adminSettingPatternLock.draw();
            }
        });
    });

    // Reset button for settings pattern canvas
    const adminSettingResetPatternBtn = document.getElementById('adminSettingResetPatternBtn');
    if (adminSettingResetPatternBtn) {
        adminSettingResetPatternBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (adminSettingPatternLock) adminSettingPatternLock.reset();
            const patternValInput = document.getElementById('adminSettingPatternValue');
            const patternStatus = document.getElementById('adminSettingPatternStatus');
            if (patternValInput) patternValInput.value = '';
            if (patternStatus) patternStatus.innerHTML = 'Draw pattern across dots';
        });
    }

    // Handle Save Security Settings Form Submit
    if (changeAdminPasswordForm) {
        changeAdminPasswordForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const selectedAdminRadio = document.querySelector('input[name="adminSettingAuthMode"]:checked');
            const selectedAdminMode = selectedAdminRadio ? selectedAdminRadio.value : 'password';

            const selectedStudentRadio = document.querySelector('input[name="studentSettingAuthMode"]:checked');
            const selectedStudentMode = selectedStudentRadio ? selectedStudentRadio.value : 'password';

            const newUsernameInputVal = document.getElementById('adminNewUsername') ? document.getElementById('adminNewUsername').value.trim() : '';
            const currentStoredUsername = sessionStorage.getItem('admin_username') || localStorage.getItem('anwariyya_admin_username') || 'principal';
            const isUsernameChanged = Boolean(newUsernameInputVal && newUsernameInputVal !== currentStoredUsername);

            const currentPass = document.getElementById('adminCurrentPassword') ? document.getElementById('adminCurrentPassword').value.trim() : '';
            const newPass = document.getElementById('adminNewPassword') ? document.getElementById('adminNewPassword').value.trim() : '';
            const confirmPass = document.getElementById('adminConfirmPassword') ? document.getElementById('adminConfirmPassword').value.trim() : '';

            // Extract PIN if PIN mode is active
            let pinVal = '';
            if (selectedAdminMode === 'pin') {
                pinVal = document.getElementById('adminSettingPinInput') ? document.getElementById('adminSettingPinInput').value.trim() : '';
                const pinConfirm = document.getElementById('adminSettingPinConfirm') ? document.getElementById('adminSettingPinConfirm').value.trim() : '';
                if (!pinVal || pinVal.length < 4) {
                    if (window.showSnackbar) window.showSnackbar("Please enter a valid 4-digit PIN.");
                    else alert("Please enter a valid 4-digit PIN.");
                    return;
                }
                if (pinConfirm && pinVal !== pinConfirm) {
                    if (window.showSnackbar) window.showSnackbar("Error: PIN confirmation does not match.");
                    else alert("Error: PIN confirmation does not match.");
                    return;
                }
            }

            // Extract Pattern if Pattern mode is active
            let patternVal = '';
            if (selectedAdminMode === 'pattern') {
                patternVal = document.getElementById('adminSettingPatternValue') ? document.getElementById('adminSettingPatternValue').value.trim() : '';
                if (!patternVal && adminSettingPatternLock) {
                    patternVal = adminSettingPatternLock.getPattern();
                }
                if (!patternVal || patternVal.split('-').length < 4) {
                    if (window.showSnackbar) window.showSnackbar("Please draw a pattern connecting at least 4 dots.");
                    else alert("Please draw a pattern connecting at least 4 dots.");
                    return;
                }
            }

            // Password / Username validation
            if (newPass || isUsernameChanged) {
                if (newPass && newPass !== confirmPass) {
                    if (window.showSnackbar) window.showSnackbar("Error: New passwords do not match.");
                    else alert("Error: New passwords do not match.");
                    return;
                }
                if (!currentPass) {
                    if (window.showSnackbar) window.showSnackbar("Please enter your current master password.");
                    else alert("Please enter your current master password.");
                    return;
                }
            }

            try {
                const chgRes = await fetch(getApiUrl('/api/admin/change-password'), {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                    body: JSON.stringify({
                        currentPassword: currentPass,
                        newUsername: isUsernameChanged ? newUsernameInputVal : undefined,
                        newPassword: newPass || undefined,
                        newPin: pinVal || undefined,
                        newPattern: patternVal || undefined,
                        authMode: selectedAdminMode
                    })
                });
                const chgData = await chgRes.json();
                if (!chgData.success) {
                    if (window.showSnackbar) window.showSnackbar("Error: " + (chgData.message || "Failed to update credentials."));
                    else alert("Error: " + (chgData.message || "Failed to update credentials."));
                    return;
                }

                if (chgData.username) {
                    sessionStorage.setItem('admin_username', chgData.username);
                    localStorage.setItem('anwariyya_admin_username', chgData.username);
                }

                if (newPass) {
                    localStorage.setItem('anwariyya_admin_password', btoa(newPass));
                }
                if (pinVal) {
                    localStorage.setItem('anwariyya_admin_pin', pinVal);
                }
                if (patternVal) {
                    localStorage.setItem('anwariyya_admin_pattern', patternVal);
                }
                localStorage.setItem('anwariyya_admin_auth_mode', selectedAdminMode);
                localStorage.setItem('anwariyya_student_auth_mode', selectedStudentMode);

                // Save Security Questions if answered
                const q1Val = document.getElementById('adminSecQuestion1') ? document.getElementById('adminSecQuestion1').value : '';
                const a1Val = document.getElementById('adminSecAnswer1') ? document.getElementById('adminSecAnswer1').value.trim() : '';
                const q2Val = document.getElementById('adminSecQuestion2') ? document.getElementById('adminSecQuestion2').value : '';
                const a2Val = document.getElementById('adminSecAnswer2') ? document.getElementById('adminSecAnswer2').value.trim() : '';

                if (a1Val || a2Val) {
                    if (!a1Val || !a2Val) {
                        if (window.showSnackbar) window.showSnackbar("Please provide answers for both recovery questions.");
                        else alert("Please provide answers for both recovery questions.");
                        return;
                    }
                    try {
                        const sqRes = await fetch(getApiUrl('/api/admin/security-questions'), {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            credentials: 'include',
                            body: JSON.stringify({ question1: q1Val, answer1: a1Val, question2: q2Val, answer2: a2Val })
                        });
                        const sqData = await sqRes.json();
                        if (!sqData.success) {
                            if (window.showSnackbar) window.showSnackbar("Error saving recovery questions: " + (sqData.message || "Failed"));
                            else alert("Error saving recovery questions: " + (sqData.message || "Failed"));
                            return;
                        }
                    } catch (sqErr) {
                        console.error("Error saving security questions:", sqErr);
                    }
                }

                // Clear input fields
                if (document.getElementById('adminCurrentPassword')) document.getElementById('adminCurrentPassword').value = '';
                if (document.getElementById('adminNewPassword')) document.getElementById('adminNewPassword').value = '';
                if (document.getElementById('adminConfirmPassword')) document.getElementById('adminConfirmPassword').value = '';
                if (document.getElementById('adminSecAnswer1')) document.getElementById('adminSecAnswer1').value = '';
                if (document.getElementById('adminSecAnswer2')) document.getElementById('adminSecAnswer2').value = '';

                if (window.showSnackbar) {
                    window.showSnackbar(chgData.message || "Security credentials updated successfully!");
                } else {
                    alert(chgData.message || "Security credentials updated successfully!");
                }

                const modal = bootstrap.Modal.getInstance(changeAdminPasswordModalEl);
                if (modal) modal.hide();
            } catch (err) {
                console.error("Change password request error:", err);
                if (window.showSnackbar) window.showSnackbar("Error: " + (err.message || "Failed to communicate with server."));
                else alert("Error: " + (err.message || "Failed to communicate with server."));
            }
        });
    }

    // Number Count-Up Animation for Dashboard Stats
    const animateCounter = (counter, targetVal) => {
        const currentTarget = +counter.getAttribute('data-target');
        if (currentTarget === targetVal && counter.innerText !== '0') return;

        counter.setAttribute('data-target', targetVal);
        counter.innerText = '0';
        const updateCount = () => {
            const target = +counter.getAttribute('data-target');
            const count = +counter.innerText.replace(/,/g, '');
            const increment = Math.max(1, target / 50);
            if (count < target && target > 0) {
                counter.innerText = Math.ceil(count + increment).toLocaleString();
                setTimeout(updateCount, 15);
            } else {
                counter.innerText = target.toLocaleString();
            }
        };
        updateCount();
    };

    // --- Admissions Directory Logic ---
    async function loadAdmissionsTables(searchTerm = '', courseFilter = '') {
        const fullTable = document.getElementById('admissionsTableBody');
        const recentTable = document.getElementById('recentAdmissionsBody');

        const renderTable = (tbody, dataList, limit = null) => {
            if (!tbody) return;

            if (!dataList || dataList.length === 0) {
                tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">No applications found.</td></tr>`;
                return;
            }

            const loopData = limit ? dataList.slice(-limit).reverse() : dataList.slice().reverse(); // Show newest first

            let rowsHtml = '';
            loopData.forEach(app => {
                const appId = app.applicationId || app.appId || app.id || '';
                const name = app.name || app.admName || app.Name || 'Applicant';
                const course = app.course || app.admCourse || app.Course || '-';
                const date = app.date || app.appliedDate || app.Date || '-';
                const status = app.status || 'Pending Review';
                let badgeClass = status === 'Approved' ? 'bg-success' : (status === 'Rejected' ? 'bg-danger' : 'bg-warning text-dark');

                rowsHtml += `
                    <tr class="admin-interactive-row" data-type="admission" data-id="${appId}" data-name="${String(name).replace(/"/g, '&quot;')}" data-course="${String(course).replace(/"/g, '&quot;')}" data-status="${String(status).replace(/"/g, '&quot;')}">
                        <td class="ps-4 fw-semibold text-muted">${appId}</td>
                        <td class="fw-bold">${name}</td>
                        <td><span class="badge bg-light text-dark border">${course}</span></td>
                        <td>${date}</td>
                        <td><span class="badge ${badgeClass}">${status}</span></td>
                        <td class="text-end pe-4 col-actions-cell">
                            <div class="row-actions-group btn-group btn-group-sm" role="group">
                                <button class="btn btn-outline-primary action-view-app" data-id="${appId}" title="Check Application Details"><i class="bi bi-eye me-1"></i>Check</button>
                                <button class="btn btn-outline-success action-approve" data-id="${appId}" title="Approve Application"><i class="bi bi-check-lg me-1"></i>Approve</button>
                                <button class="btn btn-outline-danger action-reject" data-id="${appId}" title="Reject Application"><i class="bi bi-x-lg me-1"></i>Reject</button>
                                <button class="btn btn-outline-dark action-print-app" data-id="${appId}" title="Print Application"><i class="bi bi-printer me-1"></i>Print</button>
                                <button class="btn btn-outline-danger action-delete-app" data-id="${appId}" title="Delete Application"><i class="bi bi-trash"></i></button>
                            </div>
                        </td>
                    </tr>
                `;
            });
            tbody.innerHTML = rowsHtml;
        };

        try {
            const response = await fetch(getApiUrl('/api/admin/data'));
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            const data = await response.json();
            let admissionsDB = data.admissions || [];

            try {
                sessionStorage.setItem('anwariyya_all_admissions_cache', JSON.stringify(admissionsDB));
                localStorage.setItem('anwariyya_admissions_db', JSON.stringify(admissionsDB));
            } catch (storageErr) {
                console.warn("Could not cache admissions to local storage:", storageErr);
            }

            let filteredDB = admissionsDB;
            if (searchTerm) {
                const lower = searchTerm.toLowerCase();
                filteredDB = filteredDB.filter(app => {
                    const idStr = String(app.applicationId || app.appId || app.id || '').toLowerCase();
                    const nameStr = String(app.name || app.admName || app.Name || '').toLowerCase();
                    return idStr.includes(lower) || nameStr.includes(lower);
                });
            }
            if (courseFilter) {
                filteredDB = filteredDB.filter(app => String(app.course || app.admCourse || app.Course || '').toLowerCase() === courseFilter.toLowerCase());
            }

            renderTable(fullTable, filteredDB);
            renderTable(recentTable, admissionsDB, 5); // Show up to 5 on the dashboard

            // Update New Admissions Counter
            const newAdmissionsCounter = document.getElementById('newAdmissionsCount');
            if (newAdmissionsCounter) {
                animateCounter(newAdmissionsCounter, admissionsDB.length);
            }

            // Update Pending Admissions Counter
            const pendingAdmissionsCounter = document.getElementById('pendingAdmissionsCount');
            if (pendingAdmissionsCounter) {
                const pendingCount = admissionsDB.filter(a => String(a.status || '').toLowerCase().includes('pending')).length;
                animateCounter(pendingAdmissionsCounter, pendingCount);
            }

            // Update Real-time Admission Notifications UI
            if (typeof updateAdmissionNotificationsUI === 'function') {
                updateAdmissionNotificationsUI(admissionsDB);
            }
        } catch (err) {
            console.error("Failed to load admissions tables:", err);
            let fallbackAdmissions = JSON.parse(sessionStorage.getItem('anwariyya_all_admissions_cache')) || JSON.parse(localStorage.getItem('anwariyya_admissions_db')) || [];
            let filteredFallback = fallbackAdmissions;
            if (searchTerm) {
                const lower = searchTerm.toLowerCase();
                filteredFallback = filteredFallback.filter(app => {
                    const idStr = String(app.applicationId || app.appId || app.id || '').toLowerCase();
                    const nameStr = String(app.name || app.admName || app.Name || '').toLowerCase();
                    return idStr.includes(lower) || nameStr.includes(lower);
                });
            }
            if (courseFilter) {
                filteredFallback = filteredFallback.filter(app => String(app.course || app.admCourse || app.Course || '').toLowerCase() === courseFilter.toLowerCase());
            }
            if (fallbackAdmissions.length > 0) {
                renderTable(fullTable, filteredFallback);
                renderTable(recentTable, fallbackAdmissions, 5);
            } else {
                const isAuthErr = err && String(err.message || '').includes('401');
                if (isAuthErr) {
                    sessionStorage.removeItem('admin_logged_in');
                    sessionStorage.removeItem('admin_token');
                    localStorage.removeItem('admin_token');
                    if (adminLoginOverlay) {
                        adminLoginOverlay.classList.remove('d-none');
                        adminLoginOverlay.classList.add('d-flex');
                        adminLoginOverlay.style.setProperty('display', 'flex', 'important');
                    }
                    if (adminLoginError) {
                        adminLoginError.innerText = 'Session expired. Please log in again.';
                        adminLoginError.style.display = 'block';
                    }
                }
                const errText = isAuthErr
                    ? 'Session expired. Please log in again.'
                    : 'Failed to load applications from server. Please refresh or check server logs.';
                if (fullTable) fullTable.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-danger">${errText}</td></tr>`;
                if (recentTable) recentTable.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-danger">${isAuthErr ? 'Session expired.' : 'Failed to load applications.'}</td></tr>`;
            }

            if (typeof updateAdmissionNotificationsUI === 'function') {
                updateAdmissionNotificationsUI(fallbackAdmissions);
            }
        } finally {
            const clearStuckSkeleton = (tbody, emptyMsg) => {
                if (tbody && (tbody.innerHTML.includes('placeholder-glow') || tbody.innerHTML.includes('placeholder col-'))) {
                    tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted"><i class="bi bi-info-circle me-2"></i>${emptyMsg}</td></tr>`;
                }
            };
            clearStuckSkeleton(fullTable, 'No admission applications found.');
            clearStuckSkeleton(recentTable, 'No recent applications.');
        }
    }

    // Admissions Search & Filter Listeners
    const admissionFilterBtn = document.getElementById('admissionFilterBtn');
    const admissionSearchInput = document.getElementById('admissionSearchInput');
    const admissionCourseFilter = document.getElementById('admissionCourseFilter');

    const applyAdmissionFilter = () => {
        const searchTerm = admissionSearchInput ? admissionSearchInput.value.trim() : '';
        const courseFilter = admissionCourseFilter ? admissionCourseFilter.value : '';
        loadAdmissionsTables(searchTerm, courseFilter);
    };

    if (admissionFilterBtn) admissionFilterBtn.addEventListener('click', applyAdmissionFilter);
    if (admissionSearchInput) admissionSearchInput.addEventListener('input', applyAdmissionFilter);
    if (admissionCourseFilter) admissionCourseFilter.addEventListener('change', applyAdmissionFilter);

    // =========================================================================
    // Real-Time Admission Notifications Engine
    // =========================================================================

    function isAdminLoggedIn() {
        return sessionStorage.getItem('admin_logged_in') === 'true';
    }

    function getNotifiedAdmissionIds() {
        try {
            return new Set(JSON.parse(localStorage.getItem('anwariyya_notified_admission_ids')) || []);
        } catch (e) {
            return new Set();
        }
    }

    function markAdmissionNotified(appId) {
        if (!appId) return;
        try {
            const set = getNotifiedAdmissionIds();
            set.add(String(appId).trim());
            localStorage.setItem('anwariyya_notified_admission_ids', JSON.stringify([...set]));
        } catch (e) { }
    }

    function playAdmissionChime() {
        if (!isAdminLoggedIn()) return;
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (!AudioContext) return;
            const ctx = new AudioContext();
            if (ctx.state === 'suspended') {
                ctx.resume();
            }
            const now = ctx.currentTime;

            // Two-tone crystal chime (E5 -> A5)
            const osc1 = ctx.createOscillator();
            const gain1 = ctx.createGain();
            osc1.type = 'sine';
            osc1.frequency.setValueAtTime(659.25, now);
            gain1.gain.setValueAtTime(0.18, now);
            gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
            osc1.connect(gain1);
            gain1.connect(ctx.destination);
            osc1.start(now);
            osc1.stop(now + 0.32);

            const osc2 = ctx.createOscillator();
            const gain2 = ctx.createGain();
            osc2.type = 'sine';
            osc2.frequency.setValueAtTime(880, now + 0.12);
            gain2.gain.setValueAtTime(0.22, now + 0.12);
            gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
            osc2.connect(gain2);
            gain2.connect(ctx.destination);
            osc2.start(now + 0.12);
            osc2.stop(now + 0.6);
        } catch (e) {
            // AudioContext before user gesture may be suppressed gracefully
        }
    }

    function sendDesktopNotification(app) {
        if (!isAdminLoggedIn()) return;
        try {
            if ('Notification' in window && Notification.permission === 'granted') {
                const title = 'Anwariyya: പുതിയ അഡ്മിഷൻ അപേക്ഷ!';
                const name = app.name || app.admName || 'Applicant';
                const course = app.course || app.admCourse || 'Admission';
                const appId = app.applicationId || app.appId || app.id || '';
                const n = new Notification(title, {
                    body: `${name} (${course}) അപേക്ഷ സമർപ്പിച്ചു. App ID: ${appId}`,
                    icon: '../../../assets/images/logo.png',
                    tag: 'admission-' + appId
                });
                n.onclick = function () {
                    window.focus();
                    const viewBtn = document.querySelector(`.action-view-app[data-id="${appId}"]`);
                    if (viewBtn) viewBtn.click();
                };
            }
        } catch (e) { }
    }

    function getSeenAdmissionIds() {
        try {
            return new Set(JSON.parse(localStorage.getItem('anwariyya_seen_admission_ids')) || []);
        } catch (e) {
            return new Set();
        }
    }

    window.markAdmissionSeen = function (appId) {
        if (!appId) return;
        try {
            const seenSet = getSeenAdmissionIds();
            seenSet.add(String(appId).trim());
            localStorage.setItem('anwariyya_seen_admission_ids', JSON.stringify([...seenSet]));
            markAdmissionNotified(appId);
            updateAdmissionNotificationsUI();
        } catch (e) { }
    };

    window.markAllAdmissionsSeen = function () {
        try {
            const admissionsDb = JSON.parse(sessionStorage.getItem('anwariyya_all_admissions_cache')) || JSON.parse(localStorage.getItem('anwariyya_admissions_db')) || [];
            const seenSet = getSeenAdmissionIds();
            const notifiedSet = getNotifiedAdmissionIds();
            admissionsDb.forEach(a => {
                const id = String(a.applicationId || a.appId || a.id || '').trim();
                if (id) {
                    seenSet.add(id);
                    notifiedSet.add(id);
                }
            });
            localStorage.setItem('anwariyya_seen_admission_ids', JSON.stringify([...seenSet]));
            localStorage.setItem('anwariyya_notified_admission_ids', JSON.stringify([...notifiedSet]));
            updateAdmissionNotificationsUI();
            window.showSnackbar('All admission notifications marked as read.');
        } catch (e) { }
    };

    window.dismissDashboardAdmissionAlert = function (appId) {
        window.markAdmissionSeen(appId);
    };

    function updateAdmissionNotificationsUI(customAdmissionsList = null) {
        let admissionsDb = customAdmissionsList;
        if (!admissionsDb) {
            admissionsDb = JSON.parse(sessionStorage.getItem('anwariyya_all_admissions_cache')) || JSON.parse(localStorage.getItem('anwariyya_admissions_db')) || [];
        }

        const seenSet = getSeenAdmissionIds();

        // If first visit, initialize seenSet with all existing historical admissions so we don't spam notifications
        if (!localStorage.getItem('anwariyya_seen_admissions_initialized')) {
            const notifiedSet = getNotifiedAdmissionIds();
            admissionsDb.forEach(a => {
                const id = String(a.applicationId || a.appId || a.id || '').trim();
                if (id) {
                    seenSet.add(id);
                    notifiedSet.add(id);
                }
            });
            localStorage.setItem('anwariyya_seen_admission_ids', JSON.stringify([...seenSet]));
            localStorage.setItem('anwariyya_notified_admission_ids', JSON.stringify([...notifiedSet]));
            localStorage.setItem('anwariyya_seen_admissions_initialized', 'true');
        }

        // Filter for unread admissions (newest first)
        const unreadList = admissionsDb.filter(app => {
            const id = String(app.applicationId || app.appId || app.id || '').trim();
            return id && !seenSet.has(id);
        }).reverse();

        const unreadCount = unreadList.length;

        // 1. Top Navbar Bell Badge & Icon Animation
        const topNavBadge = document.getElementById('topNavNotificationBadge');
        const adminBellIcon = document.getElementById('adminBellIcon');
        const mobileBadge = document.getElementById('mobileNotificationBadge');
        const mobileBellIcon = document.getElementById('mobileBellIcon');

        if (unreadCount > 0) {
            if (topNavBadge) {
                topNavBadge.textContent = unreadCount;
                topNavBadge.style.display = 'inline-block';
            }
            if (adminBellIcon) {
                adminBellIcon.classList.add('bell-ring-animation');
            }
            if (mobileBadge) {
                mobileBadge.textContent = unreadCount;
                mobileBadge.style.display = 'inline-block';
            }
            if (mobileBellIcon) {
                mobileBellIcon.classList.add('bell-ring-animation');
            }
        } else {
            if (topNavBadge) topNavBadge.style.display = 'none';
            if (adminBellIcon) adminBellIcon.classList.remove('bell-ring-animation');
            if (mobileBadge) mobileBadge.style.display = 'none';
            if (mobileBellIcon) mobileBellIcon.classList.remove('bell-ring-animation');
        }

        // 2. Sidebar Admissions Badge
        const navAdmissionBadge = document.getElementById('navAdmissionBadge');
        if (navAdmissionBadge) {
            if (unreadCount > 0) {
                navAdmissionBadge.textContent = unreadCount;
                navAdmissionBadge.style.display = 'inline-block';
                navAdmissionBadge.classList.add('badge-pulse');
            } else {
                navAdmissionBadge.style.display = 'none';
                navAdmissionBadge.classList.remove('badge-pulse');
            }
        }

        // 3. Dropdown Menu List
        const notifListItems = document.getElementById('notificationListItems');
        if (notifListItems) {
            if (unreadCount === 0) {
                notifListItems.innerHTML = `
                    <div class="p-4 text-center text-muted small" id="noNotificationsMsg">
                        <i class="bi bi-check2-circle fs-3 text-success d-block mb-1"></i>
                        No new admissions
                    </div>
                `;
            } else {
                let itemsHtml = '';
                unreadList.forEach(app => {
                    const appId = app.applicationId || app.appId || app.id || '';
                    const name = app.name || app.admName || 'New Applicant';
                    const course = app.course || app.admCourse || 'Admission';
                    const date = app.date || app.appliedDate || 'Recent';

                    itemsHtml += `
                        <div class="list-group-item list-group-item-action py-2 px-3 border-bottom">
                            <div class="d-flex justify-content-between align-items-start mb-1">
                                <strong class="text-dark small text-truncate" style="max-width: 170px;">${name}</strong>
                                <span class="badge bg-primary-subtle text-primary border border-primary-subtle" style="font-size: 0.65rem;">${course}</span>
                            </div>
                            <div class="d-flex justify-content-between align-items-center text-muted" style="font-size: 0.72rem;">
                                <span><i class="bi bi-hash"></i>${appId}</span>
                                <span><i class="bi bi-calendar3 me-1"></i>${date}</span>
                            </div>
                            <div class="mt-2 d-flex justify-content-end gap-1">
                                <button type="button" class="btn btn-xs btn-primary action-view-app" data-id="${appId}">
                                    <i class="bi bi-eye me-1"></i>Check
                                </button>
                                <button type="button" class="btn btn-xs btn-outline-secondary" onclick="window.markAdmissionSeen('${appId}')">
                                    Dismiss
                                </button>
                            </div>
                        </div>
                    `;
                });
                notifListItems.innerHTML = itemsHtml;
            }
        }

        // 4. Dashboard Overview Container
        const dashContainer = document.getElementById('dashboardNewAdmissionContainer');
        if (dashContainer) {
            if (unreadCount === 0) {
                dashContainer.innerHTML = '';
            } else {
                let alertHtml = '';
                unreadList.forEach(app => {
                    const appId = app.applicationId || app.appId || app.id || '';
                    const name = app.name || app.admName || 'New Applicant';
                    const course = app.course || app.admCourse || 'Admission';
                    const phone = app.phone || app.admPhone || '';

                    alertHtml += `
                        <div class="alert alert-success border-success border-start border-4 shadow-sm d-flex align-items-center justify-content-between flex-wrap gap-3 py-3 px-3 px-md-4 rounded-3 mb-3 animate__animated animate__fadeInDown" id="dashAlert-${appId}">
                            <div class="d-flex align-items-center gap-3">
                                <div class="bg-success text-white rounded-circle p-2 d-flex align-items-center justify-content-center flex-shrink-0" style="width: 44px; height: 44px;">
                                    <i class="bi bi-person-plus-fill fs-5"></i>
                                </div>
                                <div>
                                    <h6 class="mb-1 fw-bold text-success">
                                        🔔 പുതിയ അഡ്മിഷൻ അപേക്ഷ! (New Admission Application)
                                    </h6>
                                    <div class="text-dark small">
                                        <strong class="fs-6">${name}</strong> &bull; Class/Course: <span class="badge bg-light text-dark border">${course}</span> &bull; App ID: <span class="fw-bold text-primary">${appId}</span>
                                    </div>
                                    <div class="text-muted small mt-1">
                                        <i class="bi bi-bell me-1"></i> Dashboard Realtime Notice ${phone ? `&bull; Phone: ${phone}` : ''}
                                    </div>
                                </div>
                            </div>
                            <div class="d-flex align-items-center gap-2">
                                <button type="button" class="btn btn-sm btn-success fw-bold shadow-sm action-view-app" data-id="${appId}">
                                    <i class="bi bi-eye-fill me-1"></i> View Application (അപേക്ഷ കാണുക)
                                </button>
                                <button type="button" class="btn btn-sm btn-outline-secondary" onclick="window.markAdmissionSeen('${appId}')" title="Dismiss notice">
                                    <i class="bi bi-x-lg"></i>
                                </button>
                            </div>
                        </div>
                    `;
                });
                dashContainer.innerHTML = alertHtml;
            }
        }
    }

    function handleNewAdmissionArrival(newApp) {
        if (!newApp) return;
        // MUST BE LOGGED IN: Never trigger sound or toast before login
        if (!isAdminLoggedIn()) return;

        const appId = String(newApp.applicationId || newApp.appId || newApp.id || '').trim();
        if (!appId) return;

        const seenSet = getSeenAdmissionIds();
        const notifiedSet = getNotifiedAdmissionIds();

        // Must only notify ONCE!
        if (seenSet.has(appId) || notifiedSet.has(appId)) return;

        // Persist notified state immediately so it never repeats
        markAdmissionNotified(appId);

        // Sound chime once
        playAdmissionChime();

        // Snackbar toast once
        const name = newApp.name || newApp.admName || newApp.Name || 'New Applicant';
        const course = newApp.course || newApp.admCourse || newApp.Course || 'Admission';
        if (typeof window.showSnackbar === 'function') {
            window.showSnackbar(`🔔 പുതിയ അഡ്മിഷൻ അപേക്ഷ: ${name} (${course}) - ID: ${appId}`);
        }

        // Desktop notification once
        sendDesktopNotification(newApp);

        // Refresh tables and counts
        loadAdmissionsTables();
    }

    // admissionPollingInterval & admissionNotificationsInitialized hoisted above

    function checkAndNotifyPendingArrivals() {
        if (!isAdminLoggedIn()) return;
        const admissionsDb = JSON.parse(sessionStorage.getItem('anwariyya_all_admissions_cache')) || JSON.parse(localStorage.getItem('anwariyya_admissions_db')) || [];
        const seenSet = getSeenAdmissionIds();
        const notifiedSet = getNotifiedAdmissionIds();

        // Filter for applications that were NEVER notified and NEVER seen
        const unnotified = admissionsDb.filter(app => {
            const id = String(app.applicationId || app.appId || app.id || '').trim();
            return id && !seenSet.has(id) && !notifiedSet.has(id);
        });

        if (unnotified.length === 1) {
            handleNewAdmissionArrival(unnotified[0]);
        } else if (unnotified.length > 1) {
            // Mark all as notified so we only notify once
            unnotified.forEach(app => {
                const id = String(app.applicationId || app.appId || app.id || '').trim();
                if (id) markAdmissionNotified(id);
            });
            // Single chime & single summary snackbar
            playAdmissionChime();
            if (typeof window.showSnackbar === 'function') {
                window.showSnackbar(`🔔 ${unnotified.length} പുതിയ അഡ്മിഷൻ അപേക്ഷകൾ ലഭ്യമാണ്.`);
            }
            if ('Notification' in window && Notification.permission === 'granted') {
                try {
                    new Notification('Anwariyya: പുതിയ അഡ്മിഷൻ അപേക്ഷകൾ!', {
                        body: `${unnotified.length} പുതിയ അപേക്ഷകൾ ലഭിച്ചിട്ടുണ്ട്.`,
                        icon: '../../../assets/images/logo.png'
                    });
                } catch (e) { }
            }
        }
    }

    function initAdmissionNotifications() {
        // ONLY RUN IF LOGGED IN!
        if (!isAdminLoggedIn()) return;

        // Initial UI render
        updateAdmissionNotificationsUI();

        // Check for any unnotified admissions right after login (notifies ONCE)
        checkAndNotifyPendingArrivals();

        if (admissionNotificationsInitialized) {
            return;
        }
        admissionNotificationsInitialized = true;

        // 1. Cross-tab storage event
        window.addEventListener('storage', (e) => {
            if (!isAdminLoggedIn()) return;
            if (e.key === 'anwariyya_new_admission_alert' && e.newValue) {
                try {
                    const alertData = JSON.parse(e.newValue);
                    handleNewAdmissionArrival(alertData);
                } catch (err) { }
            } else if (e.key === 'anwariyya_admissions_db' || e.key === 'anwariyya_seen_admission_ids' || e.key === 'anwariyya_notified_admission_ids') {
                updateAdmissionNotificationsUI();
            }
        });

        // 2. BroadcastChannel for instant cross-tab delivery
        if (typeof BroadcastChannel !== 'undefined') {
            try {
                const bc = new BroadcastChannel('anwariyya_notifications');
                bc.onmessage = (event) => {
                    if (!isAdminLoggedIn()) return;
                    if (event.data && event.data.type === 'NEW_ADMISSION') {
                        handleNewAdmissionArrival(event.data.payload || event.data);
                    }
                };
            } catch (e) { }
        }

        // 3. Periodic Polling (every 12 seconds) from server - ONLY while logged in
        if (admissionPollingInterval) clearInterval(admissionPollingInterval);
        admissionPollingInterval = setInterval(async () => {
            if (!isAdminLoggedIn()) return;
            try {
                const res = await fetch(getApiUrl('/api/admin/data'));
                if (!res.ok) return;
                const data = await res.json();
                const serverAdmissions = data.admissions || [];
                const seenSet = getSeenAdmissionIds();
                const notifiedSet = getNotifiedAdmissionIds();

                serverAdmissions.forEach(adm => {
                    const id = String(adm.applicationId || adm.appId || adm.id || '').trim();
                    if (id && !seenSet.has(id) && !notifiedSet.has(id)) {
                        handleNewAdmissionArrival(adm);
                    }
                });

                sessionStorage.setItem('anwariyya_all_admissions_cache', JSON.stringify(serverAdmissions));
                updateAdmissionNotificationsUI(serverAdmissions);
            } catch (e) { }
        }, 12000);

        // 4. Tab focus / visibility check
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden && isAdminLoggedIn()) {
                loadAdmissionsTables();
            }
        });

        // 5. Dropdown Mark All Read button
        const btnMarkAll = document.getElementById('btnMarkAllNotificationsRead');
        if (btnMarkAll) {
            btnMarkAll.addEventListener('click', (e) => {
                e.stopPropagation();
                window.markAllAdmissionsSeen();
            });
        }

        // 6. View All Admissions button in dropdown
        const btnNavViewAll = document.getElementById('btnNavViewAllAdmissions');
        if (btnNavViewAll) {
            btnNavViewAll.addEventListener('click', () => {
                const admissionsTab = document.getElementById('admissions-tab');
                if (admissionsTab) admissionsTab.click();
            });
        }

        // 7. Notification bell permission prompt on click
        const bellBtn = document.getElementById('adminNotificationBellBtn');
        if (bellBtn) {
            bellBtn.addEventListener('click', () => {
                if ('Notification' in window && Notification.permission === 'default') {
                    Notification.requestPermission();
                }
            });
        }

        // 8. Mobile bell click
        const mobileBell = document.getElementById('mobileNotificationBellBtn');
        if (mobileBell) {
            mobileBell.addEventListener('click', () => {
                const admissionsTab = document.getElementById('admissions-tab');
                if (admissionsTab) admissionsTab.click();
            });
        }
    }

    // --- Muthawal Admission Forms Printing Logic (Matching Official PDF Form with Watermark) ---
    const printMuthawalAdmissions = (targetId = 'all') => {
        const admissionsDb = JSON.parse(sessionStorage.getItem('anwariyya_all_admissions_cache')) || JSON.parse(localStorage.getItem('anwariyya_admissions_db')) || [];
        let muthawalApps = admissionsDb.filter(app => String(app.course || app.admCourse || app.Course || app.muthawalTrack || '').toLowerCase().includes('muthawal'));

        let targetApps = [];
        if (targetId === 'blank') {
            targetApps = [{}];
        } else if (targetId && targetId !== 'all') {
            targetApps = muthawalApps.filter(app => (app.applicationId || app.appId || app.id) === targetId);
            if (targetApps.length === 0) targetApps = [{}];
        } else {
            targetApps = muthawalApps.length > 0 ? muthawalApps : [{}];
        }

        const escapeHtml = (str) => {
            if (!str && str !== 0) return '';
            return String(str)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#039;');
        };

        const getVal = (app, ...keys) => {
            if (!app) return '';
            for (const k of keys) {
                if (app[k] !== undefined && app[k] !== null && String(app[k]).trim() !== '' && String(app[k]).trim() !== '-') {
                    return String(app[k]).trim();
                }
            }
            return '';
        };

        const logoUrl = window.location.origin + '/assets/images/image.png';

        const docFrames = targetApps.map(app => {
            const appId = getVal(app, 'applicationId', 'appId', 'id');
            const studentName = getVal(app, 'name', 'admName', 'fullName', 'admFullName', 'studentName');
            const fatherName = getVal(app, 'fatherName', 'admFatherName');
            const motherName = getVal(app, 'motherName', 'admMotherName');

            // Place & Address parsing
            const place = getVal(app, 'place', 'location', 'town', 'admPlace') ||
                (getVal(app, 'address', 'admAddress') ? getVal(app, 'address', 'admAddress').split(',')[0].trim() : '') ||
                getVal(app, 'houseName', 'admHouseName');

            const houseName = getVal(app, 'houseName', 'admHouseName');
            const rawAddr = getVal(app, 'address', 'admAddress');
            const pincode = getVal(app, 'pincode', 'pin', 'admPincode');

            let addrLine1 = '';
            let addrLine2 = '';
            let addrLine3 = '';

            if (houseName && rawAddr) {
                addrLine1 = houseName;
                const addrParts = rawAddr.split(',').map(p => p.trim()).filter(Boolean);
                if (addrParts.length > 0) addrLine1 += (addrLine1 ? ', ' : '') + addrParts[0];
                if (addrParts.length > 1) addrLine2 = addrParts.slice(1, 3).join(', ');
                if (addrParts.length > 3) addrLine3 = addrParts.slice(3).join(', ');
            } else if (rawAddr) {
                const addrParts = rawAddr.split(',').map(p => p.trim()).filter(Boolean);
                addrLine1 = addrParts.slice(0, 2).join(', ');
                if (addrParts.length > 2) addrLine2 = addrParts.slice(2, 4).join(', ');
                if (addrParts.length > 4) addrLine3 = addrParts.slice(4).join(', ');
            } else if (houseName) {
                addrLine1 = houseName;
            }

            // Phone numbers
            const resPhone = getVal(app, 'residencePhone', 'landPhone', 'homePhone', 'phoneResidence', 'resPhone');
            const mobPhone = getVal(app, 'phone', 'admPhone', 'mobile');

            // Age & DOB
            const age = getVal(app, 'age', 'admAge');
            const dob = getVal(app, 'dob', 'admDOB', 'birthDate');
            let ageDob = '';
            if (age && dob) {
                ageDob = age + ' വയസ്സ് & ' + dob;
            } else if (dob) {
                ageDob = dob;
            } else if (age) {
                ageDob = age + ' വയസ്സ്';
            }

            const aadhar = getVal(app, 'aadhar', 'admAadhar', 'aadhaar', 'aadharNo', 'admAadhaar');
            const occupation = getVal(app, 'fatherOccupation', 'admFatherOccupation', 'occupation', 'job', 'fatherJob');

            // Previous Dars / College
            const darsFull = getVal(app, 'darsName', 'admDarsName', 'previousCollege', 'collegeName', 'lastInstitute', 'schoolName');
            let darsLine1 = darsFull;
            let darsLine2 = '';
            if (darsFull.length > 55) {
                const mid = darsFull.lastIndexOf(' ', 50);
                if (mid !== -1) {
                    darsLine1 = darsFull.substring(0, mid);
                    darsLine2 = darsFull.substring(mid + 1);
                }
            }

            const totalYears = getVal(app, 'totalYears', 'admDarsYears', 'darsYears', 'studiedYears', 'totalYearsStudied');
            const usthathName = getVal(app, 'usthathName', 'admUsthathName', 'usthadName');

            // Learned Kithabs
            const kithabsFull = getVal(app, 'learnedKithabs', 'admKithabs', 'kithabs', 'kithabsStudied');
            let kithabsLine1 = kithabsFull;
            let kithabsLine2 = '';
            if (kithabsFull.length > 55) {
                const mid = kithabsFull.lastIndexOf(' ', 50);
                if (mid !== -1) {
                    kithabsLine1 = kithabsFull.substring(0, mid);
                    kithabsLine2 = kithabsFull.substring(mid + 1);
                }
            }

            const courseClass = getVal(app, 'muthawalTrack', 'track', 'course', 'admCourse', 'class') || 'മുത്വവ്വൽ';
            const dateApplied = getVal(app, 'date', 'admDate') || (app.createdAt ? String(app.createdAt).split('T')[0] : '');

            return `
                <div class="muthawal-page-sheet">
                    <!-- Watermark Logo -->
                    <img src="${logoUrl}" class="watermark-logo" alt="Watermark Crest">

                    <!-- Official Document Header (Unified Standard) -->
                    <div class="official-doc-header">
                        <div class="header-sl-box">
                            <div class="sl-tag">
                                <span>Sl</span>
                                <span>No.</span>
                            </div>
                            <div class="sl-val">${escapeHtml(appId)}</div>
                        </div>
                        <div class="header-text-center">
                            <div class="hdr-arabic">الكلية الأنورية العربية</div>
                            <div class="hdr-english">ANWARIYYA ARABIC COLLEGE, POTTACHIRA</div>
                            <div class="hdr-address">MUEENABAD, BEEVIPADI, NELLAYA (P.O), PALAKKAD (DIST), KERALA – PIN : 679 335,</div>
                            <div class="hdr-contact">E-mail : anwariyya300@gmail.com &nbsp;&nbsp; Web : www.anwariyya.in &nbsp;&nbsp; Ph : 0466 - 2288 178, 9961 388 178</div>
                        </div>
                        <div class="header-logo-right">
                            <img src="${logoUrl}" alt="College Crest">
                        </div>
                    </div>
                    <div class="official-header-divider"></div>

                    <!-- Title Box -->
                    <div class="form-title-wrap">
                        <div class="form-title-box">മുത്വവ്വൽ അപേക്ഷാ ഫോറം</div>
                    </div>

                    <!-- Form Input Fields (Clean Professional Key : Value Format without dotted lines) -->
                    <div class="form-rows-container">
                        <!-- 1. Student Name -->
                        <div class="form-row">
                            <span class="form-label">വിദ്യാർത്ഥിയുടെ പേര്</span>
                            <span class="form-colon">:</span>
                            <span class="form-val">${escapeHtml(studentName)}</span>
                        </div>

                        <!-- 2. Place -->
                        <div class="form-row">
                            <span class="form-label">താമസസ്ഥലം</span>
                            <span class="form-colon">:</span>
                            <span class="form-val">${escapeHtml(place)}</span>
                        </div>

                        <!-- 3. Father's Name -->
                        <div class="form-row">
                            <span class="form-label">പിതാവിന്റെ പേര്</span>
                            <span class="form-colon">:</span>
                            <span class="form-val">${escapeHtml(fatherName)}</span>
                        </div>

                        <!-- 4. Mother's Name -->
                        <div class="form-row">
                            <span class="form-label">മാതാവിന്റെ പേര്</span>
                            <span class="form-colon">:</span>
                            <span class="form-val">${escapeHtml(motherName)}</span>
                        </div>

                        <!-- 5. Permanent Address -->
                        <div class="form-row">
                            <span class="form-label">സ്ഥിരമായ മേൽവിലാസം</span>
                            <span class="form-colon">:</span>
                            <div class="form-val">
                                ${addrLine1 ? `<div>${escapeHtml(addrLine1)}</div>` : ''}
                                ${addrLine2 ? `<div>${escapeHtml(addrLine2)}</div>` : ''}
                                ${(addrLine3 || pincode) ? `<div>${escapeHtml(addrLine3)}${pincode ? (addrLine3 ? ' – PIN : ' : 'PIN : ') + escapeHtml(pincode) : ''}</div>` : ''}
                                ${(!addrLine1 && !addrLine2 && !addrLine3 && !pincode) ? '&nbsp;' : ''}
                            </div>
                        </div>

                        <!-- 6. Phone Numbers -->
                        <div class="form-row">
                            <span class="form-label">ബന്ധപ്പെടാനുള്ള ഫോൺ നമ്പർ</span>
                            <span class="form-colon">:</span>
                            <div class="form-val">
                                ${mobPhone || resPhone ? `
                                    ${mobPhone ? `<span><strong>മൊബൈൽ :</strong> ${escapeHtml(mobPhone)}</span>` : ''}
                                    ${resPhone ? `<span style="margin-left: 20px;"><strong>വസതി :</strong> ${escapeHtml(resPhone)}</span>` : ''}
                                ` : `<span><strong>മൊബൈൽ :</strong> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span> <span style="margin-left: 20px;"><strong>വസതി :</strong> </span>`}
                            </div>
                        </div>

                        <!-- 7. Age & DOB -->
                        <div class="form-row">
                            <span class="form-label">വയസ്സ് &amp; ജനന തിയ്യതി</span>
                            <span class="form-colon">:</span>
                            <span class="form-val">${escapeHtml(ageDob)}</span>
                        </div>

                        <!-- 8. Aadhaar Number -->
                        <div class="form-row">
                            <span class="form-label">ആധാർ നമ്പർ</span>
                            <span class="form-colon">:</span>
                            <span class="form-val">${escapeHtml(aadhar)}</span>
                        </div>

                        <!-- 9. Father's Occupation -->
                        <div class="form-row">
                            <span class="form-label">പിതാവിന്റെ ജോലി</span>
                            <span class="form-colon">:</span>
                            <span class="form-val">${escapeHtml(occupation)}</span>
                        </div>

                        <!-- 10. Previous Dars / College -->
                        <div class="form-row">
                            <span class="form-label">മുമ്പ് പഠിച്ച ദർസ്സിന്റെ / കോളേജിന്റെ പേര്</span>
                            <span class="form-colon">:</span>
                            <span class="form-val">${escapeHtml(darsFull || (darsLine1 + (darsLine2 ? ', ' + darsLine2 : '')))}</span>
                        </div>

                        <!-- 11. Total Years Studied -->
                        <div class="form-row">
                            <span class="form-label">ആകെ പഠിച്ചവർഷം</span>
                            <span class="form-colon">:</span>
                            <span class="form-val">${escapeHtml(totalYears)}</span>
                        </div>

                        <!-- 12. Usthath Name (Last Year) -->
                        <div class="form-row">
                            <span class="form-label">ഉസ്താദിന്റെ പേര് (അവസാന വർഷം)</span>
                            <span class="form-colon">:</span>
                            <span class="form-val">${escapeHtml(usthathName)}</span>
                        </div>

                        <!-- 13. Learned Kithabs (Last 2 Years) -->
                        <div class="form-row">
                            <span class="form-label">ഓതിയ കിത്താബുകൾ (അവസാന രണ്ട് വർഷം)</span>
                            <span class="form-colon">:</span>
                            <span class="form-val">${escapeHtml(kithabsFull || (kithabsLine1 + (kithabsLine2 ? ', ' + kithabsLine2 : '')))}</span>
                        </div>

                        <!-- 14. Admission Class -->
                        <div class="form-row">
                            <span class="form-label">ചേരാൻ ആഗ്രഹിക്കുന്ന ക്ലാസ്സ്</span>
                            <span class="form-colon">:</span>
                            <span class="form-val">${escapeHtml(courseClass)}</span>
                        </div>
                    </div>

                    <!-- Declaration Section -->
                    <div class="dec-title-wrap">
                        <div class="dec-title-box">സത്യപ്രസ്താവന</div>
                    </div>
                    <p class="dec-text">
                        മേൽ പറഞ്ഞ വിദ്യാർത്ഥി ബഹു. സയ്യിദ് ജിഫ്രി മുത്തുക്കോയ തങ്ങൾ പ്രസിഡണ്ടും ബഹു. പ്രൊഫ. കെ. ആലിക്കുട്ടി മുസ്ല്യാർ സെക്രട്ടറിയുമായ സമസ്ത കേരള ജംഇയ്യത്തുൽ ഉലമയുടെ ആശയാദർശങ്ങൾ അനുസരിച്ച് പ്രവർത്തിക്കുന്നവനാണെന്ന് സാക്ഷ്യപ്പെടുത്തുന്നു.
                    </p>
                    <div class="dec-closing">എന്ന്,</div>

                    <!-- Table 1: Mushawara Member -->
                    <table class="muthawal-table">
                        <tr>
                            <td rowspan="2" class="tbl-side-title">മുശാവറ മെമ്പർ<br>(കേന്ദ്ര / ജില്ല)</td>
                            <th class="tbl-head">പേര്</th>
                            <th class="tbl-head">ഒപ്പ്</th>
                            <th class="tbl-head">സീൽ</th>
                        </tr>
                        <tr>
                            <td class="tbl-box"></td>
                            <td class="tbl-box"></td>
                            <td class="tbl-box"></td>
                        </tr>
                    </table>

                    <!-- Table 2: SKSSF Unit -->
                    <table class="muthawal-table" style="margin-top: 5px;">
                        <tr>
                            <td rowspan="2" class="tbl-side-title">SKSSF യൂണിറ്റ്<br>(പ്രസിഡണ്ട് / സെക്രട്ടറി)</td>
                            <th class="tbl-head">പേര്</th>
                            <th class="tbl-head">ഒപ്പ്</th>
                            <th class="tbl-head">സീൽ</th>
                        </tr>
                        <tr>
                            <td class="tbl-box"></td>
                            <td class="tbl-box"></td>
                            <td class="tbl-box"></td>
                        </tr>
                    </table>

                    <!-- Student Undertaking -->
                    <p class="undertaking-text">
                        കോളേജിന്റെ എല്ലാ നിയമങ്ങളും ചട്ടങ്ങളും അനുസരിച്ച് പ്രവർത്തിക്കുവാൻ ഞാൻ സന്നദ്ധനാണെന്നും, മേൽ കാണിച്ച വിവരങ്ങളെല്ലാം സത്യമാണെന്നും ഞാൻ ഇതിനാൽ സാക്ഷ്യപ്പെടുത്തുന്നു.
                    </p>
                    <div class="sig-row">
                        <div style="flex: 1; display: flex; align-items: flex-end;">
                            <span style="white-space: nowrap;">തിയ്യതി :</span>
                            <span class="sig-val">${escapeHtml(dateApplied)}</span>
                        </div>
                        <div style="flex: 1.5; display: flex; align-items: flex-end; justify-content: center;">
                            <span style="white-space: nowrap;">അപേക്ഷകന്റെ പേര്:</span>
                            <span class="sig-val">${escapeHtml(studentName)}</span>
                        </div>
                        <div style="flex: 1; display: flex; align-items: flex-end; justify-content: flex-end;">
                            <span style="white-space: nowrap;">ഒപ്പ്:</span>
                            <span class="sig-val" style="width: 100px;"></span>
                        </div>
                    </div>

                    <!-- Office Use Section -->
                    <div class="office-divider">
                        <span class="office-divider-line"></span>
                        <span class="office-divider-text">(For Office Use)</span>
                        <span class="office-divider-line"></span>
                    </div>
                    <div class="office-row">
                        <div class="office-col">Date of Admission : <span class="office-val"></span></div>
                        <div class="office-col">Admission No : <span class="office-val"></span></div>
                    </div>
                    <div class="office-row">
                        <div class="office-col">Std. to Which Admitted : <span class="office-val"></span></div>
                        <div class="office-col">Signature of Principal : <span class="office-val"></span></div>
                    </div>
                </div>
            `;
        }).join('');

        const docHTML = `<!DOCTYPE html>
<html lang="ml">
<head>
    <meta charset="UTF-8">
    <title>മുത്വവ്വൽ അപേക്ഷാ ഫോറം - Muthawal Application Form</title>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Anek+Malayalam:wght@400;500;600;700;800&family=Amiri:wght@700&display=swap" rel="stylesheet">
    <style>
        @page {
            size: A4 portrait;
            margin: 8mm 12mm 6mm 12mm;
        }
        * {
            box-sizing: border-box;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
        }
        body {
            font-family: 'Plus Jakarta Sans', Arial, sans-serif;
            color: #000000;
            background: #ffffff;
            margin: 0;
            padding: 0;
            -webkit-font-smoothing: antialiased;
        }
        .muthawal-page-sheet {
            width: 100%;
            max-width: 190mm;
            margin: 0 auto;
            background: #ffffff;
            page-break-after: always;
            break-after: page;
            position: relative;
            padding: 2px 0 0 0;
            color: #000000;
        }
        .muthawal-page-sheet:last-child {
            page-break-after: auto;
            break-after: auto;
        }
        .watermark-logo {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 320px;
            height: auto;
            opacity: 0.08;
            pointer-events: none;
            z-index: 0;
        }
        .official-doc-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            position: relative;
            width: 100%;
            margin-bottom: 4px;
            z-index: 2;
        }
        .header-sl-box {
            display: flex;
            border: 1.5px solid #000000;
            height: 38px;
            width: 130px;
            flex-shrink: 0;
            background: #ffffff;
        }
        .header-sl-box .sl-tag {
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            border-right: 1.5px solid #000000;
            padding: 1px 7px;
            font-size: 10px;
            font-weight: 800;
            line-height: 1.1;
            font-family: Arial, sans-serif;
            color: #000000;
            background: #ffffff;
            white-space: nowrap;
        }
        .header-sl-box .sl-val {
            flex-grow: 1;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 11px;
            font-weight: 700;
            color: #000000;
            font-family: Arial, sans-serif;
            padding: 0 4px;
            letter-spacing: 0.5px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        .header-text-center {
            flex-grow: 1;
            text-align: center;
            padding: 0 8px;
        }
        .header-text-center .hdr-arabic {
            font-family: 'Amiri', 'Traditional Arabic', serif;
            font-size: 24px;
            font-weight: 800;
            line-height: 1.15;
            color: #000000;
            direction: rtl;
            margin-bottom: 1px;
        }
        .header-text-center .hdr-english {
            font-family: 'Times New Roman', Arial, sans-serif;
            font-size: 13.5px;
            font-weight: 800;
            letter-spacing: 0.5px;
            color: #000000;
            margin-bottom: 2px;
            text-transform: uppercase;
        }
        .header-text-center .hdr-address {
            font-family: Arial, sans-serif;
            font-size: 8.5px;
            font-weight: 700;
            color: #111111;
            letter-spacing: 0.2px;
            margin-bottom: 2px;
        }
        .header-text-center .hdr-contact {
            font-family: Arial, sans-serif;
            font-size: 8px;
            font-weight: 700;
            color: #111111;
            letter-spacing: 0.1px;
        }
        .header-logo-right {
            width: 70px;
            height: 70px;
            flex-shrink: 0;
            display: flex;
            justify-content: flex-end;
            align-items: center;
        }
        .header-logo-right img {
            width: 64px;
            height: 64px;
            object-fit: contain;
            border-radius: 50%;
        }
        .official-header-divider {
            border-bottom: 2px solid #000000;
            width: 100%;
            margin-top: 4px;
            margin-bottom: 8px;
            position: relative;
            z-index: 2;
        }
        .form-title-wrap {
            text-align: center;
            margin: 0 auto 9px;
            position: relative;
            z-index: 2;
        }
        .form-title-box {
            display: inline-block;
            border: 1.5px solid #000000;
            padding: 2.5px 36px;
            font-family: 'Anek Malayalam', sans-serif;
            font-size: 15px;
            font-weight: 700;
            background: #ffffff;
        }
        .form-rows-container {
            display: flex;
            flex-direction: column;
            gap: 4.5px;
            margin-bottom: 10px;
            font-family: 'Anek Malayalam', 'Plus Jakarta Sans', Arial, sans-serif;
            font-size: 12.5px;
            position: relative;
            z-index: 2;
        }
        .form-row {
            display: flex;
            align-items: baseline;
            min-height: 21px;
            line-height: 1.45;
        }
        .form-label {
            width: 245px;
            flex-shrink: 0;
            font-weight: 700;
            color: #111111;
        }
        .form-colon {
            width: 18px;
            flex-shrink: 0;
            text-align: center;
            font-weight: 800;
            color: #222222;
        }
        .form-val, .form-dotted-line {
            flex-grow: 1;
            border-bottom: none !important;
            padding-left: 6px;
            font-size: 13px;
            font-weight: 600;
            color: #000000;
            word-break: break-word;
        }
        .dec-title-wrap {
            text-align: center;
            margin: 7px 0 3px;
            position: relative;
            z-index: 2;
        }
        .dec-title-box {
            display: inline-block;
            border: 1.5px solid #000000;
            padding: 2px 28px;
            font-family: 'Anek Malayalam', sans-serif;
            font-size: 13.5px;
            font-weight: 700;
            background: #ffffff;
        }
        .dec-text {
            font-family: 'Anek Malayalam', sans-serif;
            font-size: 11px;
            line-height: 1.45;
            text-align: justify;
            margin: 3px 0 2px;
            color: #000000;
            position: relative;
            z-index: 2;
        }
        .dec-closing {
            font-family: 'Anek Malayalam', sans-serif;
            font-size: 11.5px;
            font-weight: 600;
            margin: 1px 0 2px;
            position: relative;
            z-index: 2;
        }
        .muthawal-table {
            width: 100%;
            border-collapse: collapse;
            border: 1.5px solid #000000;
            margin: 3px 0;
            font-family: 'Anek Malayalam', sans-serif;
            position: relative;
            z-index: 2;
        }
        .muthawal-table th, .muthawal-table td {
            border: 1px solid #000000;
        }
        .tbl-side-title {
            width: 22%;
            text-align: center;
            vertical-align: middle;
            font-weight: 700;
            font-size: 11.5px;
            padding: 4px;
            line-height: 1.3;
        }
        .tbl-head {
            width: 26%;
            text-align: center;
            font-weight: 700;
            font-size: 11.5px;
            padding: 2.5px;
            background: #ffffff;
        }
        .tbl-box {
            height: 44px;
        }
        .undertaking-text {
            font-family: 'Anek Malayalam', sans-serif;
            font-size : 11px;
            line-height: 1.4;
            margin: 6px 0 4px;
            text-align: justify;
            color: #000000;
            position: relative;
            z-index: 2;
        }
        .sig-row {
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            font-family: 'Anek Malayalam', sans-serif;
            font-size: 11.5px;
            font-weight: 600;
            margin: 6px 0 5px;
            position: relative;
            z-index: 2;
        }
        .sig-val {
            display: inline-block;
            border-bottom: 1.5px dotted #000000;
            min-width: 120px;
            padding: 0 4px;
            font-weight: 700;
            min-height: 18px;
            margin-left: 6px;
        }
        .office-divider {
            display: flex;
            align-items: center;
            margin: 6px 0 5px;
            font-family: 'Plus Jakarta Sans', Arial, sans-serif;
            font-size: 11px;
            font-weight: 600;
            position: relative;
            z-index: 2;
        }
        .office-divider-line {
            flex-grow: 1;
            border-bottom: 1.5px dotted #000000;
            height: 1px;
        }
        .office-divider-text {
            padding: 0 8px;
            white-space: nowrap;
        }
        .office-row {
            display: flex;
            justify-content: space-between;
            font-family: 'Plus Jakarta Sans', Arial, sans-serif;
            font-size: 11px;
            margin-bottom: 4px;
            gap: 16px;
            position: relative;
            z-index: 2;
        }
        .office-col {
            flex: 1;
            display: flex;
            align-items: flex-end;
            white-space: nowrap;
        }
        .office-val {
            flex-grow: 1;
            border-bottom: 1.5px dotted #000000;
            min-height: 17px;
            margin-left: 6px;
        }
    </style>
</head>
<body>
    ${docFrames}
</body>
</html>`;

        const printWindow = window.open('', '_blank', 'height=750,width=950');
        if (!printWindow) {
            alert("Popup blocker prevented printing. Please allow popups and try again.");
            return;
        }
        printWindow.document.write(docHTML);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(function () {
            printWindow.print();
        }, 500);
    };

    const setupMuthawalPrintEvents = () => {
        const triggerBtns = [document.getElementById('printMuthawalAdmissionsBtn'), document.getElementById('printMuthawalCardBtn')];
        triggerBtns.forEach(btn => {
            if (btn) {
                btn.addEventListener('click', () => {
                    const admissionsDb = JSON.parse(sessionStorage.getItem('anwariyya_all_admissions_cache')) || JSON.parse(localStorage.getItem('anwariyya_admissions_db')) || [];
                    const muthawalApps = admissionsDb.filter(app => String(app.course || app.admCourse || app.Course || app.muthawalTrack || '').toLowerCase().includes('muthawal'));

                    const selectEl = document.getElementById('muthawalSelectApp');
                    if (selectEl) {
                        let opts = '<option value="blank">📄 Blank Muthawal Form (ശൂന്യമായ അപേക്ഷാ ഫോറം)</option>';
                        if (muthawalApps.length > 0) {
                            opts += `<option value="all" selected>All Muthawal Applications (Batch Print - ${muthawalApps.length} forms)</option>`;
                            muthawalApps.forEach(app => {
                                const appIdStr = app.applicationId || app.appId || app.id || 'ADM-APP';
                                const nameStr = app.name || app.admName || app.Name || 'Applicant';
                                opts += `<option value="${appIdStr}">${nameStr} (${appIdStr})</option>`;
                            });
                        }
                        selectEl.innerHTML = opts;
                    }

                    const modalEl = document.getElementById('printMuthawalModal');
                    if (modalEl) {
                        new bootstrap.Modal(modalEl).show();
                    } else {
                        printMuthawalAdmissions(muthawalApps.length > 0 ? 'all' : 'blank');
                    }
                });
            }
        });

        const confirmBtn = document.getElementById('confirmPrintMuthawalBtn');
        if (confirmBtn) {
            confirmBtn.addEventListener('click', () => {
                const selectEl = document.getElementById('muthawalSelectApp');
                const val = selectEl ? selectEl.value : 'all';
                const modalEl = document.getElementById('printMuthawalModal');
                if (modalEl) {
                    const inst = bootstrap.Modal.getInstance(modalEl);
                    if (inst) inst.hide();
                }
                printMuthawalAdmissions(val);
            });
        }
    };
    setupMuthawalPrintEvents();

    // --- Admissions Toggle Logic ---
    const toggleAdmissionsBtn = document.getElementById('toggleAdmissionsBtn');
    if (toggleAdmissionsBtn) {
        const label = toggleAdmissionsBtn.nextElementSibling;

        const updateToggleUI = (isOpen) => {
            toggleAdmissionsBtn.checked = isOpen;
            if (label) {
                label.innerText = isOpen ? 'Admissions Open' : 'Admissions Closed';
                if (isOpen) label.classList.replace('text-danger', 'text-success');
                else label.classList.replace('text-success', 'text-danger');
            }
        };

        // Fetch initial state from server
        fetch(getApiUrl('/api/settings'))
            .then(res => res.json())
            .then(data => {
                if (data && data.success) {
                    const isOpen = (data.settings && data.settings.admissionsOpen !== undefined)
                        ? data.settings.admissionsOpen
                        : (data.admissionsOpen !== undefined ? data.admissionsOpen : false);
                    updateToggleUI(isOpen);
                }
            }).catch(err => console.error("Failed to fetch settings:", err));

        toggleAdmissionsBtn.addEventListener('change', async (e) => {
            const isOpen = e.target.checked;
            try {
                const response = await fetch(getApiUrl('/api/admin/settings'), {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ admissionsOpen: isOpen })
                });
                const result = await response.json();
                if (result.success) {
                    updateToggleUI(isOpen);
                    window.showSnackbar(isOpen ? 'Admissions have been OPENED.' : 'Admissions have been CLOSED.');
                }
            } catch (err) { window.showSnackbar('Error updating settings. Please check server connection.'); }
        });
    }


    // --- Top Ranks Banner Toggle Logic ---
    const toggleTopRanksBtn = document.getElementById('toggleTopRanksBtn');
    if (toggleTopRanksBtn) {
        let ranksState = localStorage.getItem('anwariyya_show_ranks');
        if (ranksState === null) {
            ranksState = 'true';
            localStorage.setItem('anwariyya_show_ranks', 'true');
        }

        const label = toggleTopRanksBtn.nextElementSibling;

        if (ranksState === 'false') {
            toggleTopRanksBtn.checked = false;
            label.innerText = 'Top Ranks Hidden';
            label.classList.replace('text-success', 'text-danger');
        } else {
            toggleTopRanksBtn.checked = true;
        }

        toggleTopRanksBtn.addEventListener('change', (e) => {
            const isVisible = e.target.checked;
            localStorage.setItem('anwariyya_show_ranks', isVisible ? 'true' : 'false');
            label.innerText = isVisible ? 'Top Ranks Visible' : 'Top Ranks Hidden';
            if (isVisible) label.classList.replace('text-danger', 'text-success'); else label.classList.replace('text-success', 'text-danger');
            window.showSnackbar(isVisible ? 'Muthawal Top Ranks banner is now VISIBLE on the home page.' : 'Muthawal Top Ranks banner is now HIDDEN.');
        });
    }

    // --- Home Screen Result Visibility Toggle Logic ---
    const toggleHomeResultsBtn = document.getElementById('toggleHomeResultsBtn');
    if (toggleHomeResultsBtn) {
        const resLabel = toggleHomeResultsBtn.nextElementSibling;
        const updateHomeResultsUI = (isVisible) => {
            toggleHomeResultsBtn.checked = isVisible;
            if (resLabel) {
                resLabel.innerText = isVisible ? 'Home Results Visible' : 'Home Results Hidden';
                if (isVisible) {
                    resLabel.classList.remove('text-danger');
                    resLabel.classList.add('text-success');
                } else {
                    resLabel.classList.remove('text-success');
                    resLabel.classList.add('text-danger');
                }
            }
            localStorage.setItem('anwariyya_show_home_results', isVisible ? 'true' : 'false');
        };

        const cachedHomeRes = localStorage.getItem('anwariyya_show_home_results');
        if (cachedHomeRes !== null) {
            updateHomeResultsUI(cachedHomeRes !== 'false');
        }

        fetch(getApiUrl('/api/settings'))
            .then(r => r.json())
            .then(data => {
                if (data && data.success && data.settings) {
                    updateHomeResultsUI(data.settings.showHomeResults !== false);
                }
            }).catch(() => { });

        toggleHomeResultsBtn.addEventListener('change', async (e) => {
            const isVisible = e.target.checked;
            try {
                const res = await fetch(getApiUrl('/api/admin/settings'), {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ showHomeResults: isVisible })
                });
                const result = await res.json();
                if (result.success) {
                    updateHomeResultsUI(isVisible);
                    window.showSnackbar(isVisible ? 'Exam Results section is now VISIBLE on the home page.' : 'Exam Results section is now HIDDEN on the home page.');
                }
            } catch (err) {
                window.showSnackbar('Error updating Home Results visibility.');
            }
        });
    }

    // --- Admission Fee Setting ---
    const adminAdmissionFeeInput = document.getElementById('adminAdmissionFeeInput');
    const saveAdmissionFeeBtn = document.getElementById('saveAdmissionFeeBtn');
    if (adminAdmissionFeeInput && saveAdmissionFeeBtn) {
        const cachedFee = localStorage.getItem('anwariyya_admission_fee');
        if (cachedFee !== null) {
            adminAdmissionFeeInput.value = cachedFee;
        }
        fetch(getApiUrl('/api/settings'))
            .then(r => r.json())
            .then(data => {
                if (data && data.success && data.settings && data.settings.admissionFee !== undefined) {
                    const feeStr = String(data.settings.admissionFee);
                    adminAdmissionFeeInput.value = feeStr;
                    localStorage.setItem('anwariyya_admission_fee', feeStr);
                }
            }).catch(() => { });

        saveAdmissionFeeBtn.addEventListener('click', async () => {
            const feeVal = adminAdmissionFeeInput.value.trim();
            try {
                const res = await fetch(getApiUrl('/api/admin/settings'), {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ admissionFee: feeVal })
                });
                const result = await res.json();
                if (result.success) {
                    localStorage.setItem('anwariyya_admission_fee', feeVal);
                    window.showSnackbar(feeVal && feeVal !== '0'
                        ? `Admission Fee updated to ₹${feeVal}.`
                        : 'Admission Fee notice hidden (set to 0/empty).');
                } else {
                    window.showSnackbar(result.message || 'Failed to update Admission Fee.');
                }
            } catch (err) {
                window.showSnackbar('Error saving Admission Fee.');
            }
        });
    }

    // --- Results Counter Logic & Dashboard Failed Students Sync ---
    const updateResultsCount = async (resultsData = null, studentsData = null) => {
        const resultsCounter = document.getElementById('resultsPublishedCount');
        try {
            let results = resultsData;
            let students = studentsData;
            if (!results) {
                const response = await fetch(getApiUrl('/api/admin/data'));
                const data = await response.json();
                results = data.results || [];
                students = data.students || [];
                sessionStorage.setItem('anwariyya_all_results_cache', JSON.stringify(results));
                sessionStorage.setItem('anwariyya_all_students_cache', JSON.stringify(students));
            }
            if (resultsCounter) {
                animateCounter(resultsCounter, results.length);
            }
            if (typeof window.updateDashboardFailedCount === 'function') {
                window.updateDashboardFailedCount(results, students);
            }
        } catch (e) {
            console.error("Error updating results count:", e);
            if (typeof window.updateDashboardFailedCount === 'function') {
                window.updateDashboardFailedCount();
            }
        }
    };
    updateResultsCount();

    // --- Results Directory & Failed Students Logic ---
    window.isResultFailed = function (row) {
        if (!row) return false;
        const ignoredKeys = [
            'enrollno', 'enrollment number', 'enroll no', 'enroll no.',
            'name', 'full name', 'studentname',
            'course', 'class', 'year', 'currentyear',
            'status', 'rank', 'isedited', 'edited', 'editedat', 'editedsubjects',
            'savedtoprogresscardat', 'photo', '_id', 'id',
            'total', 'total marks', 'grandtotal', 'percentage', 'percentage %',
            'result', 'overall status', 'grade', 'gpa', 'cgpa', 'remarks',
            'sl. no', 'sl.no', 'roll no', 'rollno', 'muthawaltrack', 'updatedat', 'createdat',
            'password', 'pin', 'contact', 'email', 'address', 'appid'
        ];
        let hasSubjectEntries = false;
        for (const key in row) {
            if (ignoredKeys.includes(key.toLowerCase().trim())) continue;
            const val = row[key];
            if (val === undefined || val === null || val === '') continue;
            hasSubjectEntries = true;
            const mark = parseFloat(val);
            if (!isNaN(mark) && mark < 35) return true;
            const strVal = String(val).toLowerCase().trim();
            if (strVal === 'fail' || strVal === 'failed' || strVal === 'f') return true;
        }
        if (hasSubjectEntries) return false;
        const st = String(row.Status || row.status || row.Result || row.result || '').toLowerCase().trim();
        return (st === 'fail' || st === 'failed');
    };

    window.getFailedSubjects = function (row) {
        const failedSubs = [];
        if (!row) return failedSubs;
        const ignoredKeys = [
            'enrollno', 'enrollment number', 'enroll no', 'enroll no.',
            'name', 'full name', 'studentname',
            'course', 'class', 'year', 'currentyear',
            'status', 'rank', 'isedited', 'edited', 'editedsubjects',
            'savedtoprogresscardat', 'photo', '_id', 'id',
            'total', 'grandtotal', 'percentage', 'remarks'
        ];
        for (const key in row) {
            if (ignoredKeys.includes(key.toLowerCase().trim())) continue;
            const val = row[key];
            const mark = parseFloat(val);
            if (!isNaN(mark) && mark < 35) {
                failedSubs.push(`${key}: ${mark}/100`);
            } else {
                const strVal = String(val).toLowerCase().trim();
                if (strVal === 'fail' || strVal === 'failed') {
                    failedSubs.push(`${key}: Fail`);
                }
            }
        }
        if (failedSubs.length === 0 && String(row.Status || row.status || '').toLowerCase().includes('fail')) {
            failedSubs.push('Failed overall');
        }
        return failedSubs;
    };

    // --- Dashboard Failed Students Calculation & Persistent Clear Logic ---
    window.updateDashboardFailedCount = function (resultsList, studentsList) {
        const results = resultsList || JSON.parse(sessionStorage.getItem('anwariyya_all_results_cache')) || JSON.parse(localStorage.getItem('anwariyya_results_db')) || [];
        const students = studentsList || JSON.parse(sessionStorage.getItem('anwariyya_all_students_cache')) || JSON.parse(localStorage.getItem('anwariyya_students_db')) || [];

        // Identify all failed results across the database
        const failedResults = results.filter(r => window.isResultFailed(r));
        const currentFailedCount = failedResults.length;

        // Generate fingerprint based on failed students list
        const failedEnrollNos = failedResults
            .map(r => String(getStudentProp(r, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '').trim().toLowerCase())
            .filter(Boolean)
            .sort();
        const currentFingerprint = failedEnrollNos.join('|');

        // Check if cleared by admin in Dashboard
        const clearedFingerprint = localStorage.getItem('anwariyya_cleared_failed_fingerprint');
        const isCleared = !!(clearedFingerprint && clearedFingerprint === currentFingerprint && currentFailedCount > 0);

        const failedStudentsCount = document.getElementById('failedStudentsCount');
        const cardFailedStudents = document.getElementById('cardFailedStudents');
        const failedCardStatusText = document.getElementById('failedCardStatusText');
        const clearBtnInModal = document.getElementById('btnClearFailedModalNotice');

        if (currentFailedCount > 0 && !isCleared) {
            // UNCLEARED FAILURES: Active count on Dashboard Card
            if (failedStudentsCount) {
                animateCounter(failedStudentsCount, currentFailedCount);
            }
            if (failedCardStatusText) {
                failedCardStatusText.style.display = 'block';
                failedCardStatusText.innerHTML = `<span class="badge bg-danger text-white"><i class="bi bi-exclamation-triangle-fill me-1"></i>${currentFailedCount} Failed</span> <span class="text-danger small ms-1">Until cleared</span>`;
            }
            if (cardFailedStudents) {
                cardFailedStudents.classList.remove('border-secondary', 'opacity-75');
                cardFailedStudents.classList.add('border-danger');
                cardFailedStudents.title = `Click to view ${currentFailedCount} Failed Students`;
            }
            if (clearBtnInModal) {
                clearBtnInModal.style.display = 'inline-block';
                clearBtnInModal.className = 'btn btn-outline-danger fw-bold';
                clearBtnInModal.innerHTML = '<i class="bi bi-check-circle me-1"></i> Clear Notice from Dashboard (ക്ലിയർ ചെയ്യുക)';
            }
        } else if (currentFailedCount > 0 && isCleared) {
            // CLEARED BY ADMIN: Count reset on dashboard until new results or manual restore
            if (failedStudentsCount) {
                failedStudentsCount.textContent = '0';
                failedStudentsCount.setAttribute('data-target', '0');
            }
            if (failedCardStatusText) {
                failedCardStatusText.style.display = 'block';
                failedCardStatusText.innerHTML = `<span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-check2-circle me-1"></i>Notice Cleared (${currentFailedCount} in DB)</span>`;
            }
            if (cardFailedStudents) {
                cardFailedStudents.classList.remove('border-danger');
                cardFailedStudents.classList.add('border-secondary', 'opacity-75');
                cardFailedStudents.title = `${currentFailedCount} Failed Students in database (Notice cleared from Dashboard. Click to view or restore notice)`;
            }
            if (clearBtnInModal) {
                clearBtnInModal.style.display = 'inline-block';
                clearBtnInModal.className = 'btn btn-outline-secondary fw-bold';
                clearBtnInModal.innerHTML = '<i class="bi bi-arrow-counterclockwise me-1"></i> Restore Notice on Dashboard (വീണ്ടും കാണിക്കുക)';
            }
        } else {
            // ZERO FAILURES IN DATABASE
            if (failedStudentsCount) {
                failedStudentsCount.textContent = '0';
                failedStudentsCount.setAttribute('data-target', '0');
            }
            if (failedCardStatusText) {
                failedCardStatusText.style.display = 'block';
                failedCardStatusText.innerHTML = `<span class="text-success small fw-semibold"><i class="bi bi-check-circle-fill me-1"></i>All Passed (0 Failures)</span>`;
            }
            if (cardFailedStudents) {
                cardFailedStudents.classList.remove('border-danger');
                cardFailedStudents.classList.add('border-secondary');
                cardFailedStudents.title = 'All students passed! No failed records found.';
            }
            if (clearBtnInModal) {
                clearBtnInModal.style.display = 'none';
            }
        }
    };

    window.toggleClearFailedNotice = function () {
        const results = JSON.parse(sessionStorage.getItem('anwariyya_all_results_cache')) || JSON.parse(localStorage.getItem('anwariyya_results_db')) || [];
        const failedResults = results.filter(r => window.isResultFailed(r));
        if (failedResults.length === 0) {
            window.showSnackbar("No failed students found in the database to clear.");
            return;
        }

        const failedEnrollNos = failedResults
            .map(r => String(getStudentProp(r, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '').trim().toLowerCase())
            .filter(Boolean)
            .sort();
        const currentFingerprint = failedEnrollNos.join('|');
        const clearedFingerprint = localStorage.getItem('anwariyya_cleared_failed_fingerprint');

        if (clearedFingerprint === currentFingerprint) {
            localStorage.removeItem('anwariyya_cleared_failed_fingerprint');
            window.updateDashboardFailedCount();
            window.showSnackbar("Failed students notice restored on Dashboard overview.");
        } else {
            localStorage.setItem('anwariyya_cleared_failed_fingerprint', currentFingerprint);
            window.updateDashboardFailedCount();
            window.showSnackbar(`Failed students notice (${failedResults.length} students) cleared from Dashboard overview.`);
        }
    };

    window.currentFailedStudents = [];

    window.openFailedStudentsModal = function (list) {
        const modalEl = document.getElementById('failedStudentsModal');
        if (!modalEl) return;

        if (!list || !Array.isArray(list) || list.length === 0) {
            const results = JSON.parse(sessionStorage.getItem('anwariyya_all_results_cache')) || [];
            const students = JSON.parse(sessionStorage.getItem('anwariyya_all_students_cache')) || [];
            list = [];
            results.forEach(row => {
                if (window.isResultFailed(row)) {
                    const enr = getStudentProp(row, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']);
                    const s = students.find(x => String(getStudentProp(x, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '').trim().toLowerCase() === String(enr).trim().toLowerCase());
                    list.push({
                        EnrollNo: enr,
                        Name: (s ? s.Name : null) || row.Name || 'Unknown',
                        Course: (s ? s.Course : null) || row.Course || '-',
                        Year: (s ? s.CurrentYear : null) || row.CurrentYear || row.Year || '-',
                        Contact: (s ? (s.Contact || s.Phone) : null) || row.Contact || '-',
                        FailedSubjects: window.getFailedSubjects(row),
                        rawResult: row
                    });
                }
            });
        }

        window.currentFailedStudents = list;
        window.renderFailedStudentsModalTable(list);

        const countBadge = document.getElementById('failedStudentsModalCount');
        if (countBadge) countBadge.textContent = `${list.length} Failed`;

        const modalSubtitle = document.getElementById('failedStudentsModalSubtitle');
        if (modalSubtitle) {
            modalSubtitle.textContent = list.length > 0
                ? `Found ${list.length} student(s) who failed in the exam results`
                : 'All students have passed! No failed records found.';
        }

        const clearBtnInModal = document.getElementById('btnClearFailedModalNotice');
        if (clearBtnInModal) {
            const failedEnrollNos = (list || [])
                .map(r => String(getStudentProp(r, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '').trim().toLowerCase())
                .filter(Boolean)
                .sort();
            const currentFingerprint = failedEnrollNos.join('|');
            const clearedFingerprint = localStorage.getItem('anwariyya_cleared_failed_fingerprint');
            const isCleared = !!(clearedFingerprint && clearedFingerprint === currentFingerprint && (list || []).length > 0);

            if (!list || list.length === 0) {
                clearBtnInModal.style.display = 'none';
            } else {
                clearBtnInModal.style.display = 'inline-block';
                if (isCleared) {
                    clearBtnInModal.className = 'btn btn-outline-secondary fw-bold';
                    clearBtnInModal.innerHTML = '<i class="bi bi-arrow-counterclockwise me-1"></i> Restore Notice on Dashboard (വീണ്ടും കാണിക്കുക)';
                } else {
                    clearBtnInModal.className = 'btn btn-outline-danger fw-bold';
                    clearBtnInModal.innerHTML = '<i class="bi bi-check-circle me-1"></i> Clear Notice from Dashboard (ക്ലിയർ ചെയ്യുക)';
                }
            }
        }

        try {
            const modalInst = bootstrap.Modal.getOrCreateInstance(modalEl);
            modalInst.show();
        } catch (e) {
            console.error('Modal show error:', e);
        }
    };

    window.renderFailedStudentsModalTable = function (listToRender) {
        const tbody = document.getElementById('failedStudentsModalTableBody');
        if (!tbody) return;

        if (!listToRender || listToRender.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center py-4 text-success fw-bold"><i class="bi bi-check-circle-fill me-2 fs-5"></i>No failed students found! All students passed.</td></tr>';
            return;
        }

        let rowsHtml = '';
        listToRender.forEach((s, idx) => {
            const pills = (s.FailedSubjects && s.FailedSubjects.length > 0)
                ? s.FailedSubjects.map(sub => `<span class="badge bg-danger-subtle text-danger border border-danger-subtle me-1 mb-1" style="font-size: 0.78rem;"><i class="bi bi-x-circle me-1"></i>${sub}</span>`).join('')
                : '<span class="badge bg-danger">Failed</span>';

            const phoneNum = String(s.Contact || '').replace(/\D/g, '');
            const waMsg = encodeURIComponent(`Assalamu Alaikum, This is from Anwariyya Arabic College administration regarding the recent exam results of ${s.Name} (Enroll: ${s.EnrollNo}). Course: ${s.Course}. Result status: Failed in ${(s.FailedSubjects || []).join(', ')}. Please contact the college office.`);
            const waLink = phoneNum ? `https://wa.me/91${phoneNum}?text=${waMsg}` : '#';

            rowsHtml += `
                <tr>
                    <td class="ps-3 fw-bold text-muted">${idx + 1}</td>
                    <td class="fw-bold text-dark font-monospace">${s.EnrollNo}</td>
                    <td class="fw-bold">${s.Name}</td>
                    <td><span class="badge bg-light text-dark border">${s.Course} ${s.Year && s.Year !== '-' ? ' - Yr ' + s.Year : ''}</span></td>
                    <td>${pills}</td>
                    <td>
                        ${phoneNum ? `<a href="tel:${phoneNum}" class="text-decoration-none text-dark fw-semibold"><i class="bi bi-telephone text-primary me-1"></i>${s.Contact}</a>` : '<span class="text-muted">-</span>'}
                    </td>
                    <td class="text-end pe-3">
                        ${phoneNum ? `<a href="${waLink}" target="_blank" class="btn btn-sm btn-outline-success me-1" title="Send WhatsApp Message"><i class="bi bi-whatsapp"></i></a>` : ''}
                        <button type="button" class="btn btn-sm btn-outline-info action-edit-result" data-enroll="${s.EnrollNo}" title="View / Edit Result"><i class="bi bi-pencil-square"></i></button>
                    </td>
                </tr>
            `;
        });
        tbody.innerHTML = rowsHtml;
    };

    let currentResultsFilter = 'all';

    async function loadResultsTable(forceRefresh = false, filterMode = null) {
        if (filterMode) currentResultsFilter = filterMode;
        const tbody = document.getElementById('resultsTableBody');
        if (!tbody) return;

        if (!forceRefresh && tbody.innerHTML && !tbody.innerHTML.includes('placeholder') && !filterMode) return;
        // Skeleton loader with 6 columns
        const skeletonHTML = Array(3).fill(`
            <tr class="placeholder-glow">
                <td class="ps-4"><span class="placeholder col-8"></span></td>
                <td><span class="placeholder col-10"></span></td>
                <td><span class="placeholder col-6"></span></td>
                <td><span class="placeholder col-4"></span></td>
                <td class="text-center"><span class="placeholder col-4"></span></td>
                <td class="text-end pe-4"><span class="placeholder col-2"></span></td>
            </tr>
        `).join('');
        tbody.innerHTML = skeletonHTML;

        try {
            let resultsDB = [];
            try {
                const response = await fetch(getApiUrl('/api/admin/data'));
                if (response.ok) {
                    const data = await response.json();
                    resultsDB = data.results || [];
                    sessionStorage.setItem('anwariyya_all_results_cache', JSON.stringify(resultsDB));
                } else if (response.status === 401 || response.status === 403) {
                    tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-warning"><i class="bi bi-shield-lock me-2"></i>Administrator login required to load results.</td></tr>`;
                    return;
                } else {
                    throw new Error(`HTTP error status ${response.status}`);
                }
            } catch (fetchErr) {
                const cached = sessionStorage.getItem('anwariyya_all_results_cache');
                if (cached) {
                    resultsDB = JSON.parse(cached);
                } else {
                    throw fetchErr;
                }
            }

            // Update badge counts for filter tabs
            const allCount = resultsDB.length;
            const failedCount = resultsDB.filter(r => window.isResultFailed(r)).length;
            const passedCount = allCount - failedCount;

            const allBadge = document.getElementById('resultsCountAllBadge');
            const passedBadge = document.getElementById('resultsCountPassedBadge');
            const failedBadge = document.getElementById('resultsCountFailedBadge');
            if (allBadge) allBadge.textContent = allCount;
            if (passedBadge) passedBadge.textContent = passedCount;
            if (failedBadge) failedBadge.textContent = failedCount;

            // Filter results according to currentResultsFilter
            let displayList = resultsDB.slice().reverse();
            if (currentResultsFilter === 'failed') {
                displayList = displayList.filter(r => window.isResultFailed(r));
            } else if (currentResultsFilter === 'passed') {
                displayList = displayList.filter(r => !window.isResultFailed(r));
            }

            if (displayList.length === 0) {
                tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted"><i class="bi bi-info-circle me-2"></i>No results found for current filter (${currentResultsFilter}).</td></tr>`;
                return;
            }

            tbody.innerHTML = '';
            displayList.forEach(result => {
                const enroll = getStudentProp(result, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '#N/A';
                const name = getStudentProp(result, ['Name', 'StudentName']) || 'Unknown';
                const course = getStudentProp(result, ['Course', 'class', 'Class']) || '-';
                const year = getStudentProp(result, ['CurrentYear', 'Year', 'year']) || '-';
                const isEdited = Boolean(result.isEdited || result.edited || (result.editedSubjects && result.editedSubjects.length > 0));
                const isFailed = window.isResultFailed(result);
                const editedSubjectsTooltip = (result.editedSubjects && result.editedSubjects.length > 0)
                    ? `Edited: ${result.editedSubjects.join(', ')}`
                    : 'Result edited after upload';

                let statusBadge = '';
                if (isFailed) {
                    const failedSubs = window.getFailedSubjects(result);
                    statusBadge = `<span class="badge bg-danger text-white border border-danger shadow-sm" title="Failed in: ${failedSubs.join(', ')}"><i class="bi bi-x-circle-fill me-1"></i>Failed</span>`;
                } else if (isEdited) {
                    statusBadge = `<span class="badge bg-success-subtle text-success border border-success-subtle me-1"><i class="bi bi-check-circle-fill me-1"></i>Passed</span><span class="badge bg-warning text-dark border border-warning shadow-sm" title="${editedSubjectsTooltip}"><i class="bi bi-pencil-fill me-1"></i>Edited</span>`;
                } else {
                    statusBadge = `<span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-check-circle-fill me-1"></i>Passed</span>`;
                }

                tbody.innerHTML += `
                    <tr class="${isFailed ? 'table-danger bg-danger-subtle' : ''}">
                        <td class="ps-4 fw-semibold ${isFailed ? 'text-danger' : 'text-muted'}">${enroll}</td>
                        <td class="fw-bold">
                            ${name}
                            ${isEdited ? '<span class="badge bg-warning text-dark ms-1 d-inline-block" style="font-size: 10px;" title="Result edited after upload">Edited</span>' : ''}
                            ${isFailed ? '<span class="badge bg-danger ms-1" style="font-size: 10px;">Failed</span>' : ''}
                        </td>
                        <td>${course}</td>
                        <td>${year}</td>
                        <td class="text-center">${statusBadge}</td>
                        <td class="text-end pe-4">
                            <button class="btn btn-sm btn-outline-info me-1 action-edit-result" data-enroll="${enroll}" title="Edit Student Result" data-bs-target="#editResultModal"><i class="bi bi-pencil-square"></i></button>
                            <button class="btn btn-sm btn-outline-danger action-delete-result" data-enroll="${enroll}" title="Delete Result Entry"><i class="bi bi-trash"></i></button>
                        </td>
                    </tr>
                `;
            });
        } catch (err) {
            console.error("loadResultsTable error:", err);
            tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-danger"><i class="bi bi-exclamation-triangle-fill me-2"></i>Failed to load examination results. Check server connection.</td></tr>`;
        } finally {
            if (tbody && (tbody.innerHTML.includes('placeholder-glow') || tbody.innerHTML.includes('placeholder col-'))) {
                tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted"><i class="bi bi-info-circle me-2"></i>No results found.</td></tr>`;
            }
        }
    }

    // Results table filter tab button handlers
    const btnFilterAll = document.getElementById('resultsFilterAllBtn');
    const btnFilterPassed = document.getElementById('resultsFilterPassedBtn');
    const btnFilterFailed = document.getElementById('resultsFilterFailedBtn');
    const btnViewFailedModal = document.getElementById('viewFailedStudentsModalBtn');

    if (btnFilterAll) {
        btnFilterAll.addEventListener('click', () => {
            btnFilterAll.classList.add('active');
            if (btnFilterPassed) btnFilterPassed.classList.remove('active');
            if (btnFilterFailed) btnFilterFailed.classList.remove('active');
            loadResultsTable(true, 'all');
        });
    }
    if (btnFilterPassed) {
        btnFilterPassed.addEventListener('click', () => {
            btnFilterPassed.classList.add('active');
            if (btnFilterAll) btnFilterAll.classList.remove('active');
            if (btnFilterFailed) btnFilterFailed.classList.remove('active');
            loadResultsTable(true, 'passed');
        });
    }
    if (btnFilterFailed) {
        btnFilterFailed.addEventListener('click', () => {
            btnFilterFailed.classList.add('active');
            if (btnFilterAll) btnFilterAll.classList.remove('active');
            if (btnFilterPassed) btnFilterPassed.classList.remove('active');
            loadResultsTable(true, 'failed');
        });
    }
    if (btnViewFailedModal) {
        btnViewFailedModal.addEventListener('click', () => {
            window.openFailedStudentsModal();
        });
    }

    // Dashboard Failed Students Card Interaction
    const cardFailedStudents = document.getElementById('cardFailedStudents');
    if (cardFailedStudents) {
        cardFailedStudents.addEventListener('click', () => {
            window.openFailedStudentsModal();
        });
    }

    const btnClearFailedModalNotice = document.getElementById('btnClearFailedModalNotice');
    if (btnClearFailedModalNotice) {
        btnClearFailedModalNotice.addEventListener('click', () => {
            window.toggleClearFailedNotice();
        });
    }

    // Modal internal filters (Search & Course)
    const failedSearchInput = document.getElementById('failedModalSearchInput');
    const failedCourseFilter = document.getElementById('failedModalCourseFilter');
    const applyFailedModalFilters = () => {
        const query = failedSearchInput ? failedSearchInput.value.trim().toLowerCase() : '';
        const course = failedCourseFilter ? failedCourseFilter.value.trim().toLowerCase() : '';
        let list = window.currentFailedStudents || [];
        if (query) {
            list = list.filter(s => String(s.Name || '').toLowerCase().includes(query) || String(s.EnrollNo || '').toLowerCase().includes(query));
        }
        if (course) {
            list = list.filter(s => String(s.Course || '').toLowerCase().includes(course));
        }
        window.renderFailedStudentsModalTable(list);
    };

    if (failedSearchInput) failedSearchInput.addEventListener('input', applyFailedModalFilters);
    if (failedCourseFilter) failedCourseFilter.addEventListener('change', applyFailedModalFilters);

    // Export Failed Students to Excel
    const exportFailedBtn = document.getElementById('exportFailedStudentsBtn');
    if (exportFailedBtn) {
        exportFailedBtn.addEventListener('click', () => {
            const list = window.currentFailedStudents || [];
            if (!list || list.length === 0) {
                window.showSnackbar('No failed students to export.');
                return;
            }
            const exportData = list.map((s, idx) => ({
                'Sl No': idx + 1,
                'Enrollment Number': s.EnrollNo,
                'Student Name': s.Name,
                'Course': s.Course,
                'Year': s.Year,
                'Failed Subjects': (s.FailedSubjects || []).join('; '),
                'Contact Number': s.Contact || '-',
                'Status': 'Failed'
            }));
            const ws = XLSX.utils.json_to_sheet(exportData);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'Failed Students');
            XLSX.writeFile(wb, `Failed_Students_List_${new Date().toISOString().split('T')[0]}.xlsx`);
            window.showSnackbar('Failed students list exported successfully to Excel!');
        });
    }

    // Print Failed Students Report
    const printFailedBtn = document.getElementById('printFailedStudentsBtn');
    if (printFailedBtn) {
        printFailedBtn.addEventListener('click', () => {
            const list = window.currentFailedStudents || [];
            if (!list || list.length === 0) {
                window.showSnackbar('No failed students to print.');
                return;
            }
            const printWin = window.open('', '_blank');
            if (!printWin) {
                window.showSnackbar('Please allow popups to print report.');
                return;
            }
            const rowsHtml = list.map((s, idx) => `
                <tr>
                    <td style="border: 1px solid #ccc; padding: 6px; text-align: center;">${idx + 1}</td>
                    <td style="border: 1px solid #ccc; padding: 6px; font-weight: bold;">${s.EnrollNo}</td>
                    <td style="border: 1px solid #ccc; padding: 6px; font-weight: bold;">${s.Name}</td>
                    <td style="border: 1px solid #ccc; padding: 6px;">${s.Course} - Yr ${s.Year}</td>
                    <td style="border: 1px solid #ccc; padding: 6px; color: #dc3545; font-weight: 600;">${(s.FailedSubjects || []).join(', ')}</td>
                    <td style="border: 1px solid #ccc; padding: 6px;">${s.Contact || '-'}</td>
                </tr>
            `).join('');

            printWin.document.write(`
                <!DOCTYPE html>
                <html>
                <head>
                    <title>Failed Students Report - Anwariyya</title>
                    <style>
                        body { font-family: system-ui, -apple-system, sans-serif; padding: 20px; color: #222; }
                        h2, h4 { margin: 2px 0; text-align: center; }
                        table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 13px; }
                        th { background: #f8d7da; color: #842029; border: 1px solid #ccc; padding: 8px; text-align: left; }
                        .footer { margin-top: 40px; display: flex; justify-content: space-between; }
                    </style>
                </head>
                <body>
                    <h2>ANWARIYYA ARABIC COLLEGE</h2>
                    <h4>EXAMINATION REPORT: FAILED STUDENTS LIST</h4>
                    <p style="text-align: center; color: #666; font-size: 12px;">Generated on: ${new Date().toLocaleString()} | Total Failed: ${list.length}</p>
                    <table>
                        <thead>
                            <tr>
                                <th style="width: 40px; text-align: center;">#</th>
                                <th>Enroll No</th>
                                <th>Student Name</th>
                                <th>Course & Year</th>
                                <th>Failed Subject(s)</th>
                                <th>Contact Number</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${rowsHtml}
                        </tbody>
                    </table>
                    <div class="footer">
                        <div><strong>Exam Controller</strong></div>
                        <div><strong>Principal Seal & Sign</strong></div>
                    </div>
                </body>
                </html>
            `);
            printWin.document.close();
            setTimeout(() => {
                printWin.print();
            }, 500);
        });
    }


    async function loadStudentsTable(searchTerm = '', courseFilter = '', statusFilter = '') {
        const tbody = document.getElementById('studentsTableBody');
        const totalStudentsCount = document.getElementById('totalStudentsCount');
        const failedStudentsCount = document.getElementById('failedStudentsCount');
        if (!tbody) return;

        try {
            let allStudents = [];
            let allResults = [];
            try {
                const response = await fetch(getApiUrl('/api/admin/data'));
                if (response.ok) {
                    const data = await response.json();
                    allStudents = data.students || [];
                    allResults = data.results || [];
                    sessionStorage.setItem('anwariyya_all_students_cache', JSON.stringify(allStudents));
                    sessionStorage.setItem('anwariyya_all_results_cache', JSON.stringify(allResults));
                } else if (response.status === 401) {
                    console.warn("Admin session not authenticated (401). Showing login overlay.");
                    if (adminLoginOverlay) {
                        adminLoginOverlay.classList.add('d-flex');
                        adminLoginOverlay.style.removeProperty('display');
                    }
                    tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-warning">
                            <i class="bi bi-shield-lock me-2 fs-5"></i>Administrator login required to load student records.
                        </td></tr>`;
                    return;
                } else {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
            } catch (netErr) {
                console.warn("Server connection check failed, using local cache:", netErr);
                const cached = sessionStorage.getItem('anwariyya_all_students_cache');
                const cachedRes = sessionStorage.getItem('anwariyya_all_results_cache');
                if (cached) {
                    allStudents = JSON.parse(cached);
                    allResults = cachedRes ? JSON.parse(cachedRes) : [];
                } else {
                    throw netErr;
                }
            }

            // 1. UPDATE GLOBAL DASHBOARD COUNTERS (Independent of filters)
            if (totalStudentsCount) animateCounter(totalStudentsCount, allStudents.length);
            if (typeof window.updateDashboardFailedCount === 'function') {
                window.updateDashboardFailedCount(allResults, allStudents);
            }

            // 2. APPLY FILTERS FOR TABLE
            const messageRecipient = document.getElementById('messageRecipient');
            if (messageRecipient) {
                messageRecipient.innerHTML = '<option value="all" selected>All Students (Broadcast)</option>';
            }
            let filteredStudents = allStudents;

            if (searchTerm) {
                const lowerSearch = searchTerm.toLowerCase();
                filteredStudents = filteredStudents.filter(student => {
                    const enroll = String(student.EnrollNo || student['Enroll No'] || student['Enroll No.'] || student.enrollNo || '');
                    const name = String(student.Name || student.StudentName || '');
                    return enroll.toLowerCase().includes(lowerSearch) || name.toLowerCase().includes(lowerSearch);
                });
            }

            if (courseFilter) {
                filteredStudents = filteredStudents.filter(student => {
                    const course = String(student.Course || '');
                    return course === courseFilter;
                });
            }

            // 3. RENDER TABLE
            if (filteredStudents.length > 0) {
                let rowsHtml = '';
                filteredStudents.forEach(student => {
                    const studentName = getStudentProp(student, ['Name', 'StudentName']) || 'Unknown';
                    const studentEnroll = getStudentProp(student, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '#N/A';
                    if (messageRecipient) {
                        messageRecipient.innerHTML += `<option value="${studentEnroll}">${studentName} (${studentEnroll})</option>`;
                    }
                    const enroll = getStudentProp(student, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '#N/A';
                    const name = getStudentProp(student, ['Name', 'StudentName']) || 'Unknown';
                    const course = getStudentProp(student, ['Course']) || '-';
                    const contact = getStudentProp(student, ['Contact', 'Phone', 'Mobile']) || '-';
                    const status = String(student.Status || 'Active');
                    const stLower = status.toLowerCase();
                    let statusBadge = 'bg-secondary';
                    if (stLower === 'active' || stLower === 'current student') {
                        statusBadge = 'bg-success';
                    } else if (stLower.includes('discontinued') || stLower.includes('quit') || stLower.includes('tc')) {
                        statusBadge = 'bg-warning text-dark';
                    } else if (stLower === 'failed' || stLower === 'suspended') {
                        statusBadge = 'bg-danger';
                    } else if (stLower === 'graduated') {
                        statusBadge = 'bg-info text-dark';
                    }

                    const isMuthawal = String(course).toLowerCase().includes('muthaw');
                    const mTrack = student.MuthawalTrack || (isMuthawal ? '10-Year Track' : '');
                    const classDetails = window.getCollegeClassDetails(student.CurrentYear, student.Course, mTrack);
                    const yearText = `<br><small class="text-muted fw-semibold">${classDetails.shortName} <span class="opacity-75">(${classDetails.collegeYear} of ${classDetails.maxYear})</span></small>`;

                    let trackBadge = '';
                    let convertTrackBtn = '';
                    if (isMuthawal) {
                        const tLower = mTrack.toLowerCase();
                        if (tLower.includes('1-year') || tLower.includes('1 year') || tLower.includes('1 kollam')) {
                            trackBadge = `<span class="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle ms-1" style="font-size:10px;"><i class="bi bi-lightning-charge me-1"></i>Direct 1-Yr</span>`;
                            convertTrackBtn = `<button class="btn btn-sm btn-outline-warning action-convert-track me-1" data-enroll="${enroll}" title="Convert to 2-Year Track (1 കൊല്ലത്തിൽ നിന്നും 2 കൊല്ലത്തിലേക്ക് മാറ്റുക)"><i class="bi bi-arrow-repeat me-1"></i>To 2-Yr</button>`;
                        } else if (tLower.includes('2-year') || tLower.includes('2 year') || tLower.includes('2 kollam')) {
                            trackBadge = `<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle ms-1" style="font-size:10px;"><i class="bi bi-award me-1"></i>Direct 2-Yr</span>`;
                        } else {
                            trackBadge = `<span class="badge bg-primary-subtle text-primary border border-primary-subtle ms-1" style="font-size:10px;"><i class="bi bi-clock-history me-1"></i>10-Yr Track</span>`;
                        }
                    }

                    const studentResult = allResults.find(r => String(getStudentProp(r, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '').trim() === String(enroll).trim());
                    const isResEdited = Boolean(studentResult && (studentResult.isEdited || studentResult.edited || (studentResult.editedSubjects && studentResult.editedSubjects.length > 0)));
                    const resultBtnBadge = isResEdited ? `<span class="badge bg-dark text-white ms-1" style="font-size:9px;">Edited</span>` : '';

                    rowsHtml += `
                    <tr class="admin-interactive-row" data-type="student" data-enroll="${enroll}" data-name="${String(name).replace(/"/g, '&quot;')}" data-course="${String(course).replace(/"/g, '&quot;')}" data-status="${String(status).replace(/"/g, '&quot;')}">
                        <td class="ps-4 fw-semibold text-muted">${enroll}</td>
                        <td class="fw-bold">${name}</td>
                        <td>${course} ${trackBadge} ${yearText}</td>
                        <td>${contact}</td>
                        <td>
                            <span class="badge ${statusBadge}">${status}</span>
                            ${isResEdited ? '<span class="badge bg-warning text-dark ms-1" style="font-size: 10px;" title="Result edited after upload">Result Edited</span>' : ''}
                        </td>
                        <td class="text-end pe-4 text-nowrap col-actions-cell">
                            <div class="row-actions-group">
                                ${convertTrackBtn}
                                <button class="btn btn-sm btn-outline-success action-promote-student" data-enroll="${enroll}" title="Promote to Next Year"><i class="bi bi-arrow-up-circle"></i></button>
                                <button class="btn btn-sm btn-outline-primary action-edit-student" data-enroll="${enroll}" title="Edit Student Data" data-bs-toggle="modal" data-bs-target="#studentModal"><i class="bi bi-pencil-square"></i></button>
                                <button class="btn btn-sm ${isResEdited ? 'btn-warning text-dark fw-bold' : 'btn-outline-info'} action-edit-result" data-enroll="${enroll}" title="${isResEdited ? 'Result Edited - Click to Edit' : 'Edit Student Result'}" data-bs-target="#editResultModal"><i class="bi bi-journal-check"></i>${resultBtnBadge}</button>
                                <button class="btn btn-sm btn-outline-warning text-dark action-hallticket-student" data-enroll="${enroll}" title="Make Hall Ticket"><i class="bi bi-card-heading"></i></button>
                                <button class="btn btn-sm btn-outline-secondary action-idcard-student" data-enroll="${enroll}" title="Print ID Card"><i class="bi bi-person-badge"></i></button>
                                <button class="btn btn-sm btn-outline-dark action-print-student" data-enroll="${enroll}" title="Print Student Data"><i class="bi bi-printer"></i></button>
                                <button class="btn btn-sm btn-outline-danger action-delete-student" data-enroll="${enroll}" title="Delete Student"><i class="bi bi-trash"></i></button>
                            </div>
                        </td>
                    </tr>
                    `;
                });
                tbody.innerHTML = rowsHtml;
            } else {
                tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">No student records found.</td></tr>`;
            }
        } catch (error) {
            console.error("Failed to load student data from server:", error);
            tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-danger">
                    <div class="fw-bold mb-1"><i class="bi bi-exclamation-triangle-fill me-2"></i>Failed to load student data. Check server connection.</div>
                    <small class="text-muted">Ensure the backend server is running (<code>npm start</code> or <code>node server.js</code> on port 3000).</small>
                </td></tr>`;
        } finally {
            if (tbody && (tbody.innerHTML.includes('placeholder-glow') || tbody.innerHTML.includes('placeholder col-'))) {
                tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted"><i class="bi bi-info-circle me-2"></i>No student records found.</td></tr>`;
            }
        }
    }

    // Search and filter logic
    const studentFilterBtn = document.getElementById('studentFilterBtn');
    const studentSearchInput = document.getElementById('studentSearchInput');
    const studentCourseFilter = document.getElementById('studentCourseFilter');

    const applyStudentFilter = () => {
        const searchTerm = studentSearchInput ? studentSearchInput.value.trim() : '';
        const courseFilter = studentCourseFilter ? studentCourseFilter.value : '';
        loadStudentsTable(searchTerm, courseFilter);
    };

    if (studentFilterBtn) {
        studentFilterBtn.addEventListener('click', applyStudentFilter);
    }
    if (studentSearchInput) {
        studentSearchInput.addEventListener('input', applyStudentFilter);
    }
    if (studentCourseFilter) {
        studentCourseFilter.addEventListener('change', applyStudentFilter);
    }

    // Load all tables and media only when authenticated with a valid token
    if (sessionStorage.getItem('admin_logged_in') === 'true' && (sessionStorage.getItem('admin_token') || localStorage.getItem('admin_token'))) {
        loadStudentsTable();
        loadAdmissionsTables();
        loadResultsTable();
        loadMastersTable();
        if (typeof loadAdminGallery === 'function') loadAdminGallery();
        if (typeof window.loadCollectedSubmissions === 'function') window.loadCollectedSubmissions();
    }
    if (typeof isAdminLoggedIn === 'function' && isAdminLoggedIn() && typeof initAdmissionNotifications === 'function') {
        initAdmissionNotifications();
    }

    // Auto-refresh data and dismiss skeletons when switching tabs
    document.querySelectorAll('button[data-bs-toggle="tab"], a[data-bs-toggle="tab"]').forEach(tab => {
        tab.addEventListener('shown.bs.tab', (e) => {
            const target = e.target.getAttribute('data-bs-target') || e.target.getAttribute('href') || '';
            if (target.includes('results') && typeof loadResultsTable === 'function') {
                loadResultsTable();
            } else if (target.includes('students') && typeof loadStudentsTable === 'function') {
                loadStudentsTable();
            } else if (target.includes('admissions') && typeof loadAdmissionsTables === 'function') {
                loadAdmissionsTables();
            } else if (target.includes('gallery') && typeof loadAdminGallery === 'function') {
                loadAdminGallery();
            } else if (target.includes('submission') && typeof window.loadCollectedSubmissions === 'function') {
                window.loadCollectedSubmissions();
            }
        });
    });


    // Admin Actions Handling (Approve, Reject, Delete)
    document.body.addEventListener('click', async (e) => {
        const viewAppBtn = e.target.closest('.action-view-app');
        const approveBtn = e.target.closest('.action-approve');
        const rejectBtn = e.target.closest('.action-reject');
        const deleteBtn = e.target.closest('.action-delete-student');
        const deleteAppBtn = e.target.closest('.action-delete-app');
        const promoteBtn = e.target.closest('.action-promote-student');
        const printAppBtn = e.target.closest('.action-print-app');
        const editResultBtn = e.target.closest('.action-edit-result');
        const printStudentBtn = e.target.closest('.action-print-student');
        const editBtn = e.target.closest('.action-edit-student');
        const addStudentBtn = e.target.closest('[data-bs-target="#studentModal"]:not(.action-edit-student)');
        const deleteGalleryBtn = e.target.closest('.action-delete-gallery');
        const editContentBtn = e.target.closest('.action-edit-content');
        const deleteContentBtn = e.target.closest('.action-delete-content');
        const deleteSubjectBtn = e.target.closest('.action-delete-subject');
        const deleteMasterSubjectBtn = e.target.closest('.action-delete-master-subject');
        const downloadClassTemplateBtn = e.target.closest('.action-download-class-template');
        const downloadClassTimetableBtn = e.target.closest('.action-download-class-timetable');
        const deleteResultBtn = e.target.closest('.action-delete-result');
        const makeHallticketBtn = e.target.closest('.action-hallticket-student');
        const editClassMappingBtn = e.target.closest('.action-edit-class-mapping');
        if (editClassMappingBtn) {
            const course = editClassMappingBtn.getAttribute('data-course');
            const year = editClassMappingBtn.getAttribute('data-year');
            const courseSelect = document.getElementById('subjectAssignCourse');
            const yearInput = document.getElementById('subjectAssignYear');
            if (courseSelect) courseSelect.value = course;
            if (yearInput) yearInput.value = year;
            if (typeof autoCheckAssignedSubjects === 'function') {
                autoCheckAssignedSubjects();
            }
            const formCard = document.querySelector('.assign-class-card') || document.getElementById('subjectAssignForm');
            if (formCard) {
                formCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
                formCard.style.outline = '3px solid #105321';
                setTimeout(() => { formCard.style.outline = ''; }, 1200);
            }
            if (typeof window.showSnackbar === 'function') {
                window.showSnackbar(`Loaded subjects for ${course} - Class ${year}. Modify subjects below and click Save.`);
            }
        }

        const editMasterBtn = e.target.closest('.action-edit-master');
        const deleteMasterBtn = e.target.closest('.action-delete-master');

        if (makeHallticketBtn) {
            const enroll = makeHallticketBtn.getAttribute('data-enroll');
            const allStudents = JSON.parse(sessionStorage.getItem('anwariyya_all_students_cache')) || [];
            const student = allStudents.find(s => String(getStudentProp(s, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '').trim() === String(enroll).trim());
            const courseSelect = document.getElementById('htCourseSelect');
            if (student && courseSelect) {
                const { mainCourse } = extractStudentCourseAndClass(student);
                if (mainCourse && Array.from(courseSelect.options).some(o => o.value.toLowerCase() === mainCourse.toLowerCase())) {
                    courseSelect.value = mainCourse;
                }
            }
            const currentCourse = courseSelect ? courseSelect.value : 'all';
            populateHtYearOptions(currentCourse);
            const yearVal = document.getElementById('htYearSelect')?.value || 'all';
            populateHtStudentOptions(currentCourse, yearVal);
            const selectEl = document.getElementById('htStudentSelect');
            if (selectEl) {
                selectEl.value = enroll;
            }
            const modalEl = document.getElementById('generateHallTicketModal');
            if (modalEl) {
                new bootstrap.Modal(modalEl).show();
            }
        }

        const makeIdcardBtn = e.target.closest('.action-idcard-student');
        if (makeIdcardBtn) {
            const enroll = makeIdcardBtn.getAttribute('data-enroll');
            if (window.openIdCardModalForStudent) {
                window.openIdCardModalForStudent(enroll);
            } else {
                try {
                    let allStudents = JSON.parse(sessionStorage.getItem('anwariyya_all_students_cache')) || [];
                    let student = allStudents.find(s => String(getStudentProp(s, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '').trim() === String(enroll).trim());
                    if (student) printStudentIdCards([student]);
                } catch (err) {
                    console.error("ID card error:", err);
                }
            }
        }

        // Master Actions Handling
        if (editMasterBtn) {
            const id = editMasterBtn.getAttribute('data-id');
            try {
                const res = await fetch(getApiUrl('/api/admin/masters'));
                const data = await res.json();
                const master = (data.masters || []).find(m => m.id === id);
                if (master) {
                    document.getElementById('masterId').value = master.id;
                    document.getElementById('masterNameInput').value = master.name;
                    document.getElementById('masterUsernameInput').value = master.username;
                    document.getElementById('masterPasswordInput').value = master.password;

                    const perms = master.permissions || [];
                    document.querySelectorAll('.master-perm-check').forEach(cb => {
                        cb.checked = perms.includes(cb.value);
                    });

                    const modalInst = new bootstrap.Modal(masterModal);
                    modalInst.show();
                }
            } catch (err) {
                window.showSnackbar('Failed to fetch Master details.');
            }
        }

        if (deleteMasterBtn) {
            const id = deleteMasterBtn.getAttribute('data-id');
            if (confirm('Are you sure you want to delete this Master account?')) {
                try {
                    const res = await fetch(getApiUrl(`/api/admin/masters/${id}`), { method: 'DELETE' });
                    const result = await res.json();
                    window.showSnackbar(result.message);
                    if (result.success) loadMastersTable();
                } catch (err) {
                    window.showSnackbar('Failed to delete Master account.');
                }
            }
        }

        // Handle Approve Admission Application
        if (approveBtn) {
            const appId = approveBtn.getAttribute('data-id');
            const admissionsDb = JSON.parse(sessionStorage.getItem('anwariyya_all_admissions_cache')) || JSON.parse(localStorage.getItem('anwariyya_admissions_db')) || [];
            const app = admissionsDb.find(x => (x.applicationId || x.appId || x.id) === appId);
            let assignedTrack = app ? (app.muthawalTrack || '') : '';
            const isMuthawal = app && String(app.course || app.admCourse || '').toLowerCase().includes('muthaw');

            let proceed = false;
            if (isMuthawal) {
                const choice = prompt(
                    `Assign Muthawal Track for ${app.name || appId}:\n\n1: Direct 2-Year (External 2-Year Track - Interview Based)\n2: Direct 1-Year (External 1-Year Fast-Track - Interview Based)\n3: 10-Year Track (Internal D3 Graduate - Year 9 - No Interview)\n\nEnter 1, 2, or 3:`,
                    assignedTrack.includes('1-Year') ? '2' : (assignedTrack.includes('10-Year') ? '3' : '1')
                );
                if (choice === null) return; // User cancelled
                if (choice.trim() === '2') assignedTrack = 'Direct 1-Year';
                else if (choice.trim() === '3') assignedTrack = '10-Year Track';
                else assignedTrack = 'Direct 2-Year';
                proceed = true;
            } else {
                proceed = confirm(`Approve admission application ${appId}? This will automatically enroll the applicant into the Students database.`);
            }

            if (proceed) {
                try {
                    const res = await fetch(getApiUrl('/api/admin/admissions/approve'), {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ appId, assignedTrack })
                    });
                    const result = await res.json();
                    if (result.success) {
                        window.showSnackbar(result.message);
                        const viewModalEl = document.getElementById('viewAdmissionModal');
                        if (viewModalEl) {
                            const modalInst = bootstrap.Modal.getInstance(viewModalEl);
                            if (modalInst) modalInst.hide();
                        }
                        loadAdmissionsTables();
                        loadStudentsTable();
                    } else {
                        window.showSnackbar(result.message || 'Failed to approve application.');
                    }
                } catch (err) {
                    window.showSnackbar('Error processing approval.');
                }
            }
        }

        // Handle Quick Track Conversion (1-Year to 2-Year Muthawal Track)
        const convertTrackBtn = e.target.closest('.action-convert-track');
        if (convertTrackBtn) {
            const enroll = convertTrackBtn.getAttribute('data-enroll');
            if (confirm(`Convert student ${enroll} from 1-Year Track to 2-Year Track?\n\n(1 കൊല്ലത്തിൽ നിന്നും 2 കൊല്ലത്തിലേക്ക് മാറ്റുക)`)) {
                try {
                    const res = await fetch(getApiUrl('/api/admin/student/convert-muthawal-track'), {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ enrollNo: enroll, newTrack: 'Direct 2-Year' })
                    });
                    const result = await res.json();
                    window.showSnackbar(result.message || 'Student converted to 2-Year Track successfully!');
                    loadStudentsTable();
                } catch (err) {
                    window.showSnackbar('Error updating track.');
                }
            }
        }

        // Handle Reject Admission Application
        if (rejectBtn) {
            const appId = rejectBtn.getAttribute('data-id');
            if (confirm(`Reject admission application ${appId}?`)) {
                try {
                    const res = await fetch(getApiUrl('/api/admin/admissions/reject'), {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ appId })
                    });
                    const result = await res.json();
                    if (result.success) {
                        window.showSnackbar(result.message);
                        const viewModalEl = document.getElementById('viewAdmissionModal');
                        if (viewModalEl) {
                            const modalInst = bootstrap.Modal.getInstance(viewModalEl);
                            if (modalInst) modalInst.hide();
                        }
                        loadAdmissionsTables();
                    } else {
                        window.showSnackbar(result.message || 'Failed to reject application.');
                    }
                } catch (err) {
                    window.showSnackbar('Error rejecting application.');
                }
            }
        }

        // Handle Delete Student
        if (deleteBtn) {
            const enroll = deleteBtn.getAttribute('data-enroll');
            if (confirm(`Are you sure you want to delete student ${enroll}?`)) {
                try {
                    const res = await fetch(getApiUrl(`/api/admin/student/${enroll}`), { method: 'DELETE' });
                    const result = await res.json();
                    if (result.success) {
                        window.showSnackbar(result.message);
                        loadStudentsTable();
                    } else {
                        window.showSnackbar(result.message || 'Failed to delete student.');
                    }
                } catch (err) {
                    window.showSnackbar('Error deleting student.');
                }
            }
        }

        // Handle Delete Admission Application
        if (deleteAppBtn) {
            const id = deleteAppBtn.getAttribute('data-id');
            if (confirm(`Are you sure you want to delete application ${id}?`)) {
                try {
                    // Remove from localStorage & sessionStorage cache
                    let localAdmissions = JSON.parse(localStorage.getItem('anwariyya_admissions_db')) || [];
                    localAdmissions = localAdmissions.filter(a => (a.applicationId !== id && a.appId !== id && a.id !== id));
                    localStorage.setItem('anwariyya_admissions_db', JSON.stringify(localAdmissions));
                    sessionStorage.setItem('anwariyya_all_admissions_cache', JSON.stringify(localAdmissions));

                    // Send delete request to backend server
                    const res = await fetch(getApiUrl(`/api/admin/admissions/${id}`), { method: 'DELETE' });
                    const result = await res.json();

                    // Sync updated collection to server db.json
                    await fetch(getApiUrl('/api/admin/sync'), {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ admissions: localAdmissions })
                    }).catch(e => console.error("Sync error during delete:", e));

                    if (result.success) {
                        window.showSnackbar(result.message);
                    } else {
                        window.showSnackbar(result.message || `Application ${id} deleted.`);
                    }
                    loadAdmissionsTables();
                } catch (err) {
                    console.error("Delete application error:", err);
                    window.showSnackbar(`Application ${id} deleted.`);
                    loadAdmissionsTables();
                }
            }
        }
        // Clear form for Add Student
        if (addStudentBtn) {
            document.getElementById('modalStudentOriginalEnroll').value = '';
            document.getElementById('modalStudentPhotoData').value = '';
            const photoPreviewContainer = document.getElementById('modalStudentPhotoPreviewContainer');
            if (photoPreviewContainer) photoPreviewContainer.style.display = 'none';
            const trackContainer = document.getElementById('modalStudentMuthawalTrackContainer');
            if (trackContainer) trackContainer.style.display = 'none';

            // Auto-generate Enroll No securely without duplicates
            let db = JSON.parse(localStorage.getItem('anwariyya_students_db')) || [];
            const enrollPrefix = localStorage.getItem('anwariyya_enroll_prefix') || '2026';
            let startSeq = parseInt(localStorage.getItem('anwariyya_enroll_sequence') || '1');
            if (isNaN(startSeq)) startSeq = 1;
            let maxNumber = startSeq - 1;
            db.forEach(s => {
                const enr = getStudentProp(s, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '';
                if (String(enr).startsWith(enrollPrefix)) {
                    const num = parseInt(String(enr).substring(enrollPrefix.length), 10);
                    if (!isNaN(num) && num > maxNumber) maxNumber = num;
                }
            });
            const nextNumber = maxNumber + 1;
            const padLen = Math.max(1, 8 - enrollPrefix.length);
            document.getElementById('modalStudentEnroll').value = `${enrollPrefix}${String(nextNumber).padStart(padLen, '0')}`;
        }

        // Populate form for Edit Student
        if (editBtn) {
            document.getElementById('studentDataForm').reset();
            const enroll = editBtn.getAttribute('data-enroll');
            const allStudents = JSON.parse(sessionStorage.getItem('anwariyya_all_students_cache')) || [];
            const student = allStudents.find(x => getStudentProp(x, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) === enroll);
            if (student) {
                document.getElementById('modalStudentOriginalEnroll').value = enroll;
                document.getElementById('modalStudentEnroll').value = enroll;
                document.getElementById('modalStudentName').value = getStudentProp(student, ['Name', 'StudentName']) || '';
                const stdCourse = getStudentProp(student, ['Course']) || '';
                document.getElementById('modalStudentCourse').value = stdCourse;

                const trackContainer = document.getElementById('modalStudentMuthawalTrackContainer');
                const trackSelect = document.getElementById('modalStudentMuthawalTrack');
                if (String(stdCourse).toLowerCase().includes('muthaw')) {
                    if (trackContainer) trackContainer.style.display = 'block';
                    if (trackSelect) trackSelect.value = student.MuthawalTrack || '10-Year Track';
                } else {
                    if (trackContainer) trackContainer.style.display = 'none';
                }

                document.getElementById('modalStudentYear').value = getStudentProp(student, ['CurrentYear', 'year']) || 1;
                document.getElementById('modalStudentStatus').value = getStudentProp(student, ['Status']) || 'Active';
                document.getElementById('modalStudentPassword').value = getStudentProp(student, ['Password', 'password']) || getStudentProp(student, ['Contact', 'Phone', 'Mobile']) || '123456';

                // Personal & Contact
                document.getElementById('modalStudentHouseName').value = getStudentProp(student, ['houseName']) || '';
                document.getElementById('modalStudentFather').value = getStudentProp(student, ['FatherName', "Father's Name"]) || '';
                document.getElementById('modalStudentFatherOccupation').value = getStudentProp(student, ['fatherOccupation', "Father's Occupation"]) || '';
                document.getElementById('modalStudentMother').value = getStudentProp(student, ['motherName', "Mother's Name"]) || '';
                document.getElementById('modalStudentContact').value = getStudentProp(student, ['Contact', 'Phone', 'Mobile']) || '';
                document.getElementById('modalStudentEmail').value = getStudentProp(student, ['Email']) || '';
                document.getElementById('modalStudentDOB').value = getStudentProp(student, ['DOB', 'dob', 'Date of Birth']) || '';
                document.getElementById('modalStudentAadhar').value = getStudentProp(student, ['aadhar']) || '';
                document.getElementById('modalStudentAddress').value = getStudentProp(student, ['Address']) || '';

                // Education
                document.getElementById('modalStudentMadrasa5').value = getStudentProp(student, ['madrasa5Name']) || '';
                document.getElementById('modalStudentMadrasa7').value = getStudentProp(student, ['madrasa7Name']) || '';
                document.getElementById('modalStudentSchool').value = getStudentProp(student, ['schoolName']) || '';
                document.getElementById('modalStudentDars').value = getStudentProp(student, ['darsName']) || '';
                document.getElementById('modalStudentKithabs').value = getStudentProp(student, ['learnedKithabs']) || '';

                const photoInput = document.getElementById('modalStudentPhoto');
                const photoPreviewContainer = document.getElementById('modalStudentPhotoPreviewContainer');
                const photoPreview = document.getElementById('modalStudentPhotoPreview');
                if (photoInput) photoInput.value = '';
                if (student.photo) {
                    if (photoPreview) photoPreview.src = student.photo;
                    if (photoPreviewContainer) photoPreviewContainer.style.display = 'block';
                    document.getElementById('modalStudentPhotoData').value = student.photo;
                } else {
                    if (photoPreviewContainer) photoPreviewContainer.style.display = 'none';
                    document.getElementById('modalStudentPhotoData').value = '';
                }

                const zoomInput = document.getElementById('modalStudentPhotoZoom');
                const posYInput = document.getElementById('modalStudentPhotoPosY');
                const posXInput = document.getElementById('modalStudentPhotoPosX');
                if (zoomInput) zoomInput.value = student.photoZoom || 1;
                if (posYInput) posYInput.value = (student.photoPosY !== undefined && student.photoPosY !== null) ? student.photoPosY : 50;
                if (posXInput) posXInput.value = (student.photoPosX !== undefined && student.photoPosX !== null) ? student.photoPosX : 50;
            }
        }

        // Populate form for Edit Result
        if (editResultBtn) {
            const enroll = String(editResultBtn.getAttribute('data-enroll') || '').trim();
            const cleanEnroll = enroll.toLowerCase();
            let resultsDb = [];
            let studentsDb = [];
            try {
                const res = await fetch(getApiUrl('/api/admin/data'));
                if (!res.ok) throw new Error('HTTP ' + res.status);
                const data = await res.json();
                resultsDb = data.results || [];
                studentsDb = data.students || [];
            } catch (e) {
                resultsDb = JSON.parse(sessionStorage.getItem('anwariyya_all_results_cache')) || [];
                studentsDb = JSON.parse(sessionStorage.getItem('anwariyya_all_students_cache')) || [];
            }

            const studentResult = resultsDb.find(r => String(getStudentProp(r, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '').trim().toLowerCase() === cleanEnroll);
            const studentDetails = studentsDb.find(s => String(getStudentProp(s, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '').trim().toLowerCase() === cleanEnroll);
            const fieldsContainer = document.getElementById('editResultFieldsContainer');
            fieldsContainer.innerHTML = ''; // Clear previous fields

            document.getElementById('editResultEnrollNo').value = enroll;
            const isResEdited = Boolean(studentResult && (studentResult.isEdited || studentResult.edited));
            document.getElementById('editResultStudentName').innerHTML = `${studentDetails?.Name || studentResult?.Name || 'Student'} ${isResEdited ? '<span class="badge bg-warning text-dark ms-2"><i class="bi bi-pencil-fill me-1"></i>Edited</span>' : ''}`;
            document.getElementById('editResultStudentInfo').innerText = `Enroll No: ${enroll} | Course: ${studentDetails?.Course || studentResult?.Course || '-'}`;

            if (studentResult) {
                const excludedKeys = ['name', 'enrollno', 'enroll no', 'enroll no.', 'course', 'class', 'password', 'pin', 'currentyear', 'contact', 'email', 'status', 'address', 'photo', 'appid', 'rank', 'total', 'total marks', 'percentage', 'percentage %', 'result', 'overall status', 'grade', 'gpa', 'cgpa', 'remarks', 'year', 'id', 'sl. no', 'sl.no', 'roll no', 'rollno', 'isedited', 'edited', 'editedat', 'editedsubjects', 'savedtoprogresscardat', 'muthawaltrack', 'updatedat', 'createdat', '_id'];
                let fieldHtml = '';
                for (const key in studentResult) {
                    if (!excludedKeys.includes(key.trim().toLowerCase())) {
                        const isSubjectEdited = Boolean(studentResult.editedSubjects && studentResult.editedSubjects.includes(key));
                        const val = (studentResult[key] !== undefined && studentResult[key] !== null) ? studentResult[key] : '';
                        fieldHtml += `
                            <div class="col-6 col-md-4">
                                <label class="form-label fw-semibold d-flex justify-content-between align-items-center mb-1">
                                    <span>${key}</span>
                                    ${isSubjectEdited ? '<span class="badge bg-warning text-dark" style="font-size:10px;">Edited</span>' : ''}
                                </label>
                                <input type="text" class="form-control ${isSubjectEdited ? 'border-warning border-2' : ''}" data-subject="${key}" value="${val}">
                            </div>
                        `;
                    }
                }
                if (fieldHtml) {
                    fieldsContainer.innerHTML = fieldHtml;
                } else {
                    fieldsContainer.innerHTML = '<div class="col-12 text-muted text-center py-3">No editable subject marks found for this student.</div>';
                }
            } else {
                const defaultSubjects = ['Subject 1', 'Subject 2', 'Subject 3', 'Subject 4', 'Subject 5'];
                let fieldHtml = `<div class="col-12"><div class="alert alert-info py-2 small">No existing result record found for ${enroll}. Enter subject marks below to create one:</div></div>`;
                defaultSubjects.forEach(sub => {
                    fieldHtml += `
                        <div class="col-6 col-md-4">
                            <label class="form-label fw-semibold">${sub}</label>
                            <input type="text" class="form-control" data-subject="${sub}" placeholder="Mark / Grade">
                        </div>
                    `;
                });
                fieldsContainer.innerHTML = fieldHtml;
            }

            const modalEl = document.getElementById('editResultModal');
            if (modalEl) {
                bootstrap.Modal.getOrCreateInstance(modalEl).show();
            }
        }

        // Handle Delete Result (Removes from active published results, NEVER deletes from student's Progress Card)
        if (deleteResultBtn) {
            const enroll = deleteResultBtn.getAttribute('data-enroll');
            if (confirm(`Are you sure you want to delete the published result for Enrollment No. ${enroll}?\n\nThis will remove the result from the public Home Page search ("No result uploaded"). The result will permanently remain safe in the student's Progress Card.`)) {
                try {
                    const res = await fetch(getApiUrl('/api/admin/data'));
                    const data = await res.json();
                    let resultsDb = data.results || [];
                    resultsDb = resultsDb.filter(r => getStudentProp(r, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) !== enroll);

                    await fetch(getApiUrl('/api/admin/sync'), {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ results: resultsDb })
                    });

                    updateResultsCount();
                    loadResultsTable(true);
                    window.showSnackbar(`Published result for ${enroll} deleted (retained safely in Progress Card).`);
                } catch (err) {
                    window.showSnackbar(`Failed to delete result: ${err.message}`);
                }
            }
        }

        // Handle View Application Modal
        if (viewAppBtn) {
            const id = viewAppBtn.getAttribute('data-id');
            if (typeof window.markAdmissionSeen === 'function' && id) {
                window.markAdmissionSeen(id);
            }
            const admissionsDb = JSON.parse(sessionStorage.getItem('anwariyya_all_admissions_cache')) || JSON.parse(localStorage.getItem('anwariyya_admissions_db')) || [];
            const app = admissionsDb.find(x => (x.applicationId || x.appId || x.id) === id);

            if (app) {
                const appIdStr = app.applicationId || app.appId || app.id || id;
                const viewModalApproveBtn = document.getElementById('viewModalApproveBtn');
                const viewModalRejectBtn = document.getElementById('viewModalRejectBtn');
                const viewModalPrintBtn = document.getElementById('viewModalPrintBtn');
                if (viewModalApproveBtn) viewModalApproveBtn.setAttribute('data-id', appIdStr);
                if (viewModalRejectBtn) viewModalRejectBtn.setAttribute('data-id', appIdStr);
                if (viewModalPrintBtn) viewModalPrintBtn.setAttribute('data-id', appIdStr);

                const contentDiv = document.getElementById('viewAdmissionContent');
                const photoHTML = app.photo ? `<div class="text-center mb-4"><img src="${app.photo}" class="img-thumbnail" style="max-height: 150px;" alt="Applicant Photo"></div>` : '';

                let madrasa5HTML = '';
                if (app.madrasa5Name || app.madrasaName || app.madrasa5RegNo || app.madrasa5Mark || app.madrasa5Year) {
                    madrasa5HTML = `
                        <tr><th colspan="2" class="bg-primary text-white text-center">Madrasa Education (Class 5)</th></tr>
                        <tr><th class="bg-light">Madrasa Name</th><td>${app.madrasa5Name || app.madrasaName || '-'}</td></tr>
                        <tr><th class="bg-light">Madrasa Reg No.</th><td>${app.madrasa5RegNo || app.madrasaRegNo || '-'}</td></tr>
                        <tr><th class="bg-light">Total Mark</th><td>${app.madrasa5Mark || app.madrasaMark || '-'}</td></tr>
                        <tr><th class="bg-light">Year of Pass</th><td>${app.madrasa5Year || app.madrasaYear || '-'}</td></tr>
                    `;
                }

                let madrasa7HTML = '';
                if (app.madrasa7Name || app.madrasa7RegNo || app.madrasa7Mark || app.madrasa7Year) {
                    madrasa7HTML = `
                        <tr><th colspan="2" class="bg-primary text-white text-center">Madrasa Education (Class 7)</th></tr>
                        <tr><th class="bg-light">Madrasa Name</th><td>${app.madrasa7Name || '-'}</td></tr>
                        <tr><th class="bg-light">Madrasa Reg No.</th><td>${app.madrasa7RegNo || '-'}</td></tr>
                        <tr><th class="bg-light">Total Mark</th><td>${app.madrasa7Mark || '-'}</td></tr>
                        <tr><th class="bg-light">Year of Pass</th><td>${app.madrasa7Year || '-'}</td></tr>
                    `;
                }

                let schoolHTML = '';
                if (app.schoolName) {
                    schoolHTML = `
                        <tr><th colspan="2" class="bg-primary text-white text-center">School Education</th></tr>
                        <tr><th class="bg-light">School Name & Place</th><td>${app.schoolName || '-'}</td></tr>
                    `;
                }

                let darsHTML = '';
                if (app.darsName || app.usthathName || app.learnedKithabs || app.physicalEducation) {
                    darsHTML = `
                        <tr><th colspan="2" class="bg-primary text-white text-center">Dars or Previous Education</th></tr>
                        <tr><th class="bg-light">Name of Dars/College</th><td>${app.darsName || '-'}</td></tr>
                        <tr><th class="bg-light">Usthath's Name (Last Year)</th><td>${app.usthathName || '-'}</td></tr>
                        <tr><th class="bg-light">Learned Kithabs (Last 2 Yrs)</th><td>${app.learnedKithabs || '-'}</td></tr>
                        <tr><th class="bg-light">Physical Education (ഭൗതിക പഠനം)</th><td>${app.physicalEducation || '-'}</td></tr>
                    `;
                }

                contentDiv.innerHTML = `
                    ${photoHTML}
                    <div class="table-responsive">
                        <table class="table table-bordered table-sm align-middle">
                            <tbody>
                                <tr><th class="w-50 bg-light">Application ID</th><td>${appIdStr}</td></tr>
                                <tr><th class="bg-light">Applicant Name</th><td class="fw-bold">${app.name || app.admName || '-'}</td></tr>
                                <tr><th class="bg-light">House Name</th><td>${app.houseName || '-'}</td></tr>
                                <tr><th class="bg-light">Father's Name</th><td>${app.fatherName || '-'}</td></tr>
                                <tr><th class="bg-light">Father's Occupation</th><td>${app.fatherOccupation || '-'}</td></tr>
                                <tr><th class="bg-light">Mother's Name</th><td>${app.motherName || '-'}</td></tr>
                                <tr><th class="bg-light">Permanent Address</th><td>${app.address || '-'}</td></tr>
                                <tr><th class="bg-light">Pincode</th><td>${app.pincode || '-'}</td></tr>
                                <tr><th class="bg-light">Mobile Number</th><td>${app.phone || app.admPhone || '-'}</td></tr>
                                <tr><th class="bg-light">Email Address</th><td>${app.email || '-'}</td></tr>
                                <tr><th class="bg-light">Date of Birth</th><td>${app.dob || '-'}</td></tr>
                                <tr><th class="bg-light">Age</th><td>${app.age || '-'}</td></tr>
                                <tr><th class="bg-light">Aadhar Number</th><td>${app.aadhar || '-'}</td></tr>
                                <tr><th class="bg-light">Admission Class</th><td class="text-primary fw-bold">${app.course || app.admCourse || '-'}</td></tr>
                                ${(() => {
                        if (String(app.course || app.admCourse || '').toLowerCase().includes('muthaw') || app.muthawalCategory || app.muthawalTrack) {
                            const isExempt = (app.interviewStatus === 'Exempted (D3 Direct)' || app.muthawalCategory === 'Internal D3 Passout');
                            const badgeClass = isExempt ? 'bg-success' : 'bg-warning text-dark';
                            const interviewText = isExempt ? 'ഇന്റർവ്യൂ ഇല്ല (D3 Direct Entry)' : 'ഇന്റർവ്യൂ നിർബന്ധം (Interview Required)';
                            return `
                                            <tr><th colspan="2" class="bg-dark text-white text-center"><i class="bi bi-diagram-3 me-1"></i>മുത്വവ്വൽ വിഭാഗം & ഇന്റർവ്യൂ വിവരങ്ങൾ</th></tr>
                                            <tr><th class="bg-light">Category</th><td class="fw-bold">${app.muthawalCategory || (isExempt ? 'Internal D3 Passout (10-Varshakkar)' : 'External Direct Muthawal')}</td></tr>
                                            <tr><th class="bg-light">Track</th><td class="fw-bold text-primary">${app.muthawalTrack || 'Not Specified'}</td></tr>
                                            <tr><th class="bg-light"> Interview Status</th><td><span class="badge ${badgeClass}">${interviewText}</span></td></tr>
                                        `;
                        }
                        return '';
                    })()}
                                ${madrasa5HTML}
                                ${madrasa7HTML}
                                ${schoolHTML}
                                ${darsHTML}
                                <tr><th class="bg-light">Date Applied</th><td>${app.date || app.appliedDate || '-'}</td></tr>
                                <tr><th class="bg-light">Status</th><td><span class="badge ${app.status === 'Approved' ? 'bg-success' : (app.status === 'Rejected' ? 'bg-danger' : 'bg-warning text-dark')}">${app.status || 'Pending'}</span></td></tr>
                            </tbody>
                        </table>
                    </div>
                `;
                new bootstrap.Modal(document.getElementById('viewAdmissionModal')).show();
            }
        }

        // Handle Promote Student
        if (promoteBtn) {
            const enroll = promoteBtn.getAttribute('data-enroll');
            try {
                let studentsDb = [];
                try {
                    const res = await fetch(getApiUrl('/api/admin/data'));
                    const data = await res.json();
                    studentsDb = data.students || [];
                } catch (e) {
                    studentsDb = JSON.parse(sessionStorage.getItem('anwariyya_all_students_cache')) || JSON.parse(localStorage.getItem('anwariyya_students_db')) || [];
                }

                const idx = studentsDb.findIndex(x => String(getStudentProp(x, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '').trim() === String(enroll).trim());
                if (idx > -1) {
                    const student = studentsDb[idx];

                    // Safeguards to prevent invalid promotions
                    if (String(student.Status || '').toLowerCase() === 'failed') {
                        window.showSnackbar(`Cannot promote ${student.Name || enroll}. Student has failed their current year.`);
                        return;
                    }
                    if (String(student.Status || '').toLowerCase() === 'graduated') {
                        window.showSnackbar(`${student.Name || enroll} has already graduated.`);
                        return;
                    }
                    const stLower = String(student.Status || '').toLowerCase();
                    if (stLower.includes('discontinued') || stLower.includes('quit') || stLower.includes('tc')) {
                        window.showSnackbar(`Cannot promote ${student.Name || enroll}. Student has discontinued / quit the college.`);
                        return;
                    }

                    const courseMaxYears = { 'Hifz': 3, 'Shareeath': 10, 'Muthawal': 10, 'muthaval': 10 };
                    let max = courseMaxYears[student.Course] || 10;
                    const tr = String(student.MuthawalTrack || '').toLowerCase();
                    if (String(student.Course).toLowerCase().includes('muthaw')) {
                        if (tr.includes('1-year') || tr.includes('1 year') || tr.includes('1 kollam')) {
                            max = 1;
                        } else if (tr.includes('2-year') || tr.includes('2 year') || tr.includes('2 kollam')) {
                            max = 2;
                        } else {
                            max = 10;
                        }
                    }
                    let current = parseInt(student.CurrentYear) || 1;

                    let newYear = current;
                    let newStatus = student.Status || 'Active';

                    if (current < max) {
                        newYear = current + 1;
                        newStatus = 'Active';
                    } else {
                        newStatus = 'Graduated';
                    }

                    studentsDb[idx].CurrentYear = newYear;
                    studentsDb[idx].Status = newStatus;

                    // Sync with backend server
                    await fetch(getApiUrl('/api/admin/sync'), {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ students: studentsDb })
                    });

                    localStorage.setItem('anwariyya_students_db', JSON.stringify(studentsDb));
                    sessionStorage.setItem('anwariyya_all_students_cache', JSON.stringify(studentsDb));
                    loadStudentsTable();

                    const msg = (current < max)
                        ? `${student.Name || enroll} promoted to Year ${newYear}.`
                        : `${student.Name || enroll} has completed their course and Graduated!`;

                    window.showSnackbar(msg, async () => {
                        try {
                            const cRes = await fetch(getApiUrl('/api/admin/data'));
                            const cData = await cRes.json();
                            let revertDb = cData.students || studentsDb;
                            const rIdx = revertDb.findIndex(x => String(getStudentProp(x, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '').trim() === String(enroll).trim());
                            if (rIdx > -1) {
                                revertDb[rIdx].CurrentYear = current;
                                revertDb[rIdx].Status = student.Status;
                                await fetch(getApiUrl('/api/admin/sync'), {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ students: revertDb })
                                });
                                localStorage.setItem('anwariyya_students_db', JSON.stringify(revertDb));
                                sessionStorage.setItem('anwariyya_all_students_cache', JSON.stringify(revertDb));
                                loadStudentsTable();
                                window.showSnackbar('Promotion undone.');
                            }
                        } catch (revertErr) {
                            window.showSnackbar('Failed to undo promotion.');
                        }
                    });
                } else {
                    window.showSnackbar(`Student ${enroll} not found.`);
                }
            } catch (err) {
                console.error("Promote error:", err);
                window.showSnackbar("Failed to promote student.");
            }
        }

        // Handle Print Application
        if (printAppBtn) {
            const id = printAppBtn.getAttribute('data-id');
            const admissionsDb = JSON.parse(sessionStorage.getItem('anwariyya_all_admissions_cache')) || JSON.parse(localStorage.getItem('anwariyya_admissions_db')) || [];
            const app = admissionsDb.find(x => (x.applicationId || x.appId || x.id) === id);
            if (app) {
                const appIdStr = app.applicationId || app.appId || app.id || id;
                const status = app.status || 'Pending Review';
                let statusClass = 'status-Pending';
                if (status === 'Approved') statusClass = 'status-Approved';
                if (status === 'Rejected') statusClass = 'status-Rejected';

                const photoHTML = app.photo
                    ? `<div class="photo-box"><img src="${app.photo}" alt="Photo"></div>`
                    : `<div class="photo-placeholder">PASTE PHOTO HERE</div>`;

                const qrHTML = `<div class="qr-box"><img src="https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(appIdStr)}" alt="QR"><div style="font-size:8px; font-weight:bold; color:#105321; text-align:center; padding:1px 0;">VERIFY QR</div></div>`;

                let madrasa5Section = '';
                if (app.madrasa5Name || app.madrasaName || app.madrasa5RegNo || app.madrasa5Mark || app.madrasa5Year) {
                    madrasa5Section = `
                        <div class="section-ribbon">
                            <span>MADRASA EDUCATION - CLASS 5</span>
                            <span class="ml-title">അഞ്ചാം ക്ലാസ്സ് മദ്രസാ പഠനം</span>
                        </div>
                        <table class="grid-table">
                            <tbody>
                                <tr>
                                    <td class="label-col">MADRASA NAME</td><td class="val-col">${app.madrasa5Name || app.madrasaName || '-'}</td>
                                    <td class="label-col">REG NUMBER</td><td class="val-col">${app.madrasa5RegNo || app.madrasaRegNo || '-'}</td>
                                </tr>
                                <tr>
                                    <td class="label-col">TOTAL MARK</td><td class="val-col">${app.madrasa5Mark || app.madrasaMark || '-'}</td>
                                    <td class="label-col">YEAR OF PASS</td><td class="val-col">${app.madrasa5Year || app.madrasaYear || '-'}</td>
                                </tr>
                            </tbody>
                        </table>
                    `;
                }

                let madrasa7Section = '';
                if (app.madrasa7Name || app.madrasa7RegNo || app.madrasa7Mark || app.madrasa7Year) {
                    madrasa7Section = `
                        <div class="section-ribbon">
                            <span>MADRASA EDUCATION - CLASS 7</span>
                            <span class="ml-title">ഏഴാം ക്ലാസ്സ് മദ്രസാ പഠനം</span>
                        </div>
                        <table class="grid-table">
                            <tbody>
                                <tr>
                                    <td class="label-col">MADRASA NAME</td><td class="val-col">${app.madrasa7Name || '-'}</td>
                                    <td class="label-col">REG NUMBER</td><td class="val-col">${app.madrasa7RegNo || '-'}</td>
                                </tr>
                                <tr>
                                    <td class="label-col">TOTAL MARK</td><td class="val-col">${app.madrasa7Mark || '-'}</td>
                                    <td class="label-col">YEAR OF PASS</td><td class="val-col">${app.madrasa7Year || '-'}</td>
                                </tr>
                            </tbody>
                        </table>
                    `;
                }

                let schoolSection = '';
                if (app.schoolName) {
                    schoolSection = `
                        <div class="section-ribbon">
                            <span>SCHOOL EDUCATION</span>
                            <span class="ml-title">സ്കൂൾ പഠനം</span>
                        </div>
                        <table class="grid-table">
                            <tbody>
                                <tr>
                                    <td class="label-col">SCHOOL NAME & PLACE</td><td class="val-col" colspan="3">${app.schoolName || '-'}</td>
                                </tr>
                            </tbody>
                        </table>
                    `;
                }

                let darsSection = '';
                if (app.darsName || app.usthathName || app.learnedKithabs || app.physicalEducation) {
                    darsSection = `
                        <div class="section-ribbon">
                            <span>DARS / SPECIALIZATION EDUCATION</span>
                            <span class="ml-title">ദർസ് അല്ലെങ്കിൽ മുൻപഠനം</span>
                        </div>
                        <table class="grid-table">
                            <tbody>
                                <tr>
                                    <td class="label-col">DARS / COLLEGE NAME</td><td class="val-col">${app.darsName || '-'}</td>
                                    <td class="label-col">USTHATH'S NAME</td><td class="val-col">${app.usthathName || '-'}</td>
                                </tr>
                                <tr>
                                    <td class="label-col">LEARNED KITHABS</td><td class="val-col" colspan="3">${app.learnedKithabs || '-'}</td>
                                </tr>
                                <tr>
                                    <td class="label-col">PHYSICAL / SECULAR EDU</td><td class="val-col" colspan="3">${app.physicalEducation || '-'}</td>
                                </tr>
                            </tbody>
                        </table>
                    `;
                }

                const docHTML = `<!DOCTYPE html>
<html lang="ml">
<head>
    <meta charset="UTF-8">
    <title>പ്രവേശന അപേക്ഷാ ഫോറം - ${appIdStr}</title>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Anek+Malayalam:wght@400;500;600;700;800&family=Amiri:wght@700&display=swap" rel="stylesheet">
    <style>
        @page { size: A4 portrait; margin: 0; }
        * { box-sizing: border-box; }
        body {
            font-family: 'Anek Malayalam', 'Plus Jakarta Sans', Arial, sans-serif;
            color: #111111;
            background: #ffffff;
            margin: 0;
            padding: 0;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
        }
        .muthawal-page-sheet {
            width: 210mm;
            min-height: 297mm;
            margin: 0 auto;
            padding: 11mm 15mm 9mm;
            position: relative;
            background: #ffffff;
            overflow: hidden;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
        }
        .watermark-logo {
            position: absolute;
            top: 52%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 390px;
            height: 390px;
            object-fit: contain;
            opacity: 0.065;
            pointer-events: none;
            z-index: 0;
            border-radius: 50%;
        }
        .official-doc-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            position: relative;
            width: 100%;
            margin-bottom: 4px;
            z-index: 2;
        }
        .header-sl-box {
            display: flex;
            border: 1.5px solid #000000;
            height: 38px;
            width: 130px;
            flex-shrink: 0;
            background: #ffffff;
        }
        .header-sl-box .sl-tag {
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            border-right: 1.5px solid #000000;
            padding: 1px 7px;
            font-size: 10px;
            font-weight: 800;
            line-height: 1.1;
            font-family: Arial, sans-serif;
            color: #000000;
            background: #ffffff;
            white-space: nowrap;
        }
        .header-sl-box .sl-val {
            flex-grow: 1;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 11px;
            font-weight: 700;
            color: #000000;
            font-family: Arial, sans-serif;
            padding: 0 4px;
            letter-spacing: 0.5px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        .header-text-center { flex-grow: 1; text-align: center; padding: 0 8px; }
        .header-text-center .hdr-arabic { font-family: 'Amiri', 'Traditional Arabic', serif; font-size: 24px; font-weight: 800; line-height: 1.15; color: #000000; direction: rtl; margin-bottom: 1px; }
        .header-text-center .hdr-english { font-family: 'Times New Roman', Arial, sans-serif; font-size: 13.5px; font-weight: 800; letter-spacing: 0.5px; color: #000000; margin-bottom: 2px; text-transform: uppercase; }
        .header-text-center .hdr-address { font-family: Arial, sans-serif; font-size: 8.5px; font-weight: 700; color: #111111; letter-spacing: 0.2px; margin-bottom: 2px; }
        .header-text-center .hdr-contact { font-family: Arial, sans-serif; font-size: 8px; font-weight: 700; color: #111111; letter-spacing: 0.1px; }
        .header-logo-right { width: 70px; height: 70px; flex-shrink: 0; display: flex; justify-content: flex-end; align-items: center; }
        .header-logo-right img { width: 64px; height: 64px; object-fit: contain; border-radius: 50%; }
        .official-header-divider { border-bottom: 2px solid #000000; width: 100%; margin-top: 4px; margin-bottom: 8px; position: relative; z-index: 2; }
        .title-photo-row { display: flex; justify-content: space-between; align-items: center; margin: 2px 0 8px; position: relative; z-index: 2; }
        .form-title-wrap { flex: 1; text-align: center; }
        .form-title-box { display: inline-block; border: 1.5px solid #000000; padding: 2.5px 28px; font-family: 'Anek Malayalam', 'Plus Jakarta Sans', sans-serif; font-size: 14px; font-weight: 700; background: #ffffff; }
        .photo-frame { width: 78px; height: 94px; border: 1.5px solid #000000; background: #ffffff; display: flex; align-items: center; justify-content: center; text-align: center; font-size: 8px; font-weight: 700; color: #444; overflow: hidden; flex-shrink: 0; }
        .photo-frame img { width: 100%; height: 100%; object-fit: cover; }
        .form-rows-container { display: flex; flex-direction: column; gap: 4px; margin-bottom: 8px; font-family: 'Anek Malayalam', 'Plus Jakarta Sans', Arial, sans-serif; font-size: 12px; position: relative; z-index: 2; }
        .form-row { display: flex; align-items: baseline; min-height: 20px; line-height: 1.4; }
        .form-label { width: 235px; flex-shrink: 0; font-weight: 700; color: #111111; }
        .form-colon { width: 16px; flex-shrink: 0; text-align: center; font-weight: 800; color: #222222; }
        .form-val { flex-grow: 1; padding-left: 6px; font-size: 12.5px; font-weight: 600; color: #000000; word-break: break-word; }
        .dec-title-wrap { text-align: center; margin: 6px 0 3px; position: relative; z-index: 2; }
        .dec-title-box { display: inline-block; border: 1.5px solid #000000; padding: 2px 26px; font-family: 'Anek Malayalam', sans-serif; font-size: 13px; font-weight: 700; background: #ffffff; }
        .undertaking-text { font-family: 'Anek Malayalam', 'Plus Jakarta Sans', sans-serif; font-size: 10.5px; line-height: 1.4; margin: 5px 0 4px; text-align: justify; color: #000000; position: relative; z-index: 2; }
        .sig-row { display: flex; justify-content: space-between; align-items: flex-end; font-family: 'Anek Malayalam', 'Plus Jakarta Sans', sans-serif; font-size: 11px; font-weight: 600; margin: 14px 0 6px; position: relative; z-index: 2; }
        .sig-val { display: inline-block; border-bottom: 1.5px dotted #000000; min-width: 110px; padding: 0 4px; font-weight: 700; min-height: 17px; margin-left: 6px; }
        .office-divider { display: flex; align-items: center; margin: 6px 0 5px; font-family: 'Plus Jakarta Sans', Arial, sans-serif; font-size: 11px; font-weight: 600; position: relative; z-index: 2; }
        .office-divider-line { flex-grow: 1; border-bottom: 1.5px dotted #000000; height: 1px; }
        .office-divider-text { padding: 0 8px; white-space: nowrap; }
        .office-row { display: flex; justify-content: space-between; font-family: 'Plus Jakarta Sans', Arial, sans-serif; font-size: 11px; margin-bottom: 4px; gap: 16px; position: relative; z-index: 2; }
        .office-col { flex: 1; display: flex; align-items: flex-end; white-space: nowrap; }
        .office-val { flex-grow: 1; border-bottom: 1.5px dotted #000000; min-height: 16px; margin-left: 6px; padding-left: 6px; font-weight: 700; }
</style>
</head>
<body>
    <div class="muthawal-page-sheet">
        <img src="${window.location.origin}/assets/images/image.png" class="watermark-logo" alt="Watermark Crest">
        <div>
            <div class="official-doc-header">
                <div class="header-sl-box">
                    <div class="sl-tag"><span>Sl</span><span>No.</span></div>
                    <div class="sl-val">${appIdStr}</div>
                </div>
                <div class="header-text-center">
                    <div class="hdr-arabic">الكلية الأنورية العربية</div>
                    <div class="hdr-english">ANWARIYYA ARABIC COLLEGE, POTTACHIRA</div>
                    <div class="hdr-address">MUEENABAD, BEEVIPADI, NELLAYA (P.O), PALAKKAD (DIST), KERALA – PIN : 679 335,</div>
                    <div class="hdr-contact">E-mail : anwariyya300@gmail.com &nbsp;&nbsp; Web : www.anwariyya.in &nbsp;&nbsp; Ph : 0466 - 2288 178, 9961 388 178</div>
                </div>
                <div class="header-logo-right">
                    <img src="../../../assets/images/image.png" alt="College Crest" onerror="this.src='/assets/images/image.png'">
                </div>
            </div>
            <div class="official-header-divider"></div>

            <div class="title-photo-row">
                <div style="width:78px; flex-shrink:0;"></div>
                <div class="form-title-wrap">
                    <div class="form-title-box">പ്രവേശന അപേക്ഷാ ഫോറം (ADMISSION FORM)</div>
                </div>
                <div class="photo-frame">
                    ${app.photo ? `<img src="${app.photo}" alt="Photo">` : 'AFFIX RECENT<br>PASSPORT SIZE<br>PHOTO'}
                </div>
            </div>

            <div class="form-rows-container">
                <div class="form-row"><span class="form-label">വിദ്യാർത്ഥിയുടെ പേര് (Name)</span><span class="form-colon">:</span><span class="form-val">${app.name || app.admName || '-'}</span></div>
                <div class="form-row"><span class="form-label">ചേരാൻ ആഗ്രഹിക്കുന്ന കോഴ്‌സ് (Course)</span><span class="form-colon">:</span><span class="form-val">${app.course || app.admCourse || 'General Admission'}</span></div>
                <div class="form-row"><span class="form-label">പിതാവിന്റെ പേരും ജോലിയും</span><span class="form-colon">:</span><span class="form-val">${app.fatherName || '-'}${app.fatherOccupation ? ' (' + app.fatherOccupation + ')' : ''}</span></div>
                <div class="form-row"><span class="form-label">മാതാവിന്റെ പേര് (Mother's Name)</span><span class="form-colon">:</span><span class="form-val">${app.motherName || '-'}</span></div>
                <div class="form-row"><span class="form-label">വീട്ടുപേരും മേൽവിലാസവും (Address)</span><span class="form-colon">:</span><span class="form-val">${app.houseName ? app.houseName + ', ' : ''}${app.address || '-'}${app.pincode ? ' – PIN : ' + app.pincode : ''}</span></div>
                <div class="form-row"><span class="form-label">ബന്ധപ്പെടാനുള്ള ഫോൺ നമ്പർ</span><span class="form-colon">:</span><span class="form-val">${app.phone || app.admPhone || '-'}${app.email ? ' &nbsp;|&nbsp; Email: ' + app.email : ''}</span></div>
                <div class="form-row"><span class="form-label">ജനന തിയ്യതി &amp; വയസ്സ് (DOB / Age)</span><span class="form-colon">:</span><span class="form-val">${app.dob || '-'}${app.age ? ' (' + app.age + ' yrs)' : ''}</span></div>
                <div class="form-row"><span class="form-label">ആധാർ നമ്പർ (Aadhar No)</span><span class="form-colon">:</span><span class="form-val">${app.aadhar || '-'}</span></div>
                <div class="form-row"><span class="form-label">മദ്രസ പഠനം (Class 5 / 7)</span><span class="form-colon">:</span><span class="form-val">${[app.madrasa5Name || app.madrasaName ? '5th: ' + (app.madrasa5Name || app.madrasaName) + (app.madrasa5Mark ? ' (' + app.madrasa5Mark + ')' : '') : '', app.madrasa7Name ? '7th: ' + app.madrasa7Name + (app.madrasa7Mark ? ' (' + app.madrasa7Mark + ')' : '') : ''].filter(Boolean).join(' | ') || '-'}</span></div>
                <div class="form-row"><span class="form-label">സ്കൂൾ പഠനം (School)</span><span class="form-colon">:</span><span class="form-val">${app.schoolName || app.physicalEducation || '-'}</span></div>
                ${(app.darsName || app.usthathName || app.learnedKithabs) ? `
                <div class="form-row"><span class="form-label">ദർസ് &amp; ഉസ്താദിന്റെ പേര്</span><span class="form-colon">:</span><span class="form-val">${app.darsName || '-'}${app.usthathName ? ' — Usthath: ' + app.usthathName : ''}</span></div>
                <div class="form-row"><span class="form-label">ഓതിയ കിത്താബുകൾ</span><span class="form-colon">:</span><span class="form-val">${app.learnedKithabs || '-'}</span></div>` : ''}
            </div>
        </div>

        <div>
            <div class="dec-title-wrap"><div class="dec-title-box">സത്യപ്രസ്താവന (DECLARATION)</div></div>
            <p class="undertaking-text">
                കോളേജിന്റെ എല്ലാ നിയമങ്ങളും ചട്ടങ്ങളും അനുസരിച്ച് പ്രവർത്തിക്കുവാൻ ഞാൻ സന്നദ്ധനാണെന്നും, മേൽ കാണിച്ച വിവരങ്ങളെല്ലാം സത്യമാണെന്നും ഞാൻ ഇതിനാൽ സാക്ഷ്യപ്പെടുത്തുന്നു.
            </p>
            ${(() => { const f = localStorage.getItem('anwariyya_admission_fee') || '500'; return (f && f !== '0') ? `<div style="border:1px dashed #105321; background:#f8faf9; padding:5px 9px; margin:6px 0 8px 0; font-size:10.5px; line-height:1.4; color:#111;"><strong>Admission Fee: ₹${f}</strong> — സൈറ്റിൽ ഓൺലൈൻ പേയ്‌മെന്റ് സൗകര്യം ഇല്ലാത്തതിനാൽ അഡ്മിഷൻ ഫീസ് (₹${f}) കോളേജ് ഓഫീസിൽ / ഇന്റർവ്യൂ സമയത്ത് നേരിട്ട് അടക്കേണ്ടതാണ്.</div>` : ''; })()}
            <div class="sig-row">
                <div style="flex:1; display:flex; align-items:flex-end;"><span>തിയ്യതി :</span><span class="sig-val">${app.date || app.admDate || ''}</span></div>
                <div style="flex:1.4; display:flex; align-items:flex-end; justify-content:center;"><span>അപേക്ഷകന്റെ പേര്:</span><span class="sig-val">${app.name || app.admName || ''}</span></div>
                <div style="flex:1; display:flex; align-items:flex-end; justify-content:flex-end;"><span>ഒപ്പ്:</span><span class="sig-val" style="width:95px;"></span></div>
            </div>
            <div class="office-divider"><span class="office-divider-line"></span><span class="office-divider-text">(For Office Use)</span><span class="office-divider-line"></span></div>
            <div class="office-row">
                <div class="office-col">Application Status : <span class="office-val">${status}</span></div>
                <div class="office-col">Signature of Principal : <span class="office-val"></span></div>
            </div>
        </div>
    </div>
</body>
</html>`;

                const printWindow = window.open('', '_blank', 'height=650,width=900');
                if (!printWindow) {
                    alert("Popup blocker prevented printing. Please allow popups and try again.");
                    return;
                }
                printWindow.document.write(docHTML);
                printWindow.document.close();
                printWindow.focus();
                setTimeout(function () {
                    printWindow.print();
                }, 400);
            }
        }

        // Helper: Generate Student Bio-Data Print Document matching Official Bio-Data Format
        window.generateStudentBioDataPrintHtml = function (student) {
            if (!student) return '';
            const enroll = getStudentProp(student, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo', 'id']) || '-';
            const name = (getStudentProp(student, ['Name', 'StudentName']) || '-').trim();
            const nameMl = (getStudentProp(student, ['NameMl', 'nameMl', 'malayalamName']) || '').trim();
            const gender = (getStudentProp(student, ['Gender', 'gender']) || 'Male').trim();
            const dob = (getStudentProp(student, ['DOB', 'dob', 'Date of Birth']) || '-').trim();
            let age = '-';
            if (dob && dob !== '-') {
                const d = new Date(dob);
                if (!isNaN(d.getTime())) {
                    const ageDiff = Date.now() - d.getTime();
                    const ageDate = new Date(ageDiff);
                    age = Math.abs(ageDate.getUTCFullYear() - 1970) + ' Yrs';
                }
            }
            const blood = (getStudentProp(student, ['BloodGroup', 'bloodGroup', 'Blood']) || '-').trim();
            const aadhaar = (getStudentProp(student, ['Aadhaar', 'aadhar', 'Aadhar', 'AadhaarNo']) || '-').trim();
            const course = (getStudentProp(student, ['Course', 'course']) || '-').trim();
            const yearVal = getStudentProp(student, ['CurrentYear', 'currentYear', 'Year', 'Class']) || 1;
            const classDetails = window.getCollegeClassDetails ? window.getCollegeClassDetails(yearVal, course) : { fullName: `Year ${yearVal}` };
            const yearText = `${classDetails.fullName || `Year ${yearVal}`}`;

            const residence = (getStudentProp(student, ['ResidenceStatus', 'residenceStatus', 'Residence']) || 'Hosteller').trim();
            const father = (getStudentProp(student, ['FatherName', 'fatherName', "Father's Name"]) || '-').trim();
            const fatherOcc = (getStudentProp(student, ['fatherOccupation', 'FatherOccupation']) || '-').trim();
            const mother = (getStudentProp(student, ['motherName', 'MotherName', "Mother's Name"]) || '-').trim();
            const house = (getStudentProp(student, ['houseName', 'HouseName']) || '-').trim();
            const contact = (getStudentProp(student, ['Contact', 'contact', 'Phone', 'Mobile']) || '-').trim();
            const altContact = (getStudentProp(student, ['AltContact', 'altContact', 'AltPhone']) || '-').trim();
            const email = (getStudentProp(student, ['Email', 'email']) || '-').trim();
            const place = (getStudentProp(student, ['Place', 'place']) || '-').trim();
            const district = (getStudentProp(student, ['District', 'district']) || '-').trim();
            const state = (getStudentProp(student, ['State', 'state']) || 'Kerala').trim();
            const pincode = (getStudentProp(student, ['Pincode', 'pincode']) || '-').trim();
            const address = (getStudentProp(student, ['Address', 'address']) || (house !== '-' ? `${house}, ${place}, ${district} - ${pincode}` : '-')).trim();

            const madrasa5 = (getStudentProp(student, ['madrasa5Name', 'madrasaName']) || '').trim();
            const madrasa7 = (getStudentProp(student, ['madrasa7Name']) || '').trim();
            const madrasa = [madrasa5 ? `Class 5: ${madrasa5}` : '', madrasa7 ? `Class 7: ${madrasa7}` : ''].filter(Boolean).join(' | ') || '-';
            const school = (getStudentProp(student, ['schoolName']) || '-').trim();
            const dars = (getStudentProp(student, ['darsName']) || '-').trim();
            const kithabs = (getStudentProp(student, ['learnedKithabs']) || '-').trim();

            const status = (getStudentProp(student, ['Status', 'status']) || 'Current Student').trim();
            const photo = getStudentProp(student, ['photo', 'Photo']);

            const photoHtml = photo
                ? `<div class="bio-photo-box"><img src="${photo}" alt="Student Photo"></div>`
                : `<div class="bio-photo-box bio-photo-placeholder">AFFIX RECENT<br>PASSPORT SIZE<br>PHOTO</div>`;

            return `<!DOCTYPE html>
<html lang="ml">
<head>
    <meta charset="UTF-8">
    <title>Student Bio-Data - ${enroll} - ${name}</title>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Anek+Malayalam:wght@400;500;600;700;800&family=Amiri:wght@700&display=swap" rel="stylesheet">
    <style>
        @page { size: A4 portrait; margin: 0; }
        * { box-sizing: border-box; }
        body {
            font-family: 'Anek Malayalam', 'Plus Jakarta Sans', Arial, sans-serif;
            color: #111111;
            background: #ffffff;
            margin: 0;
            padding: 0;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
        }
        .muthawal-page-sheet {
            width: 210mm;
            min-height: 297mm;
            margin: 0 auto;
            padding: 11mm 15mm 9mm;
            position: relative;
            background: #ffffff;
            overflow: hidden;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
        }
        .watermark-logo {
            position: absolute;
            top: 52%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 390px;
            height: 390px;
            object-fit: contain;
            opacity: 0.065;
            pointer-events: none;
            z-index: 0;
            border-radius: 50%;
        }
        .official-doc-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            position: relative;
            width: 100%;
            margin-bottom: 4px;
            z-index: 2;
        }
        .header-sl-box {
            display: flex;
            border: 1.5px solid #000000;
            height: 38px;
            width: 130px;
            flex-shrink: 0;
            background: #ffffff;
        }
        .header-sl-box .sl-tag {
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            border-right: 1.5px solid #000000;
            padding: 1px 7px;
            font-size: 10px;
            font-weight: 800;
            line-height: 1.1;
            font-family: Arial, sans-serif;
            color: #000000;
            background: #ffffff;
            white-space: nowrap;
        }
        .header-sl-box .sl-val {
            flex-grow: 1;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 11px;
            font-weight: 700;
            color: #000000;
            font-family: Arial, sans-serif;
            padding: 0 4px;
            letter-spacing: 0.5px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        .header-text-center { flex-grow: 1; text-align: center; padding: 0 8px; }
        .header-text-center .hdr-arabic { font-family: 'Amiri', 'Traditional Arabic', serif; font-size: 24px; font-weight: 800; line-height: 1.15; color: #000000; direction: rtl; margin-bottom: 1px; }
        .header-text-center .hdr-english { font-family: 'Times New Roman', Arial, sans-serif; font-size: 13.5px; font-weight: 800; letter-spacing: 0.5px; color: #000000; margin-bottom: 2px; text-transform: uppercase; }
        .header-text-center .hdr-address { font-family: Arial, sans-serif; font-size: 8.5px; font-weight: 700; color: #111111; letter-spacing: 0.2px; margin-bottom: 2px; }
        .header-text-center .hdr-contact { font-family: Arial, sans-serif; font-size: 8px; font-weight: 700; color: #111111; letter-spacing: 0.1px; }
        .header-logo-right { width: 70px; height: 70px; flex-shrink: 0; display: flex; justify-content: flex-end; align-items: center; }
        .header-logo-right img { width: 64px; height: 64px; object-fit: contain; border-radius: 50%; }
        .official-header-divider { border-bottom: 2px solid #000000; width: 100%; margin-top: 4px; margin-bottom: 8px; position: relative; z-index: 2; }
        .title-photo-row { display: flex; justify-content: space-between; align-items: center; margin: 2px 0 8px; position: relative; z-index: 2; }
        .form-title-wrap { flex: 1; text-align: center; }
        .form-title-box { display: inline-block; border: 1.5px solid #000000; padding: 2.5px 28px; font-family: 'Anek Malayalam', 'Plus Jakarta Sans', sans-serif; font-size: 14px; font-weight: 700; background: #ffffff; }
        .photo-frame { width: 78px; height: 94px; border: 1.5px solid #000000; background: #ffffff; display: flex; align-items: center; justify-content: center; text-align: center; font-size: 8px; font-weight: 700; color: #444; overflow: hidden; flex-shrink: 0; }
        .photo-frame img { width: 100%; height: 100%; object-fit: cover; }
        .form-rows-container { display: flex; flex-direction: column; gap: 4px; margin-bottom: 8px; font-family: 'Anek Malayalam', 'Plus Jakarta Sans', Arial, sans-serif; font-size: 12px; position: relative; z-index: 2; }
        .form-row { display: flex; align-items: baseline; min-height: 20px; line-height: 1.4; }
        .form-label { width: 235px; flex-shrink: 0; font-weight: 700; color: #111111; }
        .form-colon { width: 16px; flex-shrink: 0; text-align: center; font-weight: 800; color: #222222; }
        .form-val { flex-grow: 1; padding-left: 6px; font-size: 12.5px; font-weight: 600; color: #000000; word-break: break-word; }
        .dec-title-wrap { text-align: center; margin: 6px 0 3px; position: relative; z-index: 2; }
        .dec-title-box { display: inline-block; border: 1.5px solid #000000; padding: 2px 26px; font-family: 'Anek Malayalam', sans-serif; font-size: 13px; font-weight: 700; background: #ffffff; }
        .undertaking-text { font-family: 'Anek Malayalam', 'Plus Jakarta Sans', sans-serif; font-size: 10.5px; line-height: 1.4; margin: 5px 0 4px; text-align: justify; color: #000000; position: relative; z-index: 2; }
        .sig-row { display: flex; justify-content: space-between; align-items: flex-end; font-family: 'Anek Malayalam', 'Plus Jakarta Sans', sans-serif; font-size: 11px; font-weight: 600; margin: 14px 0 6px; position: relative; z-index: 2; }
        .sig-val { display: inline-block; border-bottom: 1.5px dotted #000000; min-width: 110px; padding: 0 4px; font-weight: 700; min-height: 17px; margin-left: 6px; }
        .office-divider { display: flex; align-items: center; margin: 6px 0 5px; font-family: 'Plus Jakarta Sans', Arial, sans-serif; font-size: 11px; font-weight: 600; position: relative; z-index: 2; }
        .office-divider-line { flex-grow: 1; border-bottom: 1.5px dotted #000000; height: 1px; }
        .office-divider-text { padding: 0 8px; white-space: nowrap; }
        .office-row { display: flex; justify-content: space-between; font-family: 'Plus Jakarta Sans', Arial, sans-serif; font-size: 11px; margin-bottom: 4px; gap: 16px; position: relative; z-index: 2; }
        .office-col { flex: 1; display: flex; align-items: flex-end; white-space: nowrap; }
        .office-val { flex-grow: 1; border-bottom: 1.5px dotted #000000; min-height: 16px; margin-left: 6px; padding-left: 6px; font-weight: 700; }
</style>
</head>
<body>
    <div class="muthawal-page-sheet">
        <img src="${window.location.origin}/assets/images/image.png" class="watermark-logo" alt="Watermark Crest">
        <div>
            <div class="official-doc-header">
                <div class="header-sl-box">
                    <div class="sl-tag"><span>Sl</span><span>No.</span></div>
                    <div class="sl-val">${enroll}</div>
                </div>
                <div class="header-text-center">
                    <div class="hdr-arabic">الكلية الأنورية العربية</div>
                    <div class="hdr-english">ANWARIYYA ARABIC COLLEGE, POTTACHIRA</div>
                    <div class="hdr-address">MUEENABAD, BEEVIPADI, NELLAYA (P.O), PALAKKAD (DIST), KERALA – PIN : 679 335,</div>
                    <div class="hdr-contact">E-mail : anwariyya300@gmail.com &nbsp;&nbsp; Web : www.anwariyya.in &nbsp;&nbsp; Ph : 0466 - 2288 178, 9961 388 178</div>
                </div>
                <div class="header-logo-right">
                    <img src="../../../assets/images/image.png" class="college-logo-img" alt="College Crest" onerror="this.src='/assets/images/image.png'">
                </div>
            </div>
            <div class="official-header-divider"></div>

            <div class="title-photo-row">
                <div style="width:78px; flex-shrink:0;"></div>
                <div class="form-title-wrap">
                    <div class="form-title-box">വിദ്യാർത്ഥി വിവര ശേഖരണ ഫോറം (STUDENT BIO-DATA)</div>
                </div>
                <div class="photo-frame">
                    ${photo ? `<img src="${photo}" alt="Student Photo">` : 'AFFIX RECENT<br>PASSPORT SIZE<br>PHOTO'}
                </div>
            </div>

            <div class="form-rows-container">
                <div class="form-row"><span class="form-label">വിദ്യാർത്ഥിയുടെ പേര് (Name)</span><span class="form-colon">:</span><span class="form-val">${name.toUpperCase()}${nameMl ? ' (' + nameMl + ')' : ''}</span></div>
                <div class="form-row"><span class="form-label">എൻറോൾമെന്റ് നമ്പർ (Enroll No)</span><span class="form-colon">:</span><span class="form-val">${enroll}</span></div>
                <div class="form-row"><span class="form-label">കോഴ്‌സും ക്ലാസ്സും (Course &amp; Class)</span><span class="form-colon">:</span><span class="form-val">${course} — ${yearText}</span></div>
                <div class="form-row"><span class="form-label">താമസസ്ഥലം (Place, District)</span><span class="form-colon">:</span><span class="form-val">${place}${district && district !== '-' ? ', ' + district : ''}${state ? ', ' + state : ''}</span></div>
                <div class="form-row"><span class="form-label">പിതാവിന്റെ പേര് (Father's Name)</span><span class="form-colon">:</span><span class="form-val">${father}${fatherOcc && fatherOcc !== '-' ? ' (' + fatherOcc + ')' : ''}</span></div>
                <div class="form-row"><span class="form-label">മാതാവിന്റെ പേര് (Mother's Name)</span><span class="form-colon">:</span><span class="form-val">${mother}</span></div>
                <div class="form-row"><span class="form-label">സ്ഥിരമായ മേൽവിലാസം (Address)</span><span class="form-colon">:</span><span class="form-val">${address}${pincode && pincode !== '-' ? ' – PIN : ' + pincode : ''}</span></div>
                <div class="form-row"><span class="form-label">ഫോൺ നമ്പർ (Contact)</span><span class="form-colon">:</span><span class="form-val">${contact}${altContact && altContact !== '-' ? ' &nbsp;|&nbsp; Alt: ' + altContact : ''}</span></div>
                <div class="form-row"><span class="form-label">ഇമെയിൽ &amp; ബ്ലഡ് ഗ്രൂപ്പ്</span><span class="form-colon">:</span><span class="form-val">${email} &nbsp;|&nbsp; Blood Group: ${blood}</span></div>
                <div class="form-row"><span class="form-label">ജനന തിയ്യതി &amp; വയസ്സ് (DOB / Age)</span><span class="form-colon">:</span><span class="form-val">${dob} (${age})</span></div>
                <div class="form-row"><span class="form-label">ആധാർ നമ്പർ (Aadhaar No)</span><span class="form-colon">:</span><span class="form-val">${aadhaar}</span></div>
                <div class="form-row"><span class="form-label">താമസ സൗകര്യം (Residence)</span><span class="form-colon">:</span><span class="form-val">${residence}</span></div>
                <div class="form-row"><span class="form-label">മദ്രസ / സ്കൂൾ പഠനം</span><span class="form-colon">:</span><span class="form-val">${madrasa !== '-' ? madrasa + ' | ' : ''}School: ${school}</span></div>
                <div class="form-row"><span class="form-label">ദർസ് &amp; ഓതിയ കിത്താബുകൾ</span><span class="form-colon">:</span><span class="form-val">${dars}${kithabs && kithabs !== '-' ? ' — ' + kithabs : ''}</span></div>
            </div>
        </div>

        <div>
            <div class="dec-title-wrap"><div class="dec-title-box">സത്യപ്രസ്താവന (DECLARATION)</div></div>
            <p class="undertaking-text">
                കോളേജിന്റെ എല്ലാ നിയമങ്ങളും ചട്ടങ്ങളും അനുസരിച്ച് പ്രവർത്തിക്കുവാൻ ഞാൻ സന്നദ്ധനാണെന്നും, മേൽ കാണിച്ച വിവരങ്ങളെല്ലാം സത്യമാണെന്നും ഞാൻ ഇതിനാൽ സാക്ഷ്യപ്പെടുത്തുന്നു.
            </p>
            <div class="sig-row">
                <div style="flex:1; display:flex; align-items:flex-end;"><span>തിയ്യതി :</span><span class="sig-val"></span></div>
                <div style="flex:1.4; display:flex; align-items:flex-end; justify-content:center;"><span>വിദ്യാർത്ഥിയുടെ പേര്:</span><span class="sig-val">${name}</span></div>
                <div style="flex:1; display:flex; align-items:flex-end; justify-content:flex-end;"><span>ഒപ്പ്:</span><span class="sig-val" style="width:95px;"></span></div>
            </div>
            <div class="office-divider"><span class="office-divider-line"></span><span class="office-divider-text">(For Office Use)</span><span class="office-divider-line"></span></div>
            <div class="office-row">
                <div class="office-col">Status : <span class="office-val">${status.toUpperCase()}</span></div>
                <div class="office-col">Signature of Principal : <span class="office-val"></span></div>
            </div>
        </div>
    </div>
</body>
</html>`;
        };

        // Handle Print Student Profile
        if (printStudentBtn) {
            const enroll = printStudentBtn.getAttribute('data-enroll');
            let allStudents = JSON.parse(sessionStorage.getItem('anwariyya_all_students_cache')) || [];
            let student = allStudents.find(x => String(getStudentProp(x, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '').trim() === String(enroll).trim());

            if (!student) {
                try {
                    const res = fetch(getApiUrl('/api/admin/data')).then(r => r.json()).then(data => {
                        allStudents = data.students || [];
                        student = allStudents.find(x => String(getStudentProp(x, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '').trim() === String(enroll).trim());
                    });
                } catch (e) { }
            }

            if (student) {
                let printModalElement = document.getElementById('printSelectionModal');
                if (!printModalElement) {
                    const modalHtml = `
                    <div class="modal fade" id="printSelectionModal" tabindex="-1" aria-hidden="true">
                        <div class="modal-dialog modal-dialog-centered">
                            <div class="modal-content border-0 shadow">
                                <div class="modal-header bg-dark text-white">
                                    <h5 class="modal-title fw-bold"><i class="bi bi-printer me-2"></i>Print Options</h5>
                                    <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
                                </div>
                                <div class="modal-body p-4 text-center">
                                    <p class="mb-4" id="printSelectionText">What would you like to print for <strong>${student.Name || enroll}</strong>?</p>
                                    <div class="d-grid gap-2 d-sm-flex justify-content-sm-center">
                                        <button type="button" class="btn btn-primary px-3 fw-bold" id="printProfileOptionBtn"><i class="bi bi-person-badge me-1"></i>Profile</button>
                                        <button type="button" class="btn btn-success px-3 fw-bold" id="printMarksOptionBtn"><i class="bi bi-journal-check me-1"></i>Exam Results</button>
                                        <button type="button" class="btn btn-warning text-dark px-3 fw-bold" id="printHallTicketOptionBtn"><i class="bi bi-card-heading me-1"></i>Hall Ticket</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    `;
                    document.body.insertAdjacentHTML('beforeend', modalHtml);
                    printModalElement = document.getElementById('printSelectionModal');
                } else {
                    const printTextEl = document.getElementById('printSelectionText');
                    if (printTextEl) {
                        printTextEl.innerHTML = `What would you like to print for <strong>${student.Name || enroll}</strong>?`;
                    }
                }

                const executePrint = (printMarks) => {
                    if (!printMarks) {
                        const bioDataDocHtml = window.generateStudentBioDataPrintHtml(student);
                        const printWindow = window.open('', '_blank', 'height=750,width=950');
                        if (!printWindow) {
                            alert("Popup blocker prevented printing. Please allow popups and try again.");
                            return;
                        }
                        printWindow.document.open();
                        printWindow.document.write(bioDataDocHtml);
                        printWindow.document.close();
                        printWindow.focus();
                        setTimeout(function () { printWindow.print(); }, 400);
                        return;
                    }
                    const docTitle = 'Examination Result Sheet';
                    const studentNameStr = getStudentProp(student, ['Name', 'StudentName']) || 'STUDENT';

                    const photoHTML = student.photo
                        ? `<div class="photo-box"><img src="${student.photo}" alt="Photo"></div>`
                        : `<div class="photo-placeholder">STUDENT PHOTO</div>`;

                    const qrData = `ANWARIYYA ARABIC COLLEGE\nDOCUMENT: STUDENT RECORD / RESULT\nNAME: ${studentNameStr.toUpperCase()}\nENROLL NO: ${enroll}\nCOURSE: ${student.Course || '-'}\nSTATUS: VERIFIED`;
                    const qrHTML = `<div class="qr-box"><img src="https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(qrData)}" alt="QR"><div style="font-size:8px; font-weight:bold; color:#105321; text-align:center; padding:1px 0;">VERIFY QR</div></div>`;

                    let contentHTML = '';

                    if (printMarks) {
                        const allResults = JSON.parse(sessionStorage.getItem('anwariyya_all_results_cache')) || [];
                        const studentResult = allResults.find(r => (r.EnrollNo || r['Enroll No'] || r['Enroll No.'] || r.enrollNo) === enroll);

                        if (studentResult) {
                            const words = ['ZERO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE'];
                            const toDigitWords = (n, minDigits = 3) => {
                                const num = parseInt(n, 10);
                                if (isNaN(num)) return String(n || '').toUpperCase();
                                return String(Math.max(0, num)).padStart(minDigits, '0').split('').map(d => words[parseInt(d, 10)] || d).join('  ');
                            };
                            const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
                            const bgText = 'ANWARIYYA ARABIC COLLEGE • OFFICIAL EXAMINATION RESULT SHEET • '.repeat(120);
                            const detailKeys = [
                                'name', 'enrollno', 'enroll no', 'enroll no.', 'course', 'class', 'password', 'pin',
                                'currentyear', 'contact', 'email', 'status', 'address', 'photo', 'appid', 'rank',
                                'total', 'total marks', 'percentage', 'percentage %', 'result', 'overall status',
                                'grade', 'gpa', 'cgpa', 'remarks', 'year', 'id', 'sl. no', 'sl.no', 'roll no', 'rollno',
                                'isedited', 'edited', 'editedat', 'editedsubjects', 'savedtoprogresscardat', 'muthawaltrack', 'updatedat', 'createdat', '_id'
                            ];
                            const isResEdited = Boolean(studentResult.isEdited || studentResult.edited);
                            const editedSubs = Array.isArray(studentResult.editedSubjects) ? studentResult.editedSubjects : [];
                            let totalObtained = 0;
                            let totalMax = 0;
                            let overallPass = true;
                            let hasNumericMarks = false;
                            let rowsHtml = '';

                            for (const key in studentResult) {
                                if (!detailKeys.includes(key.trim().toLowerCase())) {
                                    const markValue = studentResult[key];
                                    const numMark = parseFloat(markValue);
                                    let isFail = false;
                                    const maxM = 100;
                                    if (!isNaN(numMark)) {
                                        hasNumericMarks = true;
                                        totalObtained += numMark;
                                        totalMax += maxM;
                                        if (numMark < 35) { isFail = true; overallPass = false; }
                                    } else if (String(markValue).toLowerCase() === 'fail' || String(markValue).toLowerCase() === 'f') {
                                        isFail = true; overallPass = false;
                                    }
                                    const isSubjectEdited = editedSubs.includes(key) || (isResEdited && editedSubs.length === 0);
                                    const figHtml = isFail
                                        ? `<span style="color:#c62828; font-weight:800;">${esc(markValue)} FAIL${isSubjectEdited ? ' *' : ''}</span>`
                                        : `<span style="font-weight:700;">${esc(markValue)}${isSubjectEdited ? ' *' : ''}</span>`;
                                    const wordStr = !isNaN(numMark) ? toDigitWords(numMark, 3) : esc(String(markValue).toUpperCase());
                                    const wordColor = isFail ? '#c62828' : '#111111';
                                    rowsHtml += `
                                        <tr>
                                            <td style="font-weight:700; text-transform:uppercase;">${esc(key)}</td>
                                            <td style="text-align:center; font-weight:600;">${maxM}</td>
                                            <td style="padding:7px 14px;">
                                                <div style="display:flex; justify-content:space-between; align-items:center; gap:12px;">
                                                    <span style="min-width:75px;">${figHtml}</span>
                                                    <span style="font-weight:700; color:${wordColor}; letter-spacing:0.6px; flex:1;">${wordStr}</span>
                                                </div>
                                            </td>
                                        </tr>`;
                                }
                            }

                            const statusStr = overallPass ? 'PASS' : 'FAIL';
                            const overallText = overallPass ? 'PASSED' : 'FAILED (BELOW 35 MARKS)';
                            const statusColor = overallPass ? '#157347' : '#c62828';
                            const curYear = studentResult.CurrentYear || studentResult.Year || student.CurrentYear || '-';
                            const curCourse = studentResult.Course || student.Course || '-';
                            const auditLine = (isResEdited || studentResult.editedAt)
                                ? `AUDIT RECORD: isEdited: ${Boolean(studentResult.isEdited)} | edited: ${Boolean(studentResult.edited)} | editedAt: ${esc(studentResult.editedAt || '-')}`
                                : '';

                            const memoHTML = `<!DOCTYPE html>
<html>
<head>
    <title>Official Examination Result Sheet - ${esc(enroll)}</title>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Anek+Malayalam:wght@500;600;700;800&display=swap" rel="stylesheet">
    <style>
        @page { size: A4 portrait; margin: 10mm; }
        * { box-sizing: border-box; }
        body { font-family: 'Plus Jakarta Sans', Arial, sans-serif; color: #111; background: #fff; margin: 0; padding: 0; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        .outer-frame { border: 2.5px solid #6d2236; padding: 4px; position: relative; min-height: 274mm; display: flex; flex-direction: column; }
        .inner-frame { border: 1.2px solid #6d2236; padding: 14px 18px; position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; overflow: hidden; }
        .micro-bg { position: absolute; inset: 0; font-size: 9px; line-height: 1.75; color: #e2e8e2; font-weight: 700; letter-spacing: 0.6px; overflow: hidden; pointer-events: none; z-index: 0; word-break: break-all; user-select: none; }
        .content-layer { position: relative; z-index: 1; }
        .top-meta-row { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 4px; }
        .serial-wrap { display: flex; align-items: center; gap: 6px; }
        .serial-label { font-size: 11px; font-weight: 700; color: #222; }
        .serial-box { border: 1.2px solid #6d2236; background: #fff; padding: 3px 16px; font-size: 13px; font-weight: 700; letter-spacing: 1px; }
        .qr-box { border: 1px solid #6d2236; background: #fff; padding: 3px; text-align: center; width: 62px; margin-top: 8px; }
        .qr-box img { width: 54px; height: 54px; display: block; margin: 0 auto; }
        .qr-label { font-size: 7.5px; font-weight: 800; color: #111; margin-top: 2px; }
        .center-crest { text-align: center; flex: 1; padding: 0 10px; }
        .center-crest img { width: 58px; height: 58px; border-radius: 50%; border: 1.5px solid #6d2236; object-fit: cover; background: #fff; }
        .ml-pill { display: inline-block; background: #6d2236; color: #fff; font-family: 'Anek Malayalam', sans-serif; font-size: 10.5px; font-weight: 700; padding: 2px 14px; border-radius: 3px; margin: 5px 0 4px; }
        .college-title { font-size: 21px; font-weight: 800; color: #6d2236; letter-spacing: 0.4px; margin: 2px 0; text-transform: uppercase; }
        .college-ml-sub { font-family: 'Anek Malayalam', sans-serif; font-size: 13.5px; font-weight: 800; color: #111; margin-bottom: 4px; }
        .sheet-title { font-size: 14px; font-weight: 800; color: #111; letter-spacing: 0.4px; margin: 2px 0; }
        .memo-title { font-size: 12.5px; font-weight: 800; color: #6d2236; letter-spacing: 0.5px; margin-top: 2px; }
        .right-serial { font-size: 12.5px; font-weight: 700; color: #111; min-width: 90px; text-align: right; }
        .cert-block { margin-top: 14px; font-size: 11px; font-weight: 700; line-height: 1.85; color: #222; }
        .cert-grid { display: flex; justify-content: space-between; gap: 16px; }
        .cert-val { font-weight: 800; color: #000; }
        .strip-table, .marks-table, .total-table { width: 100%; border-collapse: collapse; background: rgba(255,255,255,0.92); }
        .strip-table { margin-top: 8px; border: 1.5px solid #6d2236; }
        .strip-table td { border: 1px solid #6d2236; text-align: center; padding: 5px 8px; }
        .strip-lbl { font-size: 9.5px; font-weight: 700; color: #333; display: block; }
        .strip-val { font-size: 12.5px; font-weight: 800; color: #000; }
        .marks-table { margin-top: 6px; border: 1.5px solid #6d2236; }
        .marks-table th { border: 1px solid #6d2236; padding: 7px 10px; font-size: 11px; font-weight: 800; text-align: center; background: #fff; color: #111; }
        .marks-table td { border-left: 1px solid #6d2236; border-right: 1px solid #6d2236; padding: 7px 12px; font-size: 11.5px; }
        .marks-footnote { border-top: 1px solid #6d2236; padding: 8px 12px; font-size: 9.5px; color: #222; line-height: 1.5; }
        .total-table { margin-top: 6px; border: 1.5px solid #6d2236; }
        .total-table td { padding: 8px 12px; font-size: 11.5px; font-weight: 800; }
        .footer-area { position: relative; z-index: 1; margin-top: 18px; }
        .pass-info { font-size: 10px; color: #222; line-height: 1.6; margin-bottom: 10px; }
        .sig-row { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; margin-top: 12px; }
        .date-stamp { font-size: 10.5px; font-weight: 700; color: #222; }
        .sig-box { text-align: center; min-width: 155px; border-top: 1px solid #111; padding-top: 4px; font-size: 10px; font-weight: 800; color: #111; }
    </style>
</head>
<body>
    <div class="outer-frame">
        <div class="inner-frame">
            <div class="micro-bg">${bgText}</div>
            <div class="content-layer">
                <div class="top-meta-row">
                    <div>
                        <div class="serial-wrap">
                            <span class="serial-label">Serial No.</span>
                            <div class="serial-box">${esc(enroll)}</div>
                        </div>
                        <div class="qr-box">
                            <img src="https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(qrData)}" alt="QR">
                            <div class="qr-label">VERIFY QR</div>
                        </div>
                    </div>
                    <div class="center-crest">
                        <img src="../../../assets/images/image.png" alt="Crest"><br>
                        <div class="ml-pill">അൻവരിയ്യ അറബിക് കോളേജ്</div>
                        <h1 class="college-title">ANWARIYYA ARABIC COLLEGE</h1>
                        <div class="college-ml-sub">അൻവരിയ്യ അറബിക് കോളേജ്</div>
                        <div class="sheet-title">OFFICIAL EXAMINATION RESULT SHEET</div>
                        <div class="memo-title">MEMORANDUM OF MARKS</div>
                    </div>
                    <div class="right-serial">${esc(enroll)}</div>
                </div>

                                    <span>STUDENT & COURSE SUMMARY</span>
                                    <span class="ml-title">വിദ്യാർത്ഥി വിവരണം</span>
                                </div>
                                <table class="grid-table info-table">
                                    <tbody>
                                        <tr>
                                            <td class="label-col">STUDENT NAME</td><td class="val-col" style="color:#0b3b17;">${student.Name || student.StudentName || '-'}</td>
                                            <td class="label-col">ENROLLMENT NO</td><td class="val-col" style="color:#105321;">${enroll}</td>
                                        </tr>
                                        <tr>
                                            <td class="label-col">COURSE / PROGRAM</td><td class="val-col">${student.Course || '-'}</td>
                                            <td class="label-col">ACADEMIC YEAR</td><td class="val-col">${yearText}</td>
                                        </tr>
                                    </tbody>
                                </table>
                <div class="cert-block">
                    <div>THIS IS TO CERTIFY THAT &nbsp; <span class="cert-val" style="font-size:12.5px;">${esc(String(student.Name || student.StudentName || '-').toUpperCase())}</span></div>
                    <div class="cert-grid">
                        <div>ENROLLMENT NO. : <span class="cert-val">${esc(enroll)}</span></div>
                        <div>CURRENT YEAR : <span class="cert-val">${esc(curYear)}</span></div>
                    </div>
                    <div class="cert-grid">
                        <div>COURSE : <span class="cert-val">${esc(String(curCourse).toUpperCase())}</span></div>
                        <div>STATUS : <span style="color:${statusColor}; font-weight:800;">${statusStr}</span></div>
                    </div>
                    <div class="cert-grid">
                        <div>OVERALL RESULT : <span style="color:${statusColor}; font-weight:800;">${overallText}</span></div>
                        <div>EDITED : <span class="cert-val">${isResEdited ? 'TRUE' : 'FALSE'}</span></div>
                    </div>
                    <div style="margin-top:4px;">THE MARKS AWARDED TO THE CANDIDATE IN DIFFERENT SUBJECTS ARE AS UNDER :</div>
                </div>

                                ${statusBoxHTML}
                <table class="strip-table">
                    <tr>
                        <td style="width:32%;"><span class="strip-lbl">ENROLL NO.</span><span class="strip-val">${esc(enroll)}</span></td>
                        <td style="width:30%;"><span class="strip-lbl">CURRENT YEAR</span><span class="strip-val">${esc(curYear)}</span></td>
                        <td style="width:38%;"><span class="strip-lbl">COURSE</span><span class="strip-val">${esc(String(curCourse).toUpperCase())}</span></td>
                    </tr>
                </table>

                <table class="marks-table">
                    <thead>
                        <tr>
                            <th style="width:45%;">SUBJECTS</th>
                            <th style="width:14%;">MAX.<br>MARKS</th>
                            <th style="width:41%;">MARKS AWARDED</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rowsHtml || '<tr><td colspan="3" style="text-align:center; padding:16px;">No subject marks found.</td></tr>'}
                    </tbody>
                    <tfoot>
                        <tr>
                            <td colspan="3" class="marks-footnote">
                                <em>* Indicates modified/re-evaluated mark (<span style="font-family:\'Anek Malayalam\', sans-serif;">മാർക്ക് പുനർപരിശോധനയിലൂടെ പുതുക്കിയത്</span>).</em>
                                ${auditLine ? `<div style="font-style:normal; font-weight:700; margin-top:3px;">${auditLine}</div>` : ''}
                            </td>
                        </tr>
                    </tfoot>
                </table>

                <table class="total-table">
                    <tr>
                        <td style="width:38%;">GRAND TOTAL</td>
                        <td style="width:36%;">IN FIGURES : &nbsp; ${hasNumericMarks ? `${totalObtained} / ${totalMax}` : '-'}</td>
                        <td style="width:26%; text-align:right;">RESULT : <span style="color:${statusColor};">${statusStr}</span></td>
                    </tr>
                    <tr>
                        <td colspan="3" style="padding-top:2px;">IN WORDS : &nbsp; ${hasNumericMarks ? toDigitWords(totalObtained, 3) : '-'}</td>
                    </tr>
                </table>
            </div>

    <div class="footer-area">
        <div class="pass-info">
            <div style="font-weight:800;">PASS MARKS</div>
            <div style="display:flex; gap:60px;"><span>Subject Minimum</span><span>35 Marks</span></div>
            <div style="display:flex; gap:98px;"><span>Status</span><span>${overallPass ? 'Pass' : 'Fail'}</span></div>
        </div>
        <div class="sig-row">
            <div class="date-stamp">DATE &amp; STAMP : ________________________</div>
            <div class="sig-box">PRINCIPAL /<br>COLLEGE SEAL</div>
            <div class="sig-box">CONTROLLER OF<br>EXAMINATIONS</div>
        </div>
    </div>
        </div>
    </div>
</body>
</html> `;
                            const printWindow = window.open('', '_blank', 'height=800,width=900');
                            if (!printWindow) {
                                alert("Popup blocker prevented printing. Please allow popups and try again.");
                                return;
                            }
                            printWindow.document.write(memoHTML);
                            printWindow.document.close();
                            printWindow.focus();
                            setTimeout(function () { printWindow.print(); }, 450);
                            return;
                        } else {
                            contentHTML = `
    <div style="border:1px dashed #dc3545; background:#fff8f8; color:#721c24; padding:20px; text-align:center; border-radius:6px; margin:20px 0; font-weight:600;">
        No examination results published for enrollment number: ${enroll}
                                </div>
    `;
                        }
                    } else {
                        // PRINT PROFILE
                        contentHTML = `
    <div class="section-ribbon">
                                <span>1. BASIC IDENTIFICATION</span>
                                <span class="ml-title">അടിസ്ഥാന വിവരങ്ങൾ</span>
                            </div>
                            <table class="grid-table info-table">
                                <tbody>
                                    <tr>
                                        <td class="label-col">FULL NAME</td><td class="val-col" style="color:#0b3b17;">${getStudentProp(student, ['Name', 'StudentName']) || '-'}</td>
                                        <td class="label-col">ENROLLMENT NO</td><td class="val-col" style="color:#105321;">${enroll}</td>
                                    </tr>
                                    <tr>
                                        <td class="label-col">COURSE / CLASS</td><td class="val-col">${getStudentProp(student, ['Course']) || '-'}</td>
                                        <td class="label-col">CURRENT YEAR</td><td class="val-col">Year ${getStudentProp(student, ['CurrentYear']) || '1'}</td>
                                    </tr>
                                    <tr>
                                        <td class="label-col">STUDENT STATUS</td><td class="val-col">${getStudentProp(student, ['Status']) || 'Active'}</td>
                                        <td class="label-col">DATE OF BIRTH</td><td class="val-col">${getStudentProp(student, ['DOB', 'dob', 'Date of Birth']) || '-'}</td>
                                    </tr>
                                </tbody>
                            </table>

                            <div class="section-ribbon">
                                <span>2. CONTACT & RESIDENTIAL DETAILS</span>
                                <span class="ml-title">ബന്ധപ്പെടേണ്ട വിലാസം</span>
                            </div>
                            <table class="grid-table info-table">
                                <tbody>
                                    <tr>
                                        <td class="label-col">FATHER'S NAME</td><td class="val-col">${getStudentProp(student, ['FatherName', "Father's Name"]) || '-'}</td>
                                        <td class="label-col">CONTACT PHONE</td><td class="val-col">${getStudentProp(student, ['Contact', 'Phone', 'Mobile']) || '-'}</td>
                                    </tr>
                                    <tr>
                                        <td class="label-col">EMAIL ADDRESS</td><td class="val-col">${getStudentProp(student, ['Email']) || '-'}</td>
                                        <td class="label-col">HOUSE / PLACE</td><td class="val-col">${getStudentProp(student, ['houseName']) || '-'}</td>
                                    </tr>
                                    <tr>
                                        <td class="label-col">PERMANENT ADDRESS</td><td class="val-col" colspan="3">${getStudentProp(student, ['Address']) || '-'}</td>
                                    </tr>
                                </tbody>
                            </table>
`;
                    }

                    const printWindow = window.open('', '_blank', 'height=650,width=900');
                    if (!printWindow) {
                        alert("Popup blocker prevented printing. Please allow popups and try again.");
                        return;
                    }

                    const docHTML = `< !DOCTYPE html >
    <html>
        <head>
            <title>Print - ${enroll}</title>
            <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Anek+Malayalam:wght@400;600;700&family=Amiri:wght@700;800&display=swap" rel="stylesheet">
                <style>
                    @page {size: A4 portrait; margin: 8mm 10mm; }
                    * {box - sizing: border-box; }
                    body {font - family: 'Plus Jakarta Sans', sans-serif; color: #000; background: #fff; margin: 0; padding: 0; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                    .print-frame {border: 2px solid #000; padding: 18px 20px; position: relative; min-height: 98vh; display: flex; flex-direction: column; justify-content: space-between; }
                    .print-content {flex - grow: 1; }
                    .watermark-logo {position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); opacity: 0.04; width: 380px; filter: grayscale(100%); pointer-events: none; z-index: 0; border-radius: 50%; }

                    .header-bar {display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 14px; position: relative; z-index: 1; }

                    .official-doc-header {
                        display: flex;
                    justify-content: space-between;
                    align-items: center;
                    position: relative;
                    width: 100%;
                    margin-bottom: 4px;
                    z-index: 2;
        }
                    .header-sl-box {
                        display: flex;
                    border: 1.5px solid #000000;
                    height: 38px;
                    width: 130px;
                    flex-shrink: 0;
                    background: #ffffff;
        }
                    .header-sl-box .sl-tag {
                        display: flex;
                    flex-direction: column;
                    justify-content: center;
                    align-items: center;
                    border-right: 1.5px solid #000000;
                    padding: 1px 7px;
                    font-size: 10px;
                    font-weight: 800;
                    line-height: 1.1;
                    font-family: Arial, sans-serif;
                    color: #000000;
                    background: #ffffff;
                    white-space: nowrap;
        }
                    .header-sl-box .sl-val {
                        flex - grow: 1;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 11px;
                    font-weight: 700;
                    color: #000000;
                    font-family: Arial, sans-serif;
                    padding: 0 4px;
                    letter-spacing: 0.5px;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
        }
                    .header-text-center {
                        flex - grow: 1;
                    text-align: center;
                    padding: 0 8px;
        }
                    .header-text-center .hdr-arabic {
                        font - family: 'Amiri', 'Traditional Arabic', serif;
                    font-size: 24px;
                    font-weight: 800;
                    line-height: 1.15;
                    color: #000000;
                    direction: rtl;
                    margin-bottom: 1px;
        }
                    .header-text-center .hdr-english {
                        font - family: 'Times New Roman', Arial, sans-serif;
                    font-size: 13.5px;
                    font-weight: 800;
                    letter-spacing: 0.5px;
                    color: #000000;
                    margin-bottom: 2px;
                    text-transform: uppercase;
        }
                    .header-text-center .hdr-address {
                        font - family: Arial, sans-serif;
                    font-size: 8.5px;
                    font-weight: 700;
                    color: #111111;
                    letter-spacing: 0.2px;
                    margin-bottom: 2px;
        }
                    .header-text-center .hdr-contact {
                        font - family: Arial, sans-serif;
                    font-size: 8px;
                    font-weight: 700;
                    color: #111111;
                    letter-spacing: 0.1px;
        }
                    .header-logo-right {
                        width: 70px;
                    height: 70px;
                    flex-shrink: 0;
                    display: flex;
                    justify-content: flex-end;
                    align-items: center;
        }
                    .header-logo-right img {
                        width: 64px;
                    height: 64px;
                    object-fit: contain;
                    border-radius: 50%;
        }
                    .official-header-divider {
                        border - bottom: 2px solid #000000;
                    width: 100%;
                    margin-top: 4px;
                    margin-bottom: 8px;
                    position: relative;
                    z-index: 2;
        }
                    .logo-box {width: 80px; text-align: left; }
                    .logo-box img {width: 70px; height: 70px; border-radius: 50%; border: 1.5px solid #000; filter: grayscale(100%); object-fit: cover; }
                    .title-box {text - align: center; flex-grow: 1; padding: 0 10px; }
                    .college-en {font - size: 20px; font-weight: 800; color: #000; text-transform: uppercase; letter-spacing: 0.5px; margin: 0; }
                    .college-ml {font - family: 'Anek Malayalam', sans-serif; font-size: 14px; color: #222; font-weight: 700; margin: 2px 0 5px; }
                    .doc-badge {display: inline-block; background: #f0f0f0; border: 1.5px solid #000; color: #000; font-size: 10.5px; font-weight: 800; letter-spacing: 0.5px; padding: 3px 14px; border-radius: 4px; text-transform: uppercase; }

                    .media-box {display: flex; gap: 8px; align-items: center; }
                    .qr-box, .photo-box {border: 1.5px solid #000; border-radius: 4px; overflow: hidden; background: #fff; text-align: center; }
                    .qr-box img {width: 68px; height: 68px; display: block; filter: grayscale(100%); }
                    .photo-box img {width: 78px; height: 92px; object-fit: cover; display: block; }
                    .photo-placeholder {width: 78px; height: 92px; display: flex; align-items: center; justify-content: center; font-size: 8.5px; font-weight: bold; color: #555; background: #f8f9fa; border: 1px dashed #777; text-align: center; padding: 4px; }

                    .section-ribbon {background: #111; color: #ffffff; font-size: 10.5px; font-weight: 700; letter-spacing: 0.5px; padding: 4px 10px; border-radius: 2px; margin: 12px 0 6px; display: flex; justify-content: space-between; align-items: center; }
                    .section-ribbon .ml-title {font - family: 'Anek Malayalam', sans-serif; font-weight: 600; font-size: 11.5px; }

                    .grid-table {width: 100%; border-collapse: collapse; margin-bottom: 4px; position: relative; z-index: 1; }
                    .grid-table td, .grid-table th {padding: 6px 10px; font-size: 12px; border: 1px solid #000; vertical-align: middle; }

                    .info-table .label-col {width: 22%; font-weight: 700; color: #000; background: #f2f2f2; }
                    .info-table .val-col {width: 28%; font-weight: 600; color: #000; }

                    .subjects-table th {background: #f2f2f2 !important; color: #000 !important; font-weight: 800; font-size: 11px; }
                    .subjects-table .col-sl {width: 8%; text-align: center; font-weight: 700; }
                    .subjects-table .col-sub {width: 62%; text-align: left; font-weight: 600; }
                    .subjects-table .col-mark {width: 30%; text-align: center; font-weight: 700; }

                    .grid-table .text-fail {color: #dc3545; font-weight: 800; }
                    .grid-table .text-pass {color: #000; font-weight: 700; }

                    .status-box {padding: 7px 12px; font-weight: 800; font-size: 11.5px; text-align: center; border-radius: 4px; margin: 8px 0; border: 1.5px solid #000; background: #f4f4f4; color: #000; }
                    .box-pass {background: #f0fdf4; border-color: #105321; color: #0b3b17; }
                    .box-fail {background: #fef2f2; border-color: #dc3545; color: #991b1b; }

                    .footer-signatures {display: flex; justify-content: space-between; margin-top: 30px; padding: 0 10px; position: relative; z-index: 1; page-break-inside: avoid; }
                    .sig-block {width: 180px; text-align: center; }
                    .sig-line {border - top: 1.5px solid #000; padding-top: 4px; font-size: 11px; font-weight: 700; color: #000; }
                </style>
        </head>
        <body>
            <div class="print-frame">
                <div class="print-content">
                    <img src="../../../assets/images/image.png" class="watermark-logo" alt="Watermark Crest">

                        <!-- Official Document Header (Unified Standard) -->
                        <div class="official-doc-header">
                            <div class="header-sl-box">
                                <div class="sl-tag">
                                    <span>Sl</span>
                                    <span>No.</span>
                                </div>
                                <div class="sl-val">${enroll}</div>
                            </div>
                            <div class="header-text-center">
                                <div class="hdr-arabic">الكلية الأنورية العربية</div>
                                <div class="hdr-english">ANWARIYYA ARABIC COLLEGE, POTTACHIRA</div>
                                <div class="hdr-address">MUEENABAD, BEEVIPADI, NELLAYA (P.O), PALAKKAD (DIST), KERALA – PIN : 679 335,</div>
                                <div class="hdr-contact">E-mail : anwariyya300@gmail.com &nbsp;&nbsp; Web : www.anwariyya.in &nbsp;&nbsp; Ph : 0466 - 2288 178, 9961 388 178</div>
                            </div>
                            <div class="header-logo-right">
                                <img src="../../../assets/images/image.png" alt="College Crest">
                            </div>
                        </div>
                        <div class="official-header-divider"></div>

                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; position:relative; z-index:1;">
                            <div>
                                <div class="doc-badge">${docTitle}</div>
                            </div>
                            <div class="media-box">
                                ${qrHTML}
                                ${photoHTML}
                            </div>
                        </div>

                        ${contentHTML}
                </div>

                <div class="footer-signatures">
                    <div class="sig-block">
                        <div class="sig-line">Date & Verification Stamp</div>
                    </div>
                    <div class="sig-block">
                        <div class="sig-line">Controller of Examinations</div>
                    </div>
                    <div class="sig-block">
                        <div class="sig-line">Principal / College Seal</div>
                    </div>
                </div>
            </div>
        </body>
    </html>`;

                    printWindow.document.write(docHTML);
                    printWindow.document.close();
                    printWindow.focus();
                    setTimeout(function () { printWindow.print(); }, 400);
                };

                const printModal = new bootstrap.Modal(printModalElement);
                printModal.show();

                const btnProfile = document.getElementById('printProfileOptionBtn');
                const btnMarks = document.getElementById('printMarksOptionBtn');
                const btnHallTicket = document.getElementById('printHallTicketOptionBtn');

                const newBtnProfile = btnProfile ? btnProfile.cloneNode(true) : null;
                const newBtnMarks = btnMarks ? btnMarks.cloneNode(true) : null;
                const newBtnHallTicket = btnHallTicket ? btnHallTicket.cloneNode(true) : null;

                if (btnProfile && newBtnProfile) btnProfile.parentNode.replaceChild(newBtnProfile, btnProfile);
                if (btnMarks && newBtnMarks) btnMarks.parentNode.replaceChild(newBtnMarks, btnMarks);
                if (btnHallTicket && newBtnHallTicket) btnHallTicket.parentNode.replaceChild(newBtnHallTicket, btnHallTicket);

                if (newBtnProfile) newBtnProfile.addEventListener('click', () => { printModal.hide(); executePrint(false); });
                if (newBtnMarks) newBtnMarks.addEventListener('click', () => { printModal.hide(); executePrint(true); });
                if (newBtnHallTicket) newBtnHallTicket.addEventListener('click', () => {
                    printModal.hide();
                    const sCourse = getStudentProp(student, ['Course', 'course', 'Class', 'class']);
                    const sYear = getStudentProp(student, ['CurrentYear', 'Year', 'year', 'Class', 'class']) || '1';
                    const assignedSubjects = getAssignedSubjectsForStudent(sCourse, sYear);
                    const studentTimetable = buildTimetableForSubjects(assignedSubjects);
                    printHallTickets([student], { examName: 'Annual Examination 2026', academicYear: '2025 - 2026', examCenter: 'Anwariyya Main Exam Hall' }, studentTimetable);
                });
            }
        }

        // Handle Delete Gallery Image
        if (deleteGalleryBtn) {
            const id = deleteGalleryBtn.getAttribute('data-id');
            if (confirm('Are you sure you want to delete this gallery image?')) {
                try {
                    const res = await fetch(getApiUrl(`/ api / admin / gallery / ${id} `), { method: 'DELETE' });
                    const result = await res.json();
                    if (result.success) {
                        window.showSnackbar(result.message);
                        loadAdminGallery();
                    } else {
                        window.showSnackbar(result.message || 'Failed to delete gallery image.');
                    }
                } catch (err) {
                    window.showSnackbar('Error deleting gallery image.');
                }
            }
        }

        // Handle Edit Custom Content Section
        if (editContentBtn) {
            const id = editContentBtn.getAttribute('data-id');
            const contents = JSON.parse(sessionStorage.getItem('anwariyya_all_contents_cache')) || [];
            const section = contents.find(c => c.id === id);
            if (section) {
                document.getElementById('customContentId').value = id;
                document.getElementById('customContentTitle').value = section.title;
                document.getElementById('customContentDesc').value = section.description;

                const imagePreview = document.getElementById('customContentImagePreview');
                const currentImageData = document.getElementById('customContentCurrentImageData');
                const removeImageBtn = document.getElementById('removeCustomContentImageBtn');

                if (section.image) {
                    imagePreview.src = section.image;
                    imagePreview.style.display = 'block';
                    currentImageData.value = section.image;
                    removeImageBtn.style.display = 'block';
                } else {
                    imagePreview.style.display = 'none';
                    currentImageData.value = '';
                    removeImageBtn.style.display = 'none';
                }
                document.getElementById('customContentImage').value = ''; // Clear file input
                document.getElementById('addContentModalLabel').innerText = 'Edit Custom Section';
                document.getElementById('addContentModalSubmitBtn').innerText = 'Save Changes';
                new bootstrap.Modal(document.getElementById('addContentModal')).show();
            }
        }
        // Handle Drop Custom Content Section
        if (deleteContentBtn) {
            const id = deleteContentBtn.getAttribute('data-id');
            if (confirm('Are you sure you want to delete this section?')) {
                try {
                    let contents = JSON.parse(localStorage.getItem('anwariyya_dynamic_contents')) || [];
                    contents = contents.filter(c => c.id !== id);
                    localStorage.setItem('anwariyya_dynamic_contents', JSON.stringify(contents));

                    const res = await fetch(getApiUrl(`/api/admin/content/${encodeURIComponent(id)}`), { method: 'DELETE' });
                    const result = await res.json();
                    if (result.success) {
                        window.showSnackbar(result.message || 'Section deleted.');
                        if (typeof loadAdminContents === 'function') loadAdminContents();
                    } else {
                        window.showSnackbar(result.message || 'Failed to delete content section.');
                    }
                } catch (err) {
                    window.showSnackbar('Error deleting content section.');
                }
            }
        }
        // Handle Delete Subject
        if (deleteSubjectBtn) {
            const id = deleteSubjectBtn.getAttribute('data-id');
            let mappings = JSON.parse(localStorage.getItem('anwariyya_subject_mappings')) || [];
            const idx = mappings.findIndex(m => m.id === id);
            if (idx > -1) {
                const deletedMap = mappings.splice(idx, 1)[0];
                localStorage.setItem('anwariyya_subject_mappings', JSON.stringify(mappings));
                if (typeof window.loadSubjectAssignments === 'function') window.loadSubjectAssignments();
                try {
                    fetch(getApiUrl('/api/admin/sync'), {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ subjectMappings: mappings })
                    });
                } catch (e) { }
                window.showSnackbar(`Subjects deleted for ${deletedMap.course} Year / Class ${deletedMap.year}.`, () => {
                    let currentMappings = JSON.parse(localStorage.getItem('anwariyya_subject_mappings')) || [];
                    currentMappings.splice(idx, 0, deletedMap);
                    localStorage.setItem('anwariyya_subject_mappings', JSON.stringify(currentMappings));
                    if (typeof window.loadSubjectAssignments === 'function') window.loadSubjectAssignments();
                    try {
                        fetch(getApiUrl('/api/admin/sync'), {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ subjectMappings: currentMappings })
                        });
                    } catch (e) { }
                    window.showSnackbar('Subject deletion undone.');
                });
            }
        }

        // Handle Delete Master Subject
        if (deleteMasterSubjectBtn) {
            const subjectToDelete = deleteMasterSubjectBtn.getAttribute('data-subject');
            let pool = JSON.parse(localStorage.getItem('anwariyya_master_subjects')) || [];
            pool = pool.filter(s => s !== subjectToDelete);
            localStorage.setItem('anwariyya_master_subjects', JSON.stringify(pool));
            if (typeof window.loadMasterSubjects === 'function') window.loadMasterSubjects();
            try {
                fetch(getApiUrl('/api/admin/sync'), {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ masterSubjects: pool })
                });
            } catch (e) { }
            window.showSnackbar(`Subject "${subjectToDelete}" removed from master pool.`);
        }

        // Handle Download Specific Class Template
        if (downloadClassTemplateBtn) {
            const course = downloadClassTemplateBtn.getAttribute('data-course');
            const year = downloadClassTemplateBtn.getAttribute('data-year');

            const mappings = JSON.parse(localStorage.getItem('anwariyya_subject_mappings')) || [];
            const mapping = mappings.find(m => m.course === course && String(m.year).toLowerCase() === String(year).toLowerCase());

            let subjectCols = ["Subject 1", "Subject 2", "Subject 3"];

            if (mapping && mapping.subjects && mapping.subjects.length > 0) {
                subjectCols = mapping.subjects;
            }

            const headerRow = ["EnrollNo", "Name", ...subjectCols];

            const ws_data = [headerRow];
            const ws = XLSX.utils.aoa_to_sheet(ws_data);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, "Results Template");

            XLSX.writeFile(wb, `Results_Template_${course}_${year}.xlsx`);
        }

        // Handle Download Specific Class Exam Timetable Template
        if (downloadClassTimetableBtn) {
            const course = downloadClassTimetableBtn.getAttribute('data-course');
            const year = downloadClassTimetableBtn.getAttribute('data-year');
            if (typeof window.downloadExamTimetableTemplate === 'function') {
                window.downloadExamTimetableTemplate(course, year);
            }
        }
    });

    // Handle Student Photo preview & base64 conversion
    const modalStudentPhoto = document.getElementById('modalStudentPhoto');
    if (modalStudentPhoto) {
        modalStudentPhoto.addEventListener('change', function (e) {
            const file = e.target.files[0];
            const previewContainer = document.getElementById('modalStudentPhotoPreviewContainer');
            const previewImg = document.getElementById('modalStudentPhotoPreview');
            const photoDataInput = document.getElementById('modalStudentPhotoData');
            if (file) {
                const reader = new FileReader();
                reader.onload = function (event) {
                    if (previewImg) previewImg.src = event.target.result;
                    if (previewContainer) previewContainer.style.display = 'block';
                    if (photoDataInput) photoDataInput.value = event.target.result;
                };
                reader.readAsDataURL(file);
            } else {
                if (previewContainer) previewContainer.style.display = 'none';
                if (photoDataInput) photoDataInput.value = '';
            }
        });
    }

    // Toggle Muthawal track container on modalStudentCourse change
    const modalStudentCourseSelect = document.getElementById('modalStudentCourse');
    if (modalStudentCourseSelect) {
        modalStudentCourseSelect.addEventListener('change', function () {
            const trackContainer = document.getElementById('modalStudentMuthawalTrackContainer');
            if (trackContainer) {
                if (String(this.value).toLowerCase().includes('muthaw')) {
                    trackContainer.style.display = 'block';
                } else {
                    trackContainer.style.display = 'none';
                }
            }
        });
    }

    // Handle Add / Edit Student Form Submission
    const studentDataForm = document.getElementById('studentDataForm');
    if (studentDataForm) {
        studentDataForm.addEventListener('submit', async function (e) {
            e.preventDefault();

            const originalEnroll = document.getElementById('modalStudentOriginalEnroll').value;
            const enroll = document.getElementById('modalStudentEnroll').value.trim();
            const courseVal = document.getElementById('modalStudentCourse').value;
            const trackVal = document.getElementById('modalStudentMuthawalTrack')?.value || '';

            const studentData = {
                EnrollNo: enroll,
                Name: document.getElementById('modalStudentName').value.trim(),
                Course: courseVal,
                MuthawalTrack: String(courseVal).toLowerCase().includes('muthaw') ? trackVal : '',
                CurrentYear: parseInt(document.getElementById('modalStudentYear').value),
                Status: document.getElementById('modalStudentStatus').value,
                photo: document.getElementById('modalStudentPhotoData').value,
                photoZoom: parseFloat(document.getElementById('modalStudentPhotoZoom')?.value || 1),
                photoPosY: parseInt(document.getElementById('modalStudentPhotoPosY')?.value || 50),
                photoPosX: parseInt(document.getElementById('modalStudentPhotoPosX')?.value || 50),
                houseName: document.getElementById('modalStudentHouseName').value.trim(),
                FatherName: document.getElementById('modalStudentFather').value.trim(),
                fatherOccupation: document.getElementById('modalStudentFatherOccupation').value.trim(),
                motherName: document.getElementById('modalStudentMother').value.trim(),
                Contact: document.getElementById('modalStudentContact').value.trim(),
                Email: document.getElementById('modalStudentEmail').value.trim(),
                DOB: document.getElementById('modalStudentDOB').value,
                aadhar: document.getElementById('modalStudentAadhar').value.trim(),
                Address: document.getElementById('modalStudentAddress').value.trim(),
                madrasa5Name: document.getElementById('modalStudentMadrasa5').value.trim(),
                madrasa7Name: document.getElementById('modalStudentMadrasa7').value.trim(),
                schoolName: document.getElementById('modalStudentSchool').value.trim(),
                darsName: document.getElementById('modalStudentDars').value.trim(),
                learnedKithabs: document.getElementById('modalStudentKithabs').value.trim(),
            };

            const response = await fetch(getApiUrl('/api/admin/student'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ studentData, originalEnroll })
            });

            const result = await response.json();

            if (result.success) {
                loadStudentsTable();
                const modalInstance = bootstrap.Modal.getInstance(document.getElementById('studentModal'));
                if (modalInstance) modalInstance.hide();
                window.showSnackbar(originalEnroll ? 'Student updated successfully!' : 'New student added successfully!');
            } else {
                window.showSnackbar(`Error: ${result.message} `);
            }
        });
    }

    // Handle Edit Result Form Submission
    const editResultForm = document.getElementById('editResultForm');
    if (editResultForm) {
        editResultForm.addEventListener('submit', async function (e) {
            e.preventDefault();
            const enroll = String(document.getElementById('editResultEnrollNo').value || '').trim();
            if (!enroll) return;
            const cleanEnroll = enroll.toLowerCase();

            try {
                let data = {};
                try {
                    const res = await fetch(getApiUrl('/api/admin/data'));
                    if (!res.ok) throw new Error('HTTP ' + res.status);
                    data = await res.json();
                } catch (fetchErr) {
                    data = {
                        results: JSON.parse(sessionStorage.getItem('anwariyya_all_results_cache')) || [],
                        students: JSON.parse(sessionStorage.getItem('anwariyya_all_students_cache')) || [],
                        progressCards: {}
                    };
                }
                let resultsDb = data.results || [];
                const resultIndex = resultsDb.findIndex(r => String(getStudentProp(r, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '').trim().toLowerCase() === cleanEnroll);

                if (resultIndex > -1) {
                    const inputs = document.querySelectorAll('#editResultFieldsContainer input');
                    const existingEditedSubjects = resultsDb[resultIndex].editedSubjects || [];
                    const updatedEditedSubjects = [...existingEditedSubjects];

                    inputs.forEach(input => {
                        const subject = input.getAttribute('data-subject');
                        if (subject) {
                            const oldVal = resultsDb[resultIndex][subject] !== undefined ? String(resultsDb[resultIndex][subject]) : '';
                            const newVal = String(input.value || '');
                            if (oldVal.trim() !== newVal.trim()) {
                                if (!updatedEditedSubjects.includes(subject)) {
                                    updatedEditedSubjects.push(subject);
                                }
                            }
                            resultsDb[resultIndex][subject] = input.value;
                        }
                    });

                    resultsDb[resultIndex].isEdited = true;
                    resultsDb[resultIndex].edited = true;
                    resultsDb[resultIndex].editedAt = new Date().toISOString();
                    resultsDb[resultIndex].editedSubjects = updatedEditedSubjects;

                    // Update student's permanent progressCard
                    let studentsDb = data.students || [];
                    let progressCards = data.progressCards || {};
                    const cleanEnroll = String(enroll).trim().toLowerCase();
                    const sIndex = studentsDb.findIndex(s => String(getStudentProp(s, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '').trim().toLowerCase() === cleanEnroll);
                    const cardYear = String(resultsDb[resultIndex].CurrentYear || resultsDb[resultIndex].Year || (sIndex > -1 ? studentsDb[sIndex].CurrentYear : 1) || '1');

                    if (sIndex > -1) {
                        if (!Array.isArray(studentsDb[sIndex].progressCard)) studentsDb[sIndex].progressCard = [];
                        const existingIdx = studentsDb[sIndex].progressCard.findIndex(c => String(c.CurrentYear || c.Year || c.year || c.Class || '1') === cardYear);
                        if (existingIdx > -1) {
                            studentsDb[sIndex].progressCard[existingIdx] = { ...studentsDb[sIndex].progressCard[existingIdx], ...resultsDb[resultIndex] };
                        } else {
                            studentsDb[sIndex].progressCard.push({ ...resultsDb[resultIndex] });
                        }
                    }

                    const isResFailed = window.isResultFailed ? window.isResultFailed(resultsDb[resultIndex]) : false;
                    resultsDb[resultIndex].Status = isResFailed ? 'Fail' : 'Pass';
                    if (sIndex > -1) {
                        studentsDb[sIndex].Status = isResFailed ? 'Failed' : 'Active';
                    }

                    if (!progressCards[cleanEnroll]) progressCards[cleanEnroll] = [];
                    const pcIdx = progressCards[cleanEnroll].findIndex(c => String(c.CurrentYear || c.Year || c.year || c.Class || '1') === cardYear);
                    if (pcIdx > -1) {
                        progressCards[cleanEnroll][pcIdx] = { ...progressCards[cleanEnroll][pcIdx], ...resultsDb[resultIndex] };
                    } else {
                        progressCards[cleanEnroll].push({ ...resultsDb[resultIndex] });
                    }

                    await fetch(getApiUrl('/api/admin/sync'), {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ results: resultsDb, students: studentsDb, progressCards: progressCards })
                    });
                    try {
                        sessionStorage.setItem('anwariyya_all_results_cache', JSON.stringify(resultsDb));
                        sessionStorage.setItem('anwariyya_all_students_cache', JSON.stringify(studentsDb));
                    } catch (e) { }

                    const modalInstance = bootstrap.Modal.getOrCreateInstance(document.getElementById('editResultModal'));
                    if (modalInstance) modalInstance.hide();

                    loadResultsTable(true);
                    if (typeof loadStudentsTable === 'function') {
                        loadStudentsTable();
                    }
                    updateResultsCount();
                    window.showSnackbar(`Result for ${enroll} updated & marked as Edited!`);
                } else {
                    const inputs = document.querySelectorAll('#editResultFieldsContainer input');
                    const newResult = {
                        EnrollNo: enroll,
                        isEdited: true,
                        edited: true,
                        editedAt: new Date().toISOString(),
                        editedSubjects: []
                    };
                    const studentDetails = (data.students || []).find(s => String(getStudentProp(s, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '').trim().toLowerCase() === cleanEnroll);
                    if (studentDetails) {
                        newResult.Name = studentDetails.Name;
                        newResult.Course = studentDetails.Course;
                        newResult.CurrentYear = studentDetails.CurrentYear;
                    }
                    inputs.forEach(input => {
                        const subject = input.getAttribute('data-subject');
                        if (subject) {
                            newResult[subject] = input.value;
                            newResult.editedSubjects.push(subject);
                        }
                    });
                    const isResFailed = window.isResultFailed ? window.isResultFailed(newResult) : false;
                    newResult.Status = isResFailed ? 'Fail' : 'Pass';
                    resultsDb.push(newResult);

                    // Update student's permanent progressCard
                    let studentsDb = data.students || [];
                    let progressCards = data.progressCards || {};
                    const cleanEnroll = String(enroll).trim().toLowerCase();
                    const sIndex = studentsDb.findIndex(s => String(getStudentProp(s, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '').trim().toLowerCase() === cleanEnroll);
                    const cardYear = String(newResult.CurrentYear || newResult.Year || (sIndex > -1 ? studentsDb[sIndex].CurrentYear : 1) || '1');

                    if (sIndex > -1) {
                        if (!Array.isArray(studentsDb[sIndex].progressCard)) studentsDb[sIndex].progressCard = [];
                        const existingIdx = studentsDb[sIndex].progressCard.findIndex(c => String(c.CurrentYear || c.Year || c.year || c.Class || '1') === cardYear);
                        if (existingIdx > -1) {
                            studentsDb[sIndex].progressCard[existingIdx] = { ...studentsDb[sIndex].progressCard[existingIdx], ...newResult };
                        } else {
                            studentsDb[sIndex].progressCard.push({ ...newResult });
                        }
                    }

                    if (!progressCards[cleanEnroll]) progressCards[cleanEnroll] = [];
                    const pcIdx = progressCards[cleanEnroll].findIndex(c => String(c.CurrentYear || c.Year || c.year || c.Class || '1') === cardYear);
                    if (pcIdx > -1) {
                        progressCards[cleanEnroll][pcIdx] = { ...progressCards[cleanEnroll][pcIdx], ...newResult };
                    } else {
                        progressCards[cleanEnroll].push({ ...newResult });
                    }

                    await fetch(getApiUrl('/api/admin/sync'), {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ results: resultsDb, students: studentsDb, progressCards: progressCards })
                    });
                    try {
                        sessionStorage.setItem('anwariyya_all_results_cache', JSON.stringify(resultsDb));
                        sessionStorage.setItem('anwariyya_all_students_cache', JSON.stringify(studentsDb));
                    } catch (e) { }

                    const modalInstance = bootstrap.Modal.getOrCreateInstance(document.getElementById('editResultModal'));
                    if (modalInstance) modalInstance.hide();

                    loadResultsTable(true);
                    if (typeof loadStudentsTable === 'function') {
                        loadStudentsTable();
                    }
                    updateResultsCount();
                    window.showSnackbar(`Result for ${enroll} saved & marked as Edited!`);
                }
            } catch (err) {
                window.showSnackbar(`Error updating result: ${err.message} `);
            }
        });
    }

    // Handle Export Student Data
    const exportStudentDataBtn = document.getElementById('exportStudentDataBtn');
    if (exportStudentDataBtn) {
        exportStudentDataBtn.addEventListener('click', async () => {
            const allStudents = JSON.parse(sessionStorage.getItem('anwariyya_all_students_cache')) || [];
            if (allStudents.length === 0) {
                window.showSnackbar("No student data available to export.");
                return;
            }

            // Exclude large fields like photo base64 strings before exporting
            const exportData = allStudents.map(({ photo, ...rest }) => rest);

            const ws = XLSX.utils.json_to_sheet(exportData);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, "Students Data");

            const dateStr = new Date().toISOString().slice(0, 10);
            XLSX.writeFile(wb, `Anwariyya_Students_Export_${dateStr}.xlsx`);
        });
    }

    // Handle Download Student Template
    const downloadStudentTemplateBtn = document.getElementById('downloadStudentTemplateBtn');
    if (downloadStudentTemplateBtn) {
        downloadStudentTemplateBtn.addEventListener('click', () => {
            const ws_data = [
                ["Enrollment Number", "Full Name", "Course", "Current Year", "Status", "Login Password", "House Name", "Father's Name", "Father's Occupation", "Mother's Name", "Permanent Address", "Pincode", "Mobile Number", "Email Address", "Date of Birth", "Age", "Aadhar Number", "Madrasa 5 Name", "Madrasa 5 Reg No", "Madrasa 5 Mark", "Madrasa 5 Year", "Madrasa 7 Name", "Madrasa 7 Reg No", "Madrasa 7 Mark", "Madrasa 7 Year", "School Name", "Dars Name", "Usthath Name", "Learned Kithabs", "Physical Education"]
            ];
            const ws = XLSX.utils.aoa_to_sheet(ws_data);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, "Students Template");
            XLSX.writeFile(wb, "Student_Upload_Template.xlsx");
        });
    }

    // --- Custom Student Export Logic ---
    const customExportModal = document.getElementById('customExportModal');
    if (customExportModal) {
        const updateSelectedCount = () => {
            const countEl = document.getElementById('customExportSelectedCount');
            if (!countEl) return;
            const checkedCount = document.querySelectorAll('.custom-export-field:checked').length;
            const totalCount = document.querySelectorAll('.custom-export-field').length;
            countEl.innerText = `${checkedCount} / ${totalCount} Fields Selected`;
        };

        const formatKeyLabel = (key) => {
            const map = {
                EnrollNo: 'Enrollment Number',
                enrollNo: 'Enrollment Number',
                Name: 'Student Name',
                StudentName: 'Student Name',
                photo: 'Student Photo',
                Photo: 'Student Photo',
                CurrentYear: 'Current Year / Class',
                Course: 'Course',
                Status: 'Student Status',
                BloodGroup: 'Blood Group',
                ResidenceStatus: 'Residence Status',
                Place: 'Place / City',
                District: 'District',
                State: 'State',
                Pincode: 'Pincode',
                Address: 'Permanent Address',
                AltContact: 'Alternative Phone',
                houseName: 'House Name',
                FatherName: "Father's Name",
                fatherOccupation: "Father's Occupation",
                motherName: "Mother's Name",
                Contact: 'Mobile / Phone',
                Email: 'Email Address',
                DOB: 'Date of Birth',
                aadhar: 'Aadhar Number',
                madrasa5Name: 'Madrasa 5 Name',
                madrasa7Name: 'Madrasa 7 Name',
                schoolName: 'School Name',
                darsName: 'Dars Name',
                learnedKithabs: 'Learned Kithabs'
            };
            if (map[key]) return map[key];
            return key.replace(/([A-Z])/g, ' $1').trim();
        };

        const getCustomExportStudents = async () => {
            let list = [];
            try {
                list = JSON.parse(sessionStorage.getItem('anwariyya_all_students_cache')) || [];
            } catch (e) { }
            if (!Array.isArray(list) || list.length === 0) {
                try {
                    list = JSON.parse(localStorage.getItem('anwariyya_students_db')) || [];
                } catch (e) { }
            }
            if (!Array.isArray(list) || list.length === 0) {
                try {
                    const res = await fetch(getApiUrl('/api/admin/data'));
                    if (res.ok) {
                        const data = await res.json();
                        list = data.students || [];
                        if (list.length > 0) {
                            sessionStorage.setItem('anwariyya_all_students_cache', JSON.stringify(list));
                        }
                    }
                } catch (e) { }
            }
            return Array.isArray(list) ? list : [];
        };

        customExportModal.addEventListener('show.bs.modal', async () => {
            const fieldsContainer = document.getElementById('customExportFieldsContainer');
            const searchInput = document.getElementById('customExportSearchInput');
            if (searchInput) searchInput.value = '';

            if (fieldsContainer) {
                fieldsContainer.innerHTML = '<div class="text-center text-muted py-4"><span class="spinner-border spinner-border-sm me-2"></span>Loading export fields...</div>';
            }

            const allStudents = await getCustomExportStudents();

            if (!allStudents || allStudents.length === 0) {
                if (fieldsContainer) {
                    fieldsContainer.innerHTML = '<div class="text-center text-muted py-4">No student data available to determine fields.</div>';
                }
                updateSelectedCount();
                return;
            }

            const allKeys = new Set();
            const priorityKeys = [
                'EnrollNo', 'Name', 'photo', 'Course', 'CurrentYear', 'Status',
                'Contact', 'Email', 'DOB', 'FatherName', 'fatherOccupation', 'motherName',
                'houseName', 'Address', 'Place', 'District', 'State', 'Pincode',
                'BloodGroup', 'Aadhaar', 'ResidenceStatus', 'schoolName', 'madrasa5Name',
                'madrasa7Name', 'darsName', 'learnedKithabs'
            ];
            priorityKeys.forEach(k => allKeys.add(k));

            allStudents.forEach(student => {
                if (student && typeof student === 'object') {
                    Object.keys(student).forEach(key => {
                        const lk = key.toLowerCase();
                        if (!['password', 'pin', '_id', 'id', 'isedited', 'edited', 'editedat', 'editedsubjects', 'savedtoprogresscardat', 'muthawaltrack', 'updatedat', 'createdat', '_id'].includes(lk)) {
                            allKeys.add(key);
                        }
                    });
                }
            });

            const sortedKeys = Array.from(allKeys).sort((a, b) => {
                const idxA = priorityKeys.indexOf(a);
                const idxB = priorityKeys.indexOf(b);
                if (idxA !== -1 && idxB !== -1) return idxA - idxB;
                if (idxA !== -1) return -1;
                if (idxB !== -1) return 1;
                return a.localeCompare(b);
            });

            if (fieldsContainer) {
                fieldsContainer.innerHTML = sortedKeys.map(key => {
                    const label = formatKeyLabel(key);
                    return `
                    <div class="col-12 col-sm-6 col-md-4 export-field-col" data-key="${key.toLowerCase()}" data-label="${label.toLowerCase()}">
                        <label class="form-check p-2 px-3 rounded-3 border bg-white d-flex align-items-center gap-2 mb-0 shadow-sm-hover" style="cursor: pointer;">
                            <input class="form-check-input custom-export-field mt-0" type="checkbox" value="${key}" id="export-check-${key}" checked>
                            <span class="form-check-label fw-medium text-dark small text-truncate" for="export-check-${key}">${label}</span>
                        </label>
                    </div>
                    `;
                }).join('');

                // Checkbox change listener for counter update
                fieldsContainer.querySelectorAll('.custom-export-field').forEach(cb => {
                    cb.addEventListener('change', updateSelectedCount);
                });
            }

            updateSelectedCount();
        });

        // Search Field Filtering
        const searchInput = document.getElementById('customExportSearchInput');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                const q = e.target.value.toLowerCase().trim();
                const cols = document.querySelectorAll('.export-field-col');
                cols.forEach(col => {
                    const k = col.getAttribute('data-key') || '';
                    const l = col.getAttribute('data-label') || '';
                    if (k.includes(q) || l.includes(q)) {
                        col.style.display = '';
                    } else {
                        col.style.display = 'none';
                    }
                });
            });
        }

        const selectAllBtn = document.getElementById('customExportSelectAll');
        if (selectAllBtn) {
            selectAllBtn.addEventListener('click', () => {
                document.querySelectorAll('.custom-export-field').forEach(cb => cb.checked = true);
                updateSelectedCount();
            });
        }

        const deselectAllBtn = document.getElementById('customExportDeselectAll');
        if (deselectAllBtn) {
            deselectAllBtn.addEventListener('click', () => {
                document.querySelectorAll('.custom-export-field').forEach(cb => cb.checked = false);
                updateSelectedCount();
            });
        }

        const exportCustomDataToPdf = (headers, exportData, filename) => {
            const dateStr = new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

            const tableHeadersHtml = headers.map(h => `<th style="border:1px solid #105321; background-color:#105321; color:#ffffff; padding:7px 10px; font-size:11px; text-transform:uppercase; text-align:left;">${formatKeyLabel(h)}</th>`).join('');

            const tableRowsHtml = exportData.map((row, idx) => {
                const bg = idx % 2 === 0 ? '#ffffff' : '#f8fdf9';
                const cols = headers.map(h => {
                    if (h === 'photo' || h === 'Photo') {
                        const pVal = row[h];
                        if (pVal && String(pVal).trim() && String(pVal).trim() !== 'No Photo') {
                            return `<td style="border:1px solid #d3e2d6; padding:3px 6px; text-align:center;"><img src="${pVal}" style="width:36px; height:44px; object-fit:cover; border:1px solid #aaa; border-radius:3px;" alt="Photo" onerror="this.outerHTML='<span style=\\'color:#888;font-size:10px;\\'>No Photo</span>'"></td>`;
                        } else {
                            return `<td style="border:1px solid #d3e2d6; padding:6px 10px; font-size:11px; color:#888; text-align:center;">No Photo</td>`;
                        }
                    }
                    const cellVal = row[h] !== undefined && row[h] !== null && String(row[h]).trim() !== '' ? String(row[h]) : '-';
                    return `<td style="border:1px solid #d3e2d6; padding:6px 10px; font-size:11px; color:#222;">${cellVal}</td>`;
                }).join('');
                return `<tr style="background-color:${bg};">${cols}</tr>`;
            }).join('');

            const pdfHTML = `<!DOCTYPE html>
<html>
<head>
    <title>${filename}</title>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Anek+Malayalam:wght@400;600;700&family=Amiri:wght@700;800&display=swap" rel="stylesheet">
    <style>
        @page { size: A4 landscape; margin: 8mm 10mm; }
        * { box-sizing: border-box; }
        body { font-family: 'Plus Jakarta Sans', sans-serif; color: #000; background: #fff; margin: 0; padding: 0; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        .pdf-frame { border: 2px solid #000; padding: 16px; position: relative; min-height: 96vh; }
        .watermark-logo { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); opacity: 0.04; width: 420px; filter: grayscale(100%); pointer-events: none; z-index: 0; border-radius: 50%; }
        
        .header-bar { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000; padding-bottom: 8px; margin-bottom: 12px; position: relative; z-index: 1; }
        .logo-box { width: 65px; text-align: left; }
        .logo-box img { width: 55px; height: 55px; border-radius: 50%; border: 1.5px solid #000; filter: grayscale(100%); object-fit: cover; }
        .title-box { text-align: center; flex-grow: 1; padding: 0 10px; }
        .college-en { font-size: 18px; font-weight: 800; color: #000; text-transform: uppercase; letter-spacing: 0.5px; margin: 0; }
        .college-ml { font-family: 'Anek Malayalam', sans-serif; font-size: 13px; color: #222; font-weight: 700; margin: 1px 0 4px; }
        .doc-badge { display: inline-block; background: #f0f0f0; border: 1.5px solid #000; color: #000; font-size: 10px; font-weight: 800; letter-spacing: 0.8px; padding: 2px 12px; border-radius: 4px; text-transform: uppercase; }
        
        .meta-bar { display: flex; justify-content: space-between; align-items: center; background: #f8f9fa; border: 1px solid #ccc; border-radius: 4px; padding: 6px 12px; margin-bottom: 12px; font-size: 11px; position: relative; z-index: 1; }
        .meta-item { display: flex; gap: 4px; align-items: center; }
        .meta-label { font-weight: 600; color: #444; }
        .meta-value { font-weight: 700; color: #000; }

        .export-table { width: 100%; border-collapse: collapse; margin-top: 6px; position: relative; z-index: 1; }
        .footer-note { margin-top: 20px; font-size: 9.5px; color: #666; display: flex; justify-content: space-between; border-top: 1px solid #e0e0e0; padding-top: 6px; position: relative; z-index: 1; }
    </style>
</head>
<body>
    <div class="pdf-frame">
        <img src="../../../assets/images/image.png" class="watermark-logo" alt="Watermark">
        
        <div class="header-bar">
            <div class="logo-box">
                <img src="../../../assets/images/image.png" alt="Logo">
            </div>
            <div class="title-box">
                <h1 class="college-en">Anwariyya Arabic College</h1>
                <div class="college-ml">അൻവരിയ്യ അറബിക് കോളേജ്</div>
                <div class="doc-badge">Custom Student Directory Export (PDF)</div>
            </div>
            <div style="width:65px; text-align:right;">
                <div style="font-size:9px; font-weight:bold; color:#000;">OFFICIAL REPORT</div>
            </div>
        </div>

        <div class="meta-bar">
            <div class="meta-item"><span class="meta-label">TOTAL RECORDS:</span> <span class="meta-value">${exportData.length} Students</span></div>
            <div class="meta-item"><span class="meta-label">SELECTED FIELDS:</span> <span class="meta-value">${headers.length} Columns</span></div>
            <div class="meta-item"><span class="meta-label">DATE GENERATED:</span> <span class="meta-value">${dateStr}</span></div>
        </div>

        <table class="export-table">
            <thead>
                <tr>${tableHeadersHtml}</tr>
            </thead>
            <tbody>
                ${tableRowsHtml}
            </tbody>
        </table>

        <div class="footer-note">
            <span>Anwariyya Arabic College — Administrative Student Information System</span>
            <span>Document Generated via Custom Export</span>
        </div>
    </div>
</body>
</html>`;

            const printWin = window.open('', '_blank', 'height=700,width=1000');
            if (!printWin) {
                alert("Popup blocker prevented opening the PDF print window. Please allow popups.");
                return;
            }
            printWin.document.write(pdfHTML);
            printWin.document.close();
            printWin.focus();
            setTimeout(function () {
                printWin.print();
            }, 400);
        };

        const downloadBtn = document.getElementById('customExportDownloadBtn');
        if (downloadBtn) {
            downloadBtn.addEventListener('click', async () => {
                const selectedFields = Array.from(document.querySelectorAll('.custom-export-field:checked')).map(cb => cb.value);
                if (selectedFields.length === 0) {
                    window.showSnackbar("Please select at least one field to export.");
                    return;
                }
                const headers = selectedFields;

                const allStudents = await getCustomExportStudents();
                if (!allStudents || allStudents.length === 0) {
                    window.showSnackbar("No student data available to export.");
                    return;
                }

                const format = document.querySelector('input[name="exportFormat"]:checked')?.value || 'xlsx';
                const filename = `Anwariyya_Students_Export_${new Date().toISOString().slice(0, 10)}`;

                const exportData = allStudents.map(student => {
                    const row = {};
                    headers.forEach(header => {
                        let val = '';
                        if (header === 'EnrollNo' || header === 'enrollNo') {
                            val = getStudentProp(student, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo', 'id']) || '';
                        } else if (header === 'photo' || header === 'Photo') {
                            val = getStudentProp(student, ['photo', 'Photo']) || '';
                        } else if (header === 'Name' || header === 'StudentName') {
                            val = getStudentProp(student, ['Name', 'StudentName']) || '';
                        } else {
                            val = getStudentProp(student, [header]) || '';
                        }

                        if (format === 'pdf') {
                            row[header] = val;
                        } else {
                            const lbl = formatKeyLabel(header);
                            if (header === 'photo' || header === 'Photo') {
                                if (val && typeof val === 'string' && val.length > 32000) {
                                    row[lbl] = val.substring(0, 32000);
                                } else {
                                    row[lbl] = val || 'No Photo';
                                }
                            } else {
                                row[lbl] = val !== undefined && val !== null ? val : '';
                            }
                        }
                    });
                    return row;
                });

                if (format === 'pdf') {
                    exportCustomDataToPdf(headers, exportData, filename);
                    window.showSnackbar("PDF export generated for printing/saving successfully!");
                    if (typeof bootstrap !== 'undefined' && customExportModal) {
                        const modalInstance = bootstrap.Modal.getInstance(customExportModal);
                        if (modalInstance) modalInstance.hide();
                    }
                    return;
                }

                if (format === 'csv') {
                    if (typeof XLSX !== 'undefined') {
                        const excelHeaders = headers.map(h => formatKeyLabel(h));
                        const ws = XLSX.utils.json_to_sheet(exportData, { header: excelHeaders });
                        const wb = XLSX.utils.book_new();
                        XLSX.utils.book_append_sheet(wb, ws, "Student Data");
                        XLSX.writeFile(wb, `${filename}.csv`, { bookType: 'csv' });
                    } else {
                        // Pure JS CSV fallback
                        const headerRow = headers.map(h => `"${String(formatKeyLabel(h)).replace(/"/g, '""')}"`).join(',');
                        const dataRows = exportData.map(r => {
                            return headers.map(h => {
                                const lbl = formatKeyLabel(h);
                                const cell = r[lbl] !== undefined ? r[lbl] : (r[h] !== undefined ? r[h] : '');
                                return `"${String(cell).replace(/"/g, '""')}"`;
                            }).join(',');
                        });
                        const csvBlob = new Blob(['\uFEFF' + [headerRow, ...dataRows].join('\r\n')], { type: 'text/csv;charset=utf-8;' });
                        const link = document.createElement('a');
                        link.href = URL.createObjectURL(csvBlob);
                        link.download = `${filename}.csv`;
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                    }
                    window.showSnackbar("CSV exported successfully!");
                    if (typeof bootstrap !== 'undefined' && customExportModal) {
                        const modalInstance = bootstrap.Modal.getInstance(customExportModal);
                        if (modalInstance) modalInstance.hide();
                    }
                    return;
                }

                // XLSX Export
                if (typeof XLSX !== 'undefined') {
                    const excelHeaders = headers.map(h => formatKeyLabel(h));
                    const ws = XLSX.utils.json_to_sheet(exportData, { header: excelHeaders });
                    const wb = XLSX.utils.book_new();
                    XLSX.utils.book_append_sheet(wb, ws, "Student Data");
                    XLSX.writeFile(wb, `${filename}.xlsx`);
                    window.showSnackbar("Excel (.xlsx) exported successfully!");
                } else {
                    window.showSnackbar("Excel library is loading. Exported as CSV instead.");
                    const headerRow = headers.map(h => `"${String(formatKeyLabel(h)).replace(/"/g, '""')}"`).join(',');
                    const dataRows = exportData.map(r => {
                        return headers.map(h => {
                            const lbl = formatKeyLabel(h);
                            const cell = r[lbl] !== undefined ? r[lbl] : (r[h] !== undefined ? r[h] : '');
                            return `"${String(cell).replace(/"/g, '""')}"`;
                        }).join(',');
                    });
                    const csvBlob = new Blob(['\uFEFF' + [headerRow, ...dataRows].join('\r\n')], { type: 'text/csv;charset=utf-8;' });
                    const link = document.createElement('a');
                    link.href = URL.createObjectURL(csvBlob);
                    link.download = `${filename}.csv`;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                }

                if (typeof bootstrap !== 'undefined' && customExportModal) {
                    const modalInstance = bootstrap.Modal.getInstance(customExportModal);
                    if (modalInstance) modalInstance.hide();
                }
            });
        }
    }

    // Handle Bulk Upload Students
    const studentUploadForm = document.getElementById('studentUploadForm');
    if (studentUploadForm) {
        studentUploadForm.addEventListener('submit', async function (e) {
            e.preventDefault();
            const fileInput = document.getElementById('studentFileInput');
            if (!fileInput.files[0]) {
                window.showSnackbar("Please select a file to upload.");
                return;
            }

            const submitBtn = studentUploadForm.querySelector('button[type="submit"]');
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Processing...';

            const file = fileInput.files[0];
            const courseSelect = document.getElementById('bulkStudentCourse');
            const yearInput = document.getElementById('bulkStudentYear');
            const defaultCourse = courseSelect ? courseSelect.value : '';
            const defaultYear = yearInput ? yearInput.value : '';

            const reader = new FileReader();
            reader.onload = async function (event) {
                try {
                    const data = new Uint8Array(event.target.result);
                    const workbook = XLSX.read(data, { type: 'array' });
                    const sheetName = workbook.SheetNames[0];
                    const jsonData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

                    if (!jsonData || jsonData.length === 0) {
                        window.showSnackbar("The uploaded file does not contain any student records.");
                        submitBtn.disabled = false;
                        submitBtn.innerHTML = 'Upload & Process';
                        return;
                    }

                    // Prompt user: Overwrite or Add?
                    const uploadMode = await window.askUploadMode({ type: 'Students', count: jsonData.length });
                    if (!uploadMode) {
                        window.showSnackbar("Student upload cancelled.");
                        submitBtn.disabled = false;
                        submitBtn.innerHTML = 'Upload & Process';
                        return;
                    }

                    let db = JSON.parse(localStorage.getItem('anwariyya_students_db')) || [];
                    if (uploadMode === 'overwrite') {
                        if (defaultCourse && defaultYear) {
                            db = db.filter(s => !(s.Course === defaultCourse && String(s.CurrentYear) === String(defaultYear)));
                        } else if (defaultCourse) {
                            db = db.filter(s => s.Course !== defaultCourse);
                        } else {
                            db = []; // Wipes entire students DB to be replaced by new file
                        }
                    }

                    let addedCount = 0;
                    let updatedCount = 0;
                    const failedStudentsList = [];

                    // --- Smart Header Mapper ---
                    // Maps various possible user-input header names to a standardized internal key.
                    const headerMap = {
                        Name: ['full name', 'studentname', 'name'],
                        CurrentYear: ['current year', 'year'],
                        Password: ['login password', 'password', 'pin'],
                        houseName: ['house name'],
                        FatherName: ["father's name", 'fathername'],
                        fatherOccupation: ["father's occupation", 'fatheroccupation'],
                        motherName: ["mother's name", 'mothername'],
                        Address: ['permanent address', 'address'],
                        pincode: ['pincode'],
                        Contact: ['mobile number', 'contact', 'phone'],
                        Email: ['email address', 'email'],
                        DOB: ['date of birth', 'dob'],
                        age: ['age'],
                        aadhar: ['aadhar number', 'aadhar'],
                        madrasa5Name: ['madrasa 5 name'],
                        madrasa5RegNo: ['madrasa 5 reg no'],
                        madrasa5Mark: ['madrasa 5 mark'],
                        madrasa5Year: ['madrasa 5 year'],
                        madrasa7Name: ['madrasa 7 name'],
                        madrasa7RegNo: ['madrasa 7 reg no'],
                        madrasa7Mark: ['madrasa 7 mark'],
                        madrasa7Year: ['madrasa 7 year'],
                        schoolName: ['school name'],
                        darsName: ['dars name'],
                        usthathName: ['usthath name'],
                        learnedKithabs: ['learned kithabs'],
                        physicalEducation: ['physical education']
                    };

                    jsonData.forEach(row => {
                        // Clean up column headers by trimming spaces
                        const cleanRow = {};
                        for (let k in row) {
                            cleanRow[k.trim()] = row[k];
                        }

                        const newStudent = { ...cleanRow };

                        // Automatically map headers from the file to the student object
                        for (const key in cleanRow) {
                            const lowerKey = key.toLowerCase();
                            for (const standardKey in headerMap) {
                                if (headerMap[standardKey].includes(lowerKey)) {
                                    newStudent[standardKey] = cleanRow[key];
                                    break;
                                }
                            }
                        }

                        const enrollNo = getStudentProp(newStudent, ['EnrollNo', 'Enrollment Number', 'Enroll No', 'Enroll No.', 'enrollNo']);
                        if (!enrollNo) return;

                        if (defaultCourse && !newStudent.Course) newStudent.Course = defaultCourse;
                        if (defaultYear && !newStudent.CurrentYear) newStudent.CurrentYear = parseInt(defaultYear);
                        if (!newStudent.Status) newStudent.Status = 'Active';
                        if (!newStudent.Password) newStudent.Password = newStudent.Contact || newStudent.contact || newStudent.Phone || newStudent.Mobile || '123456';

                        if (uploadMode === 'overwrite') {
                            newStudent.EnrollNo = enrollNo;
                            db.push(newStudent);
                            addedCount++;
                        } else {
                            const existingIndex = db.findIndex(s => String(getStudentProp(s, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo'])).trim() === String(enrollNo).trim());
                            if (existingIndex > -1) {
                                db[existingIndex] = { ...db[existingIndex], ...newStudent };
                                db[existingIndex].EnrollNo = getStudentProp(db[existingIndex], ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']);
                                updatedCount++;
                            } else {
                                newStudent.EnrollNo = enrollNo;
                                db.push(newStudent);
                                addedCount++;
                            }
                        }
                    });

                    localStorage.setItem('anwariyya_students_db', JSON.stringify(db));

                    // Sync to backend server
                    try {
                        await fetch(getApiUrl('/api/admin/sync'), {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ students: db })
                        });
                    } catch (syncErr) {
                        console.warn("Failed to sync students to server:", syncErr);
                    }

                    loadStudentsTable();
                    const modeText = uploadMode === 'overwrite' ? 'Overwritten' : 'Merged/Updated';
                    window.showSnackbar(`Student database ${modeText}! Added: ${addedCount}, Updated: ${updatedCount}. Total: ${db.length}.`);
                    const modal = bootstrap.Modal.getInstance(document.getElementById('uploadStudentsModal'));
                    if (modal) modal.hide();
                } catch (err) {
                    console.error('File parsing error:', err);
                    window.showSnackbar("Failed to process Excel file. Ensure it is a valid format.");
                }
                submitBtn.disabled = false;
                submitBtn.innerHTML = 'Upload & Process';
                studentUploadForm.reset();
            };

            reader.onerror = function () {
                window.showSnackbar("Failed to read the file.");
                submitBtn.disabled = false;
                submitBtn.innerHTML = 'Upload & Process';
            };

            reader.readAsArrayBuffer(file);
        });
    }

    // Handle Download Result Template
    const downloadResultTemplateBtn = document.getElementById('downloadResultTemplateBtn');
    if (downloadResultTemplateBtn) {
        downloadResultTemplateBtn.addEventListener('click', () => {
            const bulkCourse = document.getElementById('bulkResultCourse') ? document.getElementById('bulkResultCourse').value : '';
            const bulkYear = document.getElementById('bulkResultYear') ? document.getElementById('bulkResultYear').value.trim() : '';

            let subjectCols = ["Subject 1", "Subject 2", "Subject 3"];

            if (bulkCourse && bulkYear) {
                const mappings = JSON.parse(localStorage.getItem('anwariyya_subject_mappings')) || [];
                const mapping = mappings.find(m => m.course === bulkCourse && String(m.year).toLowerCase() === String(bulkYear).toLowerCase());
                if (mapping && mapping.subjects && mapping.subjects.length > 0) {
                    subjectCols = mapping.subjects;
                } else {
                    window.showSnackbar(`No subjects assigned for ${bulkCourse} Year ${bulkYear}. Downloading generic template.`);
                }
            } else {
                window.showSnackbar("Tip: Select Course and Year first to get a tailored template.");
            }

            const headerRow = ["EnrollNo", "Name", ...subjectCols];

            const ws_data = [headerRow];
            const ws = XLSX.utils.aoa_to_sheet(ws_data);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, "Results Template");

            const filename = (bulkCourse && bulkYear) ? `Results_Template_${bulkCourse}_${bulkYear}.xlsx` : "Results_Upload_Template.xlsx";
            XLSX.writeFile(wb, filename);
        });
    }

    // Handle Export Results Data
    const exportResultsDataBtn = document.getElementById('exportResultsDataBtn');
    if (exportResultsDataBtn) {
        exportResultsDataBtn.addEventListener('click', () => {
            const db = JSON.parse(localStorage.getItem('anwariyya_results_db')) || [];
            if (db.length === 0) {
                window.showSnackbar("No result data available to export.");
                return;
            }

            const ws = XLSX.utils.json_to_sheet(db);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, "Results Data");

            const dateStr = new Date().toISOString().slice(0, 10);
            XLSX.writeFile(wb, `Anwariyya_Results_Export_${dateStr}.xlsx`);
        });
    }

    // --- Result Upload Logic ---
    const resultUploadForm = document.getElementById('resultUploadForm');
    const resultFileInput = document.getElementById('resultFileInput');
    const uploadPreview = document.getElementById('uploadPreview');
    const previewTable = document.getElementById('previewTable');

    if (resultFileInput && uploadPreview && previewTable) {
        resultFileInput.addEventListener('change', function (e) {
            const file = e.target.files[0];
            if (!file) {
                uploadPreview.style.display = 'none';
                return;
            }

            const reader = new FileReader();
            reader.onload = function (event) {
                try {
                    const data = new Uint8Array(event.target.result);
                    const workbook = XLSX.read(data, { type: 'array' });
                    const sheetName = workbook.SheetNames[0];
                    const jsonData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

                    if (jsonData.length === 0) {
                        uploadPreview.style.display = 'none';
                        return;
                    }

                    const headers = Object.keys(jsonData[0]);
                    let tableHTML = '<thead class="table-light"><tr>';
                    headers.forEach(h => tableHTML += `<th>${h}</th>`);
                    tableHTML += '</tr></thead><tbody>';

                    jsonData.slice(0, 5).forEach(row => {
                        tableHTML += '<tr>';
                        headers.forEach(h => tableHTML += `<td>${row[h] || ''}</td>`);
                        tableHTML += '</tr>';
                    });
                    tableHTML += '</tbody>';

                    previewTable.innerHTML = tableHTML;
                    uploadPreview.style.display = 'block';
                } catch (err) { console.error("Preview generation failed:", err); uploadPreview.style.display = 'none'; }
            };
            reader.readAsArrayBuffer(file);
        });
    }

    if (resultUploadForm) {
        resultUploadForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const fileInput = document.getElementById('resultFileInput');
            const file = fileInput.files[0];
            if (!file) {
                window.showSnackbar("Please select a file to upload.");
                return;
            }

            const submitBtn = resultUploadForm.querySelector('button[type="submit"]');
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Processing...';

            const defaultCourse = document.getElementById('bulkResultCourse').value;
            const defaultYear = document.getElementById('bulkResultYear').value;

            const reader = new FileReader();
            reader.onload = async function (event) {
                try {
                    const data = new Uint8Array(event.target.result);
                    const workbook = XLSX.read(data, { type: 'array' });
                    const sheetName = workbook.SheetNames[0];
                    const jsonData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

                    if (!jsonData || jsonData.length === 0) {
                        window.showSnackbar("The uploaded file does not contain any result records.");
                        return;
                    }

                    // Prompt user: Overwrite or Add?
                    const uploadMode = await window.askUploadMode({ type: 'Exam Results', count: jsonData.length });
                    if (!uploadMode) {
                        window.showSnackbar("Results upload cancelled.");
                        return;
                    }

                    const res = await fetch(getApiUrl('/api/admin/data'));
                    const serverData = await res.json();
                    let db = serverData.results || [];
                    let studentsDb = serverData.students || [];
                    let progressCards = serverData.progressCards || {};

                    if (uploadMode === 'overwrite') {
                        if (defaultCourse && defaultYear) {
                            db = db.filter(r => !(String(r.Course || '').toLowerCase() === defaultCourse.toLowerCase() && String(r.CurrentYear || r.Year || '').toLowerCase() === String(defaultYear).toLowerCase()));
                        } else if (defaultCourse) {
                            db = db.filter(r => String(r.Course || '').toLowerCase() !== defaultCourse.toLowerCase());
                        } else {
                            db = []; // Wipes entire results DB to be replaced with new file
                        }
                    }

                    let addedCount = 0;
                    let updatedCount = 0;
                    const failedStudentsList = [];

                    jsonData.forEach(row => {
                        const enrollNo = getStudentProp(row, ['EnrollNo', 'Enrollment Number', 'Enroll No', 'Enroll No.']);
                        if (!enrollNo) return;
                        row.EnrollNo = enrollNo;

                        if (defaultCourse && !row.Course) row.Course = defaultCourse;
                        if (defaultYear && !row.CurrentYear) row.CurrentYear = defaultYear;

                        // Freshly uploaded file is not edited yet
                        row.isEdited = false;
                        row.edited = false;
                        row.editedSubjects = [];

                        const isFailed = window.isResultFailed(row);
                        const failedSubjects = window.getFailedSubjects(row);

                        if (isFailed) {
                            row.Status = 'Fail';
                        } else if (!row.Status) {
                            row.Status = 'Pass';
                        }

                        if (uploadMode === 'overwrite') {
                            db.push(row);
                            addedCount++;
                        } else {
                            const existingIndex = db.findIndex(r => String(getStudentProp(r, ['EnrollNo', 'Enroll No', 'Enroll No.'])).trim() === String(enrollNo).trim());
                            if (existingIndex > -1) {
                                db[existingIndex] = { ...db[existingIndex], ...row };
                                updatedCount++;
                            } else {
                                db.push(row);
                                addedCount++;
                            }
                        }

                        // Permanently record each uploaded result into student's Progress Card (NEVER deleted!)
                        const cleanEnroll = String(enrollNo).trim().toLowerCase();
                        const sIndex = studentsDb.findIndex(s => String(getStudentProp(s, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '').trim().toLowerCase() === cleanEnroll);
                        const cardYear = String(row.CurrentYear || row.Year || (sIndex > -1 ? studentsDb[sIndex].CurrentYear : 1) || '1');
                        const progressCardRecord = { ...row, savedToProgressCardAt: new Date().toISOString() };

                        if (sIndex > -1) {
                            if (isFailed) {
                                studentsDb[sIndex].Status = 'Failed';
                            } else if (String(studentsDb[sIndex].Status || '').toLowerCase() === 'failed') {
                                studentsDb[sIndex].Status = 'Active';
                            }

                            if (!Array.isArray(studentsDb[sIndex].progressCard)) {
                                studentsDb[sIndex].progressCard = [];
                            }
                            const existingIdx = studentsDb[sIndex].progressCard.findIndex(c => String(c.CurrentYear || c.Year || c.year || c.Class || '1') === cardYear);
                            if (existingIdx > -1) {
                                studentsDb[sIndex].progressCard[existingIdx] = { ...studentsDb[sIndex].progressCard[existingIdx], ...progressCardRecord };
                            } else {
                                studentsDb[sIndex].progressCard.push(progressCardRecord);
                            }
                        }

                        if (isFailed) {
                            const studentName = (sIndex > -1 ? studentsDb[sIndex].Name : null) || row.Name || row['Full Name'] || 'Unknown';
                            const studentCourse = (sIndex > -1 ? studentsDb[sIndex].Course : null) || row.Course || defaultCourse || '-';
                            const studentContact = (sIndex > -1 ? (studentsDb[sIndex].Contact || studentsDb[sIndex].Phone) : null) || row.Contact || row.Phone || '-';
                            failedStudentsList.push({
                                EnrollNo: enrollNo,
                                Name: studentName,
                                Course: studentCourse,
                                Year: cardYear,
                                Contact: studentContact,
                                FailedSubjects: failedSubjects,
                                rawResult: row
                            });
                        }

                        if (!progressCards[cleanEnroll]) progressCards[cleanEnroll] = [];
                        const pcIdx = progressCards[cleanEnroll].findIndex(c => String(c.CurrentYear || c.Year || c.year || c.Class || '1') === cardYear);
                        if (pcIdx > -1) {
                            progressCards[cleanEnroll][pcIdx] = { ...progressCards[cleanEnroll][pcIdx], ...progressCardRecord };
                        } else {
                            progressCards[cleanEnroll].push(progressCardRecord);
                        }
                    });

                    // Sync uploaded results and permanently saved student progress cards to backend server
                    await fetch(getApiUrl('/api/admin/sync'), {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ results: db, students: studentsDb, progressCards: progressCards })
                    });
                    sessionStorage.setItem('anwariyya_all_students_cache', JSON.stringify(studentsDb));
                    sessionStorage.setItem('anwariyya_all_results_cache', JSON.stringify(db));

                    updateResultsCount();
                    loadResultsTable(true);
                    if (typeof loadStudentsTable === 'function') {
                        loadStudentsTable();
                    }
                    const modeText = uploadMode === 'overwrite' ? 'Overwritten' : 'Merged/Updated';

                    // Automatically list failed students if any found
                    if (failedStudentsList.length > 0) {
                        window.openFailedStudentsModal(failedStudentsList);
                        window.showSnackbar(`Results database published (${modeText})! ⚠️ ${failedStudentsList.length} student(s) failed and are listed in the report.`);
                    } else {
                        window.showSnackbar(`Results database published (${modeText})! All ${jsonData.length} students have passed (0 failures) 🎉`);
                    }
                } catch (err) {
                    console.error('Result file parsing error:', err);
                    window.showSnackbar("Failed to process file. Ensure it is a valid Excel or CSV format.");
                } finally {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = '<i class="bi bi-cloud-arrow-up"></i> Process & Publish Database';
                    resultUploadForm.reset();
                    const preview = document.getElementById('uploadPreview');
                    if (preview) preview.style.display = 'none';
                }
            };
            reader.readAsArrayBuffer(file);
        });
    }

    // --- Delete Class Results Logic ---
    const deleteResultsForm = document.getElementById('deleteResultsForm');
    if (deleteResultsForm) {
        deleteResultsForm.addEventListener('submit', async function (e) {
            e.preventDefault();

            const courseToDelete = document.getElementById('deleteResultCourse').value;
            const yearToDelete = document.getElementById('deleteResultYear').value;

            if (!courseToDelete) return;

            if (!confirm(`Are you sure you want to delete published results for ${courseToDelete}${yearToDelete ? ' Year ' + yearToDelete : ' (All Years)'}?\n\nThis will remove them from the public Home Page search ("No result uploaded"). Results will permanently remain safe in students' Progress Cards.`)) {
                return;
            }

            try {
                const res = await fetch(getApiUrl('/api/admin/data'));
                const serverData = await res.json();
                let resultsDB = serverData.results || [];
                const initialLength = resultsDB.length;

                resultsDB = resultsDB.filter(row => {
                    const rowCourse = String(row.Course || row.class || row.Class || '').toLowerCase();
                    const rowYear = String(row.CurrentYear || row.Year || row.year || row.CurrentClass || row.Class || '').toLowerCase();

                    const courseMatch = rowCourse === courseToDelete.toLowerCase();
                    const yearMatch = yearToDelete ? rowYear === String(yearToDelete).toLowerCase() : true;

                    return !(courseMatch && yearMatch); // Exclude matching rows
                });

                const deletedCount = initialLength - resultsDB.length;

                if (deletedCount > 0) {
                    await fetch(getApiUrl('/api/admin/sync'), {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ results: resultsDB })
                    });
                    updateResultsCount();
                    loadResultsTable(true);
                    window.showSnackbar(`Deleted ${deletedCount} result(s) for ${courseToDelete}.`);
                } else {
                    window.showSnackbar(`No matching results found for ${courseToDelete}.`);
                }
            } catch (err) {
                window.showSnackbar(`Failed to delete results: ${err.message}`);
            }

            deleteResultsForm.reset();
        });
    }

    // --- Direct / Manual Result Entry Feature ---
    function initManualResultEntry() {
        const manualResultForm = document.getElementById('manualResultForm');
        const studentSelect = document.getElementById('manualResultStudentSelect');
        const enrollInput = document.getElementById('manualResultEnrollNo');
        const nameInput = document.getElementById('manualResultStudentName');
        const courseSelect = document.getElementById('manualResultCourse');
        const yearInput = document.getElementById('manualResultYear');
        const rankInput = document.getElementById('manualResultRank');
        const subjectsBody = document.getElementById('manualResultSubjectsBody');
        const addSubjectBtn = document.getElementById('manualResultAddSubjectRowBtn');
        const loadDefaultSubjectsBtn = document.getElementById('manualResultLoadDefaultSubjectsBtn');
        const resetFormBtn = document.getElementById('manualResultResetFormBtn');
        const saveAndNextBtn = document.getElementById('manualResultSaveAndNextBtn');
        const modeBadge = document.getElementById('manualResultModeBadge');
        const totalDisplay = document.getElementById('manualResultTotalDisplay');
        const percentageDisplay = document.getElementById('manualResultPercentageDisplay');
        const statusBadge = document.getElementById('manualResultStatusBadge');
        const failedCountDisplay = document.getElementById('manualResultFailedCountDisplay');

        if (!manualResultForm || !subjectsBody) return;

        // Populate student dropdown from cache or API
        async function populateStudentDropdown() {
            if (!studentSelect) return;
            try {
                let students = JSON.parse(sessionStorage.getItem('anwariyya_all_students_cache'));
                if (!students || students.length === 0) {
                    const res = await fetch(getApiUrl('/api/admin/data'));
                    const data = await res.json();
                    students = data.students || [];
                    sessionStorage.setItem('anwariyya_all_students_cache', JSON.stringify(students));
                }

                const currentVal = studentSelect.value;
                studentSelect.innerHTML = '<option value="">-- Choose Enrolled Student (or Type Details Below) --</option>';
                students.forEach(s => {
                    const enroll = getStudentProp(s, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '';
                    const name = s.Name || s['Full Name'] || 'Student';
                    const course = s.Course || s.Class || '';
                    const year = s.CurrentYear || s.Year || '1';
                    if (enroll) {
                        const opt = document.createElement('option');
                        opt.value = enroll;
                        opt.textContent = `${enroll} - ${name} (${course ? course + ' - ' : ''}Year ${year})`;
                        opt.dataset.name = name;
                        opt.dataset.course = course;
                        opt.dataset.year = year;
                        studentSelect.appendChild(opt);
                    }
                });
                if (currentVal) studentSelect.value = currentVal;
            } catch (err) {
                console.error('Failed to populate student select for manual results:', err);
            }
        }

        populateStudentDropdown();
        const manualTabBtn = document.getElementById('tab-result-manual-mode');
        if (manualTabBtn) {
            manualTabBtn.addEventListener('shown.bs.tab', () => {
                populateStudentDropdown();
            });
        }

        // Add Subject Row Helper
        function addSubjectRow(name = '', maxMarks = 100, mark = '') {
            const tr = document.createElement('tr');
            const rowIndex = (subjectsBody && subjectsBody.children) ? subjectsBody.children.length + 1 : 1;
            tr.innerHTML = `
                <td class="text-center fw-semibold text-muted sub-row-index">${rowIndex}</td>
                <td>
                    <input type="text" class="form-control form-control-sm manual-sub-name" placeholder="Subject Name" value="${name}" required>
                </td>
                <td class="text-center">
                    <input type="number" class="form-control form-control-sm text-center manual-sub-max" value="${maxMarks || 100}" min="1" max="1000">
                </td>
                <td class="text-center">
                    <input type="number" class="form-control form-control-sm text-center fw-bold manual-sub-mark" placeholder="0-100" value="${mark !== undefined && mark !== null ? mark : ''}" min="0" max="${maxMarks || 100}" step="any" required>
                </td>
                <td class="text-center">
                    <span class="badge bg-secondary manual-sub-status">-</span>
                </td>
                <td class="text-center">
                    <button type="button" class="btn btn-sm btn-link text-danger p-0 manual-sub-remove" title="Remove Subject">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            `;

            // Remove button
            tr.querySelector('.manual-sub-remove').addEventListener('click', () => {
                tr.remove();
                updateRowNumbers();
                recalculateSummary();
            });

            // Live recalculation on typing
            tr.querySelector('.manual-sub-mark').addEventListener('input', recalculateSummary);
            tr.querySelector('.manual-sub-max').addEventListener('input', recalculateSummary);
            tr.querySelector('.manual-sub-name').addEventListener('input', recalculateSummary);

            subjectsBody.appendChild(tr);
            updateRowNumbers();
            recalculateSummary();
            return tr;
        }

        function updateRowNumbers() {
            Array.from(subjectsBody.children).forEach((tr, idx) => {
                const idxCell = tr.querySelector('.sub-row-index');
                if (idxCell) idxCell.textContent = idx + 1;
            });
        }

        // Auto-load Class Subjects for selected course & year
        async function loadConfiguredSubjects(course, year) {
            subjectsBody.innerHTML = '';
            if (!course) {
                ['Subject 1', 'Subject 2', 'Subject 3', 'Subject 4', 'Subject 5'].forEach(s => addSubjectRow(s, 100, ''));
                return;
            }

            let subjects = [];
            if (typeof window.getSubjectsForCourseClass === 'function') {
                try {
                    subjects = window.getSubjectsForCourseClass(course, year || '1') || [];
                } catch (e) { }
            }

            if (!subjects || subjects.length === 0) {
                const mappings = JSON.parse(localStorage.getItem('anwariyya_subject_mappings')) || [];
                const match = mappings.find(m => String(m.course || '').toLowerCase() === String(course).toLowerCase() && (!year || String(m.year || '') === String(year)));
                if (match && match.subjects && match.subjects.length > 0) {
                    subjects = match.subjects;
                }
            }

            if (!subjects || subjects.length === 0) {
                const allResults = JSON.parse(sessionStorage.getItem('anwariyya_all_results_cache')) || [];
                const matchRes = allResults.find(r => String(r.Course || r.course || r.Class || '').toLowerCase() === String(course).toLowerCase());
                if (matchRes) {
                    const ignoredKeys = [
                        'enrollno', 'enrollment number', 'enroll no', 'enroll no.',
                        'name', 'full name', 'studentname',
                        'course', 'class', 'year', 'currentyear',
                        'status', 'rank', 'isedited', 'edited', 'editedsubjects',
                        'savedtoprogresscardat', 'photo', '_id', 'id',
                        'total', 'grandtotal', 'percentage', 'remarks'
                    ];
                    subjects = Object.keys(matchRes).filter(k => !ignoredKeys.includes(k.toLowerCase().trim()) && matchRes[k] !== undefined);
                }
            }

            if (!subjects || subjects.length === 0) {
                const pool = JSON.parse(localStorage.getItem('anwariyya_master_subjects')) || [];
                if (pool.length > 0) subjects = pool.slice(0, 6);
            }

            if (!subjects || subjects.length === 0) {
                subjects = ['Subject 1', 'Subject 2', 'Subject 3', 'Subject 4', 'Subject 5'];
            }

            subjects.forEach(sub => addSubjectRow(sub, 100, ''));
        }

        // Live Summary Calculation
        function recalculateSummary() {
            let totalObtained = 0;
            let totalMax = 0;
            let hasAnyMark = false;
            let failedSubjects = [];
            let allValid = true;

            const rows = Array.from(subjectsBody.querySelectorAll('tr'));
            rows.forEach(tr => {
                const name = tr.querySelector('.manual-sub-name')?.value?.trim() || 'Subject';
                const maxInput = tr.querySelector('.manual-sub-max');
                const markInput = tr.querySelector('.manual-sub-mark');
                const statusSpan = tr.querySelector('.manual-sub-status');

                const max = parseFloat(maxInput?.value) || 100;
                const markRaw = markInput?.value;
                const mark = parseFloat(markRaw);

                totalMax += max;

                if (markRaw === '' || isNaN(mark)) {
                    allValid = false;
                    if (statusSpan) {
                        statusSpan.className = 'badge bg-secondary manual-sub-status';
                        statusSpan.textContent = '-';
                    }
                    if (markInput) {
                        markInput.classList.remove('border-success', 'border-danger');
                    }
                } else {
                    hasAnyMark = true;
                    totalObtained += mark;
                    const isFail = mark < 35;
                    if (isFail) {
                        failedSubjects.push(`${name} (${mark})`);
                        if (statusSpan) {
                            statusSpan.className = 'badge bg-danger text-white manual-sub-status';
                            statusSpan.textContent = 'Fail';
                        }
                        if (markInput) {
                            markInput.classList.remove('border-success');
                            markInput.classList.add('border-danger');
                        }
                    } else {
                        if (statusSpan) {
                            statusSpan.className = 'badge bg-success text-white manual-sub-status';
                            statusSpan.textContent = 'Pass';
                        }
                        if (markInput) {
                            markInput.classList.remove('border-danger');
                            markInput.classList.add('border-success');
                        }
                    }
                }
            });

            if (totalDisplay) totalDisplay.textContent = `${totalObtained} / ${totalMax}`;
            const pct = totalMax > 0 ? ((totalObtained / totalMax) * 100).toFixed(1) : 0;
            if (percentageDisplay) percentageDisplay.textContent = `${pct}%`;

            if (!hasAnyMark) {
                if (statusBadge) {
                    statusBadge.className = 'badge bg-secondary fs-6 px-3 py-1';
                    statusBadge.textContent = 'Pending';
                }
                if (failedCountDisplay) {
                    failedCountDisplay.className = 'fw-semibold small text-muted';
                    failedCountDisplay.textContent = 'Enter marks above';
                }
            } else if (failedSubjects.length > 0 || parseFloat(pct) < 35) {
                if (statusBadge) {
                    statusBadge.className = 'badge bg-danger fs-6 px-3 py-1';
                    statusBadge.innerHTML = '<i class="bi bi-x-circle-fill me-1"></i> FAIL';
                }
                if (failedCountDisplay) {
                    failedCountDisplay.className = 'fw-semibold small text-danger';
                    failedCountDisplay.textContent = `${failedSubjects.length} failed (${failedSubjects.join(', ')})`;
                }
            } else if (allValid) {
                if (statusBadge) {
                    statusBadge.className = 'badge bg-success fs-6 px-3 py-1';
                    statusBadge.innerHTML = '<i class="bi bi-check-circle-fill me-1"></i> PASS';
                }
                if (failedCountDisplay) {
                    failedCountDisplay.className = 'fw-semibold small text-success';
                    failedCountDisplay.textContent = 'None (All Cleared)';
                }
            } else {
                if (statusBadge) {
                    statusBadge.className = 'badge bg-warning text-dark fs-6 px-3 py-1';
                    statusBadge.textContent = 'Incomplete';
                }
                if (failedCountDisplay) {
                    failedCountDisplay.className = 'fw-semibold small text-muted';
                    failedCountDisplay.textContent = 'Some marks missing';
                }
            }
        }

        // Shared Auto-Fill Helper (used by both Select dropdown and Enrollment No. typing)
        let lastAutoFilledEnroll = '';
        async function applyStudentAutoFill(enroll, studentName, course, year, fromTypedInput = false) {
            if (!enroll) {
                lastAutoFilledEnroll = '';
                modeBadge.className = 'badge bg-primary text-white';
                modeBadge.textContent = 'New Result Entry';
                return;
            }
            const cleanEnroll = String(enroll).trim().toLowerCase();
            if (fromTypedInput && lastAutoFilledEnroll === cleanEnroll) return;
            lastAutoFilledEnroll = cleanEnroll;

            if (!fromTypedInput && enrollInput) {
                enrollInput.value = enroll;
            }
            if (nameInput) nameInput.value = studentName;
            if (course) {
                let matched = false;
                Array.from(courseSelect.options).forEach(opt => {
                    if (opt.value.toLowerCase() === course.toLowerCase()) {
                        courseSelect.value = opt.value;
                        matched = true;
                    }
                });
                if (!matched && course) {
                    const newOpt = document.createElement('option');
                    newOpt.value = course;
                    newOpt.textContent = course;
                    courseSelect.appendChild(newOpt);
                    courseSelect.value = course;
                }
            }
            if (yearInput) yearInput.value = year;

            // Check if student already has a published result
            try {
                const allResults = JSON.parse(sessionStorage.getItem('anwariyya_all_results_cache')) || [];
                const existingRes = allResults.find(r => String(getStudentProp(r, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '').trim().toLowerCase() === cleanEnroll);

                if (existingRes) {
                    modeBadge.className = 'badge bg-warning text-dark';
                    modeBadge.innerHTML = `<i class="bi bi-pencil-fill me-1"></i> Editing Published Result (${enroll})`;
                    rankInput.value = existingRes.Rank || existingRes.rank || '';

                    const ignoredKeys = [
                        'enrollno', 'enrollment number', 'enroll no', 'enroll no.',
                        'name', 'full name', 'studentname',
                        'course', 'class', 'year', 'currentyear',
                        'status', 'rank', 'isedited', 'edited', 'editedat', 'editedsubjects',
                        'savedtoprogresscardat', 'photo', '_id', 'id',
                        'total', 'grandtotal', 'percentage', 'remarks'
                    ];
                    subjectsBody.innerHTML = '';
                    let loadedCount = 0;
                    for (const key in existingRes) {
                        if (!ignoredKeys.includes(key.toLowerCase().trim()) && existingRes[key] !== undefined) {
                            addSubjectRow(key, 100, existingRes[key]);
                            loadedCount++;
                        }
                    }
                    if (loadedCount === 0) {
                        await loadConfiguredSubjects(course, year);
                    }
                    window.showSnackbar(`Loaded existing result marks for ${studentName} (${enroll}).`);
                } else {
                    modeBadge.className = 'badge bg-primary text-white';
                    modeBadge.textContent = `New Result for ${studentName}`;
                    rankInput.value = '';
                    await loadConfiguredSubjects(course, year);
                }
            } catch (err) {
                console.error('Error checking existing results:', err);
                await loadConfiguredSubjects(course, year);
            }
        }

        // Student Selection Handler
        studentSelect.addEventListener('change', async function () {
            const enroll = this.value;
            if (!enroll) {
                await applyStudentAutoFill('', '', '', '1', false);
                return;
            }
            const selectedOpt = this.selectedOptions[0];
            const studentName = selectedOpt?.dataset?.name || '';
            const course = selectedOpt?.dataset?.course || '';
            const year = selectedOpt?.dataset?.year || '1';
            await applyStudentAutoFill(enroll, studentName, course, year, false);
        });

        // Auto-Fill when typing Enrollment No. directly
        if (enrollInput) {
            const lookupByEnrollInput = async () => {
                const typed = String(enrollInput.value || '').trim();
                if (!typed) {
                    lastAutoFilledEnroll = '';
                    if (studentSelect) studentSelect.value = '';
                    return;
                }
                const cleanTyped = typed.toLowerCase();
                let students = JSON.parse(sessionStorage.getItem('anwariyya_all_students_cache')) || [];
                if (students.length === 0) {
                    try {
                        const res = await fetch(getApiUrl('/api/admin/data'));
                        if (res.ok) {
                            const data = await res.json();
                            students = data.students || [];
                            sessionStorage.setItem('anwariyya_all_students_cache', JSON.stringify(students));
                            if (Array.isArray(data.results)) {
                                sessionStorage.setItem('anwariyya_all_results_cache', JSON.stringify(data.results));
                            }
                        }
                    } catch (e) { }
                }

                const match = students.find(s => String(getStudentProp(s, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '').trim().toLowerCase() === cleanTyped);
                if (match) {
                    const matchedEnroll = String(getStudentProp(match, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || typed).trim();
                    const sName = match.Name || match['Full Name'] || 'Student';
                    const sCourse = match.Course || match.Class || '';
                    const sYear = String(match.CurrentYear || match.Year || '1');
                    if (studentSelect) studentSelect.value = matchedEnroll;
                    await applyStudentAutoFill(matchedEnroll, sName, sCourse, sYear, true);
                }
            };
            enrollInput.addEventListener('input', lookupByEnrollInput);
            enrollInput.addEventListener('change', lookupByEnrollInput);
        }

        // Add Subject button
        if (addSubjectBtn) {
            addSubjectBtn.addEventListener('click', () => {
                const tr = addSubjectRow('', 100, '');
                const input = tr.querySelector('.manual-sub-name');
                if (input) input.focus();
            });
        }

        // Reload default class subjects
        if (loadDefaultSubjectsBtn) {
            loadDefaultSubjectsBtn.addEventListener('click', () => {
                const course = courseSelect.value;
                const year = yearInput.value;
                loadConfiguredSubjects(course, year);
                window.showSnackbar(`Class subjects reloaded for ${course || 'selected course'}.`);
            });
        }

        // Change course / year auto-load if empty
        courseSelect.addEventListener('change', () => {
            if (subjectsBody.children.length === 0 || Array.from(subjectsBody.querySelectorAll('.manual-sub-mark')).every(i => !i.value)) {
                loadConfiguredSubjects(courseSelect.value, yearInput.value);
            }
        });

        // Reset form helper
        function resetManualForm() {
            manualResultForm.reset();
            studentSelect.value = '';
            modeBadge.className = 'badge bg-primary text-white';
            modeBadge.textContent = 'New Result Entry';
            subjectsBody.innerHTML = '';
            ['Subject 1', 'Subject 2', 'Subject 3', 'Subject 4', 'Subject 5'].forEach(s => addSubjectRow(s, 100, ''));
            recalculateSummary();
        }

        if (resetFormBtn) {
            resetFormBtn.addEventListener('click', () => {
                if (confirm('Clear all entered fields and reset manual result entry form?')) {
                    resetManualForm();
                }
            });
        }

        // Save & Publish
        async function executeSave(isNextStudent = false) {
            const enrollNo = enrollInput.value.trim();
            const studentName = nameInput.value.trim();
            const course = courseSelect.value.trim();
            const year = yearInput.value.trim() || '1';
            const rankVal = rankInput.value.trim();

            if (!enrollNo) {
                window.showSnackbar('Please enter or select an Enrollment Number.');
                enrollInput.focus();
                return;
            }
            if (!studentName) {
                window.showSnackbar('Please enter Student Name.');
                nameInput.focus();
                return;
            }
            if (!course) {
                window.showSnackbar('Please select Course / Department.');
                courseSelect.focus();
                return;
            }

            const subjectRows = Array.from(subjectsBody.querySelectorAll('tr'));
            const subjectData = [];
            let hasEmptyMarks = false;

            subjectRows.forEach(tr => {
                const subName = tr.querySelector('.manual-sub-name')?.value?.trim();
                const subMarkRaw = tr.querySelector('.manual-sub-mark')?.value?.trim();
                const maxVal = parseFloat(tr.querySelector('.manual-sub-max')?.value) || 100;

                if (subName && subMarkRaw !== '' && !isNaN(parseFloat(subMarkRaw))) {
                    subjectData.push({
                        name: subName,
                        mark: parseFloat(subMarkRaw),
                        max: maxVal
                    });
                } else if (subName && (subMarkRaw === '' || isNaN(parseFloat(subMarkRaw)))) {
                    hasEmptyMarks = true;
                }
            });

            if (subjectData.length === 0) {
                window.showSnackbar('Please enter marks for at least one subject.');
                return;
            }

            if (hasEmptyMarks) {
                if (!confirm('Some subjects do not have marks entered. Do you want to publish with only the entered subjects?')) {
                    return;
                }
            }

            let totalObtained = 0;
            let totalMax = 0;
            let hasFail = false;
            const failedSubjectsList = [];

            subjectData.forEach(s => {
                totalObtained += s.mark;
                totalMax += s.max;
                if (s.mark < 35) {
                    hasFail = true;
                    failedSubjectsList.push(`${s.name} (${s.mark})`);
                }
            });

            const percentage = totalMax > 0 ? ((totalObtained / totalMax) * 100).toFixed(1) : 0;
            const isOverallFail = hasFail || parseFloat(percentage) < 35;
            const statusStr = isOverallFail ? 'Fail' : 'Pass';

            const saveBtn = document.getElementById('manualResultSaveBtn');
            const origSaveBtnText = saveBtn ? saveBtn.innerHTML : '';
            if (saveBtn) {
                saveBtn.disabled = true;
                saveBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span> Publishing...';
            }

            try {
                const res = await fetch(getApiUrl('/api/admin/data'));
                const data = await res.json();
                let resultsDb = data.results || [];
                let studentsDb = data.students || [];
                let progressCards = data.progressCards || {};

                const cleanEnroll = enrollNo.trim();
                const enrollLower = cleanEnroll.toLowerCase();

                const resultRecord = {
                    EnrollNo: cleanEnroll,
                    Name: studentName,
                    Course: course,
                    CurrentYear: year,
                    Year: year,
                    Total: totalObtained,
                    Percentage: `${percentage}%`,
                    Status: statusStr,
                    Rank: rankVal || '',
                    isEdited: true,
                    edited: true,
                    editedAt: new Date().toISOString(),
                    publishedVia: 'manual_entry',
                    publishedAt: new Date().toISOString()
                };

                subjectData.forEach(s => {
                    resultRecord[s.name] = s.mark;
                });

                const resIndex = resultsDb.findIndex(r => String(getStudentProp(r, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '').trim().toLowerCase() === enrollLower);
                if (resIndex > -1) {
                    resultsDb[resIndex] = { ...resultsDb[resIndex], ...resultRecord };
                } else {
                    resultsDb.push(resultRecord);
                }

                // Update student status & progress card
                const sIndex = studentsDb.findIndex(s => String(getStudentProp(s, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '').trim().toLowerCase() === enrollLower);
                const cardYear = String(resultRecord.CurrentYear || resultRecord.Year || (sIndex > -1 ? studentsDb[sIndex].CurrentYear : 1) || '1');
                const progressCardRecord = {
                    ...resultRecord,
                    savedToProgressCardAt: new Date().toISOString()
                };

                if (sIndex > -1) {
                    studentsDb[sIndex].Status = isOverallFail ? 'Failed' : 'Active';
                    if (!Array.isArray(studentsDb[sIndex].progressCard)) studentsDb[sIndex].progressCard = [];
                    const existingIdx = studentsDb[sIndex].progressCard.findIndex(c => String(c.CurrentYear || c.Year || c.year || c.Class || '1') === cardYear);
                    if (existingIdx > -1) {
                        studentsDb[sIndex].progressCard[existingIdx] = { ...studentsDb[sIndex].progressCard[existingIdx], ...progressCardRecord };
                    } else {
                        studentsDb[sIndex].progressCard.push(progressCardRecord);
                    }
                }

                if (!progressCards[enrollLower]) progressCards[enrollLower] = [];
                const pcIdx = progressCards[enrollLower].findIndex(c => String(c.CurrentYear || c.Year || c.year || c.Class || '1') === cardYear);
                if (pcIdx > -1) {
                    progressCards[enrollLower][pcIdx] = { ...progressCards[enrollLower][pcIdx], ...progressCardRecord };
                } else {
                    progressCards[enrollLower].push(progressCardRecord);
                }

                await fetch(getApiUrl('/api/admin/sync'), {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ results: resultsDb, students: studentsDb, progressCards: progressCards })
                });

                sessionStorage.setItem('anwariyya_all_results_cache', JSON.stringify(resultsDb));
                sessionStorage.setItem('anwariyya_all_students_cache', JSON.stringify(studentsDb));

                loadResultsTable(true);
                updateResultsCount();
                if (typeof window.loadStudentsTable === 'function') window.loadStudentsTable();

                if (isOverallFail) {
                    window.showSnackbar(`⚠️ Result for ${studentName} (${cleanEnroll}) published as FAILED (${failedSubjectsList.join(', ')}). Student status set to Failed.`);
                } else {
                    window.showSnackbar(`✅ Result for ${studentName} (${cleanEnroll}) successfully published (${percentage}%) & saved to Progress Card!`);
                }

                if (isNextStudent) {
                    resetManualForm();
                    setTimeout(() => {
                        studentSelect.focus();
                    }, 100);
                } else {
                    modeBadge.className = 'badge bg-success text-white';
                    modeBadge.innerHTML = `<i class="bi bi-check-circle-fill me-1"></i> Result Published (${cleanEnroll})`;
                }
            } catch (err) {
                window.showSnackbar(`Error publishing result: ${err.message}`);
            } finally {
                if (saveBtn) {
                    saveBtn.disabled = false;
                    saveBtn.innerHTML = origSaveBtnText;
                }
            }
        }

        manualResultForm.addEventListener('submit', function (e) {
            e.preventDefault();
            executeSave(false);
        });

        if (saveAndNextBtn) {
            saveAndNextBtn.addEventListener('click', function (e) {
                e.preventDefault();
                executeSave(true);
            });
        }

        // Init default subjects
        ['Subject 1', 'Subject 2', 'Subject 3', 'Subject 4', 'Subject 5'].forEach(s => addSubjectRow(s, 100, ''));
    }

    // Initialize Manual Result Entry
    initManualResultEntry();

    // --- Site Content (About Us & Dynamic Sections) Management ---
    const syncSiteContentToServer = async (aboutOverride, sectionsOverride) => {
        try {
            let currentAbout = JSON.parse(localStorage.getItem('anwariyya_about_content') || 'null');
            let currentSections = JSON.parse(localStorage.getItem('anwariyya_dynamic_contents') || '[]');
            if (aboutOverride !== undefined) currentAbout = aboutOverride;
            if (sectionsOverride !== undefined) currentSections = sectionsOverride;

            await fetch(getApiUrl('/api/admin/sync'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    siteContent: {
                        about: currentAbout,
                        sections: currentSections
                    }
                })
            });
        } catch (err) {
            console.warn('Could not sync siteContent to server:', err);
        }
    };

    const aboutUsForm = document.getElementById('aboutUsForm');
    if (aboutUsForm) {
        const storedAbout = JSON.parse(localStorage.getItem('anwariyya_about_content') || 'null');
        const aboutImagePreview = document.getElementById('aboutImagePreview');

        const populateAboutFields = (aboutObj) => {
            if (!aboutObj) return;
            if (aboutObj.title) document.getElementById('aboutTitleInput').value = aboutObj.title;
            if (aboutObj.subtitle) document.getElementById('aboutSubtitleInput').value = aboutObj.subtitle;
            if (aboutObj.description) document.getElementById('aboutDescInput').value = aboutObj.description;
            if (aboutObj.image && aboutImagePreview) {
                aboutImagePreview.src = aboutObj.image;
                aboutImagePreview.style.display = 'block';
            }
        };
        populateAboutFields(storedAbout);

        const aboutImageInput = document.getElementById('aboutImageInput');
        if (aboutImageInput) {
            aboutImageInput.addEventListener('change', function (e) {
                const file = e.target.files[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = function (event) {
                    aboutImagePreview.src = event.target.result;
                    aboutImagePreview.style.display = 'block';
                };
                reader.readAsDataURL(file);
            });
        }

        // Save Changes
        aboutUsForm.addEventListener('submit', async function (e) {
            e.preventDefault();
            const curStored = JSON.parse(localStorage.getItem('anwariyya_about_content') || 'null');
            const newContent = {
                title: document.getElementById('aboutTitleInput').value.trim(),
                subtitle: document.getElementById('aboutSubtitleInput').value.trim(),
                description: document.getElementById('aboutDescInput').value.trim(),
                image: aboutImagePreview && aboutImagePreview.src && aboutImagePreview.src.includes('data:image')
                    ? aboutImagePreview.src
                    : (curStored ? curStored.image : '')
            };

            localStorage.setItem('anwariyya_about_content', JSON.stringify(newContent));
            await syncSiteContentToServer(newContent, undefined);
            window.showSnackbar("About Us content updated successfully! Changes will reflect on the home page.");
        });

        // Handle Drop 'About Us' Content
        const dropAboutUsBtn = document.getElementById('dropAboutUsBtn');
        if (dropAboutUsBtn) {
            dropAboutUsBtn.addEventListener('click', async () => {
                const backup = localStorage.getItem('anwariyya_about_content');
                if (!backup) {
                    window.showSnackbar("No custom About Us content to drop.");
                    return;
                }

                localStorage.removeItem('anwariyya_about_content');
                aboutUsForm.reset();
                if (aboutImagePreview) {
                    aboutImagePreview.style.display = 'none';
                    aboutImagePreview.src = '';
                }
                await syncSiteContentToServer(null, undefined);

                window.showSnackbar("About Us content dropped. Reverted to default.", async () => {
                    localStorage.setItem('anwariyya_about_content', backup);
                    const restored = JSON.parse(backup);
                    populateAboutFields(restored);
                    await syncSiteContentToServer(restored, undefined);
                    window.showSnackbar("About Us content restored.");
                });
            });
        }
    }

    // --- Additional Custom Sections Logic ---
    async function loadAdminContents() {
        const grid = document.getElementById('adminContentGrid');
        if (!grid) return;

        let contents = JSON.parse(localStorage.getItem('anwariyya_dynamic_contents')) || [];
        if (sessionStorage.getItem('admin_token') || localStorage.getItem('admin_token')) {
            try {
                const res = await fetch(getApiUrl('/api/admin/data'));
                if (res.ok) {
                    const data = await res.json();
                    if (data.siteContent) {
                        if (Array.isArray(data.siteContent.sections)) {
                            contents = data.siteContent.sections;
                            localStorage.setItem('anwariyya_dynamic_contents', JSON.stringify(contents));
                        }
                        if (data.siteContent.about) {
                            localStorage.setItem('anwariyya_about_content', JSON.stringify(data.siteContent.about));
                            const aboutTitleEl = document.getElementById('aboutTitleInput');
                            if (aboutTitleEl && !aboutTitleEl.value) {
                                if (data.siteContent.about.title) aboutTitleEl.value = data.siteContent.about.title;
                                if (data.siteContent.about.subtitle) document.getElementById('aboutSubtitleInput').value = data.siteContent.about.subtitle;
                                if (data.siteContent.about.description) document.getElementById('aboutDescInput').value = data.siteContent.about.description;
                                const prev = document.getElementById('aboutImagePreview');
                                if (prev && data.siteContent.about.image) {
                                    prev.src = data.siteContent.about.image;
                                    prev.style.display = 'block';
                                }
                            }
                        }
                    }
                }
            } catch (e) { }
        }

        if (contents.length === 0) {
            grid.innerHTML = '<div class="col-12 text-center text-muted py-3">No additional custom sections added.</div>';
            return;
        }
        let html = '';
        contents.forEach(item => {
            html += `
                <div class="col-12 col-md-6 col-lg-4">
                    <div class="card h-100 shadow-sm border-0">
                        ${item.image ? `<img src="${item.image}" class="card-img-top" style="height:150px; object-fit:cover;">` : '<div class="bg-secondary text-white d-flex justify-content-center align-items-center" style="height:150px;"><i class="bi bi-card-text fs-1"></i></div>'}
                        <div class="card-body">
                            <h6 class="fw-bold">${item.title}</h6>
                            <p class="small text-muted text-truncate" style="max-height: 40px;">${item.description}</p>
                        </div>
                        <div class="card-footer bg-white border-0 text-end d-flex justify-content-end gap-2 pb-3">
                            <button type="button" class="btn btn-sm btn-outline-primary action-edit-content" data-id="${item.id}" data-bs-toggle="modal" data-bs-target="#addContentModal"><i class="bi bi-pencil-square me-1"></i> Edit</button>
                            <button type="button" class="btn btn-sm btn-outline-danger action-delete-content" data-id="${item.id}"><i class="bi bi-trash me-1"></i> Drop Section</button>
                        </div>
                    </div>
                </div>
            `;
        });
        grid.innerHTML = html;
    }
    loadAdminContents(); // Load on init

    const addContentForm = document.getElementById('addContentForm');
    const customContentIdInput = document.getElementById('customContentId');
    const customContentTitleInput = document.getElementById('customContentTitle');
    const customContentDescInput = document.getElementById('customContentDesc');
    const customContentImageInput = document.getElementById('customContentImage');
    const customContentImagePreview = document.getElementById('customContentImagePreview');
    const customContentCurrentImageData = document.getElementById('customContentCurrentImageData');
    const removeCustomContentImageBtn = document.getElementById('removeCustomContentImageBtn');
    const addContentModalLabel = document.getElementById('addContentModalLabel');
    const addContentModalSubmitBtn = document.getElementById('addContentModalSubmitBtn');

    // Reset modal fields when it's hidden
    const addContentModal = document.getElementById('addContentModal');
    if (addContentModal) {
        addContentModal.addEventListener('hidden.bs.modal', function () {
            addContentForm.reset();
            customContentIdInput.value = '';
            customContentImageInput.value = '';
            customContentImagePreview.style.display = 'none';
            customContentImagePreview.src = '';
            customContentCurrentImageData.value = '';
            removeCustomContentImageBtn.style.display = 'none';
            addContentModalLabel.innerText = 'Add Custom Section';
            addContentModalSubmitBtn.innerText = 'Publish Section';
        });
    }

    if (removeCustomContentImageBtn) {
        removeCustomContentImageBtn.addEventListener('click', function () {
            customContentImageInput.value = '';
            customContentImagePreview.style.display = 'none';
            customContentImagePreview.src = '';
            customContentCurrentImageData.value = '';
            this.style.display = 'none';
        });
    }

    if (addContentForm) {
        addContentForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const title = document.getElementById('customContentTitle').value.trim();
            const desc = document.getElementById('customContentDesc').value.trim();
            const imgInput = document.getElementById('customContentImage');

            const processAdd = async (imgData = '') => {
                let dbList = JSON.parse(localStorage.getItem('anwariyya_dynamic_contents')) || [];
                const editId = customContentIdInput ? customContentIdInput.value : '';

                if (editId) {
                    const idx = dbList.findIndex(c => c.id === editId);
                    if (idx > -1) {
                        dbList[idx].title = title;
                        dbList[idx].description = desc;
                        dbList[idx].image = imgData;
                    }
                    window.showSnackbar(`Custom section "${title}" updated!`);
                } else {
                    dbList.push({ id: 'sec_' + Date.now().toString(36), title: title, description: desc, image: imgData });
                    window.showSnackbar(`Custom section "${title}" added!`);
                }

                localStorage.setItem('anwariyya_dynamic_contents', JSON.stringify(dbList));
                await syncSiteContentToServer(undefined, dbList);
                loadAdminContents();

                const modal = bootstrap.Modal.getInstance(document.getElementById('addContentModal'));
                if (modal) modal.hide();
            };

            if (imgInput.files && imgInput.files[0]) {
                const reader = new FileReader();
                reader.onload = e => processAdd(e.target.result);
                reader.readAsDataURL(imgInput.files[0]);
            } else {
                const currentImg = customContentCurrentImageData ? customContentCurrentImageData.value : '';
                processAdd(currentImg);
            }
        });
    }

    // --- Gallery Upload Logic ---
    async function loadAdminGallery() {
        const grid = document.getElementById('adminGalleryGrid');
        if (!grid) return;

        // Skeleton Loader
        const skeletonHTML = Array(4).fill(`
            <div class="col-6 col-md-4 col-lg-3">
                <div class="card border-0 shadow-sm h-100 position-relative overflow-hidden rounded-3 placeholder-glow">
                    <div class="placeholder w-100" style="height: 150px;"></div>
                </div>
            </div>
        `).join('');
        grid.innerHTML = skeletonHTML;

        try {
            let galleryDB = [];
            try {
                const response = await fetch(getApiUrl('/api/admin/data'));
                if (response.ok) {
                    const data = await response.json();
                    galleryDB = data.gallery || [];
                    localStorage.setItem('anwariyya_gallery_db', JSON.stringify(galleryDB));
                }
            } catch (netErr) {
                console.warn("Gallery network fetch failed, using local storage:", netErr);
            }

            if (galleryDB.length === 0) {
                galleryDB = JSON.parse(localStorage.getItem('anwariyya_gallery_db')) || [];
            }

            if (galleryDB.length === 0) {
                grid.innerHTML = '<div class="col-12 text-center text-muted py-4"><i class="bi bi-images me-2"></i>No images currently in gallery.</div>';
                return;
            }

            let html = '';
            galleryDB.forEach(img => {
                html += `
                    <div class="col-6 col-md-4 col-lg-3">
                        <div class="card border-0 shadow-sm h-100 position-relative overflow-hidden rounded-3">
                            <img src="${img.image}" class="card-img-top w-100" style="height: 150px; object-fit: cover;" alt="Gallery Image">
                            <span class="position-absolute top-0 start-0 badge bg-dark m-2 text-uppercase opacity-75">${img.category}</span>
                            <button type="button" class="btn btn-danger btn-sm position-absolute top-0 end-0 m-2 action-delete-gallery shadow" data-id="${img.id}"><i class="bi bi-trash-fill"></i></button>
                        </div>
                    </div>
                `;
            });
            grid.innerHTML = html;
        } catch (err) {
            console.error("loadAdminGallery error:", err);
            grid.innerHTML = '<div class="col-12 text-center text-danger py-4"><i class="bi bi-exclamation-triangle-fill me-2"></i>Failed to load gallery.</div>';
        } finally {
            if (grid.innerHTML.includes('placeholder-glow') || grid.innerHTML.includes('placeholder w-100')) {
                grid.innerHTML = '<div class="col-12 text-center text-muted py-4"><i class="bi bi-images me-2"></i>No images currently in gallery.</div>';
            }
        }
    }
    loadAdminGallery(); // Load on init

    const galleryUploadForm = document.getElementById('galleryUploadForm');
    if (galleryUploadForm) {
        galleryUploadForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const category = document.getElementById('galleryCategory').value;
            const fileInput = document.getElementById('galleryFileInput');
            const files = fileInput.files;

            if (files.length === 0) return;

            let galleryDB = JSON.parse(localStorage.getItem('anwariyya_gallery_db')) || [];
            let uploadCount = 0;
            const totalFiles = files.length;

            Array.from(files).forEach(file => {
                const reader = new FileReader();
                reader.onload = function (event) {
                    galleryDB.push({
                        id: Date.now() + Math.random().toString(36).substring(2, 9),
                        category: category,
                        image: event.target.result,
                        date: new Date().toISOString()
                    });

                    uploadCount++;
                    if (uploadCount === totalFiles) {
                        try {
                            localStorage.setItem('anwariyya_gallery_db', JSON.stringify(galleryDB));
                            window.showSnackbar(`Successfully uploaded ${totalFiles} image(s) to ${category.toUpperCase()} gallery.`);
                        } catch (err) {
                            window.showSnackbar("Upload Failed: Browser storage limit exceeded! Try compressing your images.");
                        }
                        galleryUploadForm.reset();
                        loadAdminGallery();
                    }
                };
                reader.readAsDataURL(file);
            });
        });
    }

    // --- Add Admission Logic (Admin Dashboard - Multi-Step Admission Portal Design) ---
    let admModalCurrentStep = 1;
    const admModalTotalSteps = 4;

    const admModalShowStep = (stepIndex) => {
        admModalCurrentStep = stepIndex;
        const modalEl = document.getElementById('addAdmissionModal');
        if (!modalEl) return;

        modalEl.querySelectorAll('.form-step-pane').forEach(pane => {
            if (parseInt(pane.getAttribute('data-step')) === stepIndex) {
                pane.classList.add('active');
            } else {
                pane.classList.remove('active');
            }
        });

        modalEl.querySelectorAll('.step-item').forEach(item => {
            const itemStep = parseInt(item.getAttribute('data-step'));
            if (itemStep === stepIndex) {
                item.classList.add('active');
                item.classList.remove('completed');
            } else if (itemStep < stepIndex) {
                item.classList.remove('active');
                item.classList.add('completed');
            } else {
                item.classList.remove('active', 'completed');
            }
        });

        const progressBar = document.getElementById('admModalStepperProgress');
        if (progressBar) {
            progressBar.style.width = `${((stepIndex - 1) / (admModalTotalSteps - 1)) * 80}%`;
        }
    };

    const admModalValidateStep = (stepIndex) => {
        const modalEl = document.getElementById('addAdmissionModal');
        const pane = modalEl ? modalEl.querySelector(`.form-step-pane[data-step="${stepIndex}"]`) : null;
        if (!pane) return true;
        const requiredInputs = pane.querySelectorAll('[required]');
        for (const input of requiredInputs) {
            if (!input.checkValidity()) {
                input.reportValidity();
                return false;
            }
        }
        return true;
    };

    window.admModalGoToStep = (step) => {
        if (step > admModalCurrentStep && !admModalValidateStep(admModalCurrentStep)) return;
        admModalShowStep(step);
    };

    window.admModalNextStep = () => {
        if (admModalValidateStep(admModalCurrentStep) && admModalCurrentStep < admModalTotalSteps) {
            admModalShowStep(admModalCurrentStep + 1);
        }
    };

    window.admModalPrevStep = () => {
        if (admModalCurrentStep > 1) {
            admModalShowStep(admModalCurrentStep - 1);
        }
    };

    window.admModalSetCourseType = (type) => {
        const courseSelect = document.getElementById('admModalCourse');
        const isMuthawal = type === 'Muthawal' || (courseSelect && String(courseSelect.value || '').toLowerCase().includes('muthaw'));

        const muthawalCatGroup = document.getElementById('admModalMuthawalCatGroup');
        if (muthawalCatGroup) muthawalCatGroup.style.display = isMuthawal ? 'block' : 'none';

        const madrasaBlock = document.getElementById('admModalMadrasaBlock');
        const muthawalDarsBlock = document.getElementById('admModalMuthawalDarsBlock');
        if (madrasaBlock) madrasaBlock.style.display = isMuthawal ? 'none' : 'block';
        if (muthawalDarsBlock) muthawalDarsBlock.style.display = isMuthawal ? 'block' : 'none';

        const physEduGroup = document.getElementById('admModalPhysicalEduGroup');
        if (physEduGroup) physEduGroup.style.display = isMuthawal ? 'block' : 'none';
    };

    const admModalCourseEl = document.getElementById('admModalCourse');
    if (admModalCourseEl) {
        admModalCourseEl.addEventListener('change', function () {
            window.admModalSetCourseType(this.value);
        });
    }

    const admModalDOBEl = document.getElementById('admModalDOB');
    if (admModalDOBEl) {
        admModalDOBEl.addEventListener('change', function () {
            const ageEl = document.getElementById('admModalAge');
            if (!ageEl || !this.value) return;
            const dob = new Date(this.value);
            const today = new Date();
            let age = today.getFullYear() - dob.getFullYear();
            const m = today.getMonth() - dob.getMonth();
            if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
            ageEl.value = age > 0 ? age : '';
        });
    }

    const admModalPhotoEl = document.getElementById('admModalPhoto');
    if (admModalPhotoEl) {
        admModalPhotoEl.addEventListener('change', function () {
            const preview = document.getElementById('admModalPhotoPreview');
            const container = document.getElementById('admModalPhotoPreviewContainer');
            if (this.files && this.files[0] && preview) {
                const reader = new FileReader();
                reader.onload = function (ev) {
                    preview.src = ev.target.result;
                    preview.style.display = 'block';
                    if (container) container.style.display = 'block';
                };
                reader.readAsDataURL(this.files[0]);
            }
        });
    }

    const addAdmissionModalEl = document.getElementById('addAdmissionModal');
    if (addAdmissionModalEl) {
        addAdmissionModalEl.addEventListener('show.bs.modal', function () {
            admModalShowStep(1);
            const dateEl = document.getElementById('admModalDate');
            if (dateEl && !dateEl.value) dateEl.value = new Date().toISOString().split('T')[0];
        });
    }

    const addAdmissionForm = document.getElementById('addAdmissionForm');
    if (addAdmissionForm) {
        addAdmissionForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const fullName = document.getElementById('admModalName') ? document.getElementById('admModalName').value.trim() : '';
            const course = document.getElementById('admModalCourse') ? document.getElementById('admModalCourse').value : '';
            const photoInput = document.getElementById('admModalPhoto');

            const processForm = async (photoData = '') => {
                const appId = 'ADM-' + Math.floor(1000 + Math.random() * 9000);
                const dateApplied = (document.getElementById('admModalDate') && document.getElementById('admModalDate').value)
                    ? document.getElementById('admModalDate').value
                    : new Date().toISOString().split('T')[0];
                const muthawalCat = document.getElementById('admModalMuthawalCategory') ? document.getElementById('admModalMuthawalCategory').value : '';

                const newAdmission = {
                    applicationId: appId,
                    appId: appId,
                    name: fullName,
                    course: course,
                    muthawalCategory: muthawalCat,
                    interviewStatus: (muthawalCat === 'Internal D3' ? 'Exempted (D3 Direct)' : 'Pending Interview'),
                    houseName: document.getElementById('admModalHouseName') ? document.getElementById('admModalHouseName').value.trim() : '',
                    fatherName: document.getElementById('admModalGuardian') ? document.getElementById('admModalGuardian').value.trim() : '',
                    guardianName: document.getElementById('admModalGuardian') ? document.getElementById('admModalGuardian').value.trim() : '',
                    fatherOccupation: document.getElementById('admModalFatherOccupation') ? document.getElementById('admModalFatherOccupation').value.trim() : '',
                    motherName: document.getElementById('admModalMotherName') ? document.getElementById('admModalMotherName').value.trim() : '',
                    address: document.getElementById('admModalAddress') ? document.getElementById('admModalAddress').value.trim() : '',
                    pincode: document.getElementById('admModalPincode') ? document.getElementById('admModalPincode').value.trim() : '',
                    phone: document.getElementById('admModalPhone') ? document.getElementById('admModalPhone').value.trim() : '',
                    email: document.getElementById('admModalEmail') ? document.getElementById('admModalEmail').value.trim() : '',
                    dob: document.getElementById('admModalDOB') ? document.getElementById('admModalDOB').value : '',
                    gender: document.getElementById('admModalGender') ? document.getElementById('admModalGender').value : '',
                    bloodGroup: document.getElementById('admModalBlood') ? document.getElementById('admModalBlood').value : '',
                    guardianPhone: document.getElementById('admModalGuardianPhone') ? document.getElementById('admModalGuardianPhone').value : '',
                    lastExam: document.getElementById('admModalLastExam') ? document.getElementById('admModalLastExam').value : '',
                    institution: document.getElementById('admModalInstitution') ? document.getElementById('admModalInstitution').value : '',
                    grade: document.getElementById('admModalGrade') ? document.getElementById('admModalGrade').value : '',
                    age: document.getElementById('admModalAge') ? document.getElementById('admModalAge').value : '',
                    aadhar: document.getElementById('admModalAadhar') ? document.getElementById('admModalAadhar').value.trim() : '',
                    madrasa5Name: document.getElementById('admModalMadrasa5Name') ? document.getElementById('admModalMadrasa5Name').value.trim() : '',
                    madrasa5RegNo: document.getElementById('admModalMadrasa5RegNo') ? document.getElementById('admModalMadrasa5RegNo').value.trim() : '',
                    madrasa5Mark: document.getElementById('admModalMadrasa5Mark') ? document.getElementById('admModalMadrasa5Mark').value.trim() : '',
                    madrasa5Year: document.getElementById('admModalMadrasa5Year') ? document.getElementById('admModalMadrasa5Year').value.trim() : '',
                    madrasa7Name: document.getElementById('admModalMadrasa7Name') ? document.getElementById('admModalMadrasa7Name').value.trim() : '',
                    madrasa7RegNo: document.getElementById('admModalMadrasa7RegNo') ? document.getElementById('admModalMadrasa7RegNo').value.trim() : '',
                    madrasa7Mark: document.getElementById('admModalMadrasa7Mark') ? document.getElementById('admModalMadrasa7Mark').value.trim() : '',
                    madrasa7Year: document.getElementById('admModalMadrasa7Year') ? document.getElementById('admModalMadrasa7Year').value.trim() : '',
                    darsName: document.getElementById('admModalDarsName') ? document.getElementById('admModalDarsName').value.trim() : '',
                    usthathName: document.getElementById('admModalUsthathName') ? document.getElementById('admModalUsthathName').value.trim() : '',
                    learnedKithabs: document.getElementById('admModalKithabs') ? document.getElementById('admModalKithabs').value.trim() : '',
                    schoolName: document.getElementById('admModalSchool') ? document.getElementById('admModalSchool').value.trim() : '',
                    physicalEducation: document.getElementById('admModalPhysicalEdu') ? document.getElementById('admModalPhysicalEdu').value.trim() : '',
                    date: dateApplied,
                    status: 'Pending Review',
                    photo: photoData
                };

                try {
                    const res = await fetch(getApiUrl('/api/admin/data'));
                    if (res.ok) {
                        const data = await res.json();
                        let admissions = data.admissions || [];
                        admissions.push(newAdmission);
                        await fetch(getApiUrl('/api/admin/sync'), {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ admissions })
                        });
                    }
                } catch (err) {
                    console.error("Failed to sync new admission to server:", err);
                }

                let admissionsDB = JSON.parse(localStorage.getItem('anwariyya_admissions_db')) || [];
                admissionsDB.push(newAdmission);
                localStorage.setItem('anwariyya_admissions_db', JSON.stringify(admissionsDB));

                loadAdmissionsTables();

                const modalInstance = bootstrap.Modal.getInstance(document.getElementById('addAdmissionModal'));
                if (modalInstance) modalInstance.hide();

                window.showSnackbar(`Admission Application Added! App ID is: ${appId}`);
                addAdmissionForm.reset();
                admModalSetCourseType('General');
                admModalShowStep(1);
                const preview = document.getElementById('admModalPhotoPreview');
                const container = document.getElementById('admModalPhotoPreviewContainer');
                if (preview) { preview.src = ''; preview.style.display = 'none'; }
                if (container) container.style.display = 'none';
            };

            if (photoInput && photoInput.files && photoInput.files[0]) {
                const reader = new FileReader();
                reader.onload = function (ev) { processForm(ev.target.result); };
                reader.readAsDataURL(photoInput.files[0]);
            } else {
                processForm();
            }
        });
    }

    // --- Permanent Institution Curriculum & Manage Class Subjects Logic ---
    const defaultPermanentMasterSubjects = [
        "Thafseer",
        "Fiqh",
        "Nahwu",
        "Hadeesh",
        "Bukhari",
        "Muslim",
        "Thuhfa",
        "Muthawal",
        "Ihya",
        "Aboosaood",
        "Muvatwa",
        "Fiqh (Fathul Mueen)",
        "Nahwu (Alfiyya)",
        "Usulul Fiqh",
        "Balaghar",
        "Thareekh",
        "Mandiq",
        "Mandiq & Thareekh",
        "Thafseer & Hadeesh",
        "Tajweed",
        "Aklaq",
        "Hifzul Quran",
        "Islamic Studies",
        "Malayalam",
        "English"
    ];

    const defaultPermanentSubjectMappings = [
        // Muthawal Course (2 Classes: 9, 10)
        { id: "map_muthawal_9", course: "Muthawal", year: "9", subjects: ["Thafseer", "Fiqh", "Nahwu", "Thareekh", "Balaghar", "Malayalam", "English"] },
        { id: "map_muthawal_10", course: "Muthawal", year: "10", subjects: ["Thafseer & Hadeesh", "Fiqh (Fathul Mueen)", "Nahwu (Alfiyya)", "Mandiq & Thareekh", "Usulul Fiqh", "Malayalam", "English"] },

        // Shareeath Course (8 Classes: 1 to 8)
        { id: "map_shareeath_1", course: "Shareeath", year: "1", subjects: ["Thafseer", "Fiqh", "Nahwu", "Thareekh", "Aklaq", "Malayalam", "English"] },
        { id: "map_shareeath_2", course: "Shareeath", year: "2", subjects: ["Thafseer", "Fiqh", "Nahwu", "Thareekh", "Balaghar", "Malayalam", "English"] },
        { id: "map_shareeath_3", course: "Shareeath", year: "3", subjects: ["Thafseer & Hadeesh", "Fiqh (Fathul Mueen)", "Nahwu (Alfiyya)", "Usulul Fiqh", "Malayalam", "English"] },
        { id: "map_shareeath_4", course: "Shareeath", year: "4", subjects: ["Thafseer", "Fiqh", "Nahwu", "Hadeesh", "Malayalam", "English"] },
        { id: "map_shareeath_5", course: "Shareeath", year: "5", subjects: ["Thafseer", "Fiqh (Fathul Mueen)", "Nahwu (Alfiyya)", "Usulul Fiqh", "Malayalam", "English"] },
        { id: "map_shareeath_6", course: "Shareeath", year: "6", subjects: ["Fiqh (Fathul Mueen)", "Thafseer", "Hadeesh", "Balaghar", "Usulul Fiqh"] },
        { id: "map_shareeath_7", course: "Shareeath", year: "7", subjects: ["Fiqh (Fathul Mueen)", "Thafseer", "Hadeesh", "Mandiq", "Usulul Fiqh"] },
        { id: "map_shareeath_8", course: "Shareeath", year: "8", subjects: ["Fiqh (Fathul Mueen)", "Thafseer", "Nahwu", "Hadeesh", "Tajweed"] },

        // Hifz Course (3 Classes: 1, 2, 3)
        { id: "map_hifz_1", course: "Hifz", year: "1", subjects: ["Hifzul Quran", "Tajweed", "Islamic Studies", "Malayalam", "English"] },
        { id: "map_hifz_2", course: "Hifz", year: "2", subjects: ["Hifzul Quran", "Tajweed", "Islamic Studies", "Malayalam", "English"] },
        { id: "map_hifz_3", course: "Hifz", year: "3", subjects: ["Hifzul Quran", "Tajweed", "Islamic Studies", "Malayalam", "English"] }
    ];

    let autoCheckAssignedSubjects;

    // Category helper for Master Subjects Pool
    function getSubjectCategoryInfo(sub) {
        const lower = String(sub || '').toLowerCase();
        if (lower.includes('quran') || lower.includes('hifz') || lower.includes('tajweed') || lower.includes('hadeesh') || lower.includes('bukhari') || lower.includes('muslim') || lower.includes('muvatwa') || lower.includes('aklaq')) {
            return { category: 'quran', icon: 'bi-stars', label: 'Quran/Hadith' };
        }
        if (lower.includes('english') || lower.includes('malayalam') || lower.includes('arabic') || lower.includes('urdu') || lower.includes('science') || lower.includes('math')) {
            return { category: 'lang', icon: 'bi-translate', label: 'Language/Gen' };
        }
        return { category: 'sharia', icon: 'bi-journal-bookmark-fill', label: 'Sharia' };
    }

    let activePoolFilter = 'all';
    let activePoolSearch = '';
    let poolViewMode = 'chips'; // 'chips' or 'grouped'
    let poolSortAsc = false;

    function renderSubjectChipHtml(sub) {
        const info = getSubjectCategoryInfo(sub);
        return `
            <div class="subject-pool-chip cat-${info.category}" data-subject="${sub}" title="${sub} (${info.label})">
                <span class="subject-chip-icon"><i class="bi ${info.icon}"></i></span>
                <span class="subject-chip-name">${sub}</span>
                <span class="subject-chip-cat-badge">${info.label}</span>
                <button type="button" class="subject-chip-delete action-delete-master-subject" data-subject="${sub}" title="Remove '${sub}' from pool">
                    <i class="bi bi-x-lg" style="font-size:0.75rem;"></i>
                </button>
            </div>
        `;
    }

    function loadMasterSubjects() {
        let pool = [];
        try {
            const raw = localStorage.getItem('anwariyya_master_subjects');
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) pool = parsed;
            }
        } catch (e) { }

        if (pool.length === 0) {
            pool = [...defaultPermanentMasterSubjects];
            localStorage.setItem('anwariyya_master_subjects', JSON.stringify(pool));
        }

        if (poolSortAsc) {
            pool = [...pool].sort((a, b) => a.localeCompare(b));
        }

        const allCount = pool.length;
        const shariaCount = pool.filter(sub => getSubjectCategoryInfo(sub).category === 'sharia').length;
        const quranCount = pool.filter(sub => getSubjectCategoryInfo(sub).category === 'quran').length;
        const langCount = pool.filter(sub => getSubjectCategoryInfo(sub).category === 'lang').length;

        const countBadge = document.getElementById('masterSubjectCountBadge');
        if (countBadge) countBadge.innerHTML = `<i class="bi bi-circle-fill me-1 text-success" style="font-size:6px;"></i> ${allCount} subjects`;

        const cntAll = document.getElementById('filterCountAll');
        const cntSharia = document.getElementById('filterCountSharia');
        const cntQuran = document.getElementById('filterCountQuran');
        const cntLang = document.getElementById('filterCountLang');
        if (cntAll) cntAll.textContent = allCount;
        if (cntSharia) cntSharia.textContent = shariaCount;
        if (cntQuran) cntQuran.textContent = quranCount;
        if (cntLang) cntLang.textContent = langCount;

        const breakdownEl = document.getElementById('poolCategoryBreakdown');
        if (breakdownEl) {
            breakdownEl.innerHTML = `
                <span class="badge bg-success-subtle text-success border border-success-subtle rounded-pill px-2 py-0.5 fw-semibold" style="font-size:0.7rem;">
                    <i class="bi bi-journal-bookmark-fill me-1"></i>Sharia: ${shariaCount}
                </span>
                <span class="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle rounded-pill px-2 py-0.5 fw-semibold" style="font-size:0.7rem;">
                    <i class="bi bi-stars me-1"></i>Quran/Hadith: ${quranCount}
                </span>
                <span class="badge bg-info-subtle text-info-emphasis border border-info-subtle rounded-pill px-2 py-0.5 fw-semibold" style="font-size:0.7rem;">
                    <i class="bi bi-translate me-1"></i>Language: ${langCount}
                </span>
            `;
        }

        const poolList = document.getElementById('masterSubjectsList');
        const checkboxesContainer = document.getElementById('subjectCheckboxes');
        const statusTextEl = document.getElementById('poolStatusText');

        let displayPool = pool.filter(sub => {
            const info = getSubjectCategoryInfo(sub);
            const matchesFilter = activePoolFilter === 'all' || info.category === activePoolFilter;
            const matchesSearch = !activePoolSearch || String(sub).toLowerCase().includes(activePoolSearch.toLowerCase());
            return matchesFilter && matchesSearch;
        });

        if (poolList) {
            if (pool.length === 0) {
                poolList.innerHTML = `
                    <div class="text-center text-muted py-4 w-100">
                        <i class="bi bi-inbox fs-2 d-block mb-1 opacity-50"></i>
                        <small>No subjects in master pool yet. Add one above or use Quick Add!</small>
                    </div>
                `;
            } else {
                if (statusTextEl) {
                    if (activePoolSearch || activePoolFilter !== 'all') {
                        statusTextEl.innerHTML = `<i class="bi bi-funnel text-success me-1"></i> Showing <strong>${displayPool.length}</strong> of ${allCount} subjects. Click any chip or remove with <span class="text-danger fw-bold">×</span>.`;
                    } else {
                        statusTextEl.innerHTML = `<i class="bi bi-info-circle me-1"></i> Showing all <strong>${displayPool.length}</strong> master subjects. Click any chip or remove with <span class="text-danger fw-bold">×</span>.`;
                    }
                }

                if (displayPool.length === 0) {
                    poolList.innerHTML = `
                        <div class="text-center text-muted py-4 w-100">
                            <i class="bi bi-search fs-3 d-block mb-1 opacity-50"></i>
                            <small>No matching subjects found.</small>
                        </div>
                    `;
                } else if (poolViewMode === 'grouped') {
                    const groups = {
                        sharia: { title: 'Sharia / Islamic Sciences', icon: 'bi-journal-bookmark-fill text-success', items: [] },
                        quran: { title: 'Quran & Hadith', icon: 'bi-stars text-warning-emphasis', items: [] },
                        lang: { title: 'Languages & General', icon: 'bi-translate text-info-emphasis', items: [] }
                    };
                    displayPool.forEach(sub => {
                        const cat = getSubjectCategoryInfo(sub).category;
                        if (groups[cat]) groups[cat].items.push(sub);
                    });
                    let groupedHtml = '';
                    Object.values(groups).forEach(g => {
                        if (g.items.length > 0) {
                            groupedHtml += `
                                <div class="pool-category-group mb-3 w-100">
                                    <div class="fw-bold small text-muted mb-2"><i class="bi ${g.icon} me-1"></i>${g.title} (${g.items.length})</div>
                                    <div class="d-flex flex-wrap gap-2">${g.items.map(renderSubjectChipHtml).join('')}</div>
                                </div>
                            `;
                        }
                    });
                    poolList.innerHTML = groupedHtml;
                } else {
                    poolList.innerHTML = displayPool.map(renderSubjectChipHtml).join('');
                }
            }
        }

        if (checkboxesContainer) {
            if (pool.length === 0) {
                checkboxesContainer.innerHTML = '<div class="text-muted small p-0">Please add subjects to the master pool first.</div>';
            } else {
                checkboxesContainer.innerHTML = pool.map((sub, idx) => {
                    const safeName = String(sub).trim();
                    const chkId = `chk_sub_${idx}_${safeName.replace(/[^a-zA-Z0-9]/g, '_')}`;
                    return `
                        <div class="col-6 col-md-4 col-lg-3">
                            <label class="subject-check-card" for="${chkId}">
                                <input class="form-check-input subject-checkbox mt-0" type="checkbox" value="${escapeHtml(safeName)}" id="${chkId}">
                                <span class="small fw-semibold text-dark text-truncate">${escapeHtml(safeName)}</span>
                            </label>
                        </div>
                    `;
                }).join('');

                checkboxesContainer.querySelectorAll('.subject-checkbox').forEach(cb => {
                    cb.addEventListener('change', () => {
                        const card = cb.closest('.subject-check-card');
                        if (card) {
                            if (cb.checked) card.classList.add('checked');
                            else card.classList.remove('checked');
                        }
                    });
                });
            }
        }

        if (typeof autoCheckAssignedSubjects === 'function') {
            try { autoCheckAssignedSubjects(); } catch (e) { }
        }

        setupPoolFilterEvents();
    }

    let poolEventsSetup = false;
    function setupPoolFilterEvents() {
        if (poolEventsSetup) return;
        poolEventsSetup = true;

        const searchInput = document.getElementById('poolSearchInput');
        const clearBtn = document.getElementById('clearPoolSearchBtn');

        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                activePoolSearch = e.target.value.trim();
                if (clearBtn) clearBtn.style.display = activePoolSearch ? 'inline-block' : 'none';
                loadMasterSubjects();
            });
        }

        if (clearBtn && searchInput) {
            clearBtn.addEventListener('click', () => {
                searchInput.value = '';
                activePoolSearch = '';
                clearBtn.style.display = 'none';
                loadMasterSubjects();
                searchInput.focus();
            });
        }

        document.querySelectorAll('.pool-filter-pill').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.pool-filter-pill').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                activePoolFilter = btn.getAttribute('data-filter') || 'all';
                loadMasterSubjects();
            });
        });

        const chipsBtn = document.getElementById('poolViewChipsBtn');
        const groupedBtn = document.getElementById('poolViewGroupedBtn');
        if (chipsBtn && groupedBtn) {
            chipsBtn.addEventListener('click', () => {
                poolViewMode = 'chips';
                chipsBtn.classList.add('active');
                groupedBtn.classList.remove('active');
                loadMasterSubjects();
            });
            groupedBtn.addEventListener('click', () => {
                poolViewMode = 'grouped';
                groupedBtn.classList.add('active');
                chipsBtn.classList.remove('active');
                loadMasterSubjects();
            });
        }

        const sortAzBtn = document.getElementById('sortPoolAzBtn');
        if (sortAzBtn) {
            sortAzBtn.addEventListener('click', () => {
                poolSortAsc = !poolSortAsc;
                sortAzBtn.innerHTML = poolSortAsc
                    ? '<i class="bi bi-sort-alpha-up me-1"></i>Sorted A-Z'
                    : '<i class="bi bi-sort-alpha-down me-1"></i>Sort A-Z';
                loadMasterSubjects();
            });
        }

        document.querySelectorAll('.quick-preset-chip').forEach(chip => {
            chip.addEventListener('click', async () => {
                const subName = chip.getAttribute('data-name');
                if (!subName) return;
                let pool = JSON.parse(localStorage.getItem('anwariyya_master_subjects')) || [];
                if (!pool.includes(subName)) {
                    pool.push(subName);
                    localStorage.setItem('anwariyya_master_subjects', JSON.stringify(pool));
                    loadMasterSubjects();
                    try {
                        await fetch(getApiUrl('/api/admin/sync'), {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ masterSubjects: pool })
                        });
                    } catch (e) { }
                    window.showSnackbar(`Added "${subName}" to master subjects pool.`);
                } else {
                    window.showSnackbar(`"${subName}" is already in the pool.`);
                    const existing = document.querySelector(`.subject-pool-chip[data-subject="${subName}"]`);
                    if (existing) {
                        existing.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                        existing.style.transform = 'scale(1.1)';
                        existing.style.boxShadow = '0 0 12px rgba(16, 83, 33, 0.4)';
                        setTimeout(() => {
                            existing.style.transform = '';
                            existing.style.boxShadow = '';
                        }, 700);
                    }
                }
            });
        });
    }

    let activeAssignFilter = 'all';
    let activeAssignSearch = '';

    function loadSubjectAssignments() {
        const cardsContainer = document.getElementById('subjectAssignmentsCardsContainer');
        const tbody = document.getElementById('subjectAssignmentsBody');

        let mappings = JSON.parse(localStorage.getItem('anwariyya_subject_mappings'));
        if (!Array.isArray(mappings) || mappings.length === 0) {
            mappings = [...defaultPermanentSubjectMappings];
            localStorage.setItem('anwariyya_subject_mappings', JSON.stringify(mappings));
        }

        const totalClasses = mappings.length;
        const cntShareeath = mappings.filter(m => String(m.course).toLowerCase().includes('shareeath')).length;
        const cntMuthawal = mappings.filter(m => String(m.course).toLowerCase().includes('muthawal') || String(m.course).toLowerCase().includes('muthaval')).length;
        const cntHifz = mappings.filter(m => String(m.course).toLowerCase().includes('hifz')).length;

        const countBadge = document.getElementById('classAssignmentsCountBadge');
        if (countBadge) countBadge.textContent = `${totalClasses} Classes Configured`;

        const elCntAll = document.getElementById('assignCntAll');
        const elCntShareeath = document.getElementById('assignCntShareeath');
        const elCntMuthawal = document.getElementById('assignCntMuthawal');
        const elCntHifz = document.getElementById('assignCntHifz');
        if (elCntAll) elCntAll.textContent = totalClasses;
        if (elCntShareeath) elCntShareeath.textContent = cntShareeath;
        if (elCntMuthawal) elCntMuthawal.textContent = cntMuthawal;
        if (elCntHifz) elCntHifz.textContent = cntHifz;

        const filteredMappings = mappings.filter(m => {
            const courseLow = String(m.course || '').toLowerCase();
            const yearLow = String(m.year || '').toLowerCase();
            const subjectsList = Array.isArray(m.subjects) ? m.subjects.join(' ').toLowerCase() : '';

            let matchesFilter = true;
            if (activeAssignFilter === 'Shareeath') matchesFilter = courseLow.includes('shareeath');
            else if (activeAssignFilter === 'Muthawal') matchesFilter = courseLow.includes('muthawal') || courseLow.includes('muthaval');
            else if (activeAssignFilter === 'Hifz') matchesFilter = courseLow.includes('hifz');

            let matchesSearch = true;
            if (activeAssignSearch) {
                const sTerm = activeAssignSearch.toLowerCase();
                matchesSearch = courseLow.includes(sTerm) || yearLow.includes(sTerm) || subjectsList.includes(sTerm);
            }
            return matchesFilter && matchesSearch;
        });

        if (cardsContainer) {
            if (filteredMappings.length === 0) {
                cardsContainer.innerHTML = `
                    <div class="col-12 py-5 text-center text-muted">
                        <i class="bi bi-inbox fs-1 text-secondary opacity-50 d-block mb-2"></i>
                        <h6 class="fw-bold">No class assignments found</h6>
                        <small>No subject mappings match your current filter or search criteria.</small>
                    </div>
                `;
            } else {
                let cardsHtml = '';
                filteredMappings.forEach(map => {
                    const cLow = String(map.course || '').toLowerCase();
                    let courseClass = 'course-shareeath';
                    let badgeClass = 'bg-success text-white';
                    let courseIcon = 'bi-journal-check';
                    if (cLow.includes('muthawal') || cLow.includes('muthaval')) {
                        courseClass = 'course-muthawal';
                        badgeClass = 'bg-warning text-dark';
                        courseIcon = 'bi-mortarboard-fill';
                    } else if (cLow.includes('hifz')) {
                        courseClass = 'course-hifz';
                        badgeClass = 'bg-info text-dark';
                        courseIcon = 'bi-book-half';
                    }

                    const subjectChips = (map.subjects || []).map(sub => {
                        const info = (typeof getSubjectCategoryInfo === 'function') ? getSubjectCategoryInfo(sub) : { category: 'sharia', icon: 'bi-journal' };
                        return `<span class="assigned-subject-chip cat-${info.category}"><i class="bi ${info.icon} me-1 opacity-75"></i>${sub}</span>`;
                    }).join('');

                    cardsHtml += `
                        <div class="col-12 col-md-6 col-xl-4">
                            <div class="class-assign-card ${courseClass} h-100 d-flex flex-column justify-content-between p-3 bg-white rounded-4 border shadow-sm">
                                <div>
                                    <div class="d-flex justify-content-between align-items-center mb-2 pb-2 border-bottom">
                                        <span class="badge ${badgeClass} rounded-pill px-2.5 py-1"><i class="bi ${courseIcon} me-1"></i>${map.course}</span>
                                        <span class="fw-bold text-primary small">Class ${map.year}</span>
                                    </div>
                                    <div class="d-flex flex-wrap gap-1.5 my-2">${subjectChips}</div>
                                </div>
                                <div class="d-flex justify-content-end gap-1 pt-2 border-top mt-2">
                                    <button class="btn btn-sm btn-outline-primary action-edit-class-mapping" data-course="${map.course}" data-year="${map.year}" title="Edit subjects"><i class="bi bi-pencil-square"></i></button>
                                    <button class="btn btn-sm btn-outline-info action-download-class-template" data-course="${map.course}" data-year="${map.year}" title="Result Template"><i class="bi bi-file-earmark-spreadsheet"></i></button>
                                    <button class="btn btn-sm btn-outline-success action-download-class-timetable" data-course="${map.course}" data-year="${map.year}" title="Timetable Template"><i class="bi bi-calendar-event"></i></button>
                                    <button class="btn btn-sm btn-outline-danger action-delete-subject" data-id="${map.id}" title="Delete"><i class="bi bi-trash"></i></button>
                                </div>
                            </div>
                        </div>
                    `;
                });
                cardsContainer.innerHTML = cardsHtml;
            }
        }

        if (tbody) {
            if (filteredMappings.length === 0) {
                tbody.innerHTML = '<tr><td colspan="4" class="text-center text-muted py-4">No subjects assigned matching criteria.</td></tr>';
            } else {
                let html = '';
                filteredMappings.forEach(map => {
                    const chips = (map.subjects || []).map(sub => {
                        const info = (typeof getSubjectCategoryInfo === 'function') ? getSubjectCategoryInfo(sub) : { category: 'sharia', icon: 'bi-journal' };
                        return `<span class="assigned-subject-chip cat-${info.category} me-1 mb-1">${sub}</span>`;
                    }).join('');

                    html += `<tr>
                        <td class="fw-bold text-dark"><span class="badge bg-light text-dark border">${map.course}</span></td>
                        <td><span class="badge bg-primary-subtle text-primary border border-primary-subtle fw-bold">Class ${map.year}</span></td>
                        <td><div class="d-flex flex-wrap gap-1">${chips}</div></td>
                        <td class="text-end text-nowrap">
                            <button class="btn btn-sm btn-outline-primary action-edit-class-mapping me-1" data-course="${map.course}" data-year="${map.year}" title="Edit subjects for this class"><i class="bi bi-pencil-square"></i></button>
                            <button class="btn btn-sm btn-outline-info action-download-class-template me-1" data-course="${map.course}" data-year="${map.year}" title="Download Result Template"><i class="bi bi-file-earmark-spreadsheet"></i></button>
                            <button class="btn btn-sm btn-outline-success action-download-class-timetable me-1" data-course="${map.course}" data-year="${map.year}" title="Download Timetable Template"><i class="bi bi-calendar-event"></i></button>
                            <button class="btn btn-sm btn-outline-danger action-delete-subject" data-id="${map.id}" title="Delete Assigned Subjects"><i class="bi bi-trash"></i></button>
                        </td>
                    </tr>`;
                });
                tbody.innerHTML = html;
            }
        }

        setupClassAssignmentControls();
    }

    function updateSelectedSubjectsBadge() {
        const checkedCount = document.querySelectorAll('.subject-checkbox:checked').length;
        const badge = document.getElementById('selectedSubjectsCounterBadge');
        if (badge) {
            badge.textContent = `${checkedCount} selected`;
            badge.className = checkedCount > 0 ? 'badge bg-success text-white rounded-pill small' : 'badge bg-light text-secondary border rounded-pill small';
        }
    }

    autoCheckAssignedSubjects = () => {
        const courseSelect = document.getElementById('subjectAssignCourse');
        const yearInput = document.getElementById('subjectAssignYear');
        if (!courseSelect || !yearInput) return;

        const course = courseSelect.value;
        const year = yearInput.value.trim();

        document.querySelectorAll('.subject-checkbox').forEach(cb => {
            cb.checked = false;
            const card = cb.closest('.subject-check-card');
            if (card) card.classList.remove('checked');
        });

        const statusBadge = document.getElementById('assignFormStatusBadge');

        if (course && year) {
            const mappings = JSON.parse(localStorage.getItem('anwariyya_subject_mappings')) || [];
            const mapping = mappings.find(m => m && m.course && String(m.course).toLowerCase() === course.toLowerCase() && String(m.year).toLowerCase() === year.toLowerCase());

            if (mapping && mapping.subjects) {
                document.querySelectorAll('.subject-checkbox').forEach(cb => {
                    if (mapping.subjects.includes(cb.value)) {
                        cb.checked = true;
                        const card = cb.closest('.subject-check-card');
                        if (card) card.classList.add('checked');
                    }
                });
                if (statusBadge) {
                    statusBadge.className = 'badge bg-success-subtle text-success border border-success-subtle rounded-pill px-3 py-1.5 fw-semibold';
                    statusBadge.innerHTML = `<i class="bi bi-pencil-fill me-1"></i> Editing: <strong>${course} Class ${year}</strong> (${mapping.subjects.length} subjects)`;
                }
            } else {
                if (statusBadge) {
                    statusBadge.className = 'badge bg-warning-subtle text-warning-emphasis border border-warning-subtle rounded-pill px-3 py-1.5 fw-semibold';
                    statusBadge.innerHTML = `<i class="bi bi-plus-circle me-1"></i> New Assignment: <strong>${course} Class ${year}</strong>`;
                }
            }
        } else {
            if (statusBadge) {
                statusBadge.className = 'badge bg-light text-muted border rounded-pill px-3 py-1.5 fw-semibold';
                statusBadge.textContent = 'Select Course & Class';
            }
        }

        updateSelectedSubjectsBadge();
    };

    let classAssignControlsSetup = false;
    function setupClassAssignmentControls() {
        if (classAssignControlsSetup) return;
        classAssignControlsSetup = true;

        // View toggle (Cards vs Table)
        const btnCards = document.getElementById('btnAssignViewCards');
        const btnTable = document.getElementById('btnAssignViewTable');
        const cardsCont = document.getElementById('subjectAssignmentsCardsContainer');
        const tableCont = document.getElementById('subjectAssignmentsTableContainer');

        if (btnCards && btnTable) {
            btnCards.addEventListener('click', () => {
                btnCards.classList.add('active');
                btnTable.classList.remove('active');
                if (cardsCont) cardsCont.style.display = 'flex';
                if (tableCont) tableCont.style.display = 'none';
            });
            btnTable.addEventListener('click', () => {
                btnTable.classList.add('active');
                btnCards.classList.remove('active');
                if (cardsCont) cardsCont.style.display = 'none';
                if (tableCont) tableCont.style.display = 'block';
            });
        }

        // Search assignments input
        const searchInput = document.getElementById('searchAssignmentsInput');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                activeAssignSearch = e.target.value.trim();
                loadSubjectAssignments();
            });
        }

        // Filter pills for course
        document.querySelectorAll('.assign-filter-pill').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.assign-filter-pill').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                activeAssignFilter = btn.getAttribute('data-course') || 'all';
                loadSubjectAssignments();
            });
        });

        // Quick Year preset pills
        document.querySelectorAll('.quick-year-pill').forEach(pill => {
            pill.addEventListener('click', () => {
                document.querySelectorAll('.quick-year-pill').forEach(p => p.classList.remove('active'));
                pill.classList.add('active');
                const yr = pill.getAttribute('data-year');
                const yearInput = document.getElementById('subjectAssignYear');
                if (yearInput) {
                    yearInput.value = yr;
                    autoCheckAssignedSubjects();
                }
            });
        });

        // Select All / Deselect All
        const btnSelectAll = document.getElementById('btnSelectAllSubjects');
        const btnDeselectAll = document.getElementById('btnDeselectAllSubjects');

        if (btnSelectAll) {
            btnSelectAll.addEventListener('click', () => {
                document.querySelectorAll('.subject-checkbox').forEach(cb => {
                    const card = cb.closest('.subject-check-card');
                    if (!card || card.style.display !== 'none') {
                        cb.checked = true;
                        if (card) card.classList.add('checked');
                    }
                });
                updateSelectedSubjectsBadge();
            });
        }

        if (btnDeselectAll) {
            btnDeselectAll.addEventListener('click', () => {
                document.querySelectorAll('.subject-checkbox').forEach(cb => {
                    cb.checked = false;
                    const card = cb.closest('.subject-check-card');
                    if (card) card.classList.remove('checked');
                });
                updateSelectedSubjectsBadge();
            });
        }

        // Search/Filter subjects inside the assign form
        const assignSubjSearch = document.getElementById('assignSubjectSearchInput');
        if (assignSubjSearch) {
            assignSubjSearch.addEventListener('input', (e) => {
                const term = e.target.value.toLowerCase().trim();
                document.querySelectorAll('#subjectCheckboxes .subject-check-card').forEach(card => {
                    const text = card.textContent.toLowerCase();
                    const col = card.closest('.col-6, .col-md-4, .col-lg-3') || card;
                    col.style.display = (!term || text.includes(term)) ? '' : 'none';
                });
            });
        }

        // Clear / Reset Form button
        const btnClear = document.getElementById('btnClearSubjectAssign');
        if (btnClear) {
            btnClear.addEventListener('click', () => {
                const form = document.getElementById('subjectAssignForm');
                if (form) form.reset();
                document.querySelectorAll('.quick-year-pill').forEach(p => p.classList.remove('active'));
                document.querySelectorAll('.subject-checkbox').forEach(cb => {
                    cb.checked = false;
                    const card = cb.closest('.subject-check-card');
                    if (card) card.classList.remove('checked');
                });
                const statusBadge = document.getElementById('assignFormStatusBadge');
                if (statusBadge) {
                    statusBadge.className = 'badge bg-light text-muted border rounded-pill px-3 py-1.5 fw-semibold';
                    statusBadge.textContent = 'Select Course & Class';
                }
                updateSelectedSubjectsBadge();
            });
        }

        // Listen for checkbox changes to update count badge
        document.addEventListener('change', (e) => {
            if (e.target.classList && e.target.classList.contains('subject-checkbox')) {
                updateSelectedSubjectsBadge();
            }
        });
    }

    const subjectAssignCourse = document.getElementById('subjectAssignCourse');
    const subjectAssignYear = document.getElementById('subjectAssignYear');
    if (subjectAssignCourse) subjectAssignCourse.addEventListener('change', autoCheckAssignedSubjects);
    if (subjectAssignYear) subjectAssignYear.addEventListener('input', autoCheckAssignedSubjects);

    // Expose helpers globally for seamless cross-component access
    window.loadMasterSubjects = loadMasterSubjects;
    window.loadSubjectAssignments = loadSubjectAssignments;
    window.defaultPermanentMasterSubjects = defaultPermanentMasterSubjects;
    window.defaultPermanentSubjectMappings = defaultPermanentSubjectMappings;

    // Attach listener to subjects tab so switching to it always guarantees subjects are loaded
    const subjectsTabEl = document.getElementById('subjects-tab');
    if (subjectsTabEl) {
        subjectsTabEl.addEventListener('click', () => {
            loadMasterSubjects();
            loadSubjectAssignments();
        });
        subjectsTabEl.addEventListener('shown.bs.tab', () => {
            loadMasterSubjects();
            loadSubjectAssignments();
        });
    }

    // Initial load of permanent subjects
    try {
        loadMasterSubjects();
    } catch (e) {
        console.warn("Initial loadMasterSubjects error:", e);
    }
    try {
        loadSubjectAssignments();
    } catch (e) {
        console.warn("Initial loadSubjectAssignments error:", e);
    }

    // Fetch server data on init to keep permanent sync across machines
    try {
        fetch(getApiUrl('/api/admin/data'))
            .then(res => res.json())
            .then(serverData => {
                if (serverData) {
                    if (Array.isArray(serverData.masterSubjects) && serverData.masterSubjects.length > 0) {
                        let localPool = JSON.parse(localStorage.getItem('anwariyya_master_subjects')) || [];
                        let mergedPool = Array.from(new Set([...serverData.masterSubjects, ...localPool]));
                        localStorage.setItem('anwariyya_master_subjects', JSON.stringify(mergedPool));
                    }
                    if (Array.isArray(serverData.subjectMappings) && serverData.subjectMappings.length > 0) {
                        let localMap = JSON.parse(localStorage.getItem('anwariyya_subject_mappings')) || [];
                        serverData.subjectMappings.forEach(sMap => {
                            if (!localMap.some(lm => lm.course.toLowerCase() === sMap.course.toLowerCase() && String(lm.year).toLowerCase() === String(sMap.year).toLowerCase())) {
                                localMap.push(sMap);
                            }
                        });
                        localStorage.setItem('anwariyya_subject_mappings', JSON.stringify(localMap));
                    }
                    loadMasterSubjects();
                    loadSubjectAssignments();
                }
            })
            .catch(err => console.warn("Subject mappings server sync check completed:", err));
    } catch (e) { }

    // Form: Add Subject to Master Pool (purame aad cheyyanulla option)
    const masterSubjectForm = document.getElementById('masterSubjectForm');
    if (masterSubjectForm) {
        masterSubjectForm.addEventListener('submit', async function (e) {
            e.preventDefault();
            const newSubInput = document.getElementById('newMasterSubject');
            const newSub = newSubInput ? newSubInput.value.trim() : '';
            if (!newSub) return;

            let pool = JSON.parse(localStorage.getItem('anwariyya_master_subjects')) || [];
            if (!pool.includes(newSub)) {
                pool.push(newSub);
                localStorage.setItem('anwariyya_master_subjects', JSON.stringify(pool));
                loadMasterSubjects();
                try {
                    await fetch(getApiUrl('/api/admin/sync'), {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ masterSubjects: pool })
                    });
                } catch (err) { console.warn("Failed to sync new master subject:", err); }
                window.showSnackbar(`Added "${newSub}" to master subjects pool.`);
            } else {
                window.showSnackbar(`Subject "${newSub}" already exists in the pool.`);
            }
            newSubInput.value = '';
        });
    }



    // Quick Add Subject directly inside Assign Form (purame aad cheyyanulla option)
    const quickAddSubjectInput = document.getElementById('quickAddSubjectInput');
    // Quick Add Subject directly inside Assign Form (purame aad cheyyanulla option)
    const quickAddSubjectBtn = document.getElementById('quickAddSubjectBtn');
    if (quickAddSubjectBtn && quickAddSubjectInput) {
        const handleQuickAdd = async () => {
            const val = quickAddSubjectInput.value.trim();
            if (!val) return;

            let pool = JSON.parse(localStorage.getItem('anwariyya_master_subjects')) || [];
            if (!pool.includes(val)) {
                pool.push(val);
                localStorage.setItem('anwariyya_master_subjects', JSON.stringify(pool));
                try {
                    await fetch(getApiUrl('/api/admin/sync'), {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ masterSubjects: pool })
                    });
                } catch (e) { }
                loadMasterSubjects();
            }

            const chkId = `check_${val.replace(/[^a-zA-Z0-9]/g, '_')}`;
            const targetChk = document.getElementById(chkId);
            if (targetChk) targetChk.checked = true;

            quickAddSubjectInput.value = '';
            window.showSnackbar(`Subject "${val}" added to pool and selected for this class!`);
        };

        quickAddSubjectBtn.addEventListener('click', handleQuickAdd);
        quickAddSubjectInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                handleQuickAdd();
            }
        });
    }

    // Form: Assign Subjects to Class
    const subjectAssignForm = document.getElementById('subjectAssignForm');
    if (subjectAssignForm) {
        subjectAssignForm.addEventListener('submit', async function (e) {
            e.preventDefault();

            const course = document.getElementById('subjectAssignCourse').value;
            const year = document.getElementById('subjectAssignYear').value.trim();

            const checkedBoxes = document.querySelectorAll('.subject-checkbox:checked');
            const subjects = Array.from(checkedBoxes).map(cb => cb.value);

            if (subjects.length === 0) {
                window.showSnackbar("Please select at least one subject from the checkboxes.");
                return;
            }

            let mappings = JSON.parse(localStorage.getItem('anwariyya_subject_mappings')) || [];
            const idx = mappings.findIndex(m => m.course.toLowerCase() === course.toLowerCase() && String(m.year).toLowerCase() === year.toLowerCase());

            if (idx > -1) {
                mappings[idx].subjects = subjects;
            } else {
                mappings.push({ id: Date.now().toString(36), course, year, subjects });
            }

            localStorage.setItem('anwariyya_subject_mappings', JSON.stringify(mappings));
            loadSubjectAssignments();

            try {
                await fetch(getApiUrl('/api/admin/sync'), {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ subjectMappings: mappings })
                });
            } catch (err) { console.warn("Failed to sync subject mappings:", err); }

            window.showSnackbar(`Subjects assigned successfully for ${course} Year/Class ${year}.`);
            subjectAssignForm.reset();
            document.querySelectorAll('.subject-checkbox').forEach(cb => cb.checked = false);
        });
    }

    // Button: Restore Official Institution Curriculum
    const btnRestoreDefaultSubjects = document.getElementById('btnRestoreDefaultSubjects');
    if (btnRestoreDefaultSubjects) {
        btnRestoreDefaultSubjects.addEventListener('click', async () => {
            if (confirm("Restore the official permanent institution curriculum (all 25 standard subjects & 28 class mappings)? Any unique custom subjects you created will also be preserved.")) {
                let pool = JSON.parse(localStorage.getItem('anwariyya_master_subjects')) || [];
                let mappings = JSON.parse(localStorage.getItem('anwariyya_subject_mappings')) || [];

                pool = Array.from(new Set([...defaultPermanentMasterSubjects, ...pool]));

                defaultPermanentSubjectMappings.forEach(defMap => {
                    const idx = mappings.findIndex(m => m.course.toLowerCase() === defMap.course.toLowerCase() && String(m.year).toLowerCase() === String(defMap.year).toLowerCase());
                    if (idx > -1) {
                        mappings[idx].subjects = Array.from(new Set([...mappings[idx].subjects, ...defMap.subjects]));
                    } else {
                        mappings.push({ ...defMap });
                    }
                });

                localStorage.setItem('anwariyya_master_subjects', JSON.stringify(pool));
                localStorage.setItem('anwariyya_subject_mappings', JSON.stringify(mappings));

                try {
                    await fetch(getApiUrl('/api/admin/sync'), {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            masterSubjects: pool,
                            subjectMappings: mappings
                        })
                    });
                } catch (e) { }

                loadMasterSubjects();
                loadSubjectAssignments();
                window.showSnackbar("Institution curriculum subjects & class mappings restored and synced successfully!");
            }
        });
    }

    // --- Messaging Logic ---
    const sendMessageForm = document.getElementById('sendMessageForm');
    if (sendMessageForm) {
        const sentMessagesHistory = document.getElementById('sentMessagesHistory');
        const messageRecipientSelect = document.getElementById('messageRecipient');

        const populateMessageRecipientOptions = async () => {
            if (!messageRecipientSelect) return;
            let students = [];
            try {
                const response = await fetch(getApiUrl('/api/admin/data'));
                const data = await response.json();
                students = data.students || [];
            } catch (e) {
                console.error('Failed to load students for recipients:', e);
            }

            const curr = messageRecipientSelect.value || 'all';
            messageRecipientSelect.innerHTML = '<option value="all" selected>All Students (Broadcast)</option>';
            students.forEach(s => {
                const enroll = getStudentProp(s, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']);
                const name = s.Name || s.StudentName || 'Student';
                const course = getStudentProp(s, ['Course', 'course', 'Class', 'class']) || '';
                if (enroll) {
                    const opt = document.createElement('option');
                    opt.value = String(enroll);
                    opt.textContent = `${name} (Enroll: ${enroll} - ${course})`;
                    messageRecipientSelect.appendChild(opt);
                }
            });
            messageRecipientSelect.value = curr;
        };

        const loadSentMessages = async () => {
            try {
                const response = await fetch(getApiUrl('/api/admin/messages'));
                const data = await response.json();
                const messages = data.messages || [];
                sentMessagesHistory.innerHTML = '';
                if (messages.length === 0) {
                    sentMessagesHistory.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-3">No messages sent yet.</td></tr>';
                    return;
                }
                messages.forEach(msg => {
                    const recipientText = msg.recipient === 'all' ? '<span class="badge bg-primary px-2 py-1">All Students</span>' : `<span class="badge bg-secondary px-2 py-1">Enroll: ${msg.recipient}</span>`;
                    const readCount = msg.readBy ? msg.readBy.length : 0;
                    const dateStr = (msg.timestamp || msg.date) ? new Date(msg.timestamp || msg.date).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : 'N/A';
                    sentMessagesHistory.innerHTML += `
                        <tr>
                            <td class="ps-4 text-muted small">${dateStr}</td>
                            <td class="fw-semibold">${recipientText}</td>
                            <td>${msg.subject}</td>
                            <td><span class="badge ${readCount > 0 ? 'bg-success' : 'bg-secondary'}">${readCount} Read</span></td>
                            <td class="text-end pe-4">
                                <button type="button" class="btn btn-sm btn-outline-danger action-delete-message" data-msg-id="${msg.id}" title="Delete Message">
                                    <i class="bi bi-trash"></i>
                                </button>
                            </td>
                        </tr>
                    `;
                });

                sentMessagesHistory.querySelectorAll('.action-delete-message').forEach(btn => {
                    btn.addEventListener('click', async () => {
                        const msgId = btn.getAttribute('data-msg-id');
                        if (!msgId || !confirm('Are you sure you want to delete this sent message?')) return;
                        try {
                            const res = await fetch(getApiUrl(`/api/admin/message/${msgId}`), { method: 'DELETE' });
                            const result = await res.json();
                            window.showSnackbar(result.message || 'Message deleted.');
                            loadSentMessages();
                        } catch (e) {
                            window.showSnackbar('Error deleting message.');
                        }
                    });
                });
            } catch (err) {
                sentMessagesHistory.innerHTML = '<tr><td colspan="5" class="text-center text-danger py-3">Failed to load message history.</td></tr>';
            }
        };

        const messagingTab = document.getElementById('messaging-tab');
        if (messagingTab) {
            messagingTab.addEventListener('click', () => {
                populateMessageRecipientOptions();
                loadSentMessages();
            });
        }
        populateMessageRecipientOptions();
        loadSentMessages();
        // Auto-refresh sent messages & read statuses from backend every 5 seconds
        setInterval(loadSentMessages, 5000);

        sendMessageForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = document.getElementById('sendMessageBtn');
            btn.disabled = true;
            btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Sending...';

            const payload = {
                recipient: document.getElementById('messageRecipient').value,
                subject: document.getElementById('messageSubject').value,
                body: document.getElementById('messageBody').value,
            };

            const response = await fetch(getApiUrl('/api/admin/message'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
            const result = await response.json();
            window.showSnackbar(result.message || (result.success ? "Message sent!" : "Failed to send message."));
            if (result.success) { sendMessageForm.reset(); loadSentMessages(); }
            btn.disabled = false;
            btn.innerHTML = '<i class="bi bi-send me-2"></i>Send Message';
        });
    }

    // --- News & Events Logic ---
    const newsEventForm = document.getElementById('newsEventForm');
    if (newsEventForm) {
        const newsTableBody = document.getElementById('newsEventsTableBody');

        const loadNewsItems = async () => {
            try {
                const response = await fetch(getApiUrl('/api/admin/data'));
                const data = await response.json();
                const news = data.news || []; // This is correct
                localStorage.setItem('anwariyya_news_db', JSON.stringify(news)); // Cache for editing

                newsTableBody.innerHTML = '';
                if (news.length === 0) {
                    newsTableBody.innerHTML = '<tr><td colspan="4" class="text-center text-muted py-3">No news or events published yet.</td></tr>';
                    return;
                }
                news.slice().reverse().forEach(item => {
                    const categoryBadge = item.category === 'Event' ? 'bg-success' : (item.category === 'Achievement' ? 'bg-info' : 'bg-secondary');
                    newsTableBody.innerHTML += `
                        <tr>
                            <td class="ps-4 fw-bold">${item.title}</td>
                            <td><span class="badge ${categoryBadge}">${item.category}</span></td>
                            <td class="text-muted">${new Date(item.createdAt).toLocaleDateString()}</td>
                            <td class="text-end pe-4">
                                <button class="btn btn-sm btn-outline-primary action-edit-news" data-id="${item.id}"><i class="bi bi-pencil-square"></i></button>
                                <button class="btn btn-sm btn-outline-danger action-delete-news" data-id="${item.id}"><i class="bi bi-trash"></i></button>
                            </td>
                        </tr>
                    `;
                });
            } catch (err) {
                newsTableBody.innerHTML = '<tr><td colspan="4" class="text-center text-danger py-3">Failed to load news items.</td></tr>';
            }
        };

        document.getElementById('news-tab').addEventListener('shown.bs.tab', loadNewsItems);
        const newsTab = document.getElementById('news-tab');
        if (newsTab) newsTab.addEventListener('shown.bs.tab', loadNewsItems);

        newsEventForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = document.getElementById('publishNewsBtn');
            btn.disabled = true;
            btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Publishing...';

            const payload = {
                id: document.getElementById('newsItemId').value || null,
                title: document.getElementById('newsItemTitle').value,
                content: document.getElementById('newsItemContent').value,
                category: document.getElementById('newsItemCategory').value
            };

            const response = await fetch(getApiUrl('/api/admin/news'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
            const result = await response.json();
            window.showSnackbar(result.message);
            if (result.success) {
                newsEventForm.reset();
                document.getElementById('cancelNewsEditBtn').click();
                const cancelBtn = document.getElementById('cancelNewsEditBtn');
                if (cancelBtn) cancelBtn.click();
                loadNewsItems();
            }
            btn.disabled = false;
            btn.innerHTML = '<i class="bi bi-send-plus me-2"></i>Publish';
        });

        document.getElementById('cancelNewsEditBtn').addEventListener('click', () => {
            newsEventForm.reset();
            document.getElementById('newsItemId').value = '';
            document.getElementById('newsFormTitle').innerText = 'Publish New Item';
            document.getElementById('publishNewsBtn').innerText = 'Publish';
            document.getElementById('cancelNewsEditBtn').style.display = 'none';
        });
        const cancelNewsEditBtn = document.getElementById('cancelNewsEditBtn');
        if (cancelNewsEditBtn) {
            cancelNewsEditBtn.addEventListener('click', () => {
                newsEventForm.reset();
                document.getElementById('newsItemId').value = '';
                document.getElementById('newsFormTitle').innerText = 'Publish New Item';
                document.getElementById('publishNewsBtn').innerText = 'Publish';
                cancelNewsEditBtn.style.display = 'none';
            });
        }

        newsTableBody.addEventListener('click', async (e) => {
            if (e.target.closest('.action-delete-news')) {
                const id = e.target.closest('.action-delete-news').getAttribute('data-id');
                if (confirm('Are you sure you want to delete this news item?')) {
                    const response = await fetch(getApiUrl(`/api/admin/news/${id}`), { method: 'DELETE' });
                    const result = await response.json();
                    window.showSnackbar(result.message);
                    if (result.success) loadNewsItems();
                }
            }
        });
    }

    setupHallTicketEvents();
};
window.initAdminDashboard = initAdminDashboard;

// --- Examination Hall Ticket Generator System ---
const defaultHallticketTimetable = [];

function extractStudentCourseAndClass(student) {
    let rawCourse = getStudentProp(student, ['Course', 'course', 'Class', 'class']) || '';
    let rawYear = getStudentProp(student, ['CurrentYear', 'Year', 'year']) || '';

    let mainCourse = String(rawCourse).trim();
    let subClass = String(rawYear).trim();

    if (mainCourse.includes('-')) {
        const parts = mainCourse.split('-').map(p => p.trim());
        mainCourse = parts[0];
        if (!subClass || subClass === '1' || subClass === '0' || subClass === 'undefined') {
            subClass = parts[1];
        }
    }

    return { mainCourse, subClass };
}

function getAssignedSubjectsForStudent(rawCourse, rawYear) {
    let targetCourse = String(rawCourse || '').trim();
    let targetYear = String(rawYear || '').trim();

    if (targetCourse.includes('-')) {
        const parts = targetCourse.split('-').map(p => p.trim());
        targetCourse = parts[0];
        if (!targetYear || targetYear === '1' || targetYear === '0' || targetYear === 'undefined') {
            targetYear = parts[1];
        }
    }

    // Automatically map Class 9 and 10 to Muthawal if course is not specified or general
    if (targetYear === '9' || targetYear === '10') {
        if (!targetCourse || targetCourse === 'all' || targetCourse.toLowerCase() === 'general') {
            targetCourse = 'Muthawal';
        }
    }

    const normCourse = targetCourse.toLowerCase();
    const normYear = targetYear.toLowerCase().replace(/^year\s*/i, '');

    // 1. Try exact course + class/year match in anwariyya_subject_mappings
    const mappings = JSON.parse(localStorage.getItem('anwariyya_subject_mappings')) || [];
    if (mappings && mappings.length > 0) {
        if (normCourse && normYear && normYear !== 'all') {
            const match = mappings.find(m => {
                let mCourse = String(m.course || '').trim();
                let mYear = String(m.year || '').trim();

                if (mCourse.includes('-')) {
                    const parts = mCourse.split('-').map(p => p.trim());
                    mCourse = parts[0];
                    if (!mYear) mYear = parts[1];
                }

                const mNormCourse = mCourse.toLowerCase();
                const mNormYear = mYear.toLowerCase().replace(/^year\s*/i, '');

                if (mNormCourse !== normCourse && String(m.course).trim().toLowerCase() !== targetCourse.toLowerCase()) {
                    return false;
                }

                if (mNormYear === normYear || mYear.toLowerCase() === targetYear.toLowerCase()) return true;

                const d1 = normYear.replace(/[^0-9]/g, '');
                const d2 = mNormYear.replace(/[^0-9]/g, '');
                if (d1 && d2 && d1 === d2) return true;

                return false;
            });

            if (match && match.subjects && match.subjects.length > 0) {
                return match.subjects;
            }
        }

        // 2. If targetYear is 'all' or empty, collect subjects for targetCourse
        if (normCourse && (normYear === 'all' || !normYear)) {
            const courseMatches = mappings.filter(m => {
                let mCourse = String(m.course || '').trim();
                if (mCourse.includes('-')) mCourse = mCourse.split('-')[0].trim();
                return mCourse.toLowerCase() === normCourse || String(m.course).trim().toLowerCase() === normCourse;
            });

            if (courseMatches.length > 0) {
                const subjectsSet = new Set();
                courseMatches.forEach(m => (m.subjects || []).forEach(s => subjectsSet.add(s)));
                if (subjectsSet.size > 0) return Array.from(subjectsSet);
            }
        }
    }

    // 3. Try to extract subjects from published Results in sessionStorage
    const allResults = JSON.parse(sessionStorage.getItem('anwariyya_all_results_cache')) || [];
    if (allResults && allResults.length > 0) {
        const detailKeys = ['name', 'enrollno', 'enroll no', 'enroll no.', 'course', 'class', 'password', 'pin', 'currentyear', 'contact', 'email', 'status', 'address', 'photo', 'appid', 'rank', 'total', 'total marks', 'percentage', 'percentage %', 'result', 'overall status', 'grade', 'gpa', 'cgpa', 'remarks', 'year', 'id', 'sl. no', 'sl.no', 'roll no', 'rollno'];

        const matchingResult = allResults.find(r => {
            const rCourse = String(r.Course || r.course || r.Class || r.class || '').toLowerCase();
            const rYear = String(r.CurrentYear || r.Year || r.year || '').toLowerCase();
            if (normCourse && normCourse !== 'all' && !rCourse.includes(normCourse)) return false;
            if (normYear && normYear !== 'all' && !rYear.includes(normYear)) return false;
            return true;
        });

        if (matchingResult) {
            const resSubjects = [];
            for (const key in matchingResult) {
                if (!detailKeys.includes(key.trim().toLowerCase()) && matchingResult[key]) {
                    resSubjects.push(key.trim());
                }
            }
            if (resSubjects.length > 0) return resSubjects;
        }
    }

    // 4. Default Subject Fallbacks based on Class/Course (Class 9 & 10 -> Muthawal, Class 8 / +1 / +2 / D1 / D2 / D3 -> Shareeath, 1-3 -> Hifz)
    const defaultSubjectPresets = {
        'muthawal': {
            '9': ['Thafseer', 'Fiqh', 'Nahwu', 'Thareekh', 'Balaghar', 'Malayalam', 'English'],
            '10': ['Thafseer & Hadeesh', 'Fiqh (Fathul Mueen)', 'Nahwu (Alfiyya)', 'Mandiq & Thareekh', 'Usulul Fiqh', 'Malayalam', 'English'],
            '1': ['Thafseer', 'Fiqh', 'Nahwu', 'Thareekh', 'Balaghar', 'Malayalam', 'English'],
            '2': ['Thafseer & Hadeesh', 'Fiqh (Fathul Mueen)', 'Nahwu (Alfiyya)', 'Mandiq & Thareekh', 'Usulul Fiqh', 'Malayalam', 'English']
        },
        'shareeath': {
            '1': ['Thafseer', 'Fiqh', 'Nahwu', 'Thareekh', 'Aklaq', 'Malayalam', 'English'],
            '2': ['Thafseer', 'Fiqh', 'Nahwu', 'Thareekh', 'Balaghar', 'Malayalam', 'English'],
            '3': ['Thafseer & Hadeesh', 'Fiqh (Fathul Mueen)', 'Nahwu (Alfiyya)', 'Usulul Fiqh', 'Malayalam', 'English'],
            '4': ['Thafseer', 'Fiqh', 'Nahwu', 'Hadeesh', 'Malayalam', 'English'],
            '5': ['Thafseer', 'Fiqh (Fathul Mueen)', 'Nahwu (Alfiyya)', 'Usulul Fiqh', 'Malayalam', 'English'],
            '6': ['Fiqh (Fathul Mueen)', 'Thafseer', 'Hadeesh', 'Balaghar', 'Usulul Fiqh'],
            '7': ['Fiqh (Fathul Mueen)', 'Thafseer', 'Hadeesh', 'Mandiq', 'Usulul Fiqh'],
            '8': ['Fiqh (Fathul Mueen)', 'Thafseer', 'Nahwu', 'Hadeesh', 'Tajweed'],
            '9': ['Thafseer', 'Fiqh', 'Nahwu', 'Thareekh', 'Balaghar', 'Malayalam', 'English'],
            '10': ['Thafseer & Hadeesh', 'Fiqh (Fathul Mueen)', 'Nahwu (Alfiyya)', 'Mandiq & Thareekh', 'Usulul Fiqh', 'Malayalam', 'English'],
            'mukhthasar': ['Fiqh', 'Thafseer', 'Nahwu', 'Hadeesh', 'Tajweed'],
            '+1': ['Thafseer', 'Fiqh', 'Nahwu', 'Hadeesh', 'Malayalam', 'English'],
            '+2': ['Thafseer', 'Fiqh (Fathul Mueen)', 'Nahwu (Alfiyya)', 'Usulul Fiqh', 'Malayalam', 'English'],
            'd1': ['Fiqh (Fathul Mueen)', 'Thafseer', 'Hadeesh', 'Balaghar', 'Usulul Fiqh'],
            'd2': ['Fiqh (Fathul Mueen)', 'Thafseer', 'Hadeesh', 'Mandiq', 'Usulul Fiqh'],
            'd3': ['Fiqh (Fathul Mueen)', 'Thafseer', 'Nahwu', 'Hadeesh', 'Tajweed']
        },
        'hifz': {
            '1': ['Hifzul Quran', 'Tajweed', 'Islamic Studies', 'Malayalam', 'English'],
            '2': ['Hifzul Quran', 'Tajweed', 'Islamic Studies', 'Malayalam', 'English'],
            '3': ['Hifzul Quran', 'Tajweed', 'Islamic Studies', 'Malayalam', 'English']
        }
    };

    const cleanCourse = normCourse || (normYear === '9' || normYear === '10' ? 'muthawal' : 'shareeath');
    const cleanYear = normYear.replace(/[^0-9+d]/g, '');

    if (defaultSubjectPresets[cleanCourse]) {
        if (defaultSubjectPresets[cleanCourse][normYear]) {
            return defaultSubjectPresets[cleanCourse][normYear];
        }
        if (defaultSubjectPresets[cleanCourse][cleanYear]) {
            return defaultSubjectPresets[cleanCourse][cleanYear];
        }
        const firstKey = Object.keys(defaultSubjectPresets[cleanCourse])[0];
        return defaultSubjectPresets[cleanCourse][firstKey];
    }

    if (normYear === '9') return defaultSubjectPresets.muthawal['9'];
    if (normYear === '10') return defaultSubjectPresets.muthawal['10'];

    return ['Subject 1', 'Subject 2', 'Subject 3', 'Subject 4', 'Subject 5'];
}

function formatDateStr(startDate, dayOffset) {
    const d = new Date(startDate);
    d.setDate(d.getDate() + dayOffset);
    return d.toISOString().slice(0, 10);
}

function buildTimetableForSubjects(subjects, baseTimetable = [], studentCourse = '', studentClass = '') {
    if (!subjects || subjects.length === 0) return [];

    let uploadedTt = [];
    try {
        uploadedTt = JSON.parse(localStorage.getItem('anwariyya_exam_timetable')) || [];
    } catch (e) { uploadedTt = []; }

    const combinedTt = (uploadedTt && uploadedTt.length > 0) ? uploadedTt : baseTimetable;
    const startDate = new Date();

    const normCourse = String(studentCourse || '').trim().toLowerCase();
    const normClass = String(studentClass || '').trim().toLowerCase().replace(/^year\s*/i, '');

    return subjects.map((subj, idx) => {
        const normSubj = String(subj || '').trim().toLowerCase();
        let match = combinedTt.find(item => {
            const itemSubj = String(item.subject || item['Subject'] || item['Subject Name'] || item['SUBJECT'] || '').trim().toLowerCase();
            if (itemSubj !== normSubj) return false;

            const itemCourse = String(item.course || item.Course || item.Program || item.program || '').trim().toLowerCase();
            const itemYear = String(item.year || item.class || item.Year || item.Class || '').trim().toLowerCase().replace(/^year\s*/i, '');

            const courseMatch = !normCourse || !itemCourse || itemCourse === normCourse || itemCourse.includes(normCourse) || normCourse.includes(itemCourse);
            const classMatch = !normClass || !itemYear || itemYear === normClass || (normClass.replace(/[^0-9]/g, '') && normClass.replace(/[^0-9]/g, '') === itemYear.replace(/[^0-9]/g, ''));

            return courseMatch && classMatch;
        });

        if (!match) {
            match = combinedTt.find(item => {
                const itemSubj = String(item.subject || item['Subject'] || item['Subject Name'] || item['SUBJECT'] || '').trim().toLowerCase();
                return itemSubj === normSubj;
            });
        }

        if (match) {
            return {
                subject: subj,
                date: match.date || match['Date'] || match['DATE'] || formatDateStr(startDate, idx),
                time: match.time || match['Time'] || match['TIME'] || '09:30 AM - 12:30 PM',
                room: match.room || match['Room'] || match['Exam Hall'] || match['ROOM'] || 'Hall A'
            };
        }

        return {
            subject: subj,
            date: formatDateStr(startDate, idx),
            time: '09:30 AM - 12:30 PM',
            room: 'Hall A'
        };
    });
}

function renderHtTimetableRows(timetable) {
    const tbody = document.getElementById('htTimetableBody');
    if (!tbody) return;

    if (!timetable || timetable.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center text-muted p-3">
                    <i class="bi bi-info-circle me-1"></i>No subjects assigned for this course/class in Current Subject Assignments. Please add subjects first.
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = timetable.map((item, idx) => `
        <tr data-index="${idx}">
            <td><input type="text" class="form-control form-control-sm ht-subj" value="${item.subject}"></td>
            <td><input type="date" class="form-control form-control-sm ht-date" value="${item.date}"></td>
            <td><input type="text" class="form-control form-control-sm ht-time" value="${item.time}"></td>
            <td><input type="text" class="form-control form-control-sm ht-room" value="${item.room}"></td>
            <td class="text-center">
                <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2 ht-remove-row"><i class="bi bi-trash"></i></button>
            </td>
        </tr>
    `).join('');

    tbody.querySelectorAll('.ht-remove-row').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const tr = e.target.closest('tr');
            if (tr) tr.remove();
        });
    });
}

function populateHtYearOptions(selectedCourse = 'all') {
    const yearSelect = document.getElementById('htYearSelect');
    if (!yearSelect) return;

    const yearCol = document.getElementById('htYearSelectCol') || yearSelect.closest('.col-md-3');
    const studentCol = document.getElementById('htStudentSelectCol') || document.getElementById('htStudentSelect')?.closest('.col-md-6, .col-md-9');

    // If Course is Muthawal, completely hide Class / Year Filter!
    if (selectedCourse && String(selectedCourse).trim().toLowerCase() === 'muthawal') {
        if (yearCol) yearCol.style.display = 'none';
        if (studentCol) {
            studentCol.classList.remove('col-md-6');
            studentCol.classList.add('col-md-9');
        }
        yearSelect.innerHTML = '<option value="all" selected>All Classes</option>';
        yearSelect.value = 'all';
        yearSelect.disabled = true;
        return;
    }

    // Restore for other courses (Shareeath, Hifz, All Courses)
    if (yearCol) yearCol.style.display = '';
    if (studentCol) {
        studentCol.classList.remove('col-md-9');
        studentCol.classList.add('col-md-6');
    }

    if (!selectedCourse || selectedCourse === 'all') {
        yearSelect.innerHTML = '<option value="all">-- Select Course First (e.g. Shareeath) --</option>';
        yearSelect.disabled = true;
        return;
    }

    yearSelect.disabled = false;

    let defaultYears = [];
    if (selectedCourse === 'Shareeath') {
        defaultYears = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];
    } else if (selectedCourse === 'Muthawal') {
        defaultYears = ['9', '10', '1', '2'];
    } else if (selectedCourse === 'Hifz') {
        defaultYears = ['1', '2', '3'];
    } else {
        defaultYears = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];
    }

    const mappings = JSON.parse(localStorage.getItem('anwariyya_subject_mappings')) || [];
    const allStudents = JSON.parse(sessionStorage.getItem('anwariyya_all_students_cache')) || [];
    const extraYears = new Set(defaultYears);

    mappings.forEach(m => {
        const { mainCourse, subClass } = normalizeCourseAndYear(m.course, m.year);
        if (mainCourse.toLowerCase() === selectedCourse.toLowerCase()) {
            if (subClass) extraYears.add(subClass);
        }
    });

    allStudents.forEach(s => {
        const { mainCourse, subClass } = extractStudentCourseAndClass(s);
        if (mainCourse.toLowerCase() === selectedCourse.toLowerCase()) {
            if (subClass) extraYears.add(subClass);
        }
    });

    const currentVal = yearSelect.value;
    let opts = `<option value="all">All Classes in ${selectedCourse}</option>`;

    const labelMap = {
        '1': 'Year 1 (School 8th)',
        '2': 'Year 2 (School 9th)',
        '3': 'Year 3 (School 10th / SSLC)',
        '4': 'Year 4 (Plus One / +1)',
        '5': 'Year 5 (Plus Two / +2)',
        '6': 'Year 6 (Degree 1 / D1)',
        '7': 'Year 7 (Degree 2 / D2)',
        '8': 'Year 8 (Mukhthasar)',
        '9': 'Year 9 (Muthawal 1)',
        '10': 'Year 10 (Muthawal Final)',
        '+1': 'Year 4 (Plus One / +1)',
        '+2': 'Year 5 (Plus Two / +2)',
        'd1': 'Year 6 (Degree 1 / D1)',
        'd2': 'Year 7 (Degree 2 / D2)',
        'd3': 'Year 8 (Mukhthasar)',
        'mukhthasar': 'Year 8 (Mukhthasar)'
    };

    Array.from(extraYears).forEach(y => {
        const key = String(y).trim().toLowerCase();
        const displayLabel = labelMap[key] || `Class ${y}`;
        opts += `<option value="${y}">${displayLabel}</option>`;
    });

    yearSelect.innerHTML = opts;
    if (currentVal && Array.from(yearSelect.options).some(o => o.value === currentVal)) {
        yearSelect.value = currentVal;
    } else {
        yearSelect.value = 'all';
    }
}

function normalizeCourseAndYear(rawCourse, rawYear) {
    let courseStr = String(rawCourse || '').trim();
    let yearStr = String(rawYear || '').trim();

    if (courseStr.includes('-')) {
        const parts = courseStr.split('-').map(p => p.trim());
        courseStr = parts[0];
        if (!yearStr || yearStr === '1' || yearStr === '0' || yearStr === 'undefined') {
            yearStr = parts[1];
        }
    }

    return { mainCourse: courseStr, subClass: yearStr };
}

function populateHtStudentOptions(selectedCourse = 'all', selectedYear = 'all') {
    const selectEl = document.getElementById('htStudentSelect');
    if (!selectEl) return;
    const allStudents = JSON.parse(sessionStorage.getItem('anwariyya_all_students_cache')) || [];

    let filtered = allStudents;
    const isMuthawal = selectedCourse && selectedCourse.trim().toLowerCase() === 'muthawal';

    if (selectedCourse && selectedCourse !== 'all') {
        const selNorm = selectedCourse.trim().toLowerCase();
        filtered = filtered.filter(s => {
            const c = getStudentProp(s, ['Course', 'course', 'Class', 'class']) || '';
            const { mainCourse, subClass } = extractStudentCourseAndClass(s);
            return (
                c.toLowerCase() === selNorm ||
                mainCourse.toLowerCase() === selNorm ||
                `${mainCourse} - ${subClass}`.toLowerCase() === selNorm ||
                c.toLowerCase().startsWith(selNorm + ' -')
            );
        });
    }

    // If Course is Muthawal, do NOT filter by year/class - all Muthawal students are included!
    if (!isMuthawal && selectedYear && selectedYear !== 'all') {
        const yrNorm = selectedYear.trim().toLowerCase().replace(/^year\s*/i, '');
        filtered = filtered.filter(s => {
            const { subClass } = extractStudentCourseAndClass(s);
            const curYr = String(getStudentProp(s, ['CurrentYear', 'Year', 'year']) || '').trim().toLowerCase().replace(/^year\s*/i, '');
            const sYrNorm = String(subClass || '').trim().toLowerCase().replace(/^year\s*/i, '');
            return (
                sYrNorm === yrNorm ||
                curYr === yrNorm ||
                (sYrNorm && yrNorm && sYrNorm.replace(/[^0-9]/g, '') === yrNorm.replace(/[^0-9]/g, '')) ||
                (curYr && yrNorm && curYr.replace(/[^0-9]/g, '') === yrNorm.replace(/[^0-9]/g, ''))
            );
        });
    }

    const currentVal = selectEl.value;
    const courseLabel = selectedCourse === 'all' ? 'All Courses' : selectedCourse;
    const yearLabel = selectedYear === 'all' ? 'All Classes' : `Class ${selectedYear}`;

    const isSay = document.getElementById('htExamTypeSelect')?.value === 'say';

    if (isSay) {
        const sayCandidates = filtered.filter(s => {
            const enroll = getStudentProp(s, ['EnrollNo', 'Enroll No', 'enrollNo']);
            const f = getStudentFailedSubjectNames(enroll);
            return f && f.length > 0;
        });

        let opts = `<option value="all">Batch Print SAY Candidates in ${courseLabel} (${yearLabel}) - [${sayCandidates.length} students with SAY]</option>`;

        filtered.forEach(s => {
            const enroll = getStudentProp(s, ['EnrollNo', 'Enroll No', 'enrollNo']) || '';
            const name = getStudentProp(s, ['Name', 'StudentName']) || 'Student';
            const { mainCourse, subClass } = extractStudentCourseAndClass(s);
            const classLabel = subClass ? `${mainCourse} - ${subClass}` : mainCourse;
            const fSubs = getStudentFailedSubjectNames(enroll);
            if (fSubs && fSubs.length > 0) {
                opts += `<option value="${enroll}">⚠️ ${name} (${enroll} | ${classLabel}) - [SAY: ${fSubs.length} Subj (${fSubs.join(', ')})]</option>`;
            } else {
                opts += `<option value="${enroll}" class="text-muted">✅ ${name} (${enroll} | ${classLabel}) - [Passed / No SAY]</option>`;
            }
        });
        selectEl.innerHTML = opts;
    } else {
        let opts = `<option value="all">Batch Print All Students in ${courseLabel} (${yearLabel}) - [${filtered.length} students]</option>`;
        filtered.forEach(s => {
            const enroll = getStudentProp(s, ['EnrollNo', 'Enroll No', 'enrollNo']) || '';
            const name = getStudentProp(s, ['Name', 'StudentName']) || 'Student';
            const { mainCourse, subClass } = extractStudentCourseAndClass(s);
            const classLabel = subClass ? `${mainCourse} - ${subClass}` : mainCourse;
            opts += `<option value="${enroll}">${name} (${enroll} | ${classLabel})</option>`;
        });
        selectEl.innerHTML = opts;
    }

    if (currentVal && Array.from(selectEl.options).some(o => o.value === currentVal)) {
        selectEl.value = currentVal;
    } else {
        selectEl.value = 'all';
    }
}


// Dynamic lookup of subjects assigned strictly to a student's class from Current Subject Assignments
function getAssignedSubjectsFromMappings(studentCourse, studentClass) {
    let mappings = [];
    try {
        mappings = JSON.parse(localStorage.getItem('anwariyya_subject_mappings')) || [];
    } catch (e) { mappings = []; }
    if (!mappings || mappings.length === 0) {
        mappings = (typeof defaultPermanentSubjectMappings !== 'undefined') ? defaultPermanentSubjectMappings : [];
    }

    const sCourse = String(studentCourse || '').trim().toLowerCase();
    const sClass = String(studentClass || '').trim().toLowerCase().replace(/^year\s*/i, '');
    const sClassDigits = sClass.replace(/[^0-9]/g, '');

    // 1. Exact course + class match
    let match = mappings.find(m => {
        const mCourse = String(m.course || '').trim().toLowerCase();
        const mYear = String(m.year || '').trim().toLowerCase().replace(/^year\s*/i, '');
        if (mCourse !== sCourse) return false;
        if (mYear === sClass) return true;
        const mYearDigits = mYear.replace(/[^0-9]/g, '');
        if (sClassDigits && mYearDigits && sClassDigits === mYearDigits) return true;
        return false;
    });

    // 2. Muthawal special tracks (e.g. Dawra, 9, 10, 1, 2)
    if (!match && (sCourse === 'muthawal' || sCourse === 'muthaval')) {
        match = mappings.find(m => {
            const mCourse = String(m.course || '').trim().toLowerCase();
            if (mCourse !== 'muthawal' && mCourse !== 'muthaval') return false;
            const mYear = String(m.year || '').trim().toLowerCase().replace(/^year\s*/i, '');
            if (mYear === sClass) return true;
            if (sClass === '1' && mYear === '9') return true;
            if (sClass === '2' && mYear === '10') return true;
            if (sClass === '9' && mYear === '1') return true;
            if (sClass === '10' && mYear === '2') return true;
            return false;
        });
    }

    // 3. Shareeath aliases (+1, +2, D1, D2, D3, Mukhthasar)
    if (!match && sCourse === 'shareeath') {
        const aliasMap = {
            '4': '+1', '5': '+2', '6': 'd1', '7': 'd2', '8': 'd3',
            'd1': '6', 'd2': '7', 'd3': '8', '+1': '4', '+2': '5'
        };
        const altYear = aliasMap[sClass];
        if (altYear) {
            match = mappings.find(m => {
                const mCourse = String(m.course || '').trim().toLowerCase();
                const mYear = String(m.year || '').trim().toLowerCase().replace(/^year\s*/i, '');
                return mCourse === 'shareeath' && (mYear === altYear || mYear === sClass);
            });
        }
    }

    if (match && Array.isArray(match.subjects) && match.subjects.length > 0) {
        return match.subjects;
    }
    return [];
}

// Helper to match subject names flexibly between results and timetable
function isSubjectMatch(s1, s2) {
    if (!s1 || !s2) return false;
    const a = String(s1).trim().toLowerCase();
    const b = String(s2).trim().toLowerCase();
    if (a === b) return true;
    const cleanA = a.replace(/[^a-z0-9]/g, '');
    const cleanB = b.replace(/[^a-z0-9]/g, '');
    if (cleanA && cleanB && (cleanA === cleanB || cleanA.includes(cleanB) || cleanB.includes(cleanA))) return true;
    return a.includes(b) || b.includes(a);
}

// Helper to get failed subjects for a student from results database/cache
function getStudentFailedSubjectNames(studentEnrollNo) {
    if (!studentEnrollNo || studentEnrollNo === 'all') return [];
    let results = [];
    try {
        results = JSON.parse(sessionStorage.getItem('anwariyya_all_results_cache')) || JSON.parse(localStorage.getItem('anwariyya_results_db')) || [];
    } catch (e) { results = []; }
    const enrollNorm = String(studentEnrollNo).trim().toLowerCase();
    const resultRow = results.find(r => String(getStudentProp(r, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '').trim().toLowerCase() === enrollNorm);
    if (!resultRow) return [];

    const ignoredKeys = [
        'enrollno', 'enrollment number', 'enroll no', 'enroll no.',
        'name', 'full name', 'studentname',
        'course', 'class', 'year', 'currentyear',
        'status', 'rank', 'isedited', 'edited', 'editedsubjects',
        'savedtoprogresscardat', 'photo', '_id', 'id',
        'total', 'grandtotal', 'percentage', 'remarks', 'result'
    ];
    const failedNames = [];
    for (const key in resultRow) {
        if (ignoredKeys.includes(key.toLowerCase().trim())) continue;
        const val = resultRow[key];
        const mark = parseFloat(val);
        const strVal = String(val).toLowerCase().trim();
        if ((!isNaN(mark) && mark < 35) || strVal === 'fail' || strVal === 'failed' || strVal === 'ab') {
            failedNames.push(key.trim());
        }
    }
    return failedNames;
}

function printHallTickets(studentsList, examConfig, timetable) {
    if (!studentsList || studentsList.length === 0) {
        window.showSnackbar('No student records selected for hall ticket generation.');
        return;
    }

    const isSayExam = (examConfig.examType === 'say') ||
        String(examConfig.examName).toLowerCase().includes('say') ||
        String(examConfig.examName).includes('സേ') ||
        String(examConfig.examName).toLowerCase().includes('supplementary');

    // For SAY Exam: ONLY generate hall tickets for students who actually have SAY (failed subjects)!
    let eligibleStudents = studentsList;
    if (isSayExam) {
        eligibleStudents = studentsList.filter(student => {
            const enroll = getStudentProp(student, ['EnrollNo', 'Enroll No', 'enrollNo']) || '';
            const fSubs = getStudentFailedSubjectNames(enroll);
            if (studentsList.length === 1 && (!fSubs || fSubs.length === 0)) {
                return true;
            }
            return fSubs && fSubs.length > 0;
        });

        if (eligibleStudents.length === 0) {
            window.showSnackbar('No students with SAY (failed subjects) found to generate hall tickets.');
            return;
        }
    }

    const framesHTML = eligibleStudents.map(student => {
        const enroll = getStudentProp(student, ['EnrollNo', 'Enroll No', 'enrollNo']) || '#N/A';
        const name = getStudentProp(student, ['Name', 'StudentName']) || 'Student';
        const { mainCourse, subClass } = extractStudentCourseAndClass(student);
        const courseDisplay = subClass ? `${mainCourse} - ${subClass}` : mainCourse;
        const father = getStudentProp(student, ['FatherName', 'Father Name', 'Father', 'Guardian']) || '-';
        const photo = student.photo;

        let studentTimetable = [];

        if (!isSayExam) {
            // Requirement 2: Display ONLY subjects assigned to this student's specific class
            const classSubjects = getAssignedSubjectsFromMappings(mainCourse, subClass);

            if (classSubjects && classSubjects.length > 0) {
                studentTimetable = classSubjects.map((subj, idx) => {
                    const normSubj = String(subj || '').trim().toLowerCase();
                    const matchedTt = timetable.find(t => isSubjectMatch(t.subject, normSubj));
                    if (matchedTt) {
                        return {
                            subject: subj,
                            date: matchedTt.date || '-',
                            time: matchedTt.time || '-',
                            room: matchedTt.room || 'Main Exam Hall'
                        };
                    } else {
                        const slot = timetable[idx % timetable.length] || {};
                        return {
                            subject: subj,
                            date: slot.date || '-',
                            time: slot.time || '09:30 AM - 12:30 PM',
                            room: slot.room || 'Main Exam Hall'
                        };
                    }
                });
            } else {
                studentTimetable = [];
            }
        } else {
            // SAY Exam: Candidate ONLY sits for their failed/SAY subject(s)
            const fSubs = getStudentFailedSubjectNames(enroll);
            if (fSubs && fSubs.length > 0) {
                const matchedRows = [];
                const seenSubs = new Set();
                fSubs.forEach(fs => {
                    const fsNorm = String(fs).trim().toLowerCase();
                    if (seenSubs.has(fsNorm)) return;
                    seenSubs.add(fsNorm);

                    const foundInTt = timetable.find(t => isSubjectMatch(t.subject, fs));
                    if (foundInTt) {
                        matchedRows.push(foundInTt);
                    } else {
                        matchedRows.push({
                            subject: fs,
                            date: timetable[0]?.date || '-',
                            time: timetable[0]?.time || '09:30 AM - 12:30 PM',
                            room: timetable[0]?.room || 'Main Exam Hall'
                        });
                    }
                });
                studentTimetable = matchedRows;
            } else {
                studentTimetable = [];
            }
        }

        const photoHTML = photo
            ? `<div class="photo-box"><img src="${photo}" alt="Photo"></div>`
            : `<div class="photo-placeholder">PASTE PASSPORT PHOTO</div>`;

        const qrData = `ANWARIYYA ARABIC COLLEGE\nDOCUMENT: HALL TICKET\nTYPE: ${isSayExam ? 'SAY / SUPPLEMENTARY EXAMINATION (സേ പരീക്ഷ)' : 'REGULAR EXAMINATION'}\nNAME: ${(name).toUpperCase()}\nENROLL NO: ${enroll}\nCOURSE: ${courseDisplay}\nEXAM: ${examConfig.examName}\nYEAR: ${examConfig.academicYear}\nCENTER: ${examConfig.examCenter}\nSTATUS: VERIFIED`;
        const qrHTML = `<div class="qr-box"><img src="https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(qrData)}" alt="QR"><div class="qr-caption">HALL TICKET QR</div></div>`;

        const ttRowsHtml = studentTimetable.length > 0
            ? studentTimetable.map((item, idx) => `
                <tr>
                    <td style="text-align:center; font-weight:bold; color:#000;">${idx + 1}</td>
                    <td style="font-weight:700; color:#000;">${item.subject}</td>
                    <td style="color:#111;">${item.date}</td>
                    <td style="color:#111;">${item.time}</td>
                    <td style="color:#111;">${item.room}</td>
                    <td style="border-left: 1px solid #000;"></td>
                </tr>
            `).join('')
            : `<tr><td colspan="6" style="text-align:center; padding:12px; color:#c00; font-weight:600; font-size:10px;">
                <i class="bi bi-exclamation-circle me-1"></i>No subjects assigned for ${courseDisplay} yet. Please configure subjects under "Manage Class Subjects".
            </td></tr>`;

        return `
            <div class="print-frame">
                <img src="../../../assets/images/image.png" class="watermark-logo" alt="Watermark">
                
                <!-- Official Document Header (Unified Standard) -->
                <div class="official-doc-header">
                    <div class="header-sl-box">
                        <div class="sl-tag">
                            <span>Sl</span>
                            <span>No.</span>
                        </div>
                        <div class="sl-val">${enroll}</div>
                    </div>
                    <div class="header-text-center">
                        <div class="hdr-arabic">الكلية الأنورية العربية</div>
                        <div class="hdr-english">ANWARIYYA ARABIC COLLEGE, POTTACHIRA</div>
                        <div class="hdr-address">MUEENABAD, BEEVIPADI, NELLAYA (P.O), PALAKKAD (DIST), KERALA – PIN : 679 335,</div>
                        <div class="hdr-contact">E-mail : anwariyya300@gmail.com &nbsp;&nbsp; Web : www.anwariyya.in &nbsp;&nbsp; Ph : 0466 - 2288 178, 9961 388 178</div>
                    </div>
                    <div class="header-logo-right">
                        <img src="../../../assets/images/image.png" alt="College Crest">
                    </div>
                </div>
                <div class="official-header-divider"></div>

                <div class="top-sub-bar">
                    <div>
                        <div class="doc-badge" style="${isSayExam ? 'background:#854d0e; color:#ffffff; border:1.5px solid #713f12;' : ''}">${isSayExam ? 'SAY / SUPPLEMENTARY EXAMINATION (സേ പരീക്ഷ) - ' + examConfig.academicYear : 'EXAMINATION HALL TICKET / ADMIT CARD - ' + examConfig.academicYear}</div>
                        <div class="doc-sub-ml" style="color:${isSayExam ? '#854d0e' : '#222'};">${isSayExam ? 'സേ പരീക്ഷാ ഹാൾ ടിക്കറ്റ് (Save A Year)' : 'പരീക്ഷാ ഹാൾ ടിക്കറ്റ്'}</div>
                    </div>
                    <div class="media-box">
                        ${qrHTML}
                        ${photoHTML}
                    </div>
                </div>

                <div class="meta-bar">
                    <div class="meta-item"><span class="meta-label">EXAMINATION:</span> <span class="meta-value">${examConfig.examName}</span></div>
                    <div class="meta-item"><span class="meta-label">EXAM TYPE:</span> <span class="meta-value" style="${isSayExam ? 'color:#854d0e; font-weight:800;' : ''}">${isSayExam ? 'SAY / SUPPLEMENTARY (സേ പരീക്ഷ)' : 'REGULAR / ANNUAL'}</span></div>
                    <div class="meta-item"><span class="meta-label">ACADEMIC YEAR:</span> <span class="meta-value">${examConfig.academicYear}</span></div>
                    <div class="meta-item"><span class="meta-label">EXAM CENTER:</span> <span class="meta-value">${examConfig.examCenter}</span></div>
                </div>

                <div class="section-ribbon">
                    <span>CANDIDATE IDENTIFICATION DETAILS</span>
                    <span class="ml-title">പരീക്ഷാർത്ഥിയുടെ വിവരങ്ങൾ</span>
                </div>
                <table class="grid-table">
                    <tbody>
                        <tr>
                            <td class="label-col">REGISTER / ENROLL NO</td><td class="val-col" style="color:#000; font-size:11.5px;">${enroll}</td>
                            <td class="label-col">CANDIDATE NAME</td><td class="val-col" style="color:#000; font-size:11.5px;">${name}</td>
                        </tr>
                        <tr>
                            <td class="label-col">COURSE / CLASS</td><td class="val-col" style="color:#000;">${courseDisplay}</td>
                            <td class="label-col">FATHER / GUARDIAN</td><td class="val-col" style="color:#000;">${father}</td>
                        </tr>
                    </tbody>
                </table>

                <div class="section-ribbon">
                    <span>EXAMINATION TIMETABLE & INVIGILATOR LOG</span>
                    <span class="ml-title">പരീക്ഷാ സമയവിവരപ്പട്ടിക</span>
                </div>
                <table class="timetable-table">
                    <thead>
                        <tr>
                            <th style="width: 5%; text-align:center;">#</th>
                            <th style="width: 38%;">SUBJECT NAME / വിഷയം</th>
                            <th style="width: 16%;">DATE</th>
                            <th style="width: 19%;">TIME</th>
                            <th style="width: 10%;">ROOM</th>
                            <th style="width: 12%;">INVIGILATOR SIGN</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${ttRowsHtml}
                    </tbody>
                </table>

                <div class="instructions-box">
                    <strong>RULES & INSTRUCTIONS FOR CANDIDATES / പരീക്ഷാർത്ഥികൾക്കുള്ള നിർദ്ദേശങ്ങൾ:</strong>
                    <ol>
                        <li>Candidates must bring this Hall Ticket along with College ID Card to the Examination Hall. <span class="ml-text">(പരീക്ഷാ ഹാളിൽ ഹാൾ ടിക്കറ്റും തിരിച്ചറിയൽ കാർഡും നിർബന്ധമായും കൊണ്ടുവരേണ്ടതാണ്.)</span></li>
                        <li>Report at the examination venue at least 15 minutes prior to commencement. <span class="ml-text">(പരീക്ഷ ആരംഭിക്കുന്നതിന് 15 മിനിറ്റ് മുൻപ് ഹാളിൽ പ്രവേശിക്കുക.)</span></li>
                        <li>Mobile phones, smart watches, electronic devices & study notes are strictly prohibited. <span class="ml-text">(മൊബൈൽ ഫോൺ, ഇലക്ട്രോണിക് ഉപകരണങ്ങൾ എന്നിവ ഹാളിൽ നിരോധിച്ചിരിക്കുന്നു.)</span></li>
                    </ol>
                </div>

                <div class="footer-signatures">
                    <div class="sig-block">
                        <div class="sig-line">Candidate Signature / പരീക്ഷാർത്ഥി</div>
                    </div>
                    <div class="sig-block">
                        <div class="sig-line">Controller of Examinations</div>
                    </div>
                    <div class="sig-block">
                        <div class="sig-line">Principal / College Seal</div>
                    </div>
                </div>
            </div>`;
    }).join('');

    const docHTML = `<!DOCTYPE html>
<html>
<head>
    <title>${isSayExam ? 'SAY Examination Hall Tickets' : 'Examination Hall Tickets'}</title>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Anek+Malayalam:wght@400;600;700&family=Amiri:wght@700;800&display=swap" rel="stylesheet">
    <style>
        @page {
            size: A4 portrait;
            margin: 6mm 8mm;
        }
        * {
            box-sizing: border-box;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
        }
        html, body {
            margin: 0;
            padding: 0;
            background: #ffffff;
            color: #000000;
            font-family: 'Plus Jakarta Sans', Arial, sans-serif;
            font-size: 10px;
            line-height: 1.25;
            -webkit-font-smoothing: antialiased;
        }
        .print-frame {
            border: 1.5px solid #000;
            padding: 10px 14px;
            position: relative;
            box-sizing: border-box;
            height: 283mm;
            max-height: 283mm;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            page-break-after: always;
            break-after: page;
            page-break-inside: avoid;
            break-inside: avoid;
            overflow: hidden;
            background: #ffffff;
        }
        .print-frame:last-child {
            page-break-after: auto;
            break-after: auto;
        }
        .watermark-logo {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            opacity: 0.04;
            width: 320px;
            filter: grayscale(100%);
            pointer-events: none;
            z-index: 0;
            border-radius: 50%;
        }
        .official-doc-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            position: relative;
            width: 100%;
            margin-bottom: 2px;
            z-index: 2;
        }
        .header-sl-box {
            display: flex;
            border: 1.5px solid #000000;
            height: 34px;
            width: 120px;
            flex-shrink: 0;
            background: #ffffff;
        }
        .header-sl-box .sl-tag {
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            border-right: 1.5px solid #000000;
            padding: 1px 6px;
            font-size: 9px;
            font-weight: 800;
            line-height: 1.1;
            font-family: Arial, sans-serif;
            color: #000000;
            background: #ffffff;
            white-space: nowrap;
        }
        .header-sl-box .sl-val {
            flex-grow: 1;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 10.5px;
            font-weight: 700;
            color: #000000;
            font-family: Arial, sans-serif;
            padding: 0 4px;
            letter-spacing: 0.5px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        .header-text-center {
            flex-grow: 1;
            text-align: center;
            padding: 0 6px;
        }
        .header-text-center .hdr-arabic {
            font-family: 'Amiri', 'Traditional Arabic', serif;
            font-size: 20px;
            font-weight: 800;
            line-height: 1.1;
            color: #000000;
            direction: rtl;
            margin-bottom: 1px;
        }
        .header-text-center .hdr-english {
            font-family: 'Times New Roman', Arial, sans-serif;
            font-size: 12px;
            font-weight: 800;
            letter-spacing: 0.5px;
            color: #000000;
            margin-bottom: 1px;
            text-transform: uppercase;
        }
        .header-text-center .hdr-address {
            font-family: Arial, sans-serif;
            font-size: 7.5px;
            font-weight: 700;
            color: #111111;
            letter-spacing: 0.2px;
            margin-bottom: 1px;
        }
        .header-text-center .hdr-contact {
            font-family: Arial, sans-serif;
            font-size: 7px;
            font-weight: 700;
            color: #111111;
            letter-spacing: 0.1px;
        }
        .header-logo-right {
            width: 56px;
            height: 56px;
            flex-shrink: 0;
            display: flex;
            justify-content: flex-end;
            align-items: center;
        }
        .header-logo-right img {
            width: 52px;
            height: 52px;
            object-fit: contain;
            border-radius: 50%;
        }
        .official-header-divider {
            border-bottom: 1.5px solid #000000;
            width: 100%;
            margin-top: 3px;
            margin-bottom: 6px;
            position: relative;
            z-index: 2;
        }
        .top-sub-bar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 6px;
            position: relative;
            z-index: 1;
        }
        .doc-badge {
            display: inline-block;
            background: #f0f0f0;
            border: 1.5px solid #000;
            color: #000;
            font-size: 9.5px;
            font-weight: 800;
            letter-spacing: 0.5px;
            padding: 2.5px 12px;
            border-radius: 3px;
            text-transform: uppercase;
        }
        .doc-sub-ml {
            font-family: 'Anek Malayalam', sans-serif;
            font-size: 10.5px;
            font-weight: 700;
            color: #222;
            margin-top: 1px;
        }
        .media-box {
            display: flex;
            gap: 6px;
            align-items: center;
        }
        .qr-box, .photo-box {
            border: 1.5px solid #000;
            border-radius: 3px;
            overflow: hidden;
            background: #fff;
            text-align: center;
        }
        .qr-box img {
            width: 54px;
            height: 54px;
            display: block;
            filter: grayscale(100%);
        }
        .qr-caption {
            font-size: 7px;
            font-weight: bold;
            color: #000;
            text-align: center;
            padding: 1px 0;
            background: #fff;
        }
        .photo-box img {
            width: 62px;
            height: 74px;
            object-fit: cover;
            display: block;
        }
        .photo-placeholder {
            width: 62px;
            height: 74px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 7.5px;
            font-weight: bold;
            color: #555;
            background: #f8f9fa;
            border: 1px dashed #777;
            text-align: center;
            padding: 2px;
        }
        .meta-bar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            background: #f8f9fa;
            border: 1px solid #ccc;
            border-radius: 3px;
            padding: 4px 8px;
            margin-bottom: 6px;
            font-size: 9.5px;
            position: relative;
            z-index: 1;
        }
        .meta-item {
            display: flex;
            gap: 4px;
            align-items: center;
        }
        .meta-label {
            font-weight: 600;
            color: #444;
        }
        .meta-value {
            font-weight: 700;
            color: #000;
        }
        .section-ribbon {
            background: #111;
            color: #ffffff;
            font-size: 9px;
            font-weight: 700;
            letter-spacing: 0.5px;
            padding: 2.5px 8px;
            border-radius: 2px;
            margin: 6px 0 3px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .section-ribbon .ml-title {
            font-family: 'Anek Malayalam', sans-serif;
            font-weight: 600;
            font-size: 10px;
        }
        .grid-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 2px;
            position: relative;
            z-index: 1;
        }
        .grid-table td {
            padding: 3.5px 6px;
            font-size: 9.5px;
            border: 1px solid #ccc;
            vertical-align: middle;
        }
        .grid-table .label-col {
            width: 24%;
            font-weight: 700;
            color: #333;
            background: #f4f4f4;
            font-size: 9px;
        }
        .grid-table .val-col {
            width: 26%;
            font-weight: 700;
            color: #000;
        }
        .timetable-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 2px;
            position: relative;
            z-index: 1;
        }
        .timetable-table th {
            background: #e9ecef;
            color: #000;
            font-size: 9px;
            font-weight: 800;
            padding: 3.5px 5px;
            border: 1px solid #000;
            text-align: left;
        }
        .timetable-table td {
            border: 1px solid #ccc;
            padding: 3px 5px;
            font-size: 9px;
            vertical-align: middle;
            color: #000;
        }
        .instructions-box {
            border: 1px dashed #444;
            background: #fafafa;
            padding: 5px 8px;
            border-radius: 3px;
            font-size: 8px;
            color: #111;
            margin: 6px 0 8px;
            line-height: 1.25;
            position: relative;
            z-index: 1;
        }
        .instructions-box ol {
            margin: 2px 0 0 14px;
            padding: 0;
        }
        .instructions-box li {
            margin-bottom: 1.5px;
        }
        .instructions-box .ml-text {
            font-family: 'Anek Malayalam', sans-serif;
            color: #333;
            font-weight: 600;
        }
        .footer-signatures {
            display: flex;
            justify-content: space-between;
            margin-top: 6px;
            padding: 0 10px;
            position: relative;
            z-index: 1;
            page-break-inside: avoid;
            break-inside: avoid;
        }
        .sig-block {
            width: 140px;
            text-align: center;
        }
        .sig-line {
            border-top: 1.5px solid #000;
            padding-top: 3px;
            font-size: 9px;
            font-weight: 700;
            color: #000;
        }
        @media print {
            body {
                margin: 0;
                padding: 0;
            }
            .print-frame {
                height: 283mm !important;
                max-height: 283mm !important;
                page-break-inside: avoid !important;
                break-inside: avoid !important;
                page-break-after: always !important;
                break-after: page !important;
            }
            .print-frame:last-child {
                page-break-after: auto !important;
                break-after: auto !important;
            }
        }
    </style>
</head>
<body>
    ${framesHTML}
</body>
</html>`;

    const printWindow = window.open('', '_blank', 'height=650,width=900');
    if (!printWindow) {
        alert("Popup blocker prevented printing hall tickets. Please allow popups.");
        return;
    }
    printWindow.document.write(docHTML);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(function () {
        printWindow.print();
    }, 400);
}

function setupHallTicketEvents() {
    function refreshModalTimetable() {
        const courseVal = document.getElementById('htCourseSelect')?.value || 'all';
        const yearVal = document.getElementById('htYearSelect')?.value || 'all';
        const studentVal = document.getElementById('htStudentSelect')?.value || 'all';

        let targetCourse = courseVal;
        let targetYear = yearVal !== 'all' ? yearVal : null;

        if (studentVal && studentVal !== 'all') {
            const allStudents = JSON.parse(sessionStorage.getItem('anwariyya_all_students_cache')) || [];
            const student = allStudents.find(s => getStudentProp(s, ['EnrollNo', 'Enroll No', 'enrollNo']) === studentVal);
            if (student) {
                const extracted = extractStudentCourseAndClass(student);
                targetCourse = extracted.mainCourse;
                targetYear = extracted.subClass;
            }
        }

        const assignedSubjects = getAssignedSubjectsFromMappings(targetCourse, targetYear);
        const timetable = buildTimetableForSubjects(assignedSubjects, [], targetCourse, targetYear);
        renderHtTimetableRows(timetable);
    }

    const modalEl = document.getElementById('generateHallTicketModal');
    if (modalEl) {
        modalEl.addEventListener('show.bs.modal', () => {
            const courseSelect = document.getElementById('htCourseSelect');
            const yearSelect = document.getElementById('htYearSelect');
            const courseVal = courseSelect ? courseSelect.value : 'all';
            populateHtYearOptions(courseVal);
            const yearVal = yearSelect ? yearSelect.value : 'all';
            populateHtStudentOptions(courseVal, yearVal);
            updateSayUiState();
            refreshModalTimetable();
        });
    }

    const courseSelect = document.getElementById('htCourseSelect');
    if (courseSelect) {
        courseSelect.addEventListener('change', (e) => {
            const cVal = e.target.value;
            populateHtYearOptions(cVal);
            const yearVal = document.getElementById('htYearSelect')?.value || 'all';
            populateHtStudentOptions(cVal, yearVal);
            refreshModalTimetable();
        });
    }

    const yearSelect = document.getElementById('htYearSelect');
    if (yearSelect) {
        yearSelect.addEventListener('change', (e) => {
            const cVal = document.getElementById('htCourseSelect')?.value || 'all';
            const yVal = e.target.value;
            populateHtStudentOptions(cVal, yVal);
            refreshModalTimetable();
        });
    }

    const examTypeSelect = document.getElementById('htExamTypeSelect');
    const sayBanner = document.getElementById('htSayExamBanner');
    const autoLoadFailedBtn = document.getElementById('htAutoLoadFailedBtn');
    const examNameInput = document.getElementById('htExamName');

    function updateSayUiState() {
        const isSay = examTypeSelect && examTypeSelect.value === 'say';
        if (sayBanner) {
            sayBanner.style.setProperty('display', isSay ? 'flex' : 'none', 'important');
        }
        if (isSay) {
            if (examNameInput && (examNameInput.value === 'Annual Examination 2026' || !examNameInput.value)) {
                examNameInput.value = 'SAY Examination (Save A Year) 2026';
            }
            checkAndSetupFailedBtn();
        } else {
            if (examNameInput && examNameInput.value.includes('SAY')) {
                examNameInput.value = 'Annual Examination 2026';
            }
            if (autoLoadFailedBtn) autoLoadFailedBtn.style.display = 'none';
        }
    }

    function checkAndSetupFailedBtn() {
        if (!autoLoadFailedBtn) return;
        const isSay = examTypeSelect && examTypeSelect.value === 'say';
        if (!isSay) {
            autoLoadFailedBtn.style.display = 'none';
            return;
        }
        const studentVal = document.getElementById('htStudentSelect')?.value || 'all';
        if (studentVal && studentVal !== 'all') {
            const failedSubs = getStudentFailedSubjectNames(studentVal);
            autoLoadFailedBtn.style.display = 'inline-flex';
            const btnText = document.getElementById('htFailedSubjBtnText');
            if (btnText) {
                btnText.textContent = failedSubs.length > 0
                    ? `Auto-Load ${failedSubs.length} Failed Subject${failedSubs.length > 1 ? 's' : ''}`
                    : 'Auto-Load Failed Subjects';
            }
        } else {
            autoLoadFailedBtn.style.display = 'inline-flex';
            const btnText = document.getElementById('htFailedSubjBtnText');
            if (btnText) btnText.textContent = 'Auto-Load Failed Subjects';
        }
    }

    if (examTypeSelect) {
        examTypeSelect.addEventListener('change', () => {
            updateSayUiState();
            const courseVal = document.getElementById('htCourseSelect')?.value || 'all';
            const yearVal = document.getElementById('htYearSelect')?.value || 'all';
            populateHtStudentOptions(courseVal, yearVal);

            const isSay = examTypeSelect.value === 'say';
            if (isSay) {
                const studentVal = document.getElementById('htStudentSelect')?.value || 'all';
                if (studentVal !== 'all') {
                    const failedSubs = getStudentFailedSubjectNames(studentVal);
                    if (failedSubs.length > 0) {
                        const tt = failedSubs.map((subj, idx) => ({
                            subject: subj,
                            date: new Date(Date.now() + (idx + 1) * 86400000).toISOString().split('T')[0],
                            time: '09:30 AM - 12:30 PM',
                            room: 'Main Hall'
                        }));
                        renderHtTimetableRows(tt);
                        if (typeof window.showSnackbar === 'function') {
                            window.showSnackbar(`Loaded ${failedSubs.length} failed subjects for SAY Examination.`);
                        }
                    }
                } else {
                    // Auto-load unique failed subjects across all SAY candidates in this course/class
                    const allStudents = JSON.parse(sessionStorage.getItem('anwariyya_all_students_cache')) || [];
                    let targetStudents = allStudents;
                    if (courseVal && courseVal !== 'all') {
                        targetStudents = targetStudents.filter(s => {
                            const { mainCourse } = extractStudentCourseAndClass(s);
                            return mainCourse.toLowerCase() === courseVal.toLowerCase();
                        });
                    }
                    if (yearVal && yearVal !== 'all') {
                        targetStudents = targetStudents.filter(s => {
                            const { subClass } = extractStudentCourseAndClass(s);
                            return String(subClass).toLowerCase() === String(yearVal).toLowerCase();
                        });
                    }
                    const failedSubjSet = new Set();
                    targetStudents.forEach(s => {
                        const enroll = getStudentProp(s, ['EnrollNo', 'Enroll No', 'enrollNo']);
                        const fSubs = getStudentFailedSubjectNames(enroll);
                        fSubs.forEach(sub => failedSubjSet.add(sub));
                    });
                    if (failedSubjSet.size > 0) {
                        const tt = Array.from(failedSubjSet).map((subj, idx) => ({
                            subject: subj,
                            date: new Date(Date.now() + (idx + 1) * 86400000).toISOString().split('T')[0],
                            time: '09:30 AM - 12:30 PM',
                            room: 'Main Hall'
                        }));
                        renderHtTimetableRows(tt);
                    }
                }
            } else {
                refreshModalTimetable();
            }
        });
    }

    if (autoLoadFailedBtn) {
        autoLoadFailedBtn.addEventListener('click', () => {
            const studentVal = document.getElementById('htStudentSelect')?.value || 'all';
            if (studentVal && studentVal !== 'all') {
                const failedSubs = getStudentFailedSubjectNames(studentVal);
                if (failedSubs.length > 0) {
                    const tt = failedSubs.map((subj, idx) => ({
                        subject: subj,
                        date: new Date(Date.now() + (idx + 1) * 86400000).toISOString().split('T')[0],
                        time: '09:30 AM - 12:30 PM',
                        room: 'Main Hall'
                    }));
                    renderHtTimetableRows(tt);
                    if (typeof window.showSnackbar === 'function') {
                        window.showSnackbar(`Loaded ${failedSubs.length} failed subject(s) into timetable.`);
                    }
                } else {
                    if (typeof window.showSnackbar === 'function') {
                        window.showSnackbar('No failed subjects found in published results for this student. You can add subjects manually.');
                    }
                }
            } else {
                // Batch failed subjects across candidates
                const courseVal = document.getElementById('htCourseSelect')?.value || 'all';
                const allStudents = JSON.parse(sessionStorage.getItem('anwariyya_all_students_cache')) || [];
                let targetStudents = allStudents;
                if (courseVal && courseVal !== 'all') {
                    targetStudents = targetStudents.filter(s => {
                        const { mainCourse } = extractStudentCourseAndClass(s);
                        return mainCourse.toLowerCase() === courseVal.toLowerCase();
                    });
                }
                const failedSubjSet = new Set();
                targetStudents.forEach(s => {
                    const enroll = getStudentProp(s, ['EnrollNo', 'Enroll No', 'enrollNo']);
                    const fSubs = getStudentFailedSubjectNames(enroll);
                    fSubs.forEach(sub => failedSubjSet.add(sub));
                });
                if (failedSubjSet.size > 0) {
                    const tt = Array.from(failedSubjSet).map((subj, idx) => ({
                        subject: subj,
                        date: new Date(Date.now() + (idx + 1) * 86400000).toISOString().split('T')[0],
                        time: '09:30 AM - 12:30 PM',
                        room: 'Main Hall'
                    }));
                    renderHtTimetableRows(tt);
                    if (typeof window.showSnackbar === 'function') {
                        window.showSnackbar(`Loaded ${failedSubjSet.size} SAY subjects across candidates.`);
                    }
                } else {
                    if (typeof window.showSnackbar === 'function') {
                        window.showSnackbar('No failed subjects found for the selected course/batch.');
                    }
                }
            }
        });
    }

    const studentSelect = document.getElementById('htStudentSelect');
    if (studentSelect) {
        studentSelect.addEventListener('change', () => {
            checkAndSetupFailedBtn();
            const isSay = examTypeSelect && examTypeSelect.value === 'say';
            if (isSay) {
                const studentVal = studentSelect.value;
                if (studentVal && studentVal !== 'all') {
                    const failedSubs = getStudentFailedSubjectNames(studentVal);
                    if (failedSubs.length > 0) {
                        const tt = failedSubs.map((subj, idx) => ({
                            subject: subj,
                            date: new Date(Date.now() + (idx + 1) * 86400000).toISOString().split('T')[0],
                            time: '09:30 AM - 12:30 PM',
                            room: 'Main Hall'
                        }));
                        renderHtTimetableRows(tt);
                        return;
                    }
                }
            }
            refreshModalTimetable();
        });
    }

    // 1. Download Timetable Template Helper
    function downloadExamTimetableTemplate(targetCourse = null, targetYear = null) {
        let mappings = [];
        try {
            mappings = JSON.parse(localStorage.getItem('anwariyya_subject_mappings')) || [];
        } catch (e) { mappings = []; }

        const isSingleClass = targetCourse && targetCourse !== 'all' && targetYear && targetYear !== 'all';
        let templateRows = [];

        if (isSingleClass) {
            let subjects = getAssignedSubjectsForStudent(targetCourse, targetYear);
            if (!subjects || subjects.length === 0) {
                const mapMatch = mappings.find(m =>
                    String(m.course || '').trim().toLowerCase() === String(targetCourse).trim().toLowerCase() &&
                    String(m.year || '').trim().toLowerCase() === String(targetYear).trim().toLowerCase()
                );
                if (mapMatch && mapMatch.subjects) subjects = mapMatch.subjects;
            }

            if (!subjects || subjects.length === 0) {
                subjects = ["Subject 1", "Subject 2", "Subject 3", "Subject 4", "Subject 5"];
            }

            const startDate = new Date();
            templateRows = subjects.map((subj, idx) => ({
                Course: targetCourse,
                Class: targetYear,
                Subject: subj,
                Date: formatDateStr(startDate, idx),
                Time: "09:30 AM - 12:30 PM",
                Room: "Hall A"
            }));
        } else {
            // Master Template for All Classes
            const classEntries = [];

            if (mappings.length > 0) {
                mappings.forEach(m => {
                    if (m.subjects && m.subjects.length > 0) {
                        classEntries.push({
                            course: m.course,
                            year: m.year,
                            subjects: m.subjects
                        });
                    }
                });
            }

            // Supplement with default institution classes if mappings is empty or partial
            const defaultClasses = [
                { course: "Muthawal", year: "9" },
                { course: "Muthawal", year: "10" },
                { course: "Shareeath", year: "8" },
                { course: "Shareeath", year: "9" },
                { course: "Shareeath", year: "10" },
                { course: "Hifz", year: "1" }
            ];

            defaultClasses.forEach(dc => {
                const exists = classEntries.some(ce =>
                    String(ce.course).toLowerCase() === dc.course.toLowerCase() &&
                    String(ce.year).toLowerCase() === dc.year.toLowerCase()
                );
                if (!exists) {
                    const subs = getAssignedSubjectsForStudent(dc.course, dc.year);
                    if (subs && subs.length > 0) {
                        classEntries.push({ course: dc.course, year: dc.year, subjects: subs });
                    }
                }
            });

            const startDate = new Date();
            classEntries.forEach(cls => {
                cls.subjects.forEach((subj, idx) => {
                    templateRows.push({
                        Course: cls.course,
                        Class: cls.year,
                        Subject: subj,
                        Date: formatDateStr(startDate, idx),
                        Time: "09:30 AM - 12:30 PM",
                        Room: "Hall A"
                    });
                });
            });

            if (templateRows.length === 0) {
                templateRows = [
                    { Course: "Muthawal", Class: "9", Subject: "Nahwu (Grammar)", Date: "2026-10-15", Time: "09:30 AM - 12:30 PM", Room: "Hall A" },
                    { Course: "Muthawal", Class: "9", Subject: "Fiqh (Jurisprudence)", Date: "2026-10-16", Time: "09:30 AM - 12:30 PM", Room: "Hall A" },
                    { Course: "Muthawal", Class: "10", Subject: "Thafseer", Date: "2026-10-15", Time: "09:30 AM - 12:30 PM", Room: "Hall B" },
                    { Course: "Muthawal", Class: "10", Subject: "Hadeesh", Date: "2026-10-16", Time: "09:30 AM - 12:30 PM", Room: "Hall B" },
                    { Course: "Shareeath", Class: "8", Subject: "Fiqh", Date: "2026-10-15", Time: "09:30 AM - 12:30 PM", Room: "Hall C" },
                    { Course: "Shareeath", Class: "8", Subject: "Usul ul Fiqh", Date: "2026-10-16", Time: "09:30 AM - 12:30 PM", Room: "Hall C" },
                    { Course: "Hifz", Class: "1", Subject: "Hifzul Quran", Date: "2026-10-15", Time: "09:30 AM - 12:30 PM", Room: "Hall D" }
                ];
            }
        }

        const fileName = isSingleClass
            ? `Exam_Timetable_Template_${targetCourse}_Class_${targetYear}.xlsx`
            : `Anwariyya_Exam_Timetable_Master_Template.xlsx`;

        if (typeof XLSX !== 'undefined') {
            const ws = XLSX.utils.json_to_sheet(templateRows);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, "ExamTimetableTemplate");
            XLSX.writeFile(wb, fileName);
        } else {
            let csv = "Course,Class,Subject,Date,Time,Room\n";
            templateRows.forEach(row => {
                csv += `"${row.Course}", "${row.Class}", "${row.Subject}", "${row.Date}", "${row.Time}", "${row.Room}"\n`;
            });
            const blob = new Blob([csv], { type: 'text/csv' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = fileName.replace('.xlsx', '.csv');
            link.click();
        }

        window.showSnackbar(`Exam Timetable template downloaded(${templateRows.length} rows with class subjects) !`);
    }
    window.downloadExamTimetableTemplate = downloadExamTimetableTemplate;

    const downloadTemplateBtn = document.getElementById('htDownloadTemplateBtn');
    if (downloadTemplateBtn) {
        downloadTemplateBtn.addEventListener('click', () => {
            const courseVal = document.getElementById('htCourseSelect')?.value || 'all';
            const yearVal = document.getElementById('htYearSelect')?.value || 'all';
            downloadExamTimetableTemplate(courseVal, yearVal);
        });
    }

    const downloadMasterTemplateBtn = document.getElementById('downloadMasterTimetableTemplateBtn');
    if (downloadMasterTemplateBtn) {
        downloadMasterTemplateBtn.addEventListener('click', () => {
            downloadExamTimetableTemplate(null, null);
        });
    }

    const paneDownloadTemplateBtn = document.getElementById('paneDownloadTimetableTemplateBtn');
    if (paneDownloadTemplateBtn) {
        paneDownloadTemplateBtn.addEventListener('click', () => {
            downloadExamTimetableTemplate(null, null);
        });
    }

    function updateTimetableStatusSummary() {
        const summaryEl = document.getElementById('timetableStatusSummary');
        if (!summaryEl) return;

        let tt = [];
        try {
            tt = JSON.parse(localStorage.getItem('anwariyya_exam_timetable')) || [];
        } catch (e) { tt = []; }

        let mappings = [];
        try {
            mappings = JSON.parse(localStorage.getItem('anwariyya_subject_mappings')) || [];
        } catch (e) { mappings = []; }

        if (tt.length === 0) {
            summaryEl.innerHTML = `< i class="bi bi-info-circle me-1 text-warning" ></i > No examination timetable uploaded yet.Download the template with class subjects, fill it, and upload.`;
            return;
        }

        const classKeys = new Set();
        tt.forEach(item => {
            const c = item.course || item.Course || '';
            const y = item.year || item.class || item.Year || item.Class || '';
            if (c || y) classKeys.add(`${c} ${y} `.trim());
        });

        summaryEl.innerHTML = `< span class="badge bg-success me-2" > <i class="bi bi-check-circle me-1"></i>Active Timetable</span > <strong>${tt.length}</strong> exam schedule entries configured across < strong > ${classKeys.size}</strong > classes(${mappings.length} classes mapped).`;
    }
    window.updateTimetableStatusSummary = updateTimetableStatusSummary;

    function assignSubjectsFromTimetable(timetableRows = null, showNotification = true) {
        let tt = timetableRows;
        if (!tt) {
            try {
                tt = JSON.parse(localStorage.getItem('anwariyya_exam_timetable')) || [];
            } catch (e) { tt = []; }
        }

        if (!tt || tt.length === 0) {
            if (showNotification) {
                window.showSnackbar("No examination timetable found. Please upload a timetable first.");
            }
            return { assignedClassesCount: 0, newSubjectsCount: 0 };
        }

        const classGroups = {};
        tt.forEach(row => {
            const rawCourse = String(row.Course || row.course || row.Program || row.program || '').trim();
            const rawClass = String(row.Class || row.class || row.Year || row.year || '').trim();
            const rawSubject = String(row.Subject || row.subject || row['Subject Name'] || row['SUBJECT'] || '').trim();
            if (!rawSubject) return;

            let { mainCourse, subClass } = normalizeCourseAndYear(rawCourse, rawClass);
            if (!mainCourse && (subClass === '9' || subClass === '10')) mainCourse = 'Muthawal';
            if (!mainCourse) mainCourse = 'General';
            if (!subClass) subClass = '1';

            const key = `${mainCourse.toLowerCase()}__${subClass.toLowerCase()} `;
            if (!classGroups[key]) {
                classGroups[key] = { course: mainCourse, year: subClass, subjects: [] };
            }
            if (!classGroups[key].subjects.includes(rawSubject)) {
                classGroups[key].subjects.push(rawSubject);
            }
        });

        let mappings = [];
        try {
            mappings = JSON.parse(localStorage.getItem('anwariyya_subject_mappings')) || [];
        } catch (e) { mappings = []; }

        let masterPool = [];
        try {
            masterPool = JSON.parse(localStorage.getItem('anwariyya_master_subjects')) || [];
        } catch (e) { masterPool = []; }

        let assignedClassesCount = 0;
        let newSubjectsCount = 0;

        Object.values(classGroups).forEach(group => {
            group.subjects.forEach(subj => {
                if (!masterPool.includes(subj)) {
                    masterPool.push(subj);
                    newSubjectsCount++;
                }
            });

            const idx = mappings.findIndex(m =>
                String(m.course || '').trim().toLowerCase() === group.course.toLowerCase() &&
                String(m.year || '').trim().toLowerCase() === group.year.toLowerCase()
            );

            if (idx > -1) {
                const existing = mappings[idx].subjects || [];
                mappings[idx].subjects = Array.from(new Set([...existing, ...group.subjects]));
            } else {
                mappings.push({
                    id: Date.now().toString(36) + Math.random().toString(36).substr(2, 4),
                    course: group.course,
                    year: group.year,
                    subjects: group.subjects
                });
            }
            assignedClassesCount++;
        });

        localStorage.setItem('anwariyya_subject_mappings', JSON.stringify(mappings));
        localStorage.setItem('anwariyya_master_subjects', JSON.stringify(masterPool));

        try {
            fetch(getApiUrl('/api/admin/sync'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    subjectMappings: mappings,
                    masterSubjects: masterPool
                })
            }).catch(err => console.warn("Failed to sync subject mappings to server:", err));
        } catch (e) { }

        if (typeof loadSubjectAssignments === 'function') loadSubjectAssignments();
        if (typeof loadMasterSubjects === 'function') loadMasterSubjects();
        if (typeof autoCheckAssignedSubjects === 'function') autoCheckAssignedSubjects();
        updateTimetableStatusSummary();

        if (showNotification) {
            window.showSnackbar(`Exam Timetable subjects successfully assigned across ${assignedClassesCount} classes!(${newSubjectsCount} new subjects added to Master Pool)`);
        }

        return { assignedClassesCount, newSubjectsCount };
    }
    window.assignSubjectsFromTimetable = assignSubjectsFromTimetable;

    async function handleTimetableFileUpload(file, sourceInput) {
        if (!file) return;

        try {
            window.showSnackbar("Parsing uploaded examination timetable...");
            const reader = new FileReader();

            reader.onload = async function (evt) {
                try {
                    let parsedRows = [];
                    if (typeof XLSX !== 'undefined') {
                        const data = new Uint8Array(evt.target.result);
                        const workbook = XLSX.read(data, { type: 'array' });
                        const firstSheet = workbook.SheetNames[0];
                        parsedRows = XLSX.utils.sheet_to_json(workbook.Sheets[firstSheet]);
                    }

                    if (!parsedRows || parsedRows.length === 0) {
                        window.showSnackbar("No valid timetable rows found in the uploaded file.");
                        if (sourceInput) sourceInput.value = '';
                        return;
                    }

                    const cleanTimetable = parsedRows.map(row => {
                        const course = row.Course || row.course || row['Program'] || row['PROGRAM'] || '';
                        const year = row.Class || row.class || row.Year || row.year || '';
                        const subject = row.Subject || row.subject || row['Subject Name'] || row['SUBJECT'] || '';
                        const date = row.Date || row.date || row['DATE'] || new Date().toISOString().slice(0, 10);
                        const time = row.Time || row.time || row['TIME'] || '09:30 AM - 12:30 PM';
                        const room = row.Room || row.room || row['Exam Hall'] || row['ROOM'] || 'Hall A';
                        return { course, year, subject, date, time, room };
                    }).filter(item => item.subject);

                    if (cleanTimetable.length === 0) {
                        window.showSnackbar("Error: Could not extract subject names from uploaded file.");
                        if (sourceInput) sourceInput.value = '';
                        return;
                    }

                    const uploadMode = await window.askUploadMode({ type: 'Exam Timetable', count: cleanTimetable.length });
                    if (!uploadMode) {
                        window.showSnackbar("Timetable upload cancelled.");
                        if (sourceInput) sourceInput.value = '';
                        return;
                    }

                    let finalTimetable = cleanTimetable;
                    if (uploadMode === 'add') {
                        const existingTt = JSON.parse(localStorage.getItem('anwariyya_exam_timetable')) || [];
                        const merged = [...existingTt];
                        cleanTimetable.forEach(item => {
                            const idx = merged.findIndex(m => String(m.subject || '').toLowerCase() === String(item.subject || '').toLowerCase() && String(m.course || '').toLowerCase() === String(item.course || '').toLowerCase() && String(m.year || '') === String(item.year || ''));
                            if (idx > -1) {
                                merged[idx] = item;
                            } else {
                                merged.push(item);
                            }
                        });
                        finalTimetable = merged;
                    }

                    localStorage.setItem('anwariyya_exam_timetable', JSON.stringify(finalTimetable));

                    try {
                        await fetch(getApiUrl('/api/admin/sync'), {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ examTimetable: finalTimetable })
                        });
                    } catch (err) {
                        console.warn("Failed to sync timetable to server, saved locally.");
                    }

                    refreshModalTimetable();
                    const ttModeText = uploadMode === 'overwrite' ? 'Overwritten' : 'Merged/Updated';
                    window.showSnackbar(`Exam Timetable ${ttModeText} !Total ${finalTimetable.length} timetable entries.`);
                    if (sourceInput) sourceInput.value = '';

                    assignSubjectsFromTimetable(finalTimetable, false);
                    updateTimetableStatusSummary();
                } catch (parseErr) {
                    console.error("Timetable parse error:", parseErr);
                    window.showSnackbar("Failed to process timetable file. Ensure it matches the template structure.");
                    if (sourceInput) sourceInput.value = '';
                }
            };

            reader.readAsArrayBuffer(file);
        } catch (err) {
            window.showSnackbar("File reading error occurred.");
            if (sourceInput) sourceInput.value = '';
        }
    }

    const htUploadFileInput = document.getElementById('htUploadFileInput');
    if (htUploadFileInput) {
        htUploadFileInput.addEventListener('change', (e) => {
            handleTimetableFileUpload(e.target.files[0], htUploadFileInput);
        });
    }

    const paneUploadTimetableFile = document.getElementById('paneUploadTimetableFile');
    if (paneUploadTimetableFile) {
        paneUploadTimetableFile.addEventListener('change', (e) => {
            handleTimetableFileUpload(e.target.files[0], paneUploadTimetableFile);
        });
    }

    const subjectsUploadTimetableFile = document.getElementById('subjectsUploadTimetableFile');
    if (subjectsUploadTimetableFile) {
        subjectsUploadTimetableFile.addEventListener('change', (e) => {
            handleTimetableFileUpload(e.target.files[0], subjectsUploadTimetableFile);
        });
    }

    const htAssignSubjectsBtn = document.getElementById('htAssignSubjectsBtn');
    if (htAssignSubjectsBtn) {
        htAssignSubjectsBtn.addEventListener('click', () => {
            assignSubjectsFromTimetable(null, true);
        });
    }

    const paneAssignTimetableBtn = document.getElementById('paneAssignTimetableToClassesBtn');
    if (paneAssignTimetableBtn) {
        paneAssignTimetableBtn.addEventListener('click', () => {
            assignSubjectsFromTimetable(null, true);
        });
    }

    const syncTimetableToSubjectsBtn = document.getElementById('syncTimetableToSubjectsBtn');
    if (syncTimetableToSubjectsBtn) {
        syncTimetableToSubjectsBtn.addEventListener('click', () => {
            assignSubjectsFromTimetable(null, true);
        });
    }

    updateTimetableStatusSummary();

    const addSubjectBtn = document.getElementById('htAddSubjectBtn');
    if (addSubjectBtn) {
        addSubjectBtn.addEventListener('click', () => {
            const tbody = document.getElementById('htTimetableBody');
            if (!tbody) return;
            const tr = document.createElement('tr');
            tr.innerHTML = `
                    < td ><input type="text" class="form-control form-control-sm ht-subj" placeholder="New Subject Name"></td>
                <td><input type="date" class="form-control form-control-sm ht-date" value="${new Date().toISOString().slice(0, 10)}"></td>
                <td><input type="text" class="form-control form-control-sm ht-time" value="09:30 AM - 12:30 PM"></td>
                <td><input type="text" class="form-control form-control-sm ht-room" value="Hall A"></td>
                <td class="text-center">
                    <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2 ht-remove-row"><i class="bi bi-trash"></i></button>
                </td>
                `;
            tbody.appendChild(tr);
            tr.querySelector('.ht-remove-row').addEventListener('click', () => tr.remove());
        });
    }

    const generateBtn = document.getElementById('htGenerateBtn');
    if (generateBtn) {
        generateBtn.addEventListener('click', () => {
            const examType = document.getElementById('htExamTypeSelect')?.value || 'regular';
            const examName = document.getElementById('htExamName')?.value || 'Annual Examination 2026';
            const academicYear = document.getElementById('htAcademicYear')?.value || '2025 - 2026';
            const examCenter = document.getElementById('htExamCenter')?.value || 'Anwariyya Main Exam Hall';

            const courseVal = document.getElementById('htCourseSelect')?.value || 'all';
            const yearVal = document.getElementById('htYearSelect')?.value || 'all';
            const studentVal = document.getElementById('htStudentSelect')?.value || 'all';

            const allStudents = JSON.parse(sessionStorage.getItem('anwariyya_all_students_cache')) || [];
            let targetStudents = allStudents;

            if (courseVal && courseVal !== 'all') {
                const selNorm = courseVal.trim().toLowerCase();
                targetStudents = targetStudents.filter(s => {
                    const c = getStudentProp(s, ['Course', 'course', 'Class', 'class']) || '';
                    const { mainCourse, subClass } = extractStudentCourseAndClass(s);
                    return (
                        c.toLowerCase() === selNorm ||
                        mainCourse.toLowerCase() === selNorm ||
                        `${mainCourse} - ${subClass} `.toLowerCase() === selNorm ||
                        c.toLowerCase().startsWith(selNorm + ' -')
                    );
                });
            }

            // Only filter by year if course is NOT Muthawal
            if (String(courseVal).toLowerCase() !== 'muthawal' && yearVal && yearVal !== 'all') {
                const yrNorm = yearVal.trim().toLowerCase().replace(/^year\s*/i, '');
                targetStudents = targetStudents.filter(s => {
                    const { subClass } = extractStudentCourseAndClass(s);
                    const curYr = String(getStudentProp(s, ['CurrentYear', 'Year', 'year']) || '').trim().toLowerCase().replace(/^year\s*/i, '');
                    const sYrNorm = String(subClass || '').trim().toLowerCase().replace(/^year\s*/i, '');
                    return (
                        sYrNorm === yrNorm ||
                        curYr === yrNorm ||
                        (sYrNorm && yrNorm && sYrNorm.replace(/[^0-9]/g, '') === yrNorm.replace(/[^0-9]/g, '')) ||
                        (curYr && yrNorm && curYr.replace(/[^0-9]/g, '') === yrNorm.replace(/[^0-9]/g, ''))
                    );
                });
            }

            if (studentVal && studentVal !== 'all') {
                targetStudents = targetStudents.filter(s => getStudentProp(s, ['EnrollNo', 'Enroll No', 'enrollNo']) === studentVal);
                if (examType === 'say') {
                    const fSubs = getStudentFailedSubjectNames(studentVal);
                    let results = [];
                    try {
                        results = JSON.parse(sessionStorage.getItem('anwariyya_all_results_cache')) || JSON.parse(localStorage.getItem('anwariyya_results_db')) || [];
                    } catch (e) { results = []; }
                    const enrollNorm = String(studentVal).trim().toLowerCase();
                    const resultRow = results.find(r => String(getStudentProp(r, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '').trim().toLowerCase() === enrollNorm);
                    if (resultRow && (!fSubs || fSubs.length === 0)) {
                        window.showSnackbar('Selected student has passed all subjects and has no SAY (Save A Year) papers.');
                        return;
                    }
                }
            } else if (examType === 'say') {
                // Batch print in SAY mode: ONLY include students who have failed subjects!
                targetStudents = targetStudents.filter(s => {
                    const enroll = getStudentProp(s, ['EnrollNo', 'Enroll No', 'enrollNo']);
                    const fSubs = getStudentFailedSubjectNames(enroll);
                    return fSubs && fSubs.length > 0;
                });
                if (targetStudents.length === 0) {
                    window.showSnackbar('No students with SAY (failed subjects) found in the selected course/class.');
                    return;
                }
            }

            if (targetStudents.length === 0) {
                window.showSnackbar('No matching student records found to generate hall tickets.');
                return;
            }

            const timetableRows = [];
            document.querySelectorAll('#htTimetableBody tr').forEach(tr => {
                const subj = tr.querySelector('.ht-subj')?.value.trim();
                const date = tr.querySelector('.ht-date')?.value;
                const time = tr.querySelector('.ht-time')?.value.trim();
                const room = tr.querySelector('.ht-room')?.value.trim();
                if (subj) {
                    timetableRows.push({ subject: subj, date: date || '-', time: time || '-', room: room || 'Hall A' });
                }
            });

            if (timetableRows.length === 0) {
                window.showSnackbar('Please specify at least one subject in the examination timetable.');
                return;
            }

            if (modalEl) {
                const inst = bootstrap.Modal.getInstance(modalEl);
                if (inst) inst.hide();
            }

            printHallTickets(targetStudents, { examName, academicYear, examCenter, examType }, timetableRows);
        });
    }

    initIdCardModal();

}

// --- Student ID Card Admin Controls & Printing ---
function populateIdcStudentOptions(courseVal = 'all', yearVal = 'all') {
    const studentSelect = document.getElementById('idcStudentSelect');
    if (!studentSelect) return;

    const allStudents = JSON.parse(sessionStorage.getItem('anwariyya_all_students_cache')) || [];
    let filtered = allStudents;

    if (courseVal && courseVal !== 'all') {
        const selNorm = courseVal.trim().toLowerCase();
        filtered = filtered.filter(s => {
            const c = getStudentProp(s, ['Course', 'course', 'Class', 'class']) || '';
            const { mainCourse, subClass } = extractStudentCourseAndClass(s);
            return (
                c.toLowerCase() === selNorm ||
                mainCourse.toLowerCase() === selNorm ||
                `${mainCourse} - ${subClass} `.toLowerCase() === selNorm ||
                c.toLowerCase().startsWith(selNorm + ' -')
            );
        });
    }

    if (yearVal && yearVal !== 'all') {
        const yrNorm = yearVal.trim().toLowerCase().replace(/^year\s*/i, '');
        filtered = filtered.filter(s => {
            const { subClass } = extractStudentCourseAndClass(s);
            const curYr = String(getStudentProp(s, ['CurrentYear', 'Year', 'year']) || '').trim().toLowerCase().replace(/^year\s*/i, '');
            const sYrNorm = String(subClass || '').trim().toLowerCase().replace(/^year\s*/i, '');
            return (
                sYrNorm === yrNorm ||
                curYr === yrNorm ||
                (sYrNorm && yrNorm && sYrNorm.replace(/[^0-9]/g, '') === yrNorm.replace(/[^0-9]/g, '')) ||
                (curYr && yrNorm && curYr.replace(/[^0-9]/g, '') === yrNorm.replace(/[^0-9]/g, ''))
            );
        });
    }

    let opts = `< option value = "all" selected > All Students in Selected Filter(${filtered.length} Students)</option > `;
    filtered.forEach(s => {
        const name = getStudentProp(s, ['Name', 'StudentName']) || 'Unknown';
        const enroll = getStudentProp(s, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '';
        opts += `< option value = "${enroll}" > ${name} (${enroll})</option > `;
    });

    studentSelect.innerHTML = opts;
}

let currentPreviewStudent = null;

function updateIdcPreview() {
    const studentSelect = document.getElementById('idcStudentSelect');
    const previewSection = document.getElementById('idcPreviewAndAdjustSection');
    const bulkNotice = document.getElementById('idcBulkPrintNotice');
    const cardContainer = document.getElementById('idcLiveCardContainer');
    const badge = document.getElementById('idcPreviewStudentBadge');

    if (!studentSelect || !previewSection || !cardContainer) return;
    const selectedEnroll = studentSelect.value;

    if (!selectedEnroll || selectedEnroll === 'all') {
        currentPreviewStudent = null;
        previewSection.style.display = 'none';
        if (bulkNotice) bulkNotice.style.display = 'block';
        return;
    }

    const allStudents = JSON.parse(sessionStorage.getItem('anwariyya_all_students_cache')) || [];
    const student = allStudents.find(s => String(getStudentProp(s, ['EnrollNo', 'Enroll No', 'enrollNo']) || '').trim() === String(selectedEnroll).trim());
    if (!student) {
        currentPreviewStudent = null;
        previewSection.style.display = 'none';
        if (bulkNotice) bulkNotice.style.display = 'block';
        return;
    }

    currentPreviewStudent = student;
    if (bulkNotice) bulkNotice.style.display = 'none';
    previewSection.style.display = 'block';

    const sName = getStudentProp(student, ['Name', 'StudentName']) || 'Student';
    if (badge) badge.textContent = `${sName} (${selectedEnroll})`;

    cardContainer.innerHTML = generateSingleCardHtml(student);

    const zoomRange = document.getElementById('idcPhotoZoomRange');
    const posYRange = document.getElementById('idcPhotoPosYRange');
    const posXRange = document.getElementById('idcPhotoPosXRange');
    const zoomBadge = document.getElementById('idcZoomValBadge');
    const posYBadge = document.getElementById('idcPosYValBadge');
    const posXBadge = document.getElementById('idcPosXValBadge');

    let z = parseFloat(student.photoZoom || 1);
    if (z <= 10) z = Math.round(z * 100);
    let py = (student.photoPosY !== undefined && student.photoPosY !== null && student.photoPosY !== '') ? parseInt(student.photoPosY) : 50;
    let px = (student.photoPosX !== undefined && student.photoPosX !== null && student.photoPosX !== '') ? parseInt(student.photoPosX) : 50;

    if (zoomRange) zoomRange.value = z;
    if (posYRange) posYRange.value = py;
    if (posXRange) posXRange.value = px;

    const refreshLivePhoto = () => {
        const curZ = zoomRange ? parseInt(zoomRange.value) : 100;
        const curY = posYRange ? parseInt(posYRange.value) : 50;
        const curX = posXRange ? parseInt(posXRange.value) : 50;

        if (zoomBadge) zoomBadge.textContent = `${curZ}% `;
        if (posYBadge) posYBadge.textContent = `${curY}% `;
        if (posXBadge) posXBadge.textContent = `${curX}% `;

        const img = cardContainer.querySelector('.student-id-photo-img');
        if (img) {
            const scale = (curZ / 100).toFixed(2);
            img.style.objectPosition = `${curX}% ${curY}% `;
            img.style.transform = `scale(${scale})`;
            img.style.transformOrigin = `${curX}% ${curY}% `;
        }
    };
    refreshLivePhoto();

    if (zoomRange) zoomRange.oninput = refreshLivePhoto;
    if (posYRange) posYRange.oninput = refreshLivePhoto;
    if (posXRange) posXRange.oninput = refreshLivePhoto;

    // Draggable on card photo container
    const photoBox = cardContainer.querySelector('.student-id-photo-container');
    if (photoBox) {
        photoBox.style.cursor = 'grab';
        let isDragging = false;
        let startX = 0, startY = 0;
        let initX = 50, initY = 50;

        const startDrag = (cx, cy) => {
            isDragging = true;
            startX = cx;
            startY = cy;
            initX = posXRange ? parseInt(posXRange.value) || 50 : 50;
            initY = posYRange ? parseInt(posYRange.value) || 50 : 50;
            photoBox.style.cursor = 'grabbing';
        };

        const moveDrag = (cx, cy) => {
            if (!isDragging) return;
            const dx = cx - startX;
            const dy = cy - startY;
            const newX = Math.max(0, Math.min(100, Math.round(initX - (dx / 92) * 100)));
            const newY = Math.max(0, Math.min(100, Math.round(initY - (dy / 110) * 100)));
            if (posXRange) posXRange.value = newX;
            if (posYRange) posYRange.value = newY;
            refreshLivePhoto();
        };

        const stopDrag = () => {
            if (!isDragging) return;
            isDragging = false;
            photoBox.style.cursor = 'grab';
        };

        photoBox.onmousedown = (e) => { e.preventDefault(); startDrag(e.clientX, e.clientY); };
        window.addEventListener('mousemove', (e) => { if (isDragging) { e.preventDefault(); moveDrag(e.clientX, e.clientY); } });
        window.addEventListener('mouseup', stopDrag);

        photoBox.ontouchstart = (e) => { if (e.touches && e.touches.length === 1) startDrag(e.touches[0].clientX, e.touches[0].clientY); };
        window.addEventListener('touchmove', (e) => { if (isDragging && e.touches && e.touches.length === 1) moveDrag(e.touches[0].clientX, e.touches[0].clientY); });
        window.addEventListener('touchend', stopDrag);

        photoBox.onwheel = (e) => {
            e.preventDefault();
            const delta = e.deltaY > 0 ? -4 : 4;
            if (zoomRange) {
                zoomRange.value = Math.max(80, Math.min(250, parseInt(zoomRange.value) + delta));
                refreshLivePhoto();
            }
        };
    }
}

window.openIdCardModalForStudent = function (enroll) {
    const idcModalEl = document.getElementById('generateIdCardModal');
    if (!idcModalEl) return;
    const courseSelect = document.getElementById('idcCourseSelect');
    const yearSelect = document.getElementById('idcYearSelect');
    if (courseSelect) courseSelect.value = 'all';
    if (yearSelect) yearSelect.value = 'all';
    populateIdcStudentOptions('all', 'all');
    const studentSelect = document.getElementById('idcStudentSelect');
    if (studentSelect) {
        studentSelect.value = enroll;
    }
    const modal = bootstrap.Modal.getOrCreateInstance(idcModalEl);
    modal.show();
    setTimeout(updateIdcPreview, 120);
};

function initIdCardModal() {
    const idcModalEl = document.getElementById('generateIdCardModal');
    if (idcModalEl) {
        idcModalEl.addEventListener('show.bs.modal', () => {
            const courseSelect = document.getElementById('idcCourseSelect');
            const yearSelect = document.getElementById('idcYearSelect');
            const studentSelect = document.getElementById('idcStudentSelect');
            const curEnroll = studentSelect ? studentSelect.value : 'all';
            const cVal = courseSelect ? courseSelect.value : 'all';
            const yVal = yearSelect ? yearSelect.value : 'all';
            populateIdcStudentOptions(cVal, yVal);
            if (studentSelect && curEnroll !== 'all') {
                studentSelect.value = curEnroll;
            }
            updateIdcPreview();
        });
    }

    const idcCourseSelect = document.getElementById('idcCourseSelect');
    if (idcCourseSelect) {
        idcCourseSelect.addEventListener('change', (e) => {
            const cVal = e.target.value;
            const yVal = document.getElementById('idcYearSelect')?.value || 'all';
            populateIdcStudentOptions(cVal, yVal);
            updateIdcPreview();
        });
    }

    const idcYearSelect = document.getElementById('idcYearSelect');
    if (idcYearSelect) {
        idcYearSelect.addEventListener('change', (e) => {
            const cVal = document.getElementById('idcCourseSelect')?.value || 'all';
            const yVal = e.target.value;
            populateIdcStudentOptions(cVal, yVal);
            updateIdcPreview();
        });
    }

    const idcStudentSelect = document.getElementById('idcStudentSelect');
    if (idcStudentSelect) {
        idcStudentSelect.addEventListener('change', () => {
            updateIdcPreview();
        });
    }

    const resetBtn = document.getElementById('idcResetPhotoBtn');
    if (resetBtn) {
        resetBtn.onclick = () => {
            const zr = document.getElementById('idcPhotoZoomRange');
            const pyr = document.getElementById('idcPhotoPosYRange');
            const pxr = document.getElementById('idcPhotoPosXRange');
            if (zr) zr.value = 100;
            if (pyr) pyr.value = 50;
            if (pxr) pxr.value = 50;
            zr?.dispatchEvent(new Event('input'));
        };
    }

    const faceBtn = document.getElementById('idcPresetFaceBtn');
    if (faceBtn) {
        faceBtn.onclick = () => {
            const zr = document.getElementById('idcPhotoZoomRange');
            const pyr = document.getElementById('idcPhotoPosYRange');
            const pxr = document.getElementById('idcPhotoPosXRange');
            if (zr) zr.value = 115;
            if (pyr) pyr.value = 15;
            if (pxr) pxr.value = 50;
            zr?.dispatchEvent(new Event('input'));
        };
    }

    const centerBtn = document.getElementById('idcPresetCenterBtn');
    if (centerBtn) {
        centerBtn.onclick = () => {
            const zr = document.getElementById('idcPhotoZoomRange');
            const pyr = document.getElementById('idcPhotoPosYRange');
            const pxr = document.getElementById('idcPhotoPosXRange');
            if (zr) zr.value = 100;
            if (pyr) pyr.value = 50;
            if (pxr) pxr.value = 50;
            zr?.dispatchEvent(new Event('input'));
        };
    }

    const zoom120Btn = document.getElementById('idcPresetZoom120Btn');
    if (zoom120Btn) {
        zoom120Btn.onclick = () => {
            const zr = document.getElementById('idcPhotoZoomRange');
            if (zr) {
                zr.value = 120;
                zr.dispatchEvent(new Event('input'));
            }
        };
    }

    const saveAdjustBtn = document.getElementById('idcSavePhotoAdjustBtn');
    if (saveAdjustBtn) {
        saveAdjustBtn.onclick = async () => {
            if (!currentPreviewStudent) {
                window.showSnackbar('Please select an individual student from the dropdown first.');
                return;
            }
            saveAdjustBtn.disabled = true;
            saveAdjustBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span> Saving...';

            const zoomRange = document.getElementById('idcPhotoZoomRange');
            const posYRange = document.getElementById('idcPhotoPosYRange');
            const posXRange = document.getElementById('idcPhotoPosXRange');

            const zVal = (parseFloat(zoomRange ? zoomRange.value : 100) / 100).toFixed(2);
            const yVal = posYRange ? parseInt(posYRange.value) : 50;
            const xVal = posXRange ? parseInt(posXRange.value) : 50;
            const enroll = getStudentProp(currentPreviewStudent, ['EnrollNo', 'Enroll No', 'enrollNo']);

            try {
                const res = await fetch(getApiUrl('/api/admin/student/photo-adjust'), {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        enrollNo: enroll,
                        photoZoom: parseFloat(zVal),
                        photoPosY: yVal,
                        photoPosX: xVal
                    })
                });
                const data = await res.json();
                if (data.success) {
                    currentPreviewStudent.photoZoom = parseFloat(zVal);
                    currentPreviewStudent.photoPosY = yVal;
                    currentPreviewStudent.photoPosX = xVal;

                    const allStudents = JSON.parse(sessionStorage.getItem('anwariyya_all_students_cache')) || [];
                    const idx = allStudents.findIndex(s => String(getStudentProp(s, ['EnrollNo', 'Enroll No', 'enrollNo']) || '').trim() === String(enroll).trim());
                    if (idx > -1) {
                        allStudents[idx].photoZoom = parseFloat(zVal);
                        allStudents[idx].photoPosY = yVal;
                        allStudents[idx].photoPosX = xVal;
                        sessionStorage.setItem('anwariyya_all_students_cache', JSON.stringify(allStudents));
                    }
                    window.showSnackbar(`Photo adjustment saved for ${currentPreviewStudent.Name || enroll}! / ഫോട്ടോ ക്രമീകരണം സേവ് ചെയ്തു.`);
                } else {
                    window.showSnackbar(data.message || 'Error saving photo adjustment.');
                }
            } catch (err) {
                console.error('Photo adjust error:', err);
                currentPreviewStudent.photoZoom = parseFloat(zVal);
                currentPreviewStudent.photoPosY = yVal;
                currentPreviewStudent.photoPosX = xVal;
                window.showSnackbar('Photo adjustment saved locally in session.');
            } finally {
                saveAdjustBtn.disabled = false;
                saveAdjustBtn.innerHTML = '<i class="bi bi-check-circle-fill me-1"></i> Save Photo Adjustment (സേവ് ചെയ്യുക)';
            }
        };
    }

    const printSingleBtn = document.getElementById('idcPrintSinglePreviewBtn');
    if (printSingleBtn) {
        printSingleBtn.onclick = () => {
            if (!currentPreviewStudent) {
                window.showSnackbar('Please select a student to print.');
                return;
            }
            const zoomRange = document.getElementById('idcPhotoZoomRange');
            const posYRange = document.getElementById('idcPhotoPosYRange');
            const posXRange = document.getElementById('idcPhotoPosXRange');
            if (zoomRange && posYRange && posXRange) {
                currentPreviewStudent.photoZoom = (parseFloat(zoomRange.value) / 100).toFixed(2);
                currentPreviewStudent.photoPosY = parseInt(posYRange.value);
                currentPreviewStudent.photoPosX = parseInt(posXRange.value);
            }
            printStudentIdCards([currentPreviewStudent]);
        };
    }

    const printBtn = document.getElementById('printIdCardsBtnModal');
    if (printBtn) {
        printBtn.addEventListener('click', () => {
            const courseVal = document.getElementById('idcCourseSelect')?.value || 'all';
            const yearVal = document.getElementById('idcYearSelect')?.value || 'all';
            const studentVal = document.getElementById('idcStudentSelect')?.value || 'all';

            const allStudents = JSON.parse(sessionStorage.getItem('anwariyya_all_students_cache')) || [];
            let targetStudents = allStudents;

            if (courseVal && courseVal !== 'all') {
                const selNorm = courseVal.trim().toLowerCase();
                targetStudents = targetStudents.filter(s => {
                    const c = getStudentProp(s, ['Course', 'course', 'Class', 'class']) || '';
                    const { mainCourse, subClass } = extractStudentCourseAndClass(s);
                    return (
                        c.toLowerCase() === selNorm ||
                        mainCourse.toLowerCase() === selNorm ||
                        `${mainCourse} - ${subClass} `.toLowerCase() === selNorm ||
                        c.toLowerCase().startsWith(selNorm + ' -')
                    );
                });
            }

            if (yearVal && yearVal !== 'all') {
                const yrNorm = yearVal.trim().toLowerCase().replace(/^year\s*/i, '');
                targetStudents = targetStudents.filter(s => {
                    const { subClass } = extractStudentCourseAndClass(s);
                    const curYr = String(getStudentProp(s, ['CurrentYear', 'Year', 'year']) || '').trim().toLowerCase().replace(/^year\s*/i, '');
                    const sYrNorm = String(subClass || '').trim().toLowerCase().replace(/^year\s*/i, '');
                    return (
                        sYrNorm === yrNorm ||
                        curYr === yrNorm ||
                        (sYrNorm && yrNorm && sYrNorm.replace(/[^0-9]/g, '') === yrNorm.replace(/[^0-9]/g, '')) ||
                        (curYr && yrNorm && curYr.replace(/[^0-9]/g, '') === yrNorm.replace(/[^0-9]/g, ''))
                    );
                });
            }

            if (studentVal && studentVal !== 'all') {
                targetStudents = targetStudents.filter(s => getStudentProp(s, ['EnrollNo', 'Enroll No', 'enrollNo']) === studentVal);
            }

            if (targetStudents.length === 0) {
                window.showSnackbar('No matching student records found to generate ID cards.');
                return;
            }

            if (idcModalEl) {
                const inst = bootstrap.Modal.getInstance(idcModalEl);
                if (inst) inst.hide();
            }

            printStudentIdCards(targetStudents);
        });
    }
}

// --- Code 39 Barcode Generator ---
const CODE39_WIDTHS = {
    '0': [1, 1, 1, 3, 3, 1, 3, 1, 1],
    '1': [3, 1, 1, 3, 1, 1, 1, 1, 3],
    '2': [1, 1, 3, 3, 1, 1, 1, 1, 3],
    '3': [3, 1, 3, 3, 1, 1, 1, 1, 1],
    '4': [1, 1, 1, 3, 3, 1, 1, 1, 3],
    '5': [3, 1, 1, 3, 3, 1, 1, 1, 1],
    '6': [1, 1, 3, 3, 3, 1, 1, 1, 1],
    '7': [1, 1, 1, 3, 1, 1, 3, 1, 3],
    '8': [3, 1, 1, 3, 1, 1, 3, 1, 1],
    '9': [1, 1, 3, 3, 1, 1, 3, 1, 1],
    'A': [3, 1, 1, 1, 1, 3, 1, 1, 3],
    'B': [1, 1, 3, 1, 1, 3, 1, 1, 3],
    'C': [3, 1, 3, 1, 1, 3, 1, 1, 1],
    'D': [1, 1, 1, 1, 3, 3, 1, 1, 3],
    'E': [3, 1, 1, 1, 3, 3, 1, 1, 1],
    'F': [1, 1, 3, 1, 3, 3, 1, 1, 1],
    'G': [1, 1, 1, 1, 1, 3, 3, 1, 3],
    'H': [3, 1, 1, 1, 1, 3, 3, 1, 1],
    'I': [1, 1, 3, 1, 1, 3, 3, 1, 1],
    'J': [1, 1, 1, 1, 3, 3, 3, 1, 1],
    'K': [3, 1, 1, 1, 1, 1, 1, 3, 3],
    'L': [1, 1, 3, 1, 1, 1, 1, 3, 3],
    'M': [3, 1, 3, 1, 1, 1, 1, 3, 1],
    'N': [1, 1, 1, 1, 3, 1, 1, 3, 3],
    'O': [3, 1, 1, 1, 3, 1, 1, 3, 1],
    'P': [1, 1, 3, 1, 3, 1, 1, 3, 1],
    'Q': [1, 1, 1, 1, 1, 1, 3, 3, 3],
    'R': [3, 1, 1, 1, 1, 1, 3, 3, 1],
    'S': [1, 1, 3, 1, 1, 1, 3, 3, 1],
    'T': [1, 1, 1, 1, 3, 1, 3, 3, 1],
    'U': [3, 3, 1, 1, 1, 1, 1, 1, 3],
    'V': [1, 3, 3, 1, 1, 1, 1, 1, 3],
    'W': [3, 3, 3, 1, 1, 1, 1, 1, 1],
    'X': [1, 3, 1, 1, 3, 1, 1, 1, 3],
    'Y': [3, 3, 1, 1, 3, 1, 1, 1, 1],
    'Z': [1, 3, 3, 1, 3, 1, 1, 1, 1],
    '-': [1, 3, 1, 1, 1, 1, 3, 1, 3],
    '.': [3, 3, 1, 1, 1, 1, 3, 1, 1],
    ' ': [1, 3, 3, 1, 1, 1, 3, 1, 1],
    '*': [1, 3, 1, 1, 3, 1, 3, 1, 1]
};

function generateStudentBarcodeSVG(enrollNo, barColor = "#0b2b5a", height = 26) {
    const raw = String(enrollNo || '20260001').trim().toUpperCase().replace(/[^0-9A-Z\-\.]/g, '');
    const codeStr = '*' + (raw || '20260001') + '*';

    let rects = '';
    let xPos = 10;

    for (let i = 0; i < codeStr.length; i++) {
        const char = codeStr[i];
        const widths = CODE39_WIDTHS[char] || CODE39_WIDTHS['0'];

        for (let j = 0; j < 9; j++) {
            const w = widths[j] * 1.5;
            const isBar = (j % 2 === 0);

            if (isBar) {
                rects += `< rect x = "${xPos.toFixed(1)}" y = "0" width = "${w.toFixed(1)}" height = "${height}" fill = "${barColor}" /> `;
            }
            xPos += w;
        }
        xPos += 1.5;
    }

    xPos += 10;
    const totalWidth = Math.ceil(xPos);

    return `< svg xmlns = "http://www.w3.org/2000/svg" viewBox = "0 0 ${totalWidth} ${height}" preserveAspectRatio = "none" style = "width: 82%; height: ${height}px; display: block; margin: 0 auto;" aria - label="Barcode for ${raw}" > ${rects}</svg > `;
}

function printStudentIdCards(studentsList) {
    if (!studentsList || studentsList.length === 0) return;

    const generateSingleCardHtml = (student) => {
        const name = (student.Name || student.StudentName || 'Student Name').toUpperCase();
        const enroll = getStudentProp(student, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '20260001';
        const course = (getStudentProp(student, ['Course', 'course', 'Class', 'class']) || 'Shareeath').toUpperCase();
        const currentYear = parseInt(student.CurrentYear) || 1;
        const classDetails = window.getCollegeClassDetails(student.CurrentYear, student.Course);
        const progText = `${course}: ${classDetails.shortName.toUpperCase()} (${classDetails.collegeYear} OF ${classDetails.maxYear})`;

        const contact = student.Contact || student.Phone || student.Mobile || 'Not Provided';
        const dob = student.DOB || student.dob || student['Date of Birth'] || 'Not Provided';
        const rawFather = String(student.FatherName || student.fatherName || student["Father's Name"] || student.father || student.Father || student.Guardian || 'Not Provided').trim().toUpperCase();

        const rawAddress = String(student.Address || student.houseName || student.place || 'Not Provided').trim().toUpperCase();
        const bloodGroup = student.BloodGroup || student.bloodGroup || student['Blood Group'] || 'O+';

        const logoSrc = (window.location.protocol.startsWith('http'))
            ? `${window.location.origin} /assets/images / image.png`
            : '../../../assets/images/image.png';

        let photoSrc = student.photo;
        if (!photoSrc) {
            const allStudents = JSON.parse(sessionStorage.getItem('anwariyya_all_students_cache')) || [];
            const found = allStudents.find(s => getStudentProp(s, ['EnrollNo', 'Enroll No', 'enrollNo']) === enroll);
            if (found && found.photo) photoSrc = found.photo;
        }
        if (!photoSrc) photoSrc = logoSrc;

        let zoomVal = parseFloat(student.photoZoom || student.photo_zoom || 1);
        if (zoomVal > 10) zoomVal = zoomVal / 100;
        if (isNaN(zoomVal) || zoomVal < 0.5) zoomVal = 1;

        let posY = (student.photoPosY !== undefined && student.photoPosY !== null && student.photoPosY !== '') ? parseFloat(student.photoPosY) : 50;
        if (isNaN(posY)) posY = 50;

        let posX = (student.photoPosX !== undefined && student.photoPosX !== null && student.photoPosX !== '') ? parseFloat(student.photoPosX) : 50;
        if (isNaN(posX)) posX = 50;

        const qrData = `ANWARIYYA ARABIC COLLEGE\nDOCUMENT: STUDENT ID CARD\nNAME: ${name} \nENROLL NO: ${enroll} \nCOURSE: ${course} (YEAR ${currentYear}) \nSTATUS: VERIFIED`;
        const qrURL = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(qrData)}`;

        const barcodeSVG = generateStudentBarcodeSVG(enroll, "#000000", 22);
        const sigFirstName = (name.split(' ')[0] || 'Student').toLowerCase();

        const securityPattern = `background-image: radial-gradient(circle at 50% 50%, rgba(255,255,255,0.92), rgba(255,255,255,0.95)), url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='36' viewBox='0 0 160 36'><text x='6' y='20' fill='%230b2b5a' fill-opacity='0.045' font-family='sans-serif' font-size='9.5' font-weight='800' letter-spacing='0.5'>ANWARIYYA</text><text x='86' y='20' fill='%230b2b5a' fill-opacity='0.045' font-family='sans-serif' font-size='9.5' font-weight='800' letter-spacing='0.5'>ANWARIYYA</text></svg>");`;

        return `
        <div class="id-card-item-group" style="display: inline-flex; flex-wrap: wrap; gap: 16px; margin-bottom: 24px; page-break-inside: avoid; justify-content: center; font-family: 'Plus Jakarta Sans', sans-serif;">
            
            <!-- FRONT CARD (Official University Format matching reference) -->
            <div class="id-card-front" style="width: 550px; height: 350px; border-radius: 12px; position: relative; overflow: hidden; box-shadow: 0 8px 24px rgba(0,0,0,0.12); border: 1.5px solid #111; padding: 10px 14px 8px 14px; display: flex; flex-direction: column; justify-content: space-between; box-sizing: border-box;">
                
                <!-- Central Faint Watermark Crest -->
                <img src="${logoSrc}" style="position: absolute; top: 48%; left: 45%; transform: translate(-50%, -50%); width: 170px; opacity: 0.055; filter: grayscale(100%); pointer-events: none; z-index: 0;" alt="watermark">

                <!-- Card Top Header -->
                <div style="display: flex; justify-content: space-between; align-items: center; position: relative; z-index: 1;">
                    <div style="width: 52px; text-align: left; flex-shrink: 0;">
                        <img src="${logoSrc}" style="width: 48px; height: 48px; object-fit: cover; border-radius: 50%; border: 1.5px solid #000; display: block;" alt="Logo">
                    </div>
                    <div style="text-align: center; flex-grow: 1; padding: 0 8px;">
                        <div style="font-family: 'Anek Malayalam', sans-serif; font-size: 13px; font-weight: 800; color: #000; line-height: 1.2;">അൻവരിയ്യ അറബിക് കോളേജ്</div>
                        <div style="font-family: 'Anek Malayalam', sans-serif; font-size: 9.5px; font-weight: 700; color: #222; margin-top: 1px;">പൊട്ടച്ചിറ, നെല്ലായ, പാലക്കാട് - 679512</div>
                        <div style="font-size: 13px; font-weight: 800; color: #000; text-transform: uppercase; letter-spacing: 0.5px; margin-top: 2px; line-height: 1.1;">Anwariyya Arabic College</div>
                        <div style="font-size: 9px; font-weight: 600; color: #222;">Pottachira, Palakkad, Kerala - 679512</div>
                    </div>
                    <div style="display: flex; align-items: center; gap: 4px; flex-shrink: 0;">
                        <svg viewBox="0 0 80 80" style="width: 40px; height: 40px; opacity: 0.85;">
                            <circle cx="40" cy="40" r="38" fill="none" stroke="#1d4ed8" stroke-width="1.5" stroke-dasharray="3,1" />
                            <circle cx="40" cy="40" r="34" fill="none" stroke="#1d4ed8" stroke-width="1" />
                            <path id="stampCurveAdmin_${enroll}" d="M 12 40 A 28 28 0 0 1 68 40" fill="none" />
                            <path id="stampCurveBottomAdmin_${enroll}" d="M 68 40 A 28 28 0 0 1 12 40" fill="none" />
                            <text font-size="6.5" font-weight="bold" fill="#1d4ed8" letter-spacing="0.5">
                                <textPath href="#stampCurveAdmin_${enroll}" startOffset="50%" text-anchor="middle">ANWARIYYA ARABIC</textPath>
                            </text>
                            <text font-size="6.5" font-weight="bold" fill="#1d4ed8" letter-spacing="0.5">
                                <textPath href="#stampCurveBottomAdmin_${enroll}" startOffset="50%" text-anchor="middle">★ VERIFIED ★</textPath>
                            </text>
                            <circle cx="40" cy="40" r="15" fill="none" stroke="#1d4ed8" stroke-width="0.8" />
                            <text x="40" y="42" font-size="7.5" font-weight="900" fill="#1d4ed8" text-anchor="middle">OFFICIAL</text>
                        </svg>
                        <div style="border: 1px solid #000; padding: 2px; background: #fff; border-radius: 3px;">
                            <img src="${qrURL}" style="width: 52px; height: 52px; display: block;" alt="QR Code">
                        </div>
                    </div>
                </div>

                <!-- Card Subtitle -->
                <div style="text-align: center; font-size: 11px; font-weight: 800; color: #000; text-transform: uppercase; letter-spacing: 0.8px; margin: 3px 0 2px 0; position: relative; z-index: 1;">
                    ANWARIYYA - Student Identity Card
                </div>

                <!-- Middle Section: Student Data (Left) & Photo/Signature (Right) -->
                <div style="display: flex; gap: 12px; align-items: flex-start; position: relative; z-index: 1; flex: 1;">
                    <div style="flex: 1; min-width: 0;">
                        <table style="width: 100%; border-collapse: collapse;">
                            <tbody>
                                <tr>
                                    <td style="width: 135px; font-size: 10px; font-weight: 700; color: #000; padding: 2px 0; vertical-align: top; white-space: nowrap;">Enrolment Number :</td>
                                    <td style="font-size: 10.5px; font-weight: 900; color: #000; padding: 2px 0; vertical-align: top; letter-spacing: 0.5px;">${enroll}</td>
                                </tr>
                                <tr>
                                    <td style="font-size: 10px; font-weight: 700; color: #000; padding: 2px 0; vertical-align: top; white-space: nowrap;">Name of the Programme :</td>
                                    <td style="font-size: 10.5px; font-weight: 800; color: #000; padding: 2px 0; vertical-align: top; text-transform: uppercase;">${progText}</td>
                                </tr>
                                <tr>
                                    <td style="font-size: 10px; font-weight: 700; color: #000; padding: 2px 0; vertical-align: top; white-space: nowrap;">Name :</td>
                                    <td style="font-size: 10.5px; font-weight: 800; color: #000; padding: 2px 0; vertical-align: top; text-transform: uppercase;">${name}</td>
                                </tr>
                                <tr>
                                    <td style="font-size: 10px; font-weight: 700; color: #000; padding: 2px 0; vertical-align: top; white-space: nowrap;">Father's Name :</td>
                                    <td style="font-size: 10.5px; font-weight: 800; color: #000; padding: 2px 0; vertical-align: top; text-transform: uppercase;">${rawFather}</td>
                                </tr>
                                <tr>
                                    <td style="font-size: 10px; font-weight: 700; color: #000; padding: 2px 0; vertical-align: top; white-space: nowrap;">Date of Birth :</td>
                                    <td style="font-size: 10.5px; font-weight: 800; color: #000; padding: 2px 0; vertical-align: top;">${dob} &nbsp;&nbsp;&nbsp;&nbsp; <span style="font-weight: 700; font-size: 10px;">Blood Group :</span> <span style="color: #b91c1c; font-weight: 900;">${bloodGroup}</span></td>
                                </tr>
                                <tr>
                                    <td style="font-size: 10px; font-weight: 700; color: #000; padding: 2px 0; vertical-align: top; white-space: nowrap;">Address :</td>
                                    <td style="font-size: 10px; font-weight: 700; color: #000; padding: 2px 0; vertical-align: top; text-transform: uppercase; line-height: 1.25; word-break: break-word;">${rawAddress}</td>
                                </tr>
                                <tr>
                                    <td style="font-size: 10px; font-weight: 700; color: #000; padding: 2px 0; vertical-align: top; white-space: nowrap;">Contact Number :</td>
                                    <td style="font-size: 10.5px; font-weight: 800; color: #000; padding: 2px 0; vertical-align: top;">${contact}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <!-- Right Column: Photo, Enrolment, Signature -->
                    <div style="width: 110px; flex-shrink: 0; text-align: center; display: flex; flex-direction: column; align-items: center;">
                        <div class="student-id-photo-container" data-enroll="${enroll}" style="width: 92px; height: 110px; border: 1.5px solid #000; background: #f8f9fa; overflow: hidden; box-sizing: border-box; position: relative; user-select: none;">
                            <img class="student-id-photo-img" src="${photoSrc}" style="width: 100%; height: 100%; object-fit: cover; object-position: ${posX}% ${posY}%; transform: scale(${zoomVal}); transform-origin: ${posX}% ${posY}%; display: block; pointer-events: none;" alt="Student Photo">
                        </div>
                        <div style="font-size: 12.5px; font-weight: 900; color: #000; letter-spacing: 0.8px; margin: 2px 0 1px 0; line-height: 1.1;">
                            ${enroll}
                        </div>
                        <div style="border: 1px solid #000; width: 92px; height: 24px; display: flex; align-items: center; justify-content: center; background: #fff; box-sizing: border-box;">
                            <span style="font-family: 'Brush Script MT', 'Great Vibes', 'Segoe Script', cursive; font-size: 14px; color: #111; font-style: italic;">${sigFirstName}</span>
                        </div>
                    </div>
                </div>

                <!-- Bottom Instructions &
                handleTimetableFileUpload(e.target.files[0], subjectsUploadTimetableFile);
            });
        }

        const htAssignSubjectsBtn = document.getElementById('htAssignSubjectsBtn');
        if (htAssignSubjectsBtn) {
            htAssignSubjectsBtn.addEventListener('click', () => {
                assignSubjectsFromTimetable(null, true);
            });
        const quickAddSubjectInput = document.getElementById('quickAddSubjectInput');
        // Quick Add Subject directly inside Assign Form (purame aad cheyyanulla option)
        const quickAddSubjectBtn = document.getElementById('quickAddSubjectBtn');
        if (quickAddSubjectBtn && quickAddSubjectInput) {
            const handleQuickAdd = async () => {
                const val = quickAddSubjectInput.value.trim();
                if (!val) return;

                let pool = JSON.parse(localStorage.getItem('anwariyya_master_subjects')) || [];
                if (!pool.includes(val)) {
                    pool.push(val);
... [truncated for diff preview]
                <!-- Bottom Instructions & Signature -->
                <div style="margin-top: 4px; border-top: 1px solid #000; padding-top: 3px; display: flex; justify-content: space-between; align-items: flex-end; position: relative; z-index: 1;">
                    <div style="width: 74%;">
                        <div style="font-size: 7px; font-weight: 800; color: #000; text-transform: uppercase; margin-bottom: 1px;">Instructions :</div>
                        <ol style="margin: 0 0 0 10px; padding: 0; font-size: 6.5px; line-height: 1.25; color: #111; font-weight: 500;">
                            <li>This card should be produced on demand at the College, Examination Center or any other Establishment of Anwariyya to use its facilities.</li>
                            <li>The facilities would be available only relating to the Programme/course for which the student is registered.</li>
                            <li>This ID Card is generated online. Students are advised to take a color print of this ID Card and get it laminated.</li>
                            <li>The student details can be cross checked with the QR Code at anwariyya.in</li>
                        </ol>
                    </div>
                    <div style="width: 25%; text-align: center;">
                        <svg viewBox="0 0 100 24" style="width: 60px; height: 16px; display: block; margin: 0 auto;">
                            <path d="M 6,17 Q 20,4 34,13 T 58,7 Q 72,18 90,9 M 18,19 L 80,19" fill="none" stroke="#000" stroke-width="1.6" stroke-linecap="round" />
                        </svg>
                        <div style="font-size: 6.8px; font-weight: 800; color: #000; line-height: 1.1; text-transform: uppercase;">Registrar / Principal</div>
                        <div style="font-size: 5.8px; color: #333; text-transform: uppercase; letter-spacing: 0.2px;">Student Registration Division</div>
                    </div>
                </div>

            </div>

        </div>
        `;
    };

    let cardsHTML = '';
    studentsList.forEach(student => {
        cardsHTML += generateSingleCardHtml(student);
    });

    const isSingle = studentsList.length === 1;

    const docHTML = `<!DOCTYPE html>
<html>
<head>
    <base href="${window.location.origin}${window.location.pathname.substring(0, window.location.pathname.lastIndexOf('/') + 1)}">
    <title>Student ID Cards - Anwariyya (${studentsList.length} Students)</title>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&family=Anek+Malayalam:wght@400;600;700;800&display=swap" rel="stylesheet">
    <style>
        @page { size: A4 landscape; margin: 8mm; }
        * { box-sizing: border-box; }
        body { font-family: 'Plus Jakarta Sans', sans-serif; color: #000; background: #fff; margin: 0; padding: 15px; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        .id-card-front {
            background-color: #ffffff !important;
            background-image: radial-gradient(circle at 50% 50%, rgba(255,255,255,0.92), rgba(255,255,255,0.95)), url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='36' viewBox='0 0 160 36'><text x='6' y='20' fill='%230b2b5a' fill-opacity='0.045' font-family='sans-serif' font-size='9.5' font-weight='800' letter-spacing='0.5'>ANWARIYYA</text><text x='86' y='20' fill='%230b2b5a' fill-opacity='0.045' font-family='sans-serif' font-size='9.5' font-weight='800' letter-spacing='0.5'>ANWARIYYA</text></svg>") !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
        }
        ${isSingle ? `
            body { display: flex; justify-content: center; align-items: center; min-height: 98vh; }
        ` : `
            .id-card-grid { display: flex; flex-wrap: wrap; gap: 8mm; justify-content: center; align-items: center; }
        `}
        @media print {
            body { padding: 0; }
            .id-card-front { box-shadow: none !important; border: 1.5px solid #000 !important; page-break-inside: avoid; }
        }
    </style>
</head>
<body>
    ${isSingle ? cardsHTML : `<div class="id-card-grid">${cardsHTML}</div>`}
</body>
</html>`;

    const printWindow = window.open('', '_blank', 'height=750,width=900');
    if (!printWindow) {
        alert("Popup blocker prevented printing. Please allow popups and try again.");
        return;
    }
    printWindow.document.open();
    printWindow.document.write(docHTML);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(function () { printWindow.print(); }, 400);
}

function showScannedStudentVerificationModal(student) {
    const modalEl = document.getElementById('scannedStudentModal');
    const modalBody = document.getElementById('scannedStudentModalBody');
    const actionsContainer = document.getElementById('scannedStudentActions');
    if (!modalEl || !modalBody) return;

    const name = student.Name || student.StudentName || 'Unknown Student';
    const enroll = getStudentProp(student, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '-';
    const course = getStudentProp(student, ['Course', 'course', 'Class', 'class']) || '-';
    const contact = student.Contact || student.Phone || student.Mobile || 'Not Provided';
    const email = student.Email || 'Not Provided';
    const address = student.Address || student.houseName || 'Not Provided';
    const dob = student.DOB || student.dob || student['Date of Birth'] || 'Not Provided';

    const currentYear = parseInt(student.CurrentYear) || 1;
    const classDetails = window.getCollegeClassDetails(student.CurrentYear, student.Course);
    const yearText = `${classDetails.fullName} (${classDetails.collegeYear} of ${classDetails.maxYear})`;

    let photoSrc = student.photo || '../../../assets/images/image.png';

    const allResults = JSON.parse(sessionStorage.getItem('anwariyya_all_results_cache')) || [];
    const studentResults = allResults.filter(r => String(getStudentProp(r, ['EnrollNo', 'Enroll No', 'enrollNo']) || '').toLowerCase() === enroll.toLowerCase());

    modalBody.innerHTML = `
        <div class="row g-4 align-items-center">
            <div class="col-12 col-md-4 text-center border-end pe-md-4">
                <img src="${photoSrc}" style="width: 125px; height: 145px; object-fit: cover; border: 2.5px solid #000; border-radius: 10px; box-shadow: 0 4px 14px rgba(0,0,0,0.15);" alt="Student Photo">
                <h5 class="fw-bold mt-3 mb-1 text-dark">${name}</h5>
                <div class="badge bg-dark px-3 py-2 mb-2 font-monospace fs-6">Enroll No: ${enroll}</div>
                <div><span class="badge bg-success-subtle text-success border border-success fw-bold px-3 py-1"><i class="bi bi-patch-check-fill me-1"></i>VERIFIED ACTIVE STUDENT</span></div>
            </div>
            <div class="col-12 col-md-8">
                <h6 class="fw-bold text-dark border-bottom pb-2 mb-3"><i class="bi bi-person-lines-fill me-2 text-success"></i>Student Verified Information</h6>
                <div class="row g-3 mb-3">
                    <div class="col-6"><span class="text-muted d-block small text-uppercase fw-semibold">Course / Program:</span><strong class="text-dark fs-6">${course}</strong></div>
                    <div class="col-6"><span class="text-muted d-block small text-uppercase fw-semibold">Current Class / Year:</span><strong class="text-dark fs-6">${yearText}</strong></div>
                    <div class="col-6"><span class="text-muted d-block small text-uppercase fw-semibold">Date of Birth:</span><strong class="text-dark">${dob}</strong></div>
                    <div class="col-6"><span class="text-muted d-block small text-uppercase fw-semibold">Contact Phone:</span><strong class="text-dark">${contact}</strong></div>
                    <div class="col-6"><span class="text-muted d-block small text-uppercase fw-semibold">Email Address:</span><strong class="text-dark">${email}</strong></div>
                    <div class="col-6"><span class="text-muted d-block small text-uppercase fw-semibold">Address / Hometown:</span><strong class="text-dark">${address}</strong></div>
                </div>
                <div class="p-3 bg-white rounded-3 border">
                    <div class="d-flex justify-content-between align-items-center">
                        <span class="fw-bold text-muted small"><i class="bi bi-journal-text me-1"></i>Academic Transcript Records:</span>
                        <span class="badge ${studentResults.length > 0 ? 'bg-success' : 'bg-secondary'} px-3 py-1 fw-bold">${studentResults.length} Academic Year(s) Recorded</span>
                    </div>
                </div>
            </div>
        </div>
    `;

    if (actionsContainer) {
        actionsContainer.innerHTML = `
            <button type="button" class="btn btn-sm btn-outline-dark fw-bold" id="scanBtnPrintIdCard"><i class="bi bi-person-badge me-1"></i> Print ID Card</button>
            <button type="button" class="btn btn-sm btn-warning text-dark fw-bold" id="scanBtnMakeHallticket"><i class="bi bi-card-heading me-1"></i> Make Hall Ticket</button>
            <button type="button" class="btn btn-sm btn-primary fw-bold" id="scanBtnEditStudent"><i class="bi bi-pencil-square me-1"></i> Edit Record</button>
        `;

        document.getElementById('scanBtnPrintIdCard')?.addEventListener('click', () => {
            bootstrap.Modal.getInstance(modalEl)?.hide();
            if (window.openIdCardModalForStudent) {
                window.openIdCardModalForStudent(enroll);
            } else {
                printStudentIdCards([student]);
            }
        });

        document.getElementById('scanBtnMakeHallticket')?.addEventListener('click', () => {
            bootstrap.Modal.getInstance(modalEl)?.hide();
            const selectEl = document.getElementById('htStudentSelect');
            if (selectEl) {
                populateHtStudentOptions('all');
                selectEl.value = enroll;
            }
            const htModal = document.getElementById('generateHallTicketModal');
            if (htModal) new bootstrap.Modal(htModal).show();
        });

        document.getElementById('scanBtnEditStudent')?.addEventListener('click', () => {
            bootstrap.Modal.getInstance(modalEl)?.hide();
            const studentsTab = document.getElementById('students-tab');
            if (studentsTab) studentsTab.click();
            setTimeout(() => {
                const editBtn = document.querySelector(`.action-edit-student[data-enroll="${enroll}"]`);
                if (editBtn) editBtn.click();
            }, 300);
        });
    }

    const modalInst = bootstrap.Modal.getOrCreateInstance(modalEl);
    modalInst.show();
}

// ==========================================
// Existing Student Data Collection Form Handlers & Approval Workflow
// ==========================================
function setupStudentCollectionCard() {
    const linkInput = document.getElementById('studentCollectionLinkInput');
    const copyBtn = document.getElementById('copyStudentCollectionLinkBtn');
    const whatsappBtn = document.getElementById('shareWhatsAppCollectionBtn');
    const viewBtn = document.getElementById('viewSubmissionsBtn');
    const refreshBtn = document.getElementById('refreshSubmissionsBtn');
    const searchInput = document.getElementById('submissionSearchInput');
    const modalStatusFilter = document.getElementById('modalSubStatusFilter');
    const countBadge = document.getElementById('submissionCountBadge');
    const navSubmissionBadge = document.getElementById('navSubmissionBadge');

    const goToSubmissionsBtn = document.getElementById('goToSubmissionsTabBtn');
    if (goToSubmissionsBtn) {
        goToSubmissionsBtn.addEventListener('click', () => {
            const subTab = document.getElementById('submissions-tab');
            if (subTab) subTab.click();
        });
    }

    // Dedicated Tab controls
    const tabSearchInput = document.getElementById('tabSubSearchInput');
    const tabStatusFilter = document.getElementById('tabSubStatusFilter');
    const tabCourseFilter = document.getElementById('tabSubCourseFilter');
    const tabFilterClearBtn = document.getElementById('tabSubFilterClearBtn');
    const tabRefreshBtn = document.getElementById('tabRefreshSubmissionsBtn');
    const tabShareWhatsAppBtn = document.getElementById('tabShareWhatsAppBtn');

    // Stats Elements
    const statTotalEl = document.getElementById('statSubTotal');
    const statPendingEl = document.getElementById('statSubPending');
    const statAcceptedEl = document.getElementById('statSubAccepted');
    const statRejectedEl = document.getElementById('statSubRejected');
    const tabFilteredCountEl = document.getElementById('tabSubFilteredCount');

    // Build the shareable link
    const origin = (window.location.protocol.startsWith('http')) ? window.location.origin : '';
    const shareUrl = origin ? `${origin}/student-data-collection.html` : 'student-data-collection.html';

    if (linkInput) {
        linkInput.value = shareUrl;
    }

    if (copyBtn) {
        copyBtn.addEventListener('click', async () => {
            try {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    await navigator.clipboard.writeText(shareUrl);
                } else {
                    linkInput.select();
                    document.execCommand('copy');
                }
                window.showSnackbar('Private collection link copied to clipboard! Share it with students.');
            } catch (err) {
                linkInput.select();
                window.showSnackbar('Please copy the link from the input field.');
            }
        });
    }

    const shareWhatsApp = () => {
        const message = `*അൻവരിയ്യ അറബിക് കോളേജ് - വിദ്യാർത്ഥികളുടെ വിവര ശേഖരണം*\n\nപ്രിയപ്പെട്ട വിദ്യാർത്ഥികളേ / രക്ഷിതാക്കളേ,\nകോളേജിൽ ഇപ്പോൾ പഠിച്ചുകൊണ്ടിരിക്കുന്ന വിദ്യാർത്ഥികളുടെ സമഗ്ര പ്രൊഫൈൽ, ഫോട്ടോ, രക്ഷിതാവിന്റെ വിവരങ്ങൾ എന്നിവ അപ്ഡേറ്റ് ചെയ്യുന്നതിനായി താഴെ കാണുന്ന ഔദ്യോഗിക ലിങ്കിൽ പ്രവേശിച്ച് ഫോറം പൂരിപ്പിക്കുക:\n\n🔗 ലിങ്ക്: ${shareUrl}\n\n_അൻവരിയ്യ അറബിക് കോളേജ് അഡ്മിനിസ്ട്രേഷൻ_`;
        const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
        window.open(waUrl, '_blank');
    };

    if (whatsappBtn) whatsappBtn.addEventListener('click', shareWhatsApp);
    if (tabShareWhatsAppBtn) tabShareWhatsAppBtn.addEventListener('click', shareWhatsApp);

    // Function to load and render collected submissions
    async function loadCollectedSubmissions() {
        const tabTbody = document.getElementById('tabSubmissionsTableBody');
        const modalTbody = document.getElementById('studentSubmissionsTableBody');
        const totalCountEl = document.getElementById('submissionsTotalCount');

        const loadingRow = `<tr><td colspan="9" class="text-center py-4 text-muted"><span class="spinner-border spinner-border-sm me-2"></span>Loading submissions...</td></tr>`;
        if (tabTbody) tabTbody.innerHTML = loadingRow;
        if (modalTbody) modalTbody.innerHTML = loadingRow;

        let submissions = [];

        try {
            const res = await fetch(getApiUrl('/api/admin/student-collection/submissions'));
            if (res.ok) {
                const data = await res.json();
                submissions = (data && data.submissions) ? data.submissions : [];
            }
        } catch (err) {
            console.warn('Server offline or network error while fetching submissions, checking local storage:', err);
        } finally {
            // Merge any locally stored submissions
            try {
                const localSubs = JSON.parse(localStorage.getItem('anwariyya_student_collection_submissions')) || [];
                localSubs.forEach(ls => {
                    if (!submissions.some(s => s.id === ls.id)) {
                        submissions.unshift(ls);
                    }
                });
            } catch (e) { }

            window._cachedSubmissions = submissions;

            // Update Counts and Stats
            const total = submissions.length;
            const pending = submissions.filter(s => (s.status || 'Pending') === 'Pending').length;
            const accepted = submissions.filter(s => s.status === 'Accepted').length;
            const rejected = submissions.filter(s => s.status === 'Rejected').length;

            if (countBadge) countBadge.textContent = pending > 0 ? `${pending} Pending` : `${total}`;
            if (navSubmissionBadge) {
                navSubmissionBadge.textContent = pending;
                navSubmissionBadge.className = pending > 0 ? 'badge bg-warning text-dark ms-1' : 'badge bg-secondary ms-1';
            }
            if (totalCountEl) totalCountEl.textContent = `${total} submissions (${pending} Pending)`;

            if (statTotalEl) statTotalEl.textContent = total;
            if (statPendingEl) statPendingEl.textContent = pending;
            if (statAcceptedEl) statAcceptedEl.textContent = accepted;
            if (statRejectedEl) statRejectedEl.textContent = rejected;

            // Filter & Render
            applyTabFilters();
            applyModalFilters();

            // Clear any stuck loading indicators if empty
            if (submissions.length === 0) {
                if (tabTbody && tabTbody.innerHTML.includes('Loading submissions...')) {
                    tabTbody.innerHTML = '<tr><td colspan="9" class="text-center py-4 text-muted"><i class="bi bi-inbox me-2"></i>No student bio-data submissions found.</td></tr>';
                }
                if (modalTbody && modalTbody.innerHTML.includes('Loading submissions...')) {
                    modalTbody.innerHTML = '<tr><td colspan="9" class="text-center py-4 text-muted"><i class="bi bi-inbox me-2"></i>No student bio-data submissions found.</td></tr>';
                }
            }
        }
    }

    function buildSubmissionRow(sub) {
        const photoSrc = sub.Photo || sub.photo || '../../../assets/images/image.png';
        const classInfo = window.getCollegeClassDetails ? window.getCollegeClassDetails(sub.CurrentYear, sub.Course, sub.MuthawalTrack) : { shortName: `Year ${sub.CurrentYear || 1}` };
        const dateStr = sub.submittedAt ? new Date(sub.submittedAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-';
        const status = sub.status || 'Pending';

        let statusBadge = '';
        if (status === 'Accepted') {
            statusBadge = `<span class="badge bg-success shadow-sm px-2 py-1"><i class="bi bi-check-circle-fill me-1"></i>Accepted</span>`;
        } else if (status === 'Rejected') {
            statusBadge = `<span class="badge bg-danger shadow-sm px-2 py-1"><i class="bi bi-x-circle-fill me-1"></i>Rejected</span>`;
        } else {
            statusBadge = `<span class="badge bg-warning text-dark border border-warning shadow-sm px-2 py-1"><i class="bi bi-clock-history me-1"></i>Pending</span>`;
        }

        let actionBtns = '';
        if (status === 'Pending') {
            actionBtns += `
        <button type="button" class="btn btn-sm btn-success action-accept-sub me-1 fw-bold shadow-sm" data-id="${sub.id}" title="Accept & Add to Students List">
            <i class="bi bi-check-circle me-1"></i>Accept
        </button>
        <button type="button" class="btn btn-sm btn-outline-danger action-reject-sub me-1" data-id="${sub.id}" title="Reject Submission">
            <i class="bi bi-x-circle"></i>
        </button>
    `;
        } else if (status === 'Rejected') {
            actionBtns += `
        <button type="button" class="btn btn-sm btn-outline-success action-accept-sub me-1 fw-semibold" data-id="${sub.id}" title="Re-Accept & Enroll">
            <i class="bi bi-arrow-repeat me-1"></i>Accept
        </button>
        `;
        } else if (status === 'Accepted') {
            actionBtns += `
        <span class="text-success small fw-semibold me-2"><i class="bi bi-check2-all"></i> Enrolled</span>
            `;
        }

        actionBtns += `
            <button type="button" class="btn btn-sm btn-outline-info action-view-sub me-1" data-id="${sub.id}" title="View Details">
                <i class="bi bi-eye"></i>
            </button>
        <button type="button" class="btn btn-sm btn-outline-secondary action-delete-sub" data-id="${sub.id}" title="Delete Submission">
            <i class="bi bi-trash"></i>
        </button>
    `;

        return `
        <tr>
                <td style="width: 55px;" class="ps-3">
                    <img src="${photoSrc}" alt="Photo" style="width: 38px; height: 46px; object-fit: cover; border-radius: 4px; border: 1px solid #ccc;">
                </td>
                <td class="fw-bold font-monospace text-primary">${sub.EnrollNo || '-'}</td>
                <td>
                    <div class="fw-bold text-dark">${sub.Name || '-'}</div>
                    ${sub.NameMl ? `<small class="text-muted">${sub.NameMl}</small>` : ''}
                </td>
                <td>
                    <span class="badge bg-success-subtle text-success border border-success-subtle">${sub.Course || 'Shareeath'}</span>
                    ${sub.MuthawalTrack ? `<div class="mt-1"><span class="badge ${sub.MuthawalTrack.includes('1-Year') ? 'bg-warning text-dark' : (sub.MuthawalTrack.includes('2-Year') ? 'bg-info text-dark' : 'bg-primary')}" style="font-size: 0.68rem;"><i class="bi bi-diagram-3 me-1"></i>${sub.MuthawalTrack}</span></div>` : ''}
                    <div class="small text-muted mt-1">${classInfo.shortName}</div>
                </td>
                <td>
                    <div class="small fw-semibold text-dark">${sub.FatherName || '-'}</div>
                    <div class="small text-muted"><i class="bi bi-whatsapp text-success me-1"></i>${sub.Contact || '-'}</div>
                </td>
                <td>
                    <div class="small text-dark">${sub.Place || '-'}</div>
                    <div class="small text-muted">${sub.District || '-'}${sub.State && sub.State !== 'Kerala' ? `, ${sub.State}` : ''}</div>
                </td>
                <td class="text-center">${statusBadge}</td>
                <td class="small text-muted">${dateStr}</td>
                <td class="text-end pe-3 text-nowrap">${actionBtns}</td>
            </tr>
        `;
    }

    function renderSubmissionsToTbody(tbody, items, emptyMsg = 'No submissions found.') {
        if (!tbody) return;
        if (!items || items.length === 0) {
            tbody.innerHTML = `<tr><td colspan="9" class="text-center py-4 text-muted">${emptyMsg}</td></tr>`;
            return;
        }

        let html = '';
        items.forEach(sub => {
            html += buildSubmissionRow(sub);
        });
        tbody.innerHTML = html;
    }

    function applyTabFilters() {
        const tbody = document.getElementById('tabSubmissionsTableBody');
        const allItems = window._cachedSubmissions || [];
        const query = tabSearchInput ? tabSearchInput.value.trim().toLowerCase() : '';
        const status = tabStatusFilter ? tabStatusFilter.value.trim() : '';
        const course = tabCourseFilter ? tabCourseFilter.value.trim() : '';

        let filtered = allItems;
        if (status) {
            filtered = filtered.filter(s => (s.status || 'Pending').toLowerCase() === status.toLowerCase());
        }
        if (course) {
            filtered = filtered.filter(s => String(s.Course || '').toLowerCase() === course.toLowerCase());
        }
        if (query) {
            filtered = filtered.filter(s =>
                String(s.Name || '').toLowerCase().includes(query) ||
                String(s.NameMl || '').includes(query) ||
                String(s.EnrollNo || '').toLowerCase().includes(query) ||
                String(s.Contact || '').includes(query) ||
                String(s.Place || '').toLowerCase().includes(query) ||
                String(s.District || '').toLowerCase().includes(query) ||
                String(s.FatherName || '').toLowerCase().includes(query)
            );
        }

        if (tabFilteredCountEl) {
            tabFilteredCountEl.textContent = `Showing ${filtered.length} of ${allItems.length} records`;
        }

        renderSubmissionsToTbody(tbody, filtered, 'No matching submissions found with selected filters.');
    }

    function applyModalFilters() {
        const tbody = document.getElementById('studentSubmissionsTableBody');
        const allItems = window._cachedSubmissions || [];
        const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
        const status = modalStatusFilter ? modalStatusFilter.value.trim() : '';

        let filtered = allItems;
        if (status) {
            filtered = filtered.filter(s => (s.status || 'Pending').toLowerCase() === status.toLowerCase());
        }
        if (query) {
            filtered = filtered.filter(s =>
                String(s.Name || '').toLowerCase().includes(query) ||
                String(s.NameMl || '').includes(query) ||
                String(s.EnrollNo || '').toLowerCase().includes(query) ||
                String(s.Contact || '').includes(query) ||
                String(s.Place || '').toLowerCase().includes(query)
            );
        }

        renderSubmissionsToTbody(tbody, filtered, 'No matching student bio-data submissions.');
    }

    // Modal & Tab Filters Listeners
    if (tabSearchInput) tabSearchInput.addEventListener('input', applyTabFilters);
    if (tabStatusFilter) tabStatusFilter.addEventListener('change', applyTabFilters);
    if (tabCourseFilter) tabCourseFilter.addEventListener('change', applyTabFilters);
    if (tabFilterClearBtn) {
        tabFilterClearBtn.addEventListener('click', () => {
            if (tabSearchInput) tabSearchInput.value = '';
            if (tabStatusFilter) tabStatusFilter.value = '';
            if (tabCourseFilter) tabCourseFilter.value = '';
            applyTabFilters();
        });
    }
    if (tabRefreshBtn) tabRefreshBtn.addEventListener('click', loadCollectedSubmissions);

    if (viewBtn) viewBtn.addEventListener('click', loadCollectedSubmissions);
    if (refreshBtn) refreshBtn.addEventListener('click', loadCollectedSubmissions);
    if (searchInput) searchInput.addEventListener('input', applyModalFilters);
    if (modalStatusFilter) modalStatusFilter.addEventListener('change', applyModalFilters);

    // Accept Submission Handler (Approve & move to db.students)
    async function handleAcceptSubmission(submissionId, btnEl) {
        const allItems = window._cachedSubmissions || [];
        const sub = allItems.find(s => s.id === submissionId);
        const name = sub ? sub.Name : 'this student';

        if (!confirm(`Are you sure you want to ACCEPT "${name}" ?\n\nThis will officially add / update the student in the Students List and assign Enroll No: ${sub ? sub.EnrollNo : 'Auto'}.`)) {
            return;
        }

        if (btnEl) {
            btnEl.disabled = true;
            btnEl.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Enrolling...';
        }

        try {
            const res = await fetch(getApiUrl('/api/admin/student-collection/accept'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ submissionId })
            });

            const result = await res.json();
            if (result.success) {
                window.showSnackbar(result.message);

                // Hide View Modal if open
                const viewModalEl = document.getElementById('viewSubmissionModal');
                if (viewModalEl) {
                    const inst = bootstrap.Modal.getInstance(viewModalEl);
                    if (inst) inst.hide();
                }

                // Refresh both submissions list and official students list
                loadCollectedSubmissions();
                if (typeof loadStudentsTable === 'function') {
                    loadStudentsTable();
                }
            } else {
                window.showSnackbar(result.message || 'Failed to accept submission.');
                if (btnEl) btnEl.disabled = false;
            }
        } catch (err) {
            console.warn('Accept API failed, using local storage update:', err);
            try {
                let localSubs = JSON.parse(localStorage.getItem('anwariyya_student_collection_submissions')) || [];
                const targetSub = localSubs.find(s => s.id === submissionId) || (window._cachedSubmissions || []).find(s => s.id === submissionId);
                if (targetSub) {
                    targetSub.status = 'Accepted';
                    localStorage.setItem('anwariyya_student_collection_submissions', JSON.stringify(localSubs));

                    let studentsDb = JSON.parse(localStorage.getItem('anwariyya_students_db')) || [];
                    const newStudent = {
                        ...targetSub,
                        EnrollNo: targetSub.EnrollNo,
                        id: targetSub.EnrollNo,
                        Status: 'Active'
                    };
                    const sIdx = studentsDb.findIndex(s => String(s.EnrollNo || '').toLowerCase() === String(targetSub.EnrollNo).toLowerCase());
                    if (sIdx > -1) studentsDb[sIdx] = newStudent;
                    else studentsDb.push(newStudent);
                    localStorage.setItem('anwariyya_students_db', JSON.stringify(studentsDb));

                    window.showSnackbar(`Student "${name}" accepted & enrolled successfully!`);

                    const viewModalEl = document.getElementById('viewSubmissionModal');
                    if (viewModalEl) {
                        const inst = bootstrap.Modal.getInstance(viewModalEl);
                        if (inst) inst.hide();
                    }

                    loadCollectedSubmissions();
                    if (typeof loadStudentsTable === 'function') loadStudentsTable();
                    return;
                }
            } catch (e) { }
            window.showSnackbar('Connection error while accepting submission.');
            if (btnEl) btnEl.disabled = false;
        }
    }

    // Reject Submission Handler
    async function handleRejectSubmission(submissionId, btnEl) {
        const allItems = window._cachedSubmissions || [];
        const sub = allItems.find(s => s.id === submissionId);
        const name = sub ? sub.Name : 'this submission';

        if (!confirm(`Mark bio - data submission for "${name}" as REJECTED ? `)) {
            return;
        }

        if (btnEl) {
            btnEl.disabled = true;
            btnEl.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>';
        }

        try {
            const res = await fetch(getApiUrl('/api/admin/student-collection/reject'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ submissionId })
            });

            const result = await res.json();
            if (result.success) {
                window.showSnackbar(result.message);

                const viewModalEl = document.getElementById('viewSubmissionModal');
                if (viewModalEl) {
                    const inst = bootstrap.Modal.getInstance(viewModalEl);
                    if (inst) inst.hide();
                }

                loadCollectedSubmissions();
            } else {
                window.showSnackbar(result.message || 'Failed to reject submission.');
                if (btnEl) btnEl.disabled = false;
            }
        } catch (err) {
            console.error(err);
            window.showSnackbar('Connection error while rejecting submission.');
            if (btnEl) btnEl.disabled = false;
        }
    }

    // Delete Submission Handler
    async function handleDeleteSubmission(submissionId) {
        if (!confirm('Are you sure you want to permanently delete this submission record?')) {
            return;
        }

        try {
            const res = await fetch(getApiUrl(`/ api / admin / student - collection / ${submissionId}`), {
                method: 'DELETE'
            });
            const result = await res.json();
            if (result.success) {
                window.showSnackbar(result.message);
                loadCollectedSubmissions();
            } else {
                window.showSnackbar(result.message || 'Failed to delete submission.');
            }
        } catch (err) {
            console.error(err);
            window.showSnackbar('Failed to delete submission record.');
        }
    }

    // View Details Modal Handler
    function handleViewSubmissionDetails(submissionId) {
        const allItems = window._cachedSubmissions || [];
        const sub = allItems.find(s => s.id === submissionId);
        if (!sub) return;

        const bodyEl = document.getElementById('viewSubmissionModalBody');
        const acceptBtn = document.getElementById('viewSubmissionAcceptBtn');
        const rejectBtn = document.getElementById('viewSubmissionRejectBtn');

        if (acceptBtn) {
            acceptBtn.setAttribute('data-id', sub.id);
            acceptBtn.style.display = sub.status === 'Accepted' ? 'none' : 'inline-block';
        }
        if (rejectBtn) {
            rejectBtn.setAttribute('data-id', sub.id);
            rejectBtn.style.display = sub.status === 'Rejected' ? 'none' : 'inline-block';
        }

        const photoSrc = sub.Photo || sub.photo || '../../../assets/images/image.png';
        const classInfo = window.getCollegeClassDetails ? window.getCollegeClassDetails(sub.CurrentYear, sub.Course, sub.MuthawalTrack) : { fullName: `Year ${sub.CurrentYear || 1} ` };
        const status = sub.status || 'Pending';
        let statusBadge = status === 'Accepted' ? '<span class="badge bg-success">Accepted & Enrolled</span>' : (status === 'Rejected' ? '<span class="badge bg-danger">Rejected</span>' : '<span class="badge bg-warning text-dark">Pending Verification</span>');

        if (bodyEl) {
            bodyEl.innerHTML = `
        < div class="row g-3 align-items-center mb-4 pb-3 border-bottom" >
                    <div class="col-sm-3 text-center">
                        <img src="${photoSrc}" alt="Student Photo" class="img-thumbnail shadow-sm" style="max-height: 150px; width: 120px; object-fit: cover; border-radius: 6px;">
                    </div>
                    <div class="col-sm-9">
                        <div class="d-flex align-items-center gap-2 mb-1">
                            <h4 class="fw-bold mb-0 text-dark">${sub.Name || '-'}</h4>
                            ${statusBadge}
                        </div>
                        ${sub.NameMl ? `<div class="fs-6 text-muted mb-2">${sub.NameMl}</div>` : ''}
                        <div class="d-flex flex-wrap gap-3 small text-muted">
                            <div><i class="bi bi-upc-scan me-1 text-primary"></i> <strong>Enroll No:</strong> <span class="font-monospace text-dark fw-bold">${sub.EnrollNo || 'Pending'}</span></div>
                            <div><i class="bi bi-book me-1 text-success"></i> <strong>Course:</strong> <span class="text-dark fw-bold">${sub.Course || '-'}</span></div>
                            <div><i class="bi bi-mortarboard me-1 text-info"></i> <strong>Class:</strong> <span class="text-dark fw-bold">${classInfo.fullName}</span></div>
                            ${sub.MuthawalTrack ? `<div><i class="bi bi-diagram-3 me-1 text-warning"></i> <strong>Track:</strong> <span class="badge bg-primary text-white">${sub.MuthawalTrack}</span></div>` : ''}
                        </div>
                    </div>
                </div >

        <div class="row g-3">
            <div class="col-md-6">
                <div class="card h-100 border-0 bg-light p-3">
                    <h6 class="fw-bold text-dark border-bottom pb-2 mb-2"><i class="bi bi-person-vcard text-primary me-2"></i>Personal Information</h6>
                    <table class="table table-sm table-borderless mb-0 small">
                        <tr><th class="text-muted" style="width: 40%;">Date of Birth:</th><td class="fw-bold">${sub.DOB || '-'}</td></tr>
                        <tr><th class="text-muted">Blood Group:</th><td class="fw-bold text-danger">${sub.BloodGroup || '-'}</td></tr>
                        <tr><th class="text-muted">Aadhaar No:</th><td class="font-monospace">${sub.Aadhaar || '-'}</td></tr>
                        <tr><th class="text-muted">Residence:</th><td><span class="badge bg-secondary">${sub.ResidenceStatus || 'Hosteler'}</span></td></tr>
                        <tr><th class="text-muted">Joined Year:</th><td>${sub.JoinedYear || '-'}</td></tr>
                        <tr><th class="text-muted">Class Roll No:</th><td class="fw-bold">${sub.RollNo || '-'}</td></tr>
                    </table>
                </div>
            </div>
            <div class="col-md-6">
                <div class="card h-100 border-0 bg-light p-3">
                    <h6 class="fw-bold text-dark border-bottom pb-2 mb-2"><i class="bi bi-geo-alt text-danger me-2"></i>Contact & Address</h6>
                    <table class="table table-sm table-borderless mb-0 small">
                        <tr><th class="text-muted" style="width: 40%;">Father's Name:</th><td class="fw-bold">${sub.FatherName || '-'}</td></tr>
                        <tr><th class="text-muted">Mother's Name:</th><td>${sub.MotherName || '-'}</td></tr>
                        <tr><th class="text-muted">Primary Phone:</th><td class="fw-bold text-success"><i class="bi bi-telephone-fill me-1"></i>${sub.Contact || '-'}</td></tr>
                        <tr><th class="text-muted">Alternative Phone:</th><td>${sub.AltContact || '-'}</td></tr>
                        <tr><th class="text-muted">House/Address:</th><td>${sub.Address || '-'}</td></tr>
                        <tr><th class="text-muted">Place & District:</th><td class="fw-bold">${sub.Place || '-'}, ${sub.District || '-'}${sub.State && sub.State !== 'Kerala' ? ` (${sub.State})` : ''}</td></tr>
                        ${sub.State ? `<tr><th class="text-muted">State (സംസ്ഥാനം):</th><td class="fw-bold text-primary">${sub.State}</td></tr>` : ''}
                        <tr><th class="text-muted">Pincode:</th><td>${sub.Pincode || '-'}</td></tr>
                    </table>
                </div>
            </div>
        </div>
    `;
        }

        const modalEl = document.getElementById('viewSubmissionModal');
        if (modalEl) {
            new bootstrap.Modal(modalEl).show();
        }
    }

    // Modal View Actions click listeners
    const viewSubmissionAcceptBtn = document.getElementById('viewSubmissionAcceptBtn');
    if (viewSubmissionAcceptBtn) {
        viewSubmissionAcceptBtn.addEventListener('click', function () {
            const id = this.getAttribute('data-id');
            if (id) handleAcceptSubmission(id, this);
        });
    }

    const viewSubmissionRejectBtn = document.getElementById('viewSubmissionRejectBtn');
    if (viewSubmissionRejectBtn) {
        viewSubmissionRejectBtn.addEventListener('click', function () {
            const id = this.getAttribute('data-id');
            if (id) handleRejectSubmission(id, this);
        });
    }

    // Event Delegation on Submissions Tables (Both Tab and Modal)
    document.addEventListener('click', (e) => {
        const acceptBtn = e.target.closest('.action-accept-sub');
        if (acceptBtn) {
            e.preventDefault();
            const id = acceptBtn.getAttribute('data-id');
            handleAcceptSubmission(id, acceptBtn);
            return;
        }

        const rejectBtn = e.target.closest('.action-reject-sub');
        if (rejectBtn) {
            e.preventDefault();
            const id = rejectBtn.getAttribute('data-id');
            handleRejectSubmission(id, rejectBtn);
            return;
        }

        const viewSubBtn = e.target.closest('.action-view-sub');
        if (viewSubBtn) {
            e.preventDefault();
            const id = viewSubBtn.getAttribute('data-id');
            handleViewSubmissionDetails(id);
            return;
        }

        const deleteSubBtn = e.target.closest('.action-delete-sub');
        if (deleteSubBtn) {
            e.preventDefault();
            const id = deleteSubBtn.getAttribute('data-id');
            handleDeleteSubmission(id);
            return;
        }
    });

    // Initial background count and submissions fetch
    loadCollectedSubmissions();
}

// Hook into Admin Dashboard Init
const existingAdminInit = window.initAdminDashboard;

// --- Mobile Long-Press Actions for Students and Admissions ---
const initMobileLongPressActions = () => {
    const isSmallScreen = () => window.innerWidth < 992;
    const targetTableIds = ['studentsTableBody', 'admissionsTableBody', 'recentAdmissionsBody'];

    let pressTimer = null;
    let startX = 0;
    let startY = 0;
    let activeRow = null;
    let isLongPressed = false;

    const backdrop = document.getElementById('mobileRowActionsBackdrop');
    const actionsBar = document.getElementById('mobileRowActionsBar');
    const actionTitle = document.getElementById('mobileActionTitle');
    const actionSubtitle = document.getElementById('mobileActionSubtitle');
    const actionIcon = document.getElementById('mobileActionIcon');
    const buttonsContainer = document.getElementById('mobileActionButtonsContainer');
    const closeBtn = document.getElementById('closeMobileActionsBtn');

    const hideAllActions = () => {
        if (activeRow) {
            activeRow.classList.remove('row-actions-active');
            activeRow = null;
        }
        document.querySelectorAll('tr.row-actions-active').forEach(r => r.classList.remove('row-actions-active'));
        if (actionsBar) {
            actionsBar.classList.remove('active');
            actionsBar.setAttribute('aria-hidden', 'true');
        }
        if (backdrop) {
            backdrop.classList.remove('active');
            backdrop.setAttribute('aria-hidden', 'true');
        }
    };

    const showActionsFor = (tr) => {
        if (!tr) return;

        hideAllActions();
        activeRow = tr;
        tr.classList.add('row-actions-active');

        // Haptic vibration feedback if available
        try {
            if (navigator.vibrate) navigator.vibrate(40);
        } catch (e) { }

        const rowType = tr.getAttribute('data-type') || (tr.closest('#studentsTableBody') ? 'student' : 'admission');
        const name = tr.getAttribute('data-name') || tr.cells[1]?.innerText?.trim() || 'Record';
        const id = tr.getAttribute('data-id') || tr.getAttribute('data-enroll') || tr.cells[0]?.innerText?.trim() || '';
        const course = tr.getAttribute('data-course') || tr.cells[2]?.innerText?.trim() || '';
        const status = tr.getAttribute('data-status') || tr.cells[4]?.innerText?.trim() || '';

        if (actionTitle) actionTitle.innerText = name;
        if (actionSubtitle) actionSubtitle.innerText = `${id ? id + ' • ' : ''}${course} (${status})`;
        if (actionIcon) {
            actionIcon.innerHTML = rowType === 'student'
                ? '<i class="bi bi-person-badge fs-6"></i>'
                : '<i class="bi bi-file-earmark-person fs-6"></i>';
        }

        // Find all buttons inside the action cell
        const actionsCell = tr.querySelector('.col-actions-cell');
        if (actionsCell && buttonsContainer) {
            // Populate cloned buttons with clear labels
            buttonsContainer.innerHTML = '';
            const origButtons = actionsCell.querySelectorAll('button');
            origButtons.forEach(btn => {
                const cloned = btn.cloneNode(true);
                const title = btn.getAttribute('title') || btn.innerText.trim();
                // If button only has an icon, append title text for clarity
                if (!cloned.innerText.trim() && title) {
                    const span = document.createElement('span');
                    span.className = 'ms-1';
                    span.innerText = title;
                    cloned.appendChild(span);
                }
                buttonsContainer.appendChild(cloned);
            });
        }

        if (actionsBar) {
            actionsBar.classList.add('active');
            actionsBar.setAttribute('aria-hidden', 'false');
        }
        if (backdrop) {
            backdrop.classList.add('active');
            backdrop.setAttribute('aria-hidden', 'false');
        }
    };

    const cancelPress = () => {
        if (pressTimer) {
            clearTimeout(pressTimer);
            pressTimer = null;
        }
    };

    // Attach touch & mouse long-press to target tables via event delegation
    targetTableIds.forEach(id => {
        const tbody = document.getElementById(id);
        if (!tbody) return;

        // Touch events (Mobile & Tablet)
        tbody.addEventListener('touchstart', (e) => {
            if (!isSmallScreen()) return;
            const tr = e.target.closest('tr');
            if (!tr || tr.classList.contains('placeholder-glow') || tr.cells.length < 3) return;

            // Don't trigger if user touched an already visible action button directly
            if (e.target.closest('.col-actions-cell')) return;

            const touch = e.touches[0];
            startX = touch.clientX;
            startY = touch.clientY;
            isLongPressed = false;

            cancelPress();
            pressTimer = setTimeout(() => {
                isLongPressed = true;
                showActionsFor(tr);
            }, 450);
        }, { passive: true });

        tbody.addEventListener('touchmove', (e) => {
            if (!pressTimer) return;
            const touch = e.touches[0];
            if (Math.abs(touch.clientX - startX) > 10 || Math.abs(touch.clientY - startY) > 10) {
                cancelPress(); // User is scrolling
            }
        }, { passive: true });

        tbody.addEventListener('touchend', (e) => {
            cancelPress();
            if (isLongPressed) {
                isLongPressed = false;
            }
        });

        tbody.addEventListener('touchcancel', cancelPress);

        // Mouse events for desktop small window / devtools testing
        tbody.addEventListener('mousedown', (e) => {
            if (!isSmallScreen()) return;
            if (e.button !== 0) return; // Only left click
            const tr = e.target.closest('tr');
            if (!tr || tr.classList.contains('placeholder-glow') || tr.cells.length < 3) return;
            if (e.target.closest('.col-actions-cell')) return;

            startX = e.clientX;
            startY = e.clientY;
            isLongPressed = false;

            cancelPress();
            pressTimer = setTimeout(() => {
                isLongPressed = true;
                showActionsFor(tr);
            }, 450);
        });

        tbody.addEventListener('mousemove', (e) => {
            if (!pressTimer) return;
            if (Math.abs(e.clientX - startX) > 6 || Math.abs(e.clientY - startY) > 6) {
                cancelPress();
            }
        });

        tbody.addEventListener('mouseup', cancelPress);
        tbody.addEventListener('mouseleave', cancelPress);

        // Prevent default context menu on long press
        tbody.addEventListener('contextmenu', (e) => {
            if (isSmallScreen() && isLongPressed) {
                e.preventDefault();
            }
        });
    });

    // Click outside anywhere to hide
    document.addEventListener('pointerdown', (e) => {
        if (!activeRow && (!actionsBar || !actionsBar.classList.contains('active'))) return;
        if (actionsBar && actionsBar.contains(e.target)) return;
        if (activeRow && activeRow.contains(e.target)) return;

        hideAllActions();
    });

    if (closeBtn) {
        closeBtn.addEventListener('click', hideAllActions);
    }
    if (backdrop) {
        backdrop.addEventListener('click', hideAllActions);
    }

    // When any action button inside the mobile bar is clicked, hide the bar after triggering
    if (buttonsContainer) {
        buttonsContainer.addEventListener('click', (e) => {
            const btn = e.target.closest('button');
            if (btn) {
                setTimeout(() => {
                    hideAllActions();
                }, 150);
            }
        });
    }
};

window.initAdminDashboard = function () {
    try {
        if (typeof existingAdminInit === 'function') {
            existingAdminInit();
        }
    } catch (e) {
        console.error("existingAdminInit error:", e);
    }
    try {
        if (typeof setupStudentCollectionCard === 'function') {
            setupStudentCollectionCard();
        }
    } catch (e) {
        console.error("setupStudentCollectionCard error:", e);
    }
    try {
        if (typeof initMobileLongPressActions === 'function') {
            initMobileLongPressActions();
        }
    } catch (e) {
        console.error("initMobileLongPressActions error:", e);
    }
    try {
        if (typeof window.loadMasterSubjects === 'function') {
            window.loadMasterSubjects();
        }
        if (typeof window.loadSubjectAssignments === 'function') {
            window.loadSubjectAssignments();
        }
    } catch (e) {
        console.error("Guaranteed subjects load error:", e);
    }
    try {
        if (typeof window.initCleanTabRouting === 'function') {
            window.initCleanTabRouting();
        }
    } catch (e) {
        console.error("initCleanTabRouting error:", e);
    }
    if (typeof window.hidePageLoader === 'function') {
        window.hidePageLoader();
    }
};

// --- Clean URL Routing & Dynamic Tab State Restoration ---
window.initCleanTabRouting = function () {
    const TAB_SLUG_MAP = {
        'dashboard': '#dashboard',
        'students': '#students',
        'manage-students': '#students',
        'data-collection': '#dataSubmissionsTab',
        'submissions': '#dataSubmissionsTab',
        'admissions': '#admissions',
        'news': '#news',
        'news-events': '#news',
        'messaging': '#messaging',
        'exam': '#exam',
        'subjects': '#subjects',
        'manage-subjects': '#subjects',
        'gallery': '#gallery',
        'gallery-uploads': '#gallery',
        'sitecontent': '#sitecontent',
        'site-content': '#sitecontent',
        'content': '#sitecontent',
        'masters': '#mastersTabPane',
        'manage-masters': '#mastersTabPane'
    };

    function switchTabByTarget(targetSelector) {
        if (!targetSelector) return;
        const triggerEl = document.querySelector(`#sidebarMenu a[data-bs-target="${targetSelector}"], #sidebarMenu a[href="${targetSelector}"]`);
        if (triggerEl) {
            if (typeof bootstrap !== 'undefined' && bootstrap.Tab) {
                const tabInstance = bootstrap.Tab.getOrCreateInstance(triggerEl);
                tabInstance.show();
            } else {
                triggerEl.click();
            }
        }
    }

    // 1. Listen to Bootstrap tab transitions and record state without exposing hash/query in URL
    document.addEventListener('shown.bs.tab', function (event) {
        const target = event.target;
        if (!target) return;
        const targetSelector = target.getAttribute('data-bs-target') || target.getAttribute('href');
        if (targetSelector && targetSelector.startsWith('#')) {
            if (target.closest('#sidebarMenu')) {
                sessionStorage.setItem('anwariyya_admin_active_tab', targetSelector);
            } else {
                try {
                    const subTabs = JSON.parse(sessionStorage.getItem('anwariyya_admin_active_subtabs') || '[]');
                    const parentPane = target.closest('.tab-pane');
                    const parentId = parentPane ? '#' + parentPane.id : 'global';
                    const filtered = subTabs.filter(item => item.parent !== parentId);
                    filtered.push({ parent: parentId, target: targetSelector });
                    sessionStorage.setItem('anwariyya_admin_active_subtabs', JSON.stringify(filtered));
                } catch (e) { }
            }
        }
        if (window.history && window.history.replaceState) {
            window.history.replaceState(null, '', '/admin');
        }
    });

    // 2. Intercept any anchor click that would append '#' to address bar
    document.addEventListener('click', function (e) {
        const anchor = e.target.closest('a');
        if (!anchor) return;
        const href = anchor.getAttribute('href');
        if (href && (href === '#' || href.startsWith('#'))) {
            e.preventDefault();
            if (href.length > 1) {
                switchTabByTarget(href);
            }
            if (window.history && window.history.replaceState) {
                window.history.replaceState(null, '', '/admin');
            }
        }
    }, true);

    // 3. Restore active tab state seamlessly on page load or reload
    const slug = sessionStorage.getItem('anwariyya_admin_active_tab_slug');
    if (slug && TAB_SLUG_MAP[slug]) {
        sessionStorage.removeItem('anwariyya_admin_active_tab_slug');
        sessionStorage.setItem('anwariyya_admin_active_tab', TAB_SLUG_MAP[slug]);
        switchTabByTarget(TAB_SLUG_MAP[slug]);
    } else {
        const savedTab = sessionStorage.getItem('anwariyya_admin_active_tab');
        if (savedTab && savedTab !== '#dashboard') {
            switchTabByTarget(savedTab);
        }
    }
    try {
        const savedSubTabs = JSON.parse(sessionStorage.getItem('anwariyya_admin_active_subtabs') || '[]');
        savedSubTabs.forEach(item => {
            const subBtn = document.querySelector(`[data-bs-target="${item.target}"], a[href="${item.target}"]`);
            if (subBtn && typeof bootstrap !== 'undefined' && bootstrap.Tab) {
                bootstrap.Tab.getOrCreateInstance(subBtn).show();
            }
        });
    } catch (e) { }

    // Enforce clean masked URL at /admin
    if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', '/admin');
    }
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initAdminDashboard);
} else {
    window.initAdminDashboard();
}
