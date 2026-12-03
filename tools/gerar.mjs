// Uso: node tools/gerar.mjs [ficheiro-de-respostas.json]
// Lê as respostas (por omissão respostas.json, que NÃO vai para o Git)
// e escreve js/enigmas.js apenas com dados cifrados.
import { readFile, writeFile } from 'node:fs/promises';
import { cifrar } from '../js/cifra.js';

const origem = process.argv[2] ?? 'respostas.json';
const { enigmas } = JSON.parse(await readFile(origem, 'utf8'));

const saida = [];
for (const [i, e] of enigmas.entries()) {
  if (!e.respostas?.length) throw new Error(`Enigma ${i + 1} sem respostas`);
  const conteudo = { algarismo: String(e.algarismo), instrucoes: e.instrucoes };
  // Mensagem do fim da contagem: vai cifrada, só existe depois de resolver
  if (e.mensagemFinal) conteudo.mensagemFinal = e.mensagemFinal;
  const variantes = [];
  for (const r of e.respostas) variantes.push(await cifrar(r, conteudo));
  const texto = Array.isArray(e.texto) ? e.texto : e.texto ? [e.texto] : [];
  saida.push({ titulo: e.titulo ?? `Enigma ${i + 1}`, texto, palavras: e.palavras ?? 0, numeros: !!e.numeros, digitos: !!e.digitos, pista: e.pista ?? '', variantes });
}

await writeFile('js/enigmas.js',
  '// Gerado por tools/gerar.mjs — não editar à mão.\n' +
  `export default ${JSON.stringify(saida, null, 2)};\n`);
console.log(`js/enigmas.js gerado a partir de ${origem} (${saida.length} enigmas).`);
