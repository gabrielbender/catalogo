import { expect, test, type Page } from '@playwright/test';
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
    calculadora: {
      nome: 'Calculadora de dias úteis',
      href: '/pt-br/projetos/calculadora-dias-uteis/',
      resumo: 'Conta os dias úteis entre duas datas, já sem os feriados nacionais.',
      selos: ['Utilidades'],
    },
    exemplos: [
      ['Exemplo: jogo em construção', ['Jogos', 'Em desenvolvimento']],
      ['Exemplo: ferramenta em inglês', ['Utilidades', 'Disponível só em inglês']],
    ] as const,
    rodape: 'Ver o código deste site no GitHub',
  },
  {
    caminho: '/en/',
    codigo: 'en',
    nome: 'Gabriel’s Workshop',
    subtitulo: 'Tools and projects I’ve made',
    seletor: 'Language',
    atual: 'English',
    calculadora: {
      nome: 'Business day calculator',
      href: '/en/projects/calculadora-dias-uteis/',
      resumo: 'Counts the business days between two dates, minus Brazilian national holidays.',
      selos: ['Utilities', 'Only in Portuguese'],
    },
    exemplos: [
      ['Example: game in the making', ['Games', 'In development', 'Only in Portuguese']],
      ['Example: English-only tool', ['Utilities']],
    ] as const,
    rodape: 'See this site’s code on GitHub',
  },
];

for (const home of homes) {
  test.describe(`home ${home.caminho}`, () => {
    test('mostra o nome do site e o rodapé', async ({ page }) => {
      const resposta = await page.goto(home.caminho);
      expect(resposta?.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(home.nome);
      await expect(page.getByText(home.subtitulo, { exact: true })).toBeVisible();
      await expect(page.getByRole('link', { name: home.rodape })).toHaveAttribute(
        'href',
        repositorio,
      );
    });

    // Os cards são achados pelo nome: o total muda a cada projeto novo.
    const card = (page: Page, nome: string) =>
      page.locator('.grade .projeto').filter({
        has: page.getByRole('heading', { level: 2, name: nome, exact: true }),
      });

    test('mostra a grade de projetos, sem o aviso de construção', async ({ page }) => {
      await page.goto(home.caminho);
      const { nome, href, resumo, selos } = home.calculadora;
      const calculadora = card(page, nome);
      await expect(calculadora.getByRole('link', { name: nome })).toHaveAttribute('href', href);
      await expect(calculadora.locator('.resumo')).toHaveText(resumo);
      await expect(calculadora.locator('.selo')).toHaveText(selos);
      for (const [exemplo, selosDoExemplo] of home.exemplos) {
        await expect(card(page, exemplo).locator('.selo')).toHaveText([...selosDoExemplo]);
      }
      await expect(page.locator('.aviso')).toHaveCount(0);
    });

    test('só a capa do primeiro card carrega na frente', async ({ page }) => {
      await page.goto(home.caminho);
      const capas = page.locator('.grade .capa img');
      await expect(capas.first()).toHaveAttribute('loading', 'eager');
      await expect(capas.first()).toHaveAttribute('fetchpriority', 'high');
      await expect(capas.nth(1)).toHaveAttribute('loading', 'lazy');
    });

    test('marca o idioma atual no seletor', async ({ page }) => {
      await page.goto(home.caminho);
      const seletor = page.getByRole('navigation', { name: home.seletor });
      // Só o texto desenhado: a sigla do celular existe no HTML, escondida.
      await expect(seletor.getByRole('link')).toHaveText(['Português', 'English'], {
        useInnerText: true,
      });
      await expect(seletor.locator('[aria-current="true"]')).toHaveText(home.atual, {
        useInnerText: true,
      });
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
      await expect(page.locator('.projeto').first()).toBeVisible();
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

for (const [caminho, aviso, linkedin, link] of [
  [
    '/pt-br/',
    'Este site registra visitas, cliques e o texto das buscas, sem usar cookies. As estatísticas ficam no Umami, nos Estados Unidos.',
    'Gabriel no LinkedIn (abre em nova aba)',
    'Ver o código deste site no GitHub (abre em nova aba)',
  ],
  [
    '/en/',
    'This site records visits, clicks and search text, without using cookies. The statistics are stored by Umami, in the United States.',
    'Gabriel on LinkedIn (opens in a new tab)',
    'See this site’s code on GitHub (opens in a new tab)',
  ],
]) {
  for (const pagina of [
    caminho,
    `${caminho}${caminho === '/en/' ? 'projects' : 'projetos'}/calculadora-dias-uteis/`,
  ]) {
    test(`o rodapé de ${pagina} avisa da contagem, antes dos links`, async ({ page }) => {
      await page.goto(pagina);
      const rodape = page.getByRole('contentinfo');
      await expect(rodape.locator('p, a')).toHaveText([aviso, linkedin, link]);
      for (const largura of [320, 390, 1280]) {
        await page.setViewportSize({ width: largura, height: 800 });
        for (const um of await rodape.getByRole('link').all()) {
          const caixa = (await um.boundingBox())!;
          expect(caixa.height, `área de toque em ${largura}px`).toBeGreaterThanOrEqual(44);
        }
        const sobra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        expect(sobra, `rolagem lateral em ${largura}px`).toBeLessThanOrEqual(0);
      }
      await esperarSemViolacoes(page);
    });
  }
}
