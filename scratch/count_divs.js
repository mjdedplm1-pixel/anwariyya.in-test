const fs = require('fs');

const html = fs.readFileSync('assets/subpages/admin/admin.html', 'utf8');

// Match <div> and </div>
const divOpen = (html.match(/<div\b/gi) || []).length;
const divClose = (html.match(/<\/div>/gi) || []).length;

console.log('Total <div opening:', divOpen);
console.log('Total </div> closing:', divClose);
console.log('Difference:', divOpen - divClose);
