// The questions live in teacher-tools/lesson-starter, where the teacher version uses them. This copies them here.
// After changing a question there: node flash-cards/sync-cards.js [path to teacher-tools]
const fs = require('fs'), path = require('path');
const from = path.join(process.argv[2] || path.join(__dirname, '..', '..', 'teacher-tools'), 'lesson-starter'), to = path.join(__dirname, 'cards');
const note = '// COPY: edit this in teacher-tools/lesson-starter, then run flash-cards/sync-cards.js\n';
const files = [['engine.js', 'engine.js'], ...fs.readdirSync(path.join(from, 'banks')).map(f => ['banks/' + f, f])];
for (const [a, b] of files) fs.writeFileSync(path.join(to, b), note + fs.readFileSync(path.join(from, a), 'utf8').replace("require('../engine.js')", "require('./engine.js')"));
console.log(`Copied ${files.length} files`);
