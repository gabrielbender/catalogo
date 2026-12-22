import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const ler = (arquivo: string) => readFileSync(new URL(`../${arquivo}`, import.meta.url), 'utf8');

const versaoDoNode = ler('.node-version').trim();
const pacote = JSON.parse(ler('package.json'));

test('.node-version tem uma versão exata', () => {
  expect(versaoDoNode).toMatch(/^\d+\.\d+\.\d+$/);
});

test('o Node em uso é o do .node-version', () => {
  expect(process.version, 'Node errado. Veja docs/ambiente.md').toBe(`v${versaoDoNode}`);
});

test('engines.node aceita só a versão principal do .node-version', () => {
  expect(pacote.engines?.node).toBe(`${versaoDoNode.split('.')[0]}.x`);
});

test('packageManager fixa uma versão exata do pnpm', () => {
  expect(pacote.packageManager).toMatch(/^pnpm@\d+\.\d+\.\d+$/);
});
