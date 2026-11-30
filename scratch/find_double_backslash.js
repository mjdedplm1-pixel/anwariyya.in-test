const fs = require('fs');

const content = fs.readFileSync('server.js', 'utf8');
const lines = content.split('\n');

for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('\\\\')) {
    console.log(`Line ${i + 1}: ${lines[i].trim()}`);
  }
}
