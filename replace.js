const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walkDir(dirPath, callback) : callback(dirPath);
  });
}

walkDir('d:/ChatDO/src', (filePath) => {
  if (!filePath.match(/\.(ts|tsx)$/)) return;
  
  let content = fs.readFileSync(filePath, 'utf8');
  let newContent = content
    .replace(/Mental Wellness/g, 'Emotional Support')
    .replace(/mental wellness/g, 'emotional support')
    .replace(/Mental wellness/g, 'Emotional support')
    .replace(/MENTAL WELLNESS/g, 'EMOTIONAL SUPPORT')
    .replace(/mental wallness/gi, 'emotional support');
    
  if (content !== newContent) {
    fs.writeFileSync(filePath, newContent, 'utf8');
    console.log(`Updated: ${filePath}`);
  }
});
