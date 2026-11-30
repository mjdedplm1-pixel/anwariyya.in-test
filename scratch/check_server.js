const fs = require('fs');
const vm = require('vm');
const code = fs.readFileSync('server.js', 'utf8');
try {
  new vm.Script(code, { filename: 'server.js' });
  console.log('VALID JS');
} catch (e) {
  console.log('ERROR:', e.message);
  console.log(e.stack);
}
