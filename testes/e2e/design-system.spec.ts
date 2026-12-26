import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, test, type Page } from '@playwright/test';
import { esperarSemViolacoes } from './acessibilidade';

const youtube =
  /^https:\/\/([\w-]+\.)*(youtube(-nocookie)?\.com|youtu\.be|ytimg\.com|googlevideo\.com)\//;

// Os pedidos ao YouTube que a página tentou fazer. Nenhum sai da máquina.
let pedidosAoYoutube: string[] = [];

test.beforeEach(async ({ context, page }) => {
  pedidosAoYoutube = [];
  await context.route(youtube, (rota) => {
    pedidosAoYoutube.push(rota.request().url());
    return rota.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><html lang="pt-BR"><title>YouTube falso</title></html>',
    });
  });
  const resposta = await page.goto('/design-system/');
  expect(resposta?.status()).toBe(200);
});

const fachada = (page: Page) => page.locator('.fachada-de-video').first();

test('não tem violações de acessibilidade (WCAG 2.1 AA)', async ({ page }) => {
  await esperarSemViolacoes(page);
});

test('é uma página interna: em português, fora dos buscadores e sem troca de idioma', async ({
  page,
}) => {
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(page.locator('link[rel="alternate"]')).toHaveCount(0);
  await expect(page.locator('body > main > nav')).toHaveCount(0);
});

test('lista todos os tokens do visual, com uma amostra que funciona', async ({ page }) => {
  const visual = fileURLToPath(new URL('../../src/visual/', import.meta.url));
  const atual = /from '\.\/([\w-]+)'/.exec(readFileSync(`${visual}atual.ts`, 'utf8'))?.[1];
  const arquivo = `${visual}${atual}/tokens.css`;
  const nomes = [...readFileSync(arquivo, 'utf8').matchAll(/^\s*--([\w-]+):/gm)].map(([, n]) => n);
  expect(nomes.length).toBeGreaterThan(0);
  const listados = await page.locator('.tokens code').allTextContents();
  expect([...listados].sort()).toEqual([...nomes].sort());

  // Um nome errado no var() deixaria a amostra de cor transparente.
  const fundos = await page
    .locator('.amostra[data-token^="cor-"]')
    .evaluateAll((amostras) => amostras.map((a) => getComputedStyle(a).backgroundColor));
  expect(fundos.length).toBeGreaterThan(0);
  expect(fundos).not.toContain('rgba(0, 0, 0, 0)');
});

test('mostra todos os componentes do design system', async ({ page }) => {
  for (const seletor of [
    '.botao:not([data-tipo])',
    '.botao[data-tipo="secundario"]',
    '.sem-acao',
    '.projeto',
    '.selo[data-tipo="categoria"]',
    '.selo[data-tipo="andamento"]',
    '.selo[data-tipo="idioma"]',
    '.chip[aria-pressed="true"]',
    '.chip[aria-pressed="false"]',
    '.busca input[type="search"]',
    '.cabecalho .nome-site',
    '.cabecalho .apresentacao',
    '.rodape',
    '.idiomas',
    '.sobre-link',
    '.bilhete',
    '.fachada-de-video',
    '.vazio',
    '.aviso',
    '.informacoes',
  ]) {
    await expect(page.locator(seletor).first(), seletor).toBeVisible();
  }
});

test('o card leva ao projeto pelo nome e tem a capa em AVIF e WebP', async ({ page }) => {
  const card = page.locator('.projeto').first();
  await expect(card.getByRole('heading', { level: 2 }).getByRole('link')).toBeVisible();
  await expect(card.locator('img')).toHaveAttribute('alt', '');
  await expect(card.locator('source[type="image/avif"]')).toHaveAttribute(
    'srcset',
    /320w.*640w.*960w/,
  );
  await expect(card.locator('source[type="image/webp"]')).toHaveAttribute(
    'srcset',
    /320w.*640w.*960w/,
  );
  await card.scrollIntoViewIfNeeded();
  await expect
    .poll(() => card.locator('img').evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0);
});

test('antes do clique, o vídeo é um link comum e nada é pedido ao YouTube', async ({ page }) => {
  const link = fachada(page).getByRole('link', { name: /^Assistir no YouTube: / });
  await expect(link).toHaveAttribute('href', /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]+$/);
  await link.scrollIntoViewIfNeeded();
  await page.waitForLoadState('networkidle');
  await expect(page.locator('iframe')).toHaveCount(0);
  expect(pedidosAoYoutube).toEqual([]);
});

for (const acao of ['clique', 'tecla Enter']) {
  test(`com ${acao}, o player entra no lugar da miniatura e toca sozinho`, async ({ page }) => {
    const link = fachada(page).locator('a.video');
    const titulo = (await link.getAttribute('aria-label'))!.replace('Assistir no YouTube: ', '');
    const id = new URL((await link.getAttribute('href'))!).searchParams.get('v');
    if (acao === 'clique') await link.click();
    else await link.press('Enter');

    const player = fachada(page).locator('iframe.video');
    await expect(player).toHaveAttribute('title', titulo);
    await expect(player).toHaveAttribute(
      'src',
      `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`,
    );
    await expect(player).toHaveAttribute('allow', /autoplay/);
    await expect(player).toBeFocused();
    await expect(fachada(page).locator('a.video')).toHaveCount(0);
    await expect.poll(() => pedidosAoYoutube.length).toBeGreaterThan(0);
  });
}

for (const [nome, opcoes] of [
  ['Ctrl', { modifiers: ['ControlOrMeta'] }],
  ['Shift', { modifiers: ['Shift'] }],
  ['o botão do meio', { button: 'middle' }],
] as const) {
  test(`clicar com ${nome} segue o link, sem trocar a miniatura`, async ({ context, page }) => {
    const link = fachada(page).locator('a.video');
    const novaAba = context.waitForEvent('page');
    await link.click({ ...opcoes, modifiers: 'modifiers' in opcoes ? [...opcoes.modifiers] : [] });
    await (await novaAba).waitForURL(/youtube\.com\/watch/);
    await expect(link).toBeVisible();
    await expect(page.locator('iframe')).toHaveCount(0);
  });
}

test('não tem rolagem lateral em 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  const sobra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(sobra).toBe(0);
});

test('mostra o foco parado, legível em cada fundo', async ({ page }) => {
  const contornos = await page.locator('#foco [data-estado="foco"]').evaluateAll((amostras) =>
    amostras.map((amostra) => {
      // No card, o contorno envolve o card inteiro, pelo ::after do link.
      const noCard = amostra.closest('.nome') ? '::after' : undefined;
      const { outlineStyle, outlineWidth, outlineColor } = getComputedStyle(amostra, noCard);
      const onde = amostra.closest('.rodape') ? 'rodapé' : 'claro';
      return `${onde}: ${outlineStyle} ${outlineWidth} ${outlineColor}`;
    }),
  );
  // Botões, card, chips, busca, Sobre, seletor, vídeo e rodapé.
  expect(contornos).toEqual([
    ...Array(9).fill('claro: solid 3px rgb(27, 27, 31)'),
    'rodapé: solid 3px rgb(255, 255, 255)',
  ]);
});
