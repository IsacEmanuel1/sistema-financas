// Instala todas as bibliotecas do Angular deste projeto.
// Como executar (dentro da pasta frontend):
//   npm run instalar
// ou:
//   node instalar-dependencias.js

const { spawnSync } = require('node:child_process');

console.log('============================================');
console.log(' Instalando as bibliotecas do Angular...');
console.log('============================================\n');

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const resultado = spawnSync(npm, ['install'], { stdio: 'inherit', shell: process.platform === 'win32' });

if (resultado.error) {
  console.error('\n[ERRO] Nao consegui executar o npm. O Node.js esta instalado? https://nodejs.org');
  process.exit(1);
}

if (resultado.status !== 0) {
  console.error('\n[ERRO] A instalacao falhou. Veja as mensagens acima.');
  process.exit(resultado.status);
}

console.log('\n============================================');
console.log(' Pronto! Todas as bibliotecas instaladas.');
console.log(' Para rodar o sistema: npm start');
console.log(' Depois abra http://localhost:4200');
console.log('============================================');
