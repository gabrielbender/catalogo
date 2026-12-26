import { expect, test, type Page } from '@playwright/test';
import { esperarSemViolacoes } from './acessibilidade';

// Só roda nos celulares emulados (playwright.config.ts): tela pequena e toque.

const calculadora = '/pt-br/projetos/calculadora-dias-uteis/';

// A sobra é medida contra a largura do aparelho. No celular, uma página larga
// demais aumenta o innerWidth junto, e a conta com ele daria sempre zero.
const sobraLateral = async (page: Page) =>
  (await page.evaluate(() => document.documentElement.scrollWidth)) - page.viewportSize()!.width;

for (const caminho of ['/pt-br/', '/en/', calculadora, '/nao-existe/']) {
  test(`${caminho} cabe na tela e não tem violações de acessibilidade`, async ({ page }) => {
    await page.goto(caminho);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    expect(await sobraLateral(page)).toBeLessThanOrEqual(0);
    await esperarSemViolacoes(page);
  });
}

const card = (page: Page, nome: string) =>
  page.locator('.grade .projeto').filter({
    has: page.getByRole('heading', { level: 2, name: nome, exact: true, includeHidden: true }),
  });

test('tocar num chip filtra', async ({ page }) => {
  await page.goto('/pt-br/');
  await page.getByRole('button', { name: 'Jogos', exact: true }).tap();
  await expect(card(page, 'Exemplo: jogo da memória')).toBeVisible();
  await expect(card(page, 'Calculadora de dias úteis')).toBeHidden();
  await expect(page).toHaveURL('/pt-br/?categoria=jogos');
});

test('tocar num card abre o projeto', async ({ page }) => {
  await page.goto('/pt-br/');
  // No card inteiro, e não só no nome.
  await card(page, 'Calculadora de dias úteis').tap();
  await expect(page).toHaveURL(calculadora);
});

// O ícone é um fundo recortado por mask. Sem suporte a mask (Chrome antes do
// 120), o fundo apareceria como um bloco sólido.
test('o ícone de link externo só é desenhado onde o navegador tem mask', async ({ page }) => {
  await page.goto(calculadora);
  const condicoes = await page.evaluate(() => {
    const achadas: string[] = [];
    const olhar = (regras: CSSRuleList, condicao: string) => {
      for (const regra of regras) {
        if (regra instanceof CSSStyleRule && regra.selectorText.includes('.externo'))
          achadas.push(condicao);
        if ('cssRules' in regra)
          olhar(
            regra.cssRules as CSSRuleList,
            regra instanceof CSSSupportsRule ? regra.conditionText : condicao,
          );
      }
    };
    for (const folha of document.styleSheets) olhar(folha.cssRules, '');
    return achadas;
  });
  expect(condicoes.length).toBeGreaterThan(0);
  for (const condicao of condicoes) expect(condicao).toMatch(/^\(mask:\s*none\)$/);
});
