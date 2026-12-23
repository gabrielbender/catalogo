import { expect, test } from '@playwright/test';
import { esperarSemViolacoes } from './acessibilidade';

const site = 'https://oficina.gabrielbender.workers.dev';
const repositorio = 'https://github.com/gabrielbender/catalogo';

const homes = [
  {
    caminho: '/pt-br/',
    codigo: 'pt-BR',
    nome: 'Oficina do Gabriel',
    subtitulo: 'Ferramentas e projetos que eu fiz',
    seletor: 'Idioma',
    atual: 'Português',
    aviso: 'Oficina em construção',
    textoDoAviso: 'Os primeiros projetos ainda não estão na parede. Volte mais tarde para ver.',
    rodape: 'Ver o código deste site no GitHub',
  },
  {
    caminho: '/en/',
    codigo: 'en',
    nome: 'Gabriel’s Workshop',
    subtitulo: 'Tools and projects I’ve made',
    seletor: 'Language',
    atual: 'English',
    aviso: 'Workshop under construction',
    textoDoAviso: 'The first projects aren’t on the wall yet. Come back later to see them.',
    rodape: 'See this site’s code on GitHub',
  },
];

for (const home of homes) {
  test.describe(`home ${home.caminho}`, () => {
    test('mostra o nome do site, o aviso e o rodapé', async ({ page }) => {
      const resposta = await page.goto(home.caminho);
      expect(resposta?.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(home.nome);
      await expect(page.getByText(home.subtitulo, { exact: true })).toBeVisible();
      await expect(page.getByRole('heading', { level: 2 })).toHaveText(home.aviso);
      await expect(page.getByText(home.textoDoAviso)).toBeVisible();
      await expect(page.getByRole('link', { name: home.rodape })).toHaveAttribute(
        'href',
        repositorio,
      );
    });

    test('marca o idioma atual no seletor', async ({ page }) => {
      await page.goto(home.caminho);
      const seletor = page.getByRole('navigation', { name: home.seletor });
      await expect(seletor.getByRole('link')).toHaveText(['Português', 'English']);
      await expect(seletor.locator('[aria-current="true"]')).toHaveText(home.atual);
    });

    test('tem o ícone da aba, e o arquivo responde', async ({ page, request }) => {
      await page.goto(home.caminho);
      const icone = page.locator('link[rel="icon"][type="image/svg+xml"]');
      await expect(icone).toHaveCount(1);
      const resposta = await request.get((await icone.getAttribute('href'))!);
      expect(resposta.status()).toBe(200);
      expect(resposta.headers()['content-type']).toContain('image/svg+xml');
    });

    test('tem lang, canônica e hreflang, e pode ser indexada', async ({ page }) => {
      await page.goto(home.caminho);
      await expect(page.locator('html')).toHaveAttribute('lang', home.codigo);
      // A variável que esconde o site dos buscadores só existe na hospedagem.
      await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        site + home.caminho,
      );
      for (const [idioma, caminho] of [
        ['pt-BR', '/pt-br/'],
        ['en', '/en/'],
        ['x-default', '/'],
      ]) {
        await expect(page.locator(`link[rel="alternate"][hreflang="${idioma}"]`)).toHaveAttribute(
          'href',
          site + caminho,
        );
      }
    });

    test('não tem violações de acessibilidade', async ({ page }) => {
      await page.goto(home.caminho);
      await expect(page.getByRole('navigation', { name: home.seletor })).toBeVisible();
      await esperarSemViolacoes(page);
    });

    test('não tem rolagem lateral em 320px', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 700 });
      await page.goto(home.caminho);
      await expect(page.locator('.aviso')).toBeVisible();
      const sobra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(sobra).toBeLessThanOrEqual(0);
    });
  });
}

test('o seletor troca de home', async ({ page }) => {
  await page.goto('/pt-br/');
  await page.getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL('/en/');
  await page.getByRole('link', { name: 'Português' }).click();
  await expect(page).toHaveURL('/pt-br/');
});
