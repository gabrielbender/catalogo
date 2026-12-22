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
