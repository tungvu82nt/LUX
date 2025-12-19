const fs = require('fs');
const path = require('path');

const checkDirectory = (dir, extensions = ['.ts', '.tsx']) => {
  const files = [];
  
  const walkSync = (currentPath) => {
    const items = fs.readdirSync(currentPath);
    
    for (const item of items) {
      const fullPath = path.join(currentPath, item);
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory()) {
        if (!item.includes('node_modules') && !item.includes('.git')) {
          walkSync(fullPath);
        }
      } else if (stat.isFile()) {
        const ext = path.extname(item);
        if (extensions.includes(ext)) {
          const content = fs.readFileSync(fullPath, 'utf8');
          const lines = content.split('\n').length;
          
          if (lines > 300) {
            files.push({
              path: fullPath.replace(/\\/g, '/'),
              lines,
              size: stat.size
            });
          }
        }
      }
    }
  };
  
  walkSync(dir);
  return files;
};

console.log('🔍 Scanning for large files (>300 lines)...\n');

const backendFiles = checkDirectory(path.join(__dirname, 'backend/src'));
const clientFiles = checkDirectory(path.join(__dirname, 'frontend/client/src'));
const adminFiles = checkDirectory(path.join(__dirname, 'frontend/admin/src'));

const allFiles = [
  ...backendFiles.map(f => ({ ...f, category: 'Backend' })),
  ...clientFiles.map(f => ({ ...f, category: 'Client' })),
  ...adminFiles.map(f => ({ ...f, category: 'Admin' }))
].sort((a, b) => b.lines - a.lines);

console.log(`Found ${allFiles.length} files with >300 lines:\n`);
console.log('='.repeat(80));

allFiles.forEach((file, index) => {
  const relativePath = file.path.split('dior-clone/')[1];
  console.log(`${index + 1}. [${file.category}] ${relativePath}`);
  console.log(`   📊 ${file.lines} lines | ${(file.size / 1024).toFixed(1)} KB`);
  console.log('');
});

console.log('='.repeat(80));
console.log(`\n📈 Summary:`);
console.log(`   Backend: ${backendFiles.length} files`);
console.log(`   Client:  ${clientFiles.length} files`);
console.log(`   Admin:   ${adminFiles.length} files`);
console.log(`   Total:   ${allFiles.length} files\n`);
