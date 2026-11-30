const fs = require('fs');

const code = fs.readFileSync('assets/subpages/admin/admin.js', 'utf8');

// Basic checks
console.log('Total characters:', code.length);
console.log('Total lines:', code.split('\n').length);

// Check for unclosed try/catch or duplicate identifiers in same scope
try {
  new Function(code);
  console.log('new Function(code) succeeded without syntax errors!');
} catch (e) {
  console.error('Function error:', e);
}
