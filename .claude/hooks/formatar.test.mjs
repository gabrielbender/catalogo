import { afterEach, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, parse } from 'node:path';
import { fileURLToPath } from 'node:url';
import { raizDoPrettier } from './formatar.mjs';

const SCRIPT = fileURLToPath(new URL('./formatar.mjs', import.meta.url));
const REPOSITORIO = dirname(dirname(dirname(SCRIPT)));
const NOME = JSON.parse(readFileSync(join(REPOSITORIO, 'package.json'), 'utf8')).name;

let pasta;
let ligacoes;

beforeEach(() => {
  // Dentro do repositório, e não na pasta temporária do sistema, que fica no C:.
  mkdirSync(join(REPOSITORIO, '.tmp'), { recursive: true });
  pasta = mkdtempSync(join(REPOSITORIO, '.tmp', 'formatar-'));
  ligacoes = [];
});

afterEach(() => {
  // Desfaz as ligações antes, para nunca apagar o node_modules de verdade.
  for (const ligacao of ligacoes) unlinkSync(ligacao);
  rmSync(pasta, { recursive: true, force: true });
});

function escrever(caminho, texto) {
  mkdirSync(dirname(caminho), { recursive: true });
  writeFileSync(caminho, texto);
  return caminho;
}

function criarProjeto(nomeDaPasta, { nome = NOME, prettier = true } = {}) {
  const raiz = join(pasta, nomeDaPasta);
  escrever(join(raiz, 'package.json'), JSON.stringify({ name: nome }));
  escrever(join(raiz, '.prettierrc.json'), '{ "singleQuote": true }');
  escrever(join(raiz, '.prettierignore'), '*.md\n');
  if (prettier) {
    const ligacao = join(raiz, 'node_modules');
    symlinkSync(join(REPOSITORIO, 'node_modules'), ligacao, 'junction');
    ligacoes.push(ligacao);
  }
  return raiz;
}

function rodar(arquivo, sessao = REPOSITORIO) {
  return spawnSync(process.execPath, [SCRIPT], {
    cwd: sessao,
    input: JSON.stringify({ cwd: sessao, tool_name: 'Edit', tool_input: { file_path: arquivo } }),
    encoding: 'utf8',
  });
}

const FEIO = 'const a = "b"';
const BONITO = "const a = 'b';\n";

test('formata um arquivo em pasta com espaço e acento', () => {
  const raiz = criarProjeto('projeto');
  const arquivo = escrever(join(raiz, 'minha pasta', 'ação.ts'), FEIO);
  const { status, stderr } = rodar(arquivo);
  assert.equal(status, 0, stderr);
  assert.equal(readFileSync(arquivo, 'utf8'), BONITO);
});

test('usa o Prettier da worktree do arquivo, não o da pasta da sessão', () => {
  const raiz = criarProjeto('worktree', { prettier: false });
  escrever(join(raiz, 'node_modules/prettier/package.json'), '{}');
  escrever(
    join(raiz, 'node_modules/prettier/bin/prettier.cjs'),
    "require('node:fs').writeFileSync(process.argv.at(-1), 'da worktree em ' + process.cwd());",
  );
  const arquivo = escrever(join(raiz, 'src', 'a.ts'), FEIO);
  assert.equal(rodar(arquivo, criarProjeto('sessao')).status, 0);
  assert.equal(readFileSync(arquivo, 'utf8'), `da worktree em ${raiz}`);
});

test('não muda arquivo ignorado', () => {
  const arquivo = escrever(join(criarProjeto('projeto'), 'doc.md'), '*  item\n');
  assert.equal(rodar(arquivo).status, 0);
  assert.equal(readFileSync(arquivo, 'utf8'), '*  item\n');
});

test('não muda arquivo de tipo que o Prettier não conhece, nem dá erro', () => {
  const arquivo = escrever(join(criarProjeto('projeto'), 'faxina.ps1'), 'if($a){ 1 }');
  const { status, stderr } = rodar(arquivo);
  assert.equal(status, 0, stderr);
  assert.equal(readFileSync(arquivo, 'utf8'), 'if($a){ 1 }');
});

test('não muda arquivo de outro projeto, mesmo que ele tenha o Prettier', () => {
  const arquivo = escrever(join(criarProjeto('outro', { nome: 'emulador' }), 'a.ts'), FEIO);
  assert.equal(rodar(arquivo).status, 0);
  assert.equal(readFileSync(arquivo, 'utf8'), FEIO);
});

test('sem node_modules, não faz nada nem dá erro', () => {
  const arquivo = escrever(join(criarProjeto('projeto', { prettier: false }), 'a.ts'), FEIO);
  const { status, stderr } = rodar(arquivo);
  assert.equal(status, 0, stderr);
  assert.equal(readFileSync(arquivo, 'utf8'), FEIO);
});

test('com erro de sintaxe, deixa o arquivo intacto, sai com 2 e mostra o motivo', () => {
  const arquivo = escrever(join(criarProjeto('projeto'), 'a.ts'), 'const = ;');
  const { status, stderr } = rodar(arquivo);
  assert.equal(status, 2);
  assert.match(stderr, /a\.ts/);
  assert.match(stderr, /SyntaxError/);
  assert.equal(readFileSync(arquivo, 'utf8'), 'const = ;');
});

test('com package.json quebrado, avisa o Claude em vez de falhar em silêncio', () => {
  const pacote = escrever(join(criarProjeto('projeto'), 'package.json'), '{ "name": ');
  const { status, stderr } = rodar(pacote);
  assert.equal(status, 2);
  assert.match(stderr, /package\.json/);
  assert.match(stderr, /SyntaxError/);
});

test('raizDoPrettier: acha a raiz a partir de uma subpasta', () => {
  const raiz = criarProjeto('projeto');
  assert.equal(raizDoPrettier(join(raiz, 'src', 'a', 'b.ts')), raiz);
});

test('raizDoPrettier: null fora de qualquer projeto', () => {
  assert.equal(raizDoPrettier(join(parse(REPOSITORIO).root, 'solto.ts')), null);
});
