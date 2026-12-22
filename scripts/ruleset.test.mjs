import { test } from 'node:test';
import assert from 'node:assert/strict';
import { diferencas, normalizar } from './ruleset.mjs';

const pullRequest = (parametros = {}) => ({
  type: 'pull_request',
  parameters: { required_approving_review_count: 0, ...parametros },
});
const verificacoes = (...nomes) => ({
  type: 'required_status_checks',
  parameters: {
    required_status_checks: nomes.map((context) => ({ context, integration_id: 15368 })),
  },
});
const criar = (extra = {}) => ({
  name: 'Proteger main',
  target: 'branch',
  enforcement: 'active',
  conditions: { ref_name: { include: ['~DEFAULT_BRANCH'], exclude: [] } },
  bypass_actors: [],
  rules: [{ type: 'deletion' }, pullRequest()],
  ...extra,
});

test('normalizar: tira o que muda sozinho no GitHub', () => {
  const doGithub = criar({
    id: 1,
    node_id: 'RRS_1',
    source: 'a/b',
    created_at: '2026-12-04',
    updated_at: '2026-12-22',
    _links: { self: { href: 'https://api.github.com' } },
    current_user_can_bypass: 'never',
  });
  assert.deepEqual(normalizar(doGithub), normalizar(criar()));
  assert.deepEqual(Object.keys(normalizar(doGithub)).sort(), Object.keys(criar()).sort());
});

test('diferencas: nenhuma quando só muda a ordem', () => {
  const um = criar({ rules: [verificacoes('Lint', 'Lighthouse'), { type: 'deletion' }] });
  const outro = criar({ rules: [{ type: 'deletion' }, verificacoes('Lighthouse', 'Lint')] });
  assert.deepEqual(diferencas(um, outro), []);
});

test('diferencas: aponta regra que só existe no arquivo', () => {
  const github = criar({ rules: [pullRequest()] });
  assert.deepEqual(diferencas(criar(), github), ['regra deletion: só no arquivo']);
});

test('diferencas: aponta regra que só existe no GitHub', () => {
  const github = criar({ rules: [...criar().rules, { type: 'non_fast_forward' }] });
  assert.deepEqual(diferencas(criar(), github), ['regra non_fast_forward: só no GitHub']);
});

test('diferencas: aponta parâmetro alterado, com os dois valores', () => {
  const github = criar({
    rules: [{ type: 'deletion' }, pullRequest({ required_approving_review_count: 1 })],
  });
  assert.deepEqual(diferencas(criar(), github), [
    'regra pull_request, required_approving_review_count: 0 no arquivo, 1 no GitHub',
  ]);
});

test('diferencas: aponta verificação trocada, sem estragar os acentos', () => {
  const [linha, ...resto] = diferencas(
    criar({ rules: [verificacoes('Lint e formatação')] }),
    criar({ rules: [verificacoes('Lint')] }),
  );
  assert.deepEqual(resto, []);
  assert.match(linha, /^regra required_status_checks, required_status_checks: /);
  assert.match(linha, /Lint e formatação/);
});

test('diferencas: aponta ruleset desligado e exceção criada', () => {
  const github = criar({
    enforcement: 'disabled',
    bypass_actors: [{ actor_id: 5, actor_type: 'RepositoryRole', bypass_mode: 'always' }],
  });
  const linhas = diferencas(criar(), github);
  assert.equal(linhas.length, 2);
  assert.match(linhas[0], /^bypass_actors: \[\] no arquivo, .*RepositoryRole.* no GitHub$/);
  assert.equal(linhas[1], 'enforcement: "active" no arquivo, "disabled" no GitHub');
});
