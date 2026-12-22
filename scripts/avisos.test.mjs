import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avisoDeNode, avisoDeRuleset, juntarAvisos } from './avisos.mjs';

const versao = (version, { lts = 'Lithium', security = false } = {}) => ({
  version: `v${version}`,
  lts,
  security,
});
const LINHA_26 = [
  versao('26.15.1'),
  versao('26.15.0', { security: true }),
  versao('26.14.0'),
  versao('26.13.1', { security: true }),
  versao('26.13.0'),
];

test('Node: sem nada mais novo, não avisa', () => {
  assert.equal(avisoDeNode('26.15.1', LINHA_26), null);
});

test('Node: correção de segurança na linha atual avisa e indica a mais nova', () => {
  const aviso = avisoDeNode('26.13.0', LINHA_26);
  assert.match(aviso, /segurança/);
  assert.match(aviso, /26\.13\.0/);
  assert.match(aviso, /26\.15\.1/);
});

test('Node: versão comum mais nova na mesma linha não avisa', () => {
  assert.equal(avisoDeNode('26.15.0', LINHA_26), null);
});

test('Node: compara números, não texto', () => {
  assert.equal(avisoDeNode('26.15.1', [versao('26.9.0', { security: true })]), null);
});

test('Node: LTS de número maior avisa', () => {
  const aviso = avisoDeNode('26.15.1', [versao('28.2.0', { lts: 'Nova' }), ...LINHA_26]);
  assert.match(aviso, /LTS/);
  assert.match(aviso, /28\.2\.0/);
});

test('Node: linha nova que ainda não é LTS não avisa', () => {
  const novas = [versao('27.0.0-alpha.0.4.0', { lts: false }), versao('27.0.0', { lts: false })];
  assert.equal(avisoDeNode('26.15.1', [...novas, ...LINHA_26]), null);
});

test('Node: LTS mais antiga com correção de segurança não avisa', () => {
  assert.equal(avisoDeNode('26.15.1', [...LINHA_26, versao('24.18.0', { security: true })]), null);
});

test('ruleset: igual não avisa; diferente avisa com cada diferença', () => {
  const arquivo = { name: 'Proteger main', enforcement: 'active', rules: [{ type: 'deletion' }] };
  assert.equal(avisoDeRuleset(arquivo, { ...arquivo, id: 1 }), null);
  const aviso = avisoDeRuleset(arquivo, { ...arquivo, rules: [] });
  assert.match(aviso, /ruleset/);
  assert.match(aviso, /regra deletion: só no arquivo/);
});

test('ruleset apagado do GitHub avisa que a proteção sumiu', () => {
  const aviso = avisoDeRuleset({ name: 'Proteger main', rules: [] }, null);
  assert.match(aviso, /não tem o ruleset "Proteger main"/);
});

test('sem avisos, não mostra nada', async () => {
  assert.deepEqual(await juntarAvisos({ Node: async () => null }), []);
});

test('uma consulta que falha vira aviso e não esconde as outras', async () => {
  const avisos = await juntarAvisos({
    Node: async () => {
      throw new Error('sem internet');
    },
    ruleset: async () => 'ruleset diferente',
  });
  assert.deepEqual(avisos, ['não consegui conferir: Node', 'ruleset diferente']);
});

test('uma consulta que não responde é cancelada no limite de tempo', async () => {
  let cancelada = false;
  const avisos = await juntarAvisos(
    {
      Node: (sinal) => new Promise(() => sinal.addEventListener('abort', () => (cancelada = true))),
    },
    50,
  );
  assert.deepEqual(avisos, ['não consegui conferir: Node']);
  assert.ok(cancelada);
});
