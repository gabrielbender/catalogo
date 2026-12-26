import { expect, test, type Page } from '@playwright/test';
import { esperarSemViolacoes } from './acessibilidade';

// A página Sobre (ADR 0014): quem fez a oficina, com contato só pelo LinkedIn.

const site = 'https://oficina.gabrielbender.workers.dev';
const linkedin = 'https://www.linkedin.com/in/gabrielbender/';

const enderecos = { 'pt-br': '/pt-br/sobre/', en: '/en/about/' };

const paginas = [
  {
    caminho: enderecos['pt-br'],
    codigo: 'pt-BR',
    locale: 'pt_BR',
    arquivo: 'pt-br',
    nomeDoSite: 'Oficina do Gabriel',
    titulo: 'Oi, eu sou o Gabriel Bender',
    descricao: 'Quem é o Gabriel Bender, por que esta oficina existe e como falar com ele.',
    foto: 'Foto do Gabriel Bender',
    sobre: 'Sobre',
    aviso: '(abre em nova aba)',
    botao: 'Conversar no LinkedIn',
    noRodape: 'Gabriel no LinkedIn',
    paragrafo:
      'Minha cabeça tem mil ideias falando ao mesmo tempo, e nenhuma delas sabe esperar a vez.',
  },
  {
    caminho: enderecos.en,
    codigo: 'en',
    locale: 'en_US',
    arquivo: 'en',
    nomeDoSite: 'Gabriel’s Workshop',
    titulo: 'Hi, I’m Gabriel Bender',
    descricao: 'Who Gabriel Bender is, why this workshop exists and how to get in touch.',
    foto: 'Photo of Gabriel Bender',
    sobre: 'About',
    aviso: '(opens in a new tab)',
    botao: 'Talk to me on LinkedIn',
    noRodape: 'Gabriel on LinkedIn',
    paragrafo: 'My head has a thousand ideas talking at once, and not one of them will wait',
  },
];

const linkSobre = (page: Page, nome: string) =>
  page.locator('.cabecalho').getByRole('link', { name: nome, exact: true });

for (const pagina of paginas) {
  test.describe(pagina.caminho, () => {
    test('tem um h1, o texto e a foto com descrição', async ({ page }) => {
      expect((await page.goto(pagina.caminho))?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', pagina.codigo);
      await expect(page).toHaveTitle(`${pagina.sobre} | ${pagina.nomeDoSite}`);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(pagina.titulo);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.getByRole('main').locator('.texto p')).toHaveCount(4);
      await expect(page.getByText(pagina.paragrafo)).toBeVisible();
      const foto = page.getByRole('img', { name: pagina.foto });
      await expect(foto).toBeVisible();
      await expect
        .poll(() => foto.evaluate((img: HTMLImageElement) => img.naturalWidth))
        .toBeGreaterThan(0);
      // O preto e branco está no arquivo, e não num filtro do CSS.
      expect(await foto.evaluate((img) => getComputedStyle(img).filter)).toBe('none');
    });

    test('marca "Sobre" como a página atual, fora do seletor de idioma', async ({ page }) => {
      await page.goto(pagina.caminho);
      await expect(linkSobre(page, pagina.sobre)).toHaveAttribute('aria-current', 'page');
      await expect(linkSobre(page, pagina.sobre)).toHaveAttribute('href', pagina.caminho);
      await expect(page.locator('.idiomas a')).toHaveCount(2);
    });

    test('leva ao LinkedIn sob o nome, no botão e no rodapé, em nova aba', async ({ page }) => {
      await page.goto(pagina.caminho);
      const links = page.locator(`a[href="${linkedin}"]`);
      await expect(links).toHaveCount(3);
      for (const [ordem, nome] of ['LinkedIn', pagina.botao, pagina.noRodape].entries()) {
        const link = links.nth(ordem);
        await expect(link).toHaveAccessibleName(`${nome} ${pagina.aviso}`);
        await expect(link).toHaveAttribute('target', '_blank');
        await expect(link).toHaveAttribute('rel', 'noopener');
        expect(
          await link.evaluate(
            (a) => getComputedStyle(a.querySelector('.externo')!, '::after').maskImage,
          ),
        ).not.toBe('none');
      }
    });

    test('não publica e-mail nem telefone', async ({ page }) => {
      await page.goto(pagina.caminho);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.locator('a[href^="mailto:"], a[href^="tel:"]')).toHaveCount(0);
    });

    test('tem canônica, hreflang e a prévia fixa do idioma, sem noindex', async ({ page }) => {
      await page.goto(pagina.caminho);
      await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        site + pagina.caminho,
      );
      for (const [idioma, destino] of [
        ['pt-BR', enderecos['pt-br']],
        ['en', enderecos.en],
        ['x-default', enderecos.en],
      ]) {
        await expect(page.locator(`link[rel="alternate"][hreflang="${idioma}"]`)).toHaveAttribute(
          'href',
          site + destino,
        );
      }
      const meta = (nome: string) => page.locator(`meta[property="${nome}"]`);
      await expect(meta('og:url')).toHaveAttribute('content', site + pagina.caminho);
      await expect(meta('og:locale')).toHaveAttribute('content', pagina.locale);
      await expect(meta('og:description')).toHaveAttribute('content', pagina.descricao);
      await expect(meta('og:image')).toHaveAttribute(
        'content',
        new RegExp(`/${pagina.arquivo}\\.[\\w-]+\\.png$`),
      );
    });

    test('não tem violações de acessibilidade', async ({ page }) => {
      await page.goto(pagina.caminho);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await esperarSemViolacoes(page);
    });

    // Ao lado da foto, o nome completo se espremia em três ou quatro linhas.
    test('no celular, a foto fica em cima e o nome cabe em duas linhas', async ({ page }) => {
      for (const width of [320, 360, 390]) {
        await page.setViewportSize({ width, height: 700 });
        await page.goto(pagina.caminho);
        await page.evaluate(() => document.fonts.ready);
        const foto = await page.getByRole('img', { name: pagina.foto }).boundingBox();
        const titulo = page.getByRole('heading', { level: 1 });
        const nome = await titulo.boundingBox();
        expect(foto!.y + foto!.height, `${width}px`).toBeLessThanOrEqual(nome!.y);
        const linha = await titulo.evaluate((h1) => parseFloat(getComputedStyle(h1).lineHeight));
        expect(Math.round(nome!.height / linha), `${width}px`).toBeLessThanOrEqual(2);
      }
    });

    test('não tem rolagem lateral em 320px', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 700 });
      await page.goto(pagina.caminho);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      const sobra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(sobra).toBeLessThanOrEqual(0);
    });
  });
}

