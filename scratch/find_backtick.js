const fs = require('fs');
const lines = fs.readFileSync('server.js', 'utf8').split('\n');

let insideBacktick = false;
let startLine = -1;

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  for (let j = 0; j < line.length; j++) {
    if (line[j] === '\\') {
      j++; // skip escaped char
      continue;
    }
    if (line[j] === '`') {
      if (!insideBacktick) {
        insideBacktick = true;
        startLine = i + 1;
      } else {
        insideBacktick = false;
      }
    }
  }
}

if (insideBacktick) {
  console.log(`Unclosed backtick started at line ${startLine}:`);
  console.log(lines[startLine - 1]);
} else {
  console.log("No unclosed backticks found by simple loop!");
}
