const fs = require('fs');

const code = fs.readFileSync('server.js', 'utf8');
const lines = code.split('\n');

const stack = [];
for (let lineNum = 0; lineNum < lines.length; lineNum++) {
  const line = lines[lineNum];
  // Ignore single line comments
  let inString = null;
  let isEscaped = false;
  
  for (let col = 0; col < line.length; col++) {
    const char = line[col];
    if (isEscaped) {
      isEscaped = false;
      continue;
    }
    if (char === '\\') {
      isEscaped = true;
      continue;
    }
    if (inString) {
      if (char === inString) {
        inString = null;
      }
      continue;
    }
    if (char === '"' || char === "'" || char === '`') {
      inString = char;
      continue;
    }
    if (char === '/' && line[col + 1] === '/') {
      break; // rest of line is comment
    }
    if (char === '{' || char === '(' || char === '[') {
      stack.push({ char, line: lineNum + 1, col });
    } else if (char === '}' || char === ')' || char === ']') {
      const match = { '}': '{', ')': '(', ']': '[' }[char];
      if (stack.length === 0) {
        console.log(`Unexpected closing ${char} at line ${lineNum + 1}:${col}`);
      } else {
        const top = stack.pop();
        if (top.char !== match) {
          console.log(`Mismatched ${char} at line ${lineNum + 1}:${col}, expected closing for ${top.char} from line ${top.line}:${top.col}`);
        }
      }
    }
  }
}

if (stack.length > 0) {
  console.log(`Unclosed items (${stack.length}):`);
  stack.slice(-10).forEach(item => {
    console.log(`Unclosed '${item.char}' from line ${item.line} -> ${lines[item.line - 1].trim()}`);
  });
} else {
  console.log("All delimiters closed properly!");
}
