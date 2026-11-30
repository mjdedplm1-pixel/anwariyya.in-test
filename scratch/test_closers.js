const fs = require('fs');
const { execSync } = require('child_process');
const base = fs.readFileSync('server.js', 'utf8');

const closers = ["'", '"', '`', '*/', ')', '})', '}', '}}', '});', '`});', "'});", '"});'];
for (const c of closers) {
  const code = base + '\n' + c;
  fs.writeFileSync('scratch/test_close.js', code);
  try {
    execSync('node --check scratch/test_close.js', { stdio: 'pipe' });
    console.log('Passed with closer: ' + JSON.stringify(c));
    process.exit(0);
  } catch (e) {}
}
console.log('None of the simple closers passed.');
