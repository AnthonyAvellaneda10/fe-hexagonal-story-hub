const fs = require('fs');
const path = require('path');

function removeConsoleLogs(dir) {
  const files = fs.readdirSync(dir);
  let count = 0;

  files.forEach((file) => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      count += removeConsoleLogs(filePath);
    } else if (file.endsWith('.ts')) {
      let content = fs.readFileSync(filePath, 'utf8');
      const original = content;

      // Eliminar todos los console statements (log, warn, error, etc.)
      content = content.replace(/^\s*console\.(log|warn|error|info|debug|trace)\(.*\);?\s*[\r\n]*/gm, '');

      if (content !== original) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`✓ ${path.relative(process.cwd(), filePath)}`);
        count++;
      }
    }
  });

  return count;
}

console.log('🔍 Buscando console statements en archivos TypeScript...\n');
const count = removeConsoleLogs('./src');
console.log(`\n✅ Proceso completado! ${count} archivo(s) modificado(s)`);

if (count > 0) {
  console.log('\n💡 Ejecuta "git diff" para revisar los cambios');
  console.log('💡 Ejecuta "npm run lint" para verificar');
}
