import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const ler = (arquivo: string) => readFileSync(new URL(`../${arquivo}`, import.meta.url), 'utf8');

const workflow = ler('.github/workflows/ci.yml');

type Regra = {
  type: string;
  parameters?: { required_status_checks?: { context: string }[] };
};

test('o ruleset exige exatamente os jobs do CI, com os mesmos nomes', () => {
  const jobs = [...workflow.matchAll(/^ {4}name: (.+)$/gm)].map(([, nome]) => nome);
  const regras: Regra[] = JSON.parse(ler('.github/rulesets/proteger-main.json')).rules;
  const exigidas = regras
    .find(({ type }) => type === 'required_status_checks')
    ?.parameters?.required_status_checks?.map(({ context }) => context);
  expect(jobs).toHaveLength(5);
  expect(exigidas?.sort()).toEqual(jobs.sort());
});

test('toda action é fixada pelo código do commit, com a versão ao lado', () => {
  const actions = workflow.match(/uses: .+/g) ?? [];
  expect(actions.length).toBeGreaterThan(0);
  for (const action of actions) expect(action).toMatch(/@[0-9a-f]{40} # v\d+\.\d+\.\d+$/);
});

/** O trecho de um job no workflow, achado pelo identificador. */
const job = (id: string) =>
  new RegExp(`^  ${id}:\\r?\\n((?:(?: {4}.*)?\\r?\\n)*)`, 'm').exec(workflow)?.[1] ?? '';

test('os navegadores rodam em matriz, com os três motores', () => {
  expect(job('navegadores')).toContain('motor: [chromium, firefox, webkit]');
  expect(job('navegadores')).toContain('fail-fast: false');
});

// Um job obrigatório pulado conta como aprovado: ele precisa rodar sempre e
// reprovar quando algum motor não passar.
test('o job obrigatório de ponta a ponta reprova se algum motor não passar', () => {
  const e2e = job('e2e');
  expect(e2e).toContain('needs: navegadores');
  expect(e2e).toContain('if: always()');
  expect(e2e).toContain('RESULTADO: ${{ needs.navegadores.result }}');
  expect(e2e).toContain('run: test "$RESULTADO" = success');
});
