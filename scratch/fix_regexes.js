const fs = require('fs');
const { execSync } = require('child_process');

let content = fs.readFileSync('server.js', 'utf8');

content = content.replace(
  "obj[key] = obj[key].replace(/<script\\\\b[^<]*(?:(?!<\\\\/script>)<[^<]*)*<\\\\/script>/gi, '').trim();",
  "obj[key] = obj[key].replace(/<script\\b[^<]*(?:(?!<\\/script>)<[^<]*)*<\\/script>/gi, '').trim();"
);

content = content.replace("/^\\\\/db\\\\.json(\\\\/?|$)/i,", "/^\\/db\\.json(\\/?|$)/i,");
content = content.replace("/^\\\\/server\\\\.js(\\\\/?|$)/i,", "/^\\/server\\.js(\\/?|$)/i,");
content = content.replace("/^\\\\/package(-lock)?\\\\.json(\\\\/?|$)/i,", "/^\\/package(-lock)?\\.json(\\/?|$)/i,");
content = content.replace("/^\\\\/\\\\.env/i,", "/^\\/\\.env/i,");
content = content.replace("/^\\\\/\\\\.git/i,", "/^\\/\\.git/i,");
content = content.replace("/^\\\\/scratch(\\\\/?|$)/i,", "/^\\/scratch(\\/?|$)/i,");
content = content.replace("/^\\\\/node_modules(\\\\/?|$)/i,", "/^\\/node_modules(\\/?|$)/i,");
content = content.replace("/\\\\.(json|env|config|bak|log|lock|sh|cmd|bat)$/i", "/\\.(json|env|config|bak|log|lock|sh|cmd|bat)$/i");

content = content.replace("reqPath.includes('\\\\0')", "reqPath.includes('\\0')");
content = content.replace("/\\\\D/g", "/\\D/g");
content = content.replace("/\\\\D/g", "/\\D/g");

fs.writeFileSync('server.js', content, 'utf8');

try {
  execSync('node --check server.js', { stdio: 'inherit' });
  console.log('SUCCESS: server.js syntax is 100% valid!');
} catch (e) {
  console.log('Still error in server.js');
}
