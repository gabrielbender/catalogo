import { expect, test, type Page } from '@playwright/test';
import { esperarSemViolacoes } from './acessibilidade';

// As páginas de encaminhamento: a raiz, que escolhe o idioma, e a 404.

const site = 'https://oficina.gabrielbender.workers.dev';

const linksDeIdioma = async (page: Page) => {
  const portugues = page.locator('main [lang="pt-BR"]');
  await expect(portugues.getByRole('heading', { level: 1 })).toHaveText('Oficina do Gabriel');
  await expect(portugues.getByRole('link', { name: 'Ver em português' })).toHaveAttribute(
    'href',
    '/pt-br/',
  );
  const ingles = page.locator('main [lang="en"]');
  await expect(ingles.getByRole('heading', { level: 2 })).toHaveText('Gabriel’s Workshop');
  await expect(ingles.getByRole('link', { name: 'View in English' })).toHaveAttribute(
    'href',
    '/en/',
  );
};

for (const [locale, destino] of [
  ['pt-BR', '/pt-br/'],
  ['pt-PT', '/pt-br/'],
  ['en-US', '/en/'],
  ['fr-FR', '/en/'],
]) {
  test.describe(`navegador em ${locale}`, () => {
    test.use({ locale });

    test(`a raiz encaminha para ${destino}`, async ({ page }) => {
      await page.goto('/');
      await expect(page).toHaveURL(destino);
    });
  });
}

test.describe('botão Voltar', () => {
  test.use({ locale: 'pt-BR' });

  test('não prende a pessoa na raiz', async ({ page }) => {
    await page.goto('/en/');
    await page.goto('/');
    await expect(page).toHaveURL('/pt-br/');
    await page.goBack();
    await expect(page).toHaveURL('/en/');
  });
});

test.describe('raiz sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('mostra o nome do site e os dois links', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL('/');
    await linksDeIdioma(page);
  });

  test('pode ser indexada, com canônica e hreflang das homes', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${site}/`);
    for (const [idioma, caminho] of [
      ['pt-BR', '/pt-br/'],
      ['en', '/en/'],
      ['x-default', '/'],
    ]) {
      await expect(page.locator(`link[hreflang="${idioma}"][rel="alternate"]`)).toHaveAttribute(
        'href',
        site + caminho,
      );
    }
  });
});

test('a raiz não tem violações de acessibilidade', async ({ page }) => {
  // Sem o script, a página não redireciona e o axe consegue conferi-la.
  await page.route('/', async (rota) => {
    const resposta = await rota.fetch();
    const html = await resposta.text();
    await rota.fulfill({
      response: resposta,
      body: html.replace(/<script[\s\S]*?<\/script>/g, ''),
    });
  });
  await page.goto('/');
  await linksDeIdioma(page);
  await esperarSemViolacoes(page);
});

test.describe('404', () => {
  test('endereço inexistente responde 404, com um bloco por idioma', async ({ page }) => {
    const resposta = await page.goto('/nao-existe/');
    expect(resposta?.status()).toBe(404);

    const portugues = page.locator('main [lang="pt-BR"]');
    await expect(portugues.getByRole('heading', { level: 1 })).toHaveText('Página não encontrada');
    await expect(portugues.getByRole('link', { name: 'Ver os projetos' })).toHaveAttribute(
      'href',
      '/pt-br/',
    );
    const ingles = page.locator('main [lang="en"]');
    await expect(ingles.getByRole('heading', { level: 2 })).toHaveText('Page not found');
    await expect(ingles.getByRole('link', { name: 'See the projects' })).toHaveAttribute(
      'href',
      '/en/',
    );
  });

  test('fica fora dos buscadores e não tem hreflang', async ({ page }) => {
    await page.goto('/nao-existe/');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    await expect(page.locator('link[rel="alternate"]')).toHaveCount(0);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  });

  test('não tem violações de acessibilidade', async ({ page }) => {
    await page.goto('/nao-existe/');
    await expect(page.getByRole('link', { name: 'Ver os projetos' })).toBeVisible();
    await esperarSemViolacoes(page);
  });
});

test.describe('em 320px, sem rolagem lateral', () => {
  // Sem JavaScript, para a raiz não sair do lugar.
  test.use({ viewport: { width: 320, height: 700 }, javaScriptEnabled: false });

  for (const caminho of ['/', '/nao-existe/']) {
    test(caminho, async ({ page }) => {
      await page.goto(caminho);
      await expect(page.locator('.encaminhamento')).toBeVisible();
      const sobra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(sobra).toBeLessThanOrEqual(0);
    });
  }
});
