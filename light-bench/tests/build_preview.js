// Makes one self-contained file to look at before deploying: node light-bench/tests/build_preview.js light-bench out.html (or eye-lab)
const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '../..', process.argv[2]), read = f => fs.readFileSync(path.join(dir, f), 'utf8');
fs.writeFileSync(process.argv[3], read('index.html')
  .replace(/<link rel="stylesheet" href="(.+?)">/g, (m, f) => `<style>${read(f)}</style>`)
  .replace(/<script src="(.+?)"><\/script>/g, (m, f) => `<script>${read(f).replace(/<\/script/g, '<\\/script')}</script>`));
