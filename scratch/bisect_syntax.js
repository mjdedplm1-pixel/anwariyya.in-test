const fs = require('fs');
const { execSync } = require('child_process');

const lines = fs.readFileSync('server.js', 'utf8').split('\n');

// We find which chunk causes the error by taking lines 1 to N, appending closing braces if needed, and checking syntax
for (let n = lines.length; n >= 1; n -= 50) {
  const partial = lines.slice(0, n).join('\n');
  fs.writeFileSync('scratch/partial.js', partial);
  try {
    execSync('node --check scratch/partial.js', { stdio: 'pipe' });
    console.log(`Lines 1 to ${n} pass syntax check! Problem is between line ${n} and ${lines.length}`);
    break;
  } catch (e) {
    const err = e.stderr.toString();
    // continue searching
  }
}
