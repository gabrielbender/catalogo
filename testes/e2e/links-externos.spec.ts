import { expect, test, type Locator, type Page } from '@playwright/test';

// Link que tira a pessoa do site abre em nova aba, tem um ícone e avisa o
// leitor de tela (issue #21). Os destinos são falsos: nada sai da máquina.

test.beforeEach(async ({ context }) => {
  await context.route(
    /^https:\/\/(example\.com|gabrielbender\.github\.io|github\.com|www\.linkedin\.com|([\w-]+\.)*(youtube(-nocookie)?\.com|youtu\.be|ytimg\.com|googlevideo\.com))\//,
    (rota) =>
      rota.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Fora</title>' }),
  );
});

const temIcone = (link: Locator) =>
  link.evaluate((a) =>
    [...a.querySelectorAll('*')].some(
      (filho) => getComputedStyle(filho, '::after').maskImage !== 'none',
    ),
  );

const esperarExterno = async (link: Locator, nome: string) => {
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(link).toHaveAttribute('rel', 'noopener');
  await expect(link).toHaveAccessibleName(nome);
  expect(await temIcone(link), nome).toBe(true);
};

const esperarInterno = async (link: Locator, nome: string) => {
  await expect(link).not.toHaveAttribute('target');
  await expect(link).toHaveAccessibleName(nome);
  expect(await temIcone(link), nome).toBe(false);
};

const comHref = (page: Page, onde: string, href: string) =>
  page.locator(`${onde} a[href="${href}"]`);

for (const {
  idioma,
  textoLongo,
  soEmIngles,
  aviso,
  abrir,
  baixar,
  codigo,
  rodape,
  noRodape,
  noTexto,
  interno,
} of [
  {
    idioma: 'pt-br',
    textoLongo: '/pt-br/projetos/exemplo-texto-longo/',
    soEmIngles: '/pt-br/projetos/exemplo-so-em-ingles/',
    aviso: '(abre em nova aba)',
    abrir: 'Abrir',
    baixar: 'Baixar',
    codigo: 'Ver o código',
    rodape: 'Ver o código deste site no GitHub',
    noRodape: 'Gabriel no LinkedIn',
    noTexto: 'link para um endereço de exemplo',
    interno: 'link para a página inicial',
  },
  {
    idioma: 'en',
    textoLongo: '/en/projects/exemplo-texto-longo/',
    soEmIngles: '/en/projects/exemplo-so-em-ingles/',
    aviso: '(opens in a new tab)',
    abrir: 'Open',
    baixar: 'Download',
    codigo: 'See the code',
    rodape: 'See this site’s code on GitHub',
    noRodape: 'Gabriel on LinkedIn',
    noTexto: 'link to a sample address',
    interno: 'link to the home page',
  },
]) {
  test(`em ${idioma}, botões, texto e rodapé que saem do site`, async ({ page }) => {
    await page.goto(textoLongo);
    await esperarExterno(comHref(page, '.acoes', 'https://example.com/'), `${abrir} ${aviso}`);
    await esperarExterno(
      comHref(page, '.acoes', 'https://example.com/codigo'),
      `${codigo} ${aviso}`,
    );
    await esperarExterno(comHref(page, '.texto', 'https://example.com/'), `${noTexto} ${aviso}`);
    await expect(page.locator('.rodape a')).toHaveCount(2);
    await esperarExterno(
      comHref(page, '.rodape', 'https://www.linkedin.com/in/gabrielbender/'),
      `${noRodape} ${aviso}`,
    );
    await esperarExterno(
      comHref(page, '.rodape', 'https://github.com/gabrielbender/catalogo'),
      `${rodape} ${aviso}`,
    );
    // Baixar só baixa um arquivo, e o link interno fica no site.
    await esperarInterno(comHref(page, '.acoes', 'https://example.com/exemplo.zip'), baixar);
    await esperarInterno(comHref(page, '.texto', `/${idioma}/`), interno);
  });

  test(`em ${idioma}, o colaborador`, async ({ page }) => {
    await page.goto(soEmIngles);
    await esperarExterno(
      comHref(page, '.informacoes', 'https://example.com/pessoa'),
      `Pessoa de Exemplo ${aviso}`,
    );
  });

  test(`em ${idioma}, nenhum link interno abre em nova aba`, async ({ page }) => {
    for (const caminho of [`/${idioma}/`, textoLongo]) {
      await page.goto(caminho);
      await expect(page.locator('a[href^="/"]').first()).toBeAttached();
      await expect(page.locator('a[href^="/"][target]')).toHaveCount(0);
    }
  });
}

test('o clique abre outra aba, e a Oficina continua na primeira', async ({ context, page }) => {
  const caminho = '/pt-br/projetos/calculadora-dias-uteis/';
  await page.goto(caminho);
  const novaAba = context.waitForEvent('page');
  await page.getByRole('link', { name: 'Abrir' }).click();
  await expect(await novaAba).toHaveURL('https://gabrielbender.github.io/calculadora-dias-uteis/');
  await expect(page).toHaveURL(caminho);
});

const comVideo = '/pt-br/projetos/exemplo-so-em-ingles/';
const nomeDoVideo = 'Assistir no YouTube: um curta de animação usado como exemplo';

test('o clique simples no vídeo toca na página, sem abrir aba', async ({ context, page }) => {
  await page.goto(comVideo);
  const link = page.locator('a.video');
  // Com JavaScript ele não sai do site: sem ícone e sem aviso.
  await expect(link).toHaveAccessibleName(nomeDoVideo);
  expect(await temIcone(link)).toBe(false);
  await link.click();
  await expect(page.locator('iframe.video')).toBeVisible();
  expect(context.pages()).toHaveLength(1);
});

test.describe('sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('o vídeo abre o YouTube em outra aba', async ({ context, page }) => {
    await page.goto(comVideo);
    const novaAba = context.waitForEvent('page');
    await page.getByRole('link', { name: nomeDoVideo }).click();
    await expect(await novaAba).toHaveURL(/youtube\.com\/watch/);
    await expect(page).toHaveURL(comVideo);
  });
});
