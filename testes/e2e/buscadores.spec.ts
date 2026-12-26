import { expect, test, type APIRequestContext, type Page } from '@playwright/test';

// O que o buscador e o aplicativo de mensagens leem: sitemap, robots.txt e as
// tags de prévia de link. O site dos testes inclui os projetos de exemplo.

const site = 'https://oficina.gabrielbender.workers.dev';
const projetos = [
  'calculadora-dias-uteis',
  'exemplo-em-desenvolvimento',
  'exemplo-so-em-ingles',
  'exemplo-texto-longo',
];

const enderecosDoSitemap = async (request: APIRequestContext) => {
  const resposta = await request.get('/sitemap.xml');
  expect(resposta.status()).toBe(200);
  return [...(await resposta.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => loc);
};

// O endereço das tags é o de produção; o arquivo está no servidor dos testes.
const local = (endereco: string) => {
  expect(endereco.startsWith(`${site}/`), endereco).toBe(true);
  return endereco.slice(site.length);
};

const meta = (page: Page, nome: string) =>
  page.locator(`meta[property="${nome}"], meta[name="${nome}"]`);

const conteudo = async (page: Page, nome: string) => {
  await expect(meta(page, nome)).toHaveCount(1);
  return (await meta(page, nome).getAttribute('content'))!;
};

/** Baixa a imagem da prévia e confere o tipo e as medidas declaradas. */
const imagemDaPrevia = async (page: Page, request: APIRequestContext) => {
  const caminho = local(await conteudo(page, 'og:image'));
  const resposta = await request.get(caminho);
  expect(resposta.status()).toBe(200);
  const largura = Number(await conteudo(page, 'og:image:width'));
  const altura = Number(await conteudo(page, 'og:image:height'));
  // Quem decodifica é o navegador, que sabe as medidas de verdade do arquivo.
  const real = await page.evaluate(async (src) => {
    const imagem = new Image();
    imagem.src = src;
    await imagem.decode();
    return [imagem.naturalWidth, imagem.naturalHeight];
  }, caminho);
  expect(real).toEqual([largura, altura]);
  return { caminho, largura, altura, tipo: resposta.headers()['content-type'] };
};

test.describe('sitemap.xml', () => {
  test('lista as homes, o Sobre e os detalhes, nos dois idiomas, com endereço completo', async ({
    request,
  }) => {
    const enderecos = await enderecosDoSitemap(request);
    for (const caminho of [
      '/pt-br/',
      '/en/',
      '/pt-br/sobre/',
      '/en/about/',
      ...projetos.flatMap((id) => [`/pt-br/projetos/${id}/`, `/en/projects/${id}/`]),
    ]) {
      expect(enderecos).toContain(site + caminho);
    }
  });

  test('não lista mais nada, como a raiz, a 404 e o design system', async ({ request }) => {
    const enderecos = await enderecosDoSitemap(request);
    expect(enderecos.length).toBeGreaterThan(0);
    for (const endereco of enderecos) {
      expect(local(endereco)).toMatch(
        /^\/(pt-br\/(sobre\/|projetos\/[\w-]+\/)?|en\/(about\/|projects\/[\w-]+\/)?)$/,
      );
    }
    expect(new Set(enderecos).size).toBe(enderecos.length);
  });

  test('todo endereço listado existe', async ({ request }) => {
    for (const endereco of await enderecosDoSitemap(request)) {
      expect((await request.get(local(endereco))).status(), endereco).toBe(200);
    }
  });
});

test('o robots.txt libera tudo e aponta para o sitemap', async ({ request }) => {
  const resposta = await request.get('/robots.txt');
  expect(resposta.status()).toBe(200);
  const linhas = (await resposta.text()).trim().split('\n').filter(Boolean);
  expect(linhas).toEqual(['User-agent: *', 'Allow: /', `Sitemap: ${site}/sitemap.xml`]);
});

for (const caminho of [
  '/',
  '/pt-br/',
  '/en/',
  '/pt-br/projetos/calculadora-dias-uteis/',
  '/en/projects/calculadora-dias-uteis/',
  '/pt-br/sobre/',
  '/en/about/',
]) {
  test(`${caminho} pode aparecer nos buscadores`, async ({ request }) => {
    // Lê o HTML sem abrir a página, porque a raiz encaminha para uma das homes.
    const resposta = await request.get(caminho);
    expect(resposta.status()).toBe(200);
    expect(await resposta.text()).not.toMatch(/<meta[^>]+name="robots"/);
  });
}

test('só a raiz leva o código do Google Search Console', async ({ request }) => {
  const codigos = async (caminho: string) =>
    [
      ...(await (await request.get(caminho)).text()).matchAll(
        /<meta name="google-site-verification" content="([^"]+)"/g,
      ),
    ].map(([, codigo]) => codigo);
  expect(await codigos('/')).toEqual(['6yNMzYncRNsU6wYNjg-5-bFGjvY7LSrMWHnxGqthGtw']);
  expect(await codigos('/pt-br/')).toEqual([]);
});

