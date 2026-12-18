import { readFile, stat } from 'node:fs/promises';
import { evaluateChronology } from '../src/research-evidence.js';

async function main(args) {
  if (args.length !== 4 || !/^[0-9]$/.test(args[3])) {
    throw new Error('Uso: node scripts/research-evidence.mjs arquivo.json MERCADO CONTRATO BARREIRA');
  }
  const [file, market, c, b] = args;
  const info = await stat(file);
  if (!info.isFile() || info.size > 20 * 1024 * 1024) throw new Error('Arquivo inválido ou maior que 20 MB');
  let data;
  try { data = JSON.parse(await readFile(file, 'utf8')); }
  catch { throw new Error('Não foi possível interpretar o arquivo JSON'); }
  const archives = Array.isArray(data) ? data : [data];
  const report = evaluateChronology(archives, { market, c, b: Number(b) });
  console.log(JSON.stringify(report, null, 2));
}
main(process.argv.slice(2)).catch(error => {
  // Keep output generic; never print source rows, paths or sensitive metadata.
  console.error(error instanceof Error && !error.code ? error.message : 'Não foi possível ler o arquivo');
  process.exitCode = 1;
});
