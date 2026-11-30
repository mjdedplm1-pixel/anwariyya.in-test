const fs = require('fs');
const { execSync } = require('child_process');

let content = fs.readFileSync('server.js', 'utf8');

// Replace \` with `
content = content.split('\\`').join('`');
// Replace \${ with ${
content = content.split('\\${').join('${');

fs.writeFileSync('server.js', content, 'utf8');
console.log('Unescaped backticks and template expressions.');

try {
  execSync('node --check server.js', { stdio: 'inherit' });
  console.log('SERVER.JS SYNTAX CHECK PASSED!');
} catch (e) {
  console.log('Syntax check failed.');
}