for (const { caminho, locale, arquivo, titulo, descricao } of [
  {
    caminho: '/pt-br/',
    locale: 'pt_BR',
    arquivo: 'pt-br',
    titulo: 'Oficina do Gabriel',
    descricao: 'Ferramentas e projetos que eu fiz',
  },
  {
    caminho: '/en/',
    locale: 'en_US',
    arquivo: 'en',
    titulo: 'Gabriel’s Workshop',
    descricao: 'Tools and projects I’ve made',
  },
]) {
  test(`a prévia de ${caminho} usa a imagem fixa do idioma`, async ({ page, request }) => {
    await page.goto(caminho);
    expect(await conteudo(page, 'og:title')).toBe(titulo);
    expect(await conteudo(page, 'og:description')).toBe(descricao);
    expect(await conteudo(page, 'og:url')).toBe(site + caminho);
    expect(await conteudo(page, 'og:type')).toBe('website');
    expect(await conteudo(page, 'og:locale')).toBe(locale);
    expect(await conteudo(page, 'twitter:card')).toBe('summary_large_image');

    const imagem = await imagemDaPrevia(page, request);
    expect(imagem.caminho).toMatch(new RegExp(`/${arquivo}\\.[\\w-]+\\.png$`));
    expect([imagem.largura, imagem.altura]).toEqual([1200, 630]);
    expect(imagem.tipo).toBe('image/png');
  });
}

test.describe('raiz', () => {
  // Sem o script, a raiz não redireciona.
  test.use({ javaScriptEnabled: false });

  test('usa a mesma prévia da home em português', async ({ page }) => {
    await page.goto('/pt-br/');
    const daHome = await conteudo(page, 'og:image');
    await page.goto('/');
    expect(await conteudo(page, 'og:image')).toBe(daHome);
    expect(await conteudo(page, 'og:url')).toBe(`${site}/`);
    expect(await conteudo(page, 'og:locale')).toBe('pt_BR');
  });
});

for (const caminho of ['/nao-existe/', '/design-system/']) {
  test(`${caminho} não tem prévia de link`, async ({ page }) => {
    await page.goto(caminho);
    await expect(page.locator('meta[property^="og:"], meta[name^="twitter:"]')).toHaveCount(0);
  });
}

for (const [idioma, segmento, locale] of [
  ['pt-br', 'projetos', 'pt_BR'],
  ['en', 'projects', 'en_US'],
]) {
  test.describe(`detalhes em ${idioma}`, () => {
    const caminho = `/${idioma}/${segmento}/calculadora-dias-uteis/`;

    test('a prévia usa a capa do projeto, em JPG', async ({ page, request }) => {
      expect((await page.goto(caminho))?.status()).toBe(200);
      expect(await conteudo(page, 'og:url')).toBe(site + caminho);
      expect(await conteudo(page, 'og:locale')).toBe(locale);
      expect(await conteudo(page, 'og:title')).toBeTruthy();
      expect(await conteudo(page, 'og:description')).toBeTruthy();

      // A capa tem 1000px de largura: não é ampliada, e a altura é 52,5% disso.
      const imagem = await imagemDaPrevia(page, request);
      expect([imagem.largura, imagem.altura]).toEqual([1000, 525]);
      expect(imagem.tipo).toBe('image/jpeg');
    });

    test('o x-default é a versão em inglês', async ({ page }) => {
      await page.goto(caminho);
      await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
        'href',
        `${site}/en/projects/calculadora-dias-uteis/`,
      );
    });
  });
}