test('o seletor troca entre os dois endereços', async ({ page }) => {
  await page.goto(enderecos['pt-br']);
  await page.getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(enderecos.en);
  await page.getByRole('link', { name: 'Português' }).click();
  await expect(page).toHaveURL(enderecos['pt-br']);
});

for (const [nome, sobre, destino, caminhos] of [
  ['pt-br', 'Sobre', enderecos['pt-br'], ['/pt-br/', '/pt-br/projetos/calculadora-dias-uteis/']],
  ['en', 'About', enderecos.en, ['/en/', '/en/projects/calculadora-dias-uteis/']],
] as const) {
  test(`o cabeçalho das homes e dos projetos em ${nome} leva ao Sobre`, async ({ page }) => {
    for (const caminho of caminhos) {
      await page.goto(caminho);
      await expect(linkSobre(page, sobre)).not.toHaveAttribute('aria-current');
      await linkSobre(page, sobre).click();
      await expect(page).toHaveURL(destino);
    }
  });
}

test('o filtro da home não mexe no link do Sobre', async ({ page }) => {
  await page.goto('/pt-br/?categoria=jogos');
  await expect(page.getByRole('link', { name: 'English' })).toHaveAttribute(
    'href',
    '/en/?categoria=jogos',
  );
  await expect(linkSobre(page, 'Sobre')).toHaveAttribute('href', enderecos['pt-br']);
});

// Numa linha só: a marca, o Sobre e o seletor com o mesmo centro vertical.
for (const largura of [360, 390, 600, 1280]) {
  test(`em ${largura}px, o cabeçalho cabe numa linha, com toque de 44px`, async ({ page }) => {
    await page.setViewportSize({ width: largura, height: 800 });
    for (const caminho of [
      enderecos['pt-br'],
      enderecos.en,
      '/pt-br/projetos/calculadora-dias-uteis/',
      '/en/projects/calculadora-dias-uteis/',
    ]) {
      await page.goto(caminho);
      await page.evaluate(() => document.fonts.ready);
      const caixas = await page
        .locator('.barra a')
        .evaluateAll((links) => links.map((a) => a.getBoundingClientRect().toJSON()));
      expect(caixas).toHaveLength(4);
      const centros = caixas.map(({ y, height }) => y + height / 2);
      expect(Math.max(...centros) - Math.min(...centros), caminho).toBeLessThanOrEqual(1);
      for (const { height } of caixas) expect(height).toBeGreaterThanOrEqual(44);
    }
  });
}
