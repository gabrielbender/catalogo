import { readFileSync } from 'node:fs';
import { expect, test, type BrowserContext, type Page } from '@playwright/test';

// A contagem de visitas e cliques (docs/analytics.md). O script oficial roda de
// verdade, a partir de uma cópia, e a coleta é falsa: nada sai da máquina.

const site = 'https://oficina.gabrielbender.workers.dev';
const previa = 'https://gabrielbender-previa-oficina.gabrielbender.workers.dev';
const scriptDoUmami = 'https://cloud.umami.is/script.js';
const coleta = 'https://gateway.umami.is/**';
const idDoSite = '4944adfb-1cf2-470f-9cd5-011eb2123af1';
const copia = readFileSync(new URL('../terceiros/umami-script.txt', import.meta.url), 'utf8');

interface Registro {
  website: string;
  url: string;
  title?: string;
  referrer?: string;
  salt?: string;
  name?: string;
  data?: Record<string, string>;
  message?: string;
}

/** Tudo o que chegou à coleta falsa, com o corpo cru de cada envio. */
let corpos: string[] = [];
const envios = () =>
  corpos.map((corpo) => JSON.parse(corpo) as { type: string; payload: Registro });
const doTipo = (tipo: string) =>
  envios()
    .filter(({ type }) => type === tipo)
    .map(({ payload }) => payload);
const paginas = () => doTipo('event').filter((registro) => !registro.name);
const eventos = () => doTipo('event').filter((registro) => registro.name);
const desempenho = () => doTipo('performance');
const erros = () => doTipo('error');
/** Nome e dados de cada evento, na ordem em que chegaram. */
const feitos = () => eventos().map(({ name, data }) => [name, data]);

const cors = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': '*',
  'access-control-allow-methods': 'POST, OPTIONS',
};

/** Serve o site construído num endereço de fora, como o de produção. */
const publicarEm = (context: BrowserContext, endereco: string, local: string) =>
  context.route(`${endereco}/**`, async (rota) => {
    const { pathname, search } = new URL(rota.request().url());
    const resposta = await fetch(new URL(pathname + search, local), { redirect: 'manual' });
    await rota.fulfill({
      status: resposta.status,
      headers: { 'content-type': resposta.headers.get('content-type') ?? 'text/html' },
      body: Buffer.from(await resposta.arrayBuffer()),
    });
  });

test.beforeEach(async ({ context, baseURL }) => {
  corpos = [];
  await publicarEm(context, site, baseURL!);
  await publicarEm(context, previa, baseURL!);
  await context.route(scriptDoUmami, (rota) =>
    rota.fulfill({ contentType: 'application/javascript', body: copia }),
  );
  await context.route(coleta, (rota) => {
    const pedido = rota.request();
    if (pedido.method() === 'POST') corpos.push(pedido.postData()!);
    return rota.fulfill({ headers: cors, contentType: 'application/json', body: '{}' });
  });
  // Os destinos dos links são de outros sites: respostas falsas.
  await context.route(
    /^https:\/\/(example\.com|gabrielbender\.github\.io|github\.com|www\.linkedin\.com|([\w-]+\.)*(youtube(-nocookie)?\.com|youtu\.be|ytimg\.com|googlevideo\.com))\//,
    (rota) =>
      rota.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Fora</title>' }),
  );
});

/** Espera o script carregar e dá tempo de um envio atrasado chegar. */
const assentar = async (page: Page) => {
  await page.waitForFunction(() => 'umami' in window);
  await page.waitForLoadState('load');
  await page.waitForTimeout(500);
};

/** Os links para fora abrem outra aba: clica e devolve a aba nova. */
const emNovaAba = async (page: Page, acao: () => Promise<void>) => {
  const [aba] = await Promise.all([page.context().waitForEvent('page'), acao()]);
  return aba;
};

const script = (page: Page) => page.locator(`script[src="${scriptDoUmami}"]`);

// Como cada motor diz que o proxy não respondeu. Uma falha qualquer não serve:
// sem o bloqueio, o pedido também poderia falhar por outro motivo.
const semProxy = {
  chromium: 'net::ERR_PROXY_CONNECTION_FAILED',
  firefox: 'NS_ERROR_PROXY_CONNECTION_REFUSED',
  webkit: 'Could not connect to proxy server 127.0.0.1: Connection refused',
};

test('sem interceptar, o navegador dos testes não alcança o Umami', async ({
  page,
  context,
  browserName,
}) => {
  await context.unrouteAll();
  await page.goto('/design-system/');
  for (const endereco of ['https://gateway.umami.is/', 'https://cloud.umami.is/']) {
    const falha = page.waitForEvent('requestfailed', (pedido) => pedido.url() === endereco);
    await page.evaluate((url) => fetch(url, { mode: 'no-cors' }).then(String, String), endereco);
    expect((await falha).failure()?.errorText).toBe(semProxy[browserName]);
  }
});

for (const { caminho, titulo } of [
  { caminho: '/pt-br/', titulo: 'Oficina do Gabriel' },
  { caminho: '/en/', titulo: 'Gabriel’s Workshop' },
  {
    caminho: '/pt-br/projetos/calculadora-dias-uteis/',
    titulo: 'Calculadora de dias úteis | Oficina do Gabriel',
  },
  {
    caminho: '/en/projects/calculadora-dias-uteis/',
    titulo: 'Business day calculator | Gabriel’s Workshop',
  },
  { caminho: '/pt-br/sobre/', titulo: 'Sobre | Oficina do Gabriel' },
  { caminho: '/en/about/', titulo: 'About | Gabriel’s Workshop' },
]) {
  test(`registra uma página vista em ${caminho}`, async ({ page }) => {
    await page.goto(site + caminho);
    await expect.poll(() => paginas().length).toBe(1);
    await assentar(page);
    expect(paginas()).toEqual([
      expect.objectContaining({ website: idDoSite, url: site + caminho, title: titulo }),
    ]);
    // O identificador do visitante é o mensal, o padrão do Umami.
    expect(paginas()[0].salt).toBeUndefined();
  });
}

test('a 404 registra o endereço digitado, sem parâmetros', async ({ page }) => {
  await page.goto(`${site}/nao-existe/?q=segredo#aqui`);
  await expect.poll(() => paginas().length).toBe(1);
  await assentar(page);
  expect(paginas()).toEqual([
    expect.objectContaining({
      url: `${site}/nao-existe/`,
      title: 'Página não encontrada · Page not found',
    }),
  ]);
});

test('a raiz e o design system não têm o script', async ({ page, request }) => {
  // O HTML cru, porque a raiz encaminha antes de qualquer conferência na tela.
  const html = async (caminho: string) => (await request.get(caminho)).text();
  expect(await html('/pt-br/')).toContain(scriptDoUmami);
  expect(await html('/')).not.toContain('umami.is');
  expect(await html('/design-system/')).not.toContain('umami.is');
  await page.goto(`${site}/design-system/`);
  await expect(script(page)).toHaveCount(0);
});

const campo = (page: Page) => page.getByRole('searchbox', { name: 'Buscar projeto' });
const chip = (page: Page, nome: string) => page.getByRole('button', { name: nome, exact: true });
const cardDaCalculadora = (page: Page) =>
  page.getByRole('link', { name: 'Calculadora de dias úteis' });
const visiveis = async (page: Page) =>
  String(await page.locator('.grade .projeto:visible').count());
/** Passa do 1,5 s que a busca espera antes de registrar. */
const esperarABusca = (page: Page) => page.waitForTimeout(2000);
/** O Umami envia o desempenho quando a pessoa sai da página. */
const sair = (page: Page) => page.evaluate(() => dispatchEvent(new Event('pagehide')));

const abrirHome = async (page: Page, consulta = '') => {
  await page.goto(`${site}/pt-br/${consulta}`);
  await expect.poll(() => paginas().length).toBe(1);
};

/** O texto buscado só pode estar em `data.termo`. */
const textoSoNoTermo = (texto: string) => {
  for (const { payload } of envios()) {
    const { data, ...resto } = payload;
    expect(JSON.stringify({ ...resto, data: { ...data, termo: undefined } })).not.toContain(texto);
    expect(payload.url).not.toMatch(/[?#]/);
    expect(payload.referrer ?? '').not.toMatch(/[?#]/);
  }
};

test('digitar letra a letra gera uma página vista e uma busca', async ({ page }) => {
  await abrirHome(page);
  await campo(page).pressSequentially('Feriados', { delay: 150 });
  await esperarABusca(page);
  await sair(page);
  await expect.poll(() => desempenho().length).toBe(1);
  expect(paginas()).toHaveLength(1);
  expect(feitos()).toEqual([
    ['buscar', { termo: 'feriados', resultados: await visiveis(page), idioma: 'pt-br' }],
  ]);
  textoSoNoTermo('eriados');
});

test('clicar num card antes de 1,5 s ainda registra a busca', async ({ page }) => {
  await abrirHome(page);
  await campo(page).pressSequentially('feriados');
  const resultados = await visiveis(page);
  await cardDaCalculadora(page).click();
  await expect.poll(() => paginas().length).toBe(2);
  await assentar(page);
  expect(feitos()).toEqual([['buscar', { termo: 'feriados', resultados, idioma: 'pt-br' }]]);
  expect(paginas().map(({ url }) => url)).toEqual([
    `${site}/pt-br/`,
    `${site}/pt-br/projetos/calculadora-dias-uteis/`,
  ]);
  textoSoNoTermo('feriados');
});

test('um link que chega com a busca pronta não registra busca nem vaza o texto', async ({
  page,
}) => {
  await abrirHome(page, '?categoria=utilidades&q=feriados#grade');
  await campo(page).focus();
  await campo(page).blur();
  await esperarABusca(page);
  await cardDaCalculadora(page).click();
  await expect.poll(() => paginas().length).toBe(2);
  await assentar(page);
  expect(feitos()).toEqual([]);
  textoSoNoTermo('feriados');
  for (const corpo of corpos) expect(corpo).not.toContain('feriados');
});

test('a busca não repete o mesmo termo nem registra uma letra só', async ({ page }) => {
  await abrirHome(page);
  for (const texto of ['a', 'memoria', 'memoria ', 'MEMÓRIA']) {
    await campo(page).fill(texto);
    await esperarABusca(page);
  }
  expect(eventos().map(({ data }) => data?.termo)).toEqual(['memoria']);
});

test('apertar Voltar antes de 1,5 s ainda registra a busca', async ({ page }) => {
  await abrirHome(page);
  await chip(page, 'Jogos').click();
  await campo(page).fill('memoria');
  await page.goBack();
  await expect(campo(page)).toHaveValue('');
  await expect
    .poll(() =>
      eventos()
        .filter(({ name }) => name === 'buscar')
        .map(({ data }) => data),
    )
    .toEqual([{ termo: 'memoria', resultados: '1', categoria: 'jogos', idioma: 'pt-br' }]);
});

test('busca sem resultado leva a categoria escolhida', async ({ page }) => {
  await abrirHome(page);
  await chip(page, 'Jogos').click();
  await campo(page).fill('impressora');
  await esperarABusca(page);
  expect(feitos()).toEqual([
    ['filtrar', { categoria: 'jogos', idioma: 'pt-br' }],
    ['buscar-sem-resultado', { termo: 'impressora', idioma: 'pt-br', categoria: 'jogos' }],
  ]);
});

test('um e-mail digitado na busca não é enviado', async ({ page }) => {
  await abrirHome(page);
  await campo(page).fill('fulano@example.com');
  await esperarABusca(page);
  expect(feitos()).toEqual([['buscar-sem-resultado', { termo: '(omitido)', idioma: 'pt-br' }]]);
  for (const corpo of corpos) expect(corpo).not.toContain('fulano');
});

test('escolher outro chip registra filtrar, e o mesmo não', async ({ page }) => {
  await abrirHome(page);
  await chip(page, 'Todos').click();
  await chip(page, 'Jogos').click();
  await chip(page, 'Jogos').click();
  await chip(page, 'Todos').click();
  await expect.poll(feitos).toEqual([
    ['filtrar', { categoria: 'jogos', idioma: 'pt-br' }],
    ['filtrar', { categoria: 'todos', idioma: 'pt-br' }],
  ]);
  await assentar(page);
  expect(paginas()).toHaveLength(1);
});

test('trocar de idioma registra o destino, também com o filtro ligado', async ({ page }) => {
  await abrirHome(page);
  await page.getByRole('link', { name: 'Português' }).click();
  await assentar(page);
  expect(feitos()).toEqual([]);
  await chip(page, 'Jogos').click();
  await page.getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(`${site}/en/?categoria=jogos`);
  await expect.poll(() => eventos().map(({ name }) => name)).toContain('trocar-idioma');
  expect(feitos().at(-1)).toEqual(['trocar-idioma', { para: 'en' }]);
});

for (const [idioma, nome] of [
  ['pt-br', 'Ver o código deste site no GitHub'],
  ['en', 'See this site’s code on GitHub'],
]) {
  test(`o link do rodapé em ${idioma} registra ver-repositorio`, async ({ page }) => {
    await page.goto(`${site}/${idioma}/`);
    await expect.poll(() => paginas().length).toBe(1);
    await page.getByRole('link', { name: nome }).click();
    await expect.poll(feitos).toEqual([['ver-repositorio', { idioma }]]);
  });
}

const linkedin = 'https://www.linkedin.com/in/gabrielbender/';

for (const { idioma, caminho, onde, nome } of [
  { idioma: 'pt-br', caminho: '/pt-br/sobre/', onde: 'nome', nome: 'LinkedIn (abre em nova aba)' },
  {
    idioma: 'pt-br',
    caminho: '/pt-br/sobre/',
    onde: 'botao',
    nome: 'Conversar no LinkedIn (abre em nova aba)',
  },
  {
    idioma: 'pt-br',
    caminho: '/pt-br/',
    onde: 'rodape',
    nome: 'Gabriel no LinkedIn (abre em nova aba)',
  },
  { idioma: 'en', caminho: '/en/about/', onde: 'nome', nome: 'LinkedIn (opens in a new tab)' },
  {
    idioma: 'en',
    caminho: '/en/about/',
    onde: 'botao',
    nome: 'Talk to me on LinkedIn (opens in a new tab)',
  },
  {
    idioma: 'en',
    caminho: '/en/projects/calculadora-dias-uteis/',
    onde: 'rodape',
    nome: 'Gabriel on LinkedIn (opens in a new tab)',
  },
]) {
  test(`o link do LinkedIn (${onde}) em ${caminho} registra ver-linkedin`, async ({ page }) => {
    await page.goto(site + caminho);
    await expect.poll(() => paginas().length).toBe(1);
    const aba = await emNovaAba(page, () =>
      page.getByRole('link', { name: nome, exact: true }).click(),
    );
    await expect(aba).toHaveURL(linkedin);
    await expect.poll(feitos).toEqual([['ver-linkedin', { idioma, onde }]]);
  });
}

const comVideo = 'exemplo-so-em-ingles';
const dadosDoComVideo = { projeto: comVideo, idioma: 'pt-br' };
const abrirComVideo = async (page: Page) => {
  await page.goto(`${site}/pt-br/projetos/${comVideo}/`);
  await expect.poll(() => paginas().length).toBe(1);
};

test('a miniatura do vídeo registra ver-video', async ({ page }) => {
  await abrirComVideo(page);
  await page.locator('a.video').click();
  await expect(page.locator('iframe.video')).toBeVisible();
  await expect.poll(feitos).toEqual([['ver-video', dadosDoComVideo]]);
});

test('o link do colaborador registra o projeto, sem o nome', async ({ page }) => {
  await abrirComVideo(page);
  await page.getByRole('link', { name: 'Pessoa de Exemplo' }).click();
  await expect.poll(feitos).toEqual([['ver-colaborador', dadosDoComVideo]]);
  for (const corpo of corpos) expect(corpo).not.toContain('Pessoa');
});

test('o clique do meio conta, e o do botão direito não', async ({ page, context }) => {
  await abrirComVideo(page);
  const link = page.getByRole('link', { name: 'Baixar' });
  await link.click({ button: 'right' });
  const novaAba = context.waitForEvent('page');
  await link.click({ button: 'middle' });
  await novaAba;
  await expect.poll(feitos).toEqual([['baixar', dadosDoComVideo]]);
});

test.describe('entrada com campanha', () => {
  const consulta = '?utm_source=teste&utm_medium=social&fbclid=abc&gclid=def&q=feriados';

  test('só os utm_ saem, e só na página vista', async ({ page }) => {
    await abrirHome(page, `${consulta}#topo`);
    await chip(page, 'Jogos').click();
    await sair(page);
    await expect.poll(() => desempenho().length).toBe(1);
    expect(paginas().map(({ url }) => url)).toEqual([
      `${site}/pt-br/?utm_source=teste&utm_medium=social`,
    ]);
    for (const { url } of [...eventos(), ...desempenho()]) expect(url).not.toContain('?');
    for (const corpo of corpos) expect(corpo).not.toMatch(/fbclid|gclid|feriados/);
  });

  test('se o nosso before-send falhar, nada a mais sai e o site segue', async ({ page }) => {
    await page.addInitScript(() => {
      URLSearchParams.prototype.forEach = () => {
        (window as unknown as { falhas: number }).falhas = 1;
        throw new Error('falha provocada');
      };
    });
    const falhas: Error[] = [];
    page.on('pageerror', (erro) => falhas.push(erro));
    await abrirHome(page, consulta);
    await assentar(page);
    expect(await page.evaluate(() => (window as unknown as { falhas: number }).falhas)).toBe(1);
    expect(paginas().map(({ url }) => url)).toEqual([`${site}/pt-br/`]);
    expect(erros()).toEqual([]);
    expect(falhas).toEqual([]);
  });
});

test.describe('pela raiz', () => {
  test.use({ locale: 'pt-BR' });

  const origem = 'https://outro.example';

  test('quem vem de outro site leva a origem e os utm_', async ({ page, context }) => {
    await context.route(`${origem}/**`, (rota) =>
      rota.fulfill({
        contentType: 'text/html',
        body: `<!doctype html><a href="${site}/?utm_source=teste&fbclid=abc">ir</a>`,
      }),
    );
    await page.goto(`${origem}/uma/pagina?segredo=1`);
    await page.getByRole('link', { name: 'ir' }).click();
    await expect.poll(() => paginas().length).toBe(1);
    await assentar(page);
    await expect(page).toHaveURL(`${site}/pt-br/?utm_source=teste&fbclid=abc`);
    expect(paginas()).toEqual([
      expect.objectContaining({
        url: `${site}/pt-br/?utm_source=teste`,
        referrer: `${origem}/`,
      }),
    ]);
    for (const corpo of corpos) expect(corpo).not.toMatch(/segredo|fbclid|#de/);
  });

  test('quem digita o endereço não ganha origem', async ({ page }) => {
    await page.goto(`${site}/`);
    await expect.poll(() => paginas().length).toBe(1);
    await expect(page).toHaveURL(`${site}/pt-br/`);
    expect(paginas()[0].url).toBe(`${site}/pt-br/`);
    expect(paginas()[0].referrer).not.toContain('http');
  });
});

test('cada página envia o desempenho uma vez', async ({ page }) => {
  await abrirHome(page);
  await chip(page, 'Jogos').click();
  await chip(page, 'Todos').click();
  await sair(page);
  await sair(page);
  await expect.poll(() => desempenho().length).toBe(1);
  await cardDaCalculadora(page).click();
  await expect.poll(() => paginas().length).toBe(2);
  await assentar(page);
  await sair(page);
  await expect.poll(() => desempenho().length).toBe(2);
  await page.waitForTimeout(500);
  expect(desempenho().map(({ url }) => url)).toEqual([
    `${site}/pt-br/`,
    `${site}/pt-br/projetos/calculadora-dias-uteis/`,
  ]);
});

const provocarErro = (page: Page) =>
  page.evaluate(() => {
    setTimeout(() => {
      throw new Error('erro provocado');
    });
  });

test('um erro de JavaScript chega como error', async ({ page }) => {
  await abrirHome(page, '?q=feriados');
  await provocarErro(page);
  await expect.poll(() => erros().map(({ message }) => message)).toEqual(['erro provocado']);
  expect(erros()[0].url).toBe('/pt-br/');
});

const projeto = 'exemplo-texto-longo';

for (const { idioma, caminho, abrir, baixar, codigo } of [
  {
    idioma: 'pt-br',
    caminho: `/pt-br/projetos/${projeto}/`,
    abrir: 'Abrir (abre em nova aba)',
    baixar: 'Baixar',
    codigo: 'Ver o código (abre em nova aba)',
  },
  {
    idioma: 'en',
    caminho: `/en/projects/${projeto}/`,
    abrir: 'Open (opens in a new tab)',
    baixar: 'Download',
    codigo: 'See the code (opens in a new tab)',
  },
]) {
  for (const { botao, evento, destino, novaAba } of [
    { botao: abrir, evento: 'abrir', destino: 'https://example.com/', novaAba: true },
    {
      botao: baixar,
      evento: 'baixar',
      destino: 'https://example.com/exemplo.zip',
      novaAba: false,
    },
  ]) {
    for (const modo of ['clique', 'Enter']) {
      test(`${botao} em ${idioma}, com ${modo}, registra ${evento}`, async ({ page }) => {
        await page.goto(site + caminho);
        await expect.poll(() => paginas().length).toBe(1);
        const link = page.getByRole('link', { name: botao, exact: true });
        const acionar = () => (modo === 'clique' ? link.click() : link.press('Enter'));
        if (novaAba) {
          await expect(await emNovaAba(page, acionar)).toHaveURL(destino);
          await expect(page).toHaveURL(site + caminho);
        } else {
          await acionar();
          await expect(page).toHaveURL(destino);
        }
        await expect.poll(() => eventos().length).toBe(1);
        expect(eventos()).toEqual([
          expect.objectContaining({
            website: idDoSite,
            url: site + caminho,
            name: evento,
            data: { projeto, idioma },
          }),
        ]);
      });
    }
  }

  test(`"${codigo}" em ${idioma} registra ver-codigo`, async ({ page }) => {
    await page.goto(site + caminho);
    await expect.poll(() => paginas().length).toBe(1);
    const aba = await emNovaAba(page, () =>
      page.getByRole('link', { name: codigo, exact: true }).click(),
    );
    await expect(aba).toHaveURL('https://example.com/codigo');
    await expect.poll(feitos).toEqual([['ver-codigo', { projeto, idioma }]]);
  });
}

const calculadora = `${site}/pt-br/projetos/calculadora-dias-uteis/`;
const ferramenta = 'https://gabrielbender.github.io/calculadora-dias-uteis/';

test('o link abre sem esperar a coleta responder', async ({ page, context }) => {
  const presos: string[] = [];
  await context.route(coleta, (rota) => {
    // Nunca responde. A permissão para o POST, sim, para o envio sair.
    if (rota.request().method() === 'OPTIONS') return rota.fulfill({ headers: cors });
    presos.push(rota.request().postData()!);
  });
  await page.goto(calculadora);
  await expect.poll(() => presos.length).toBe(1);
  const aba = await emNovaAba(page, () => page.getByRole('link', { name: 'Abrir' }).click());
  await expect(aba).toHaveURL(ferramenta);
  await expect.poll(() => presos.filter((corpo) => corpo.includes('"abrir"'))).toHaveLength(1);
});

test('o link abre com o script bloqueado', async ({ page, context }) => {
  let bloqueios = 0;
  await context.route(scriptDoUmami, (rota) => {
    bloqueios += 1;
    return rota.abort('blockedbyclient');
  });
  const erros: Error[] = [];
  page.on('pageerror', (erro) => erros.push(erro));
  await page.goto(calculadora);
  expect(bloqueios).toBe(1);
  const aba = await emNovaAba(page, () => page.getByRole('link', { name: 'Abrir' }).click());
  await expect(aba).toHaveURL(ferramenta);
  expect(erros).toEqual([]);
});

for (const [onde, endereco] of [
  ['em localhost', ''],
  ['num endereço de prévia', previa],
]) {
  test(`não envia nada ${onde}`, async ({ page }) => {
    await page.goto(`${endereco}/pt-br/projetos/calculadora-dias-uteis/`);
    await assentar(page);
    await provocarErro(page);
    await sair(page);
    const aba = await emNovaAba(page, () => page.getByRole('link', { name: 'Abrir' }).click());
    await expect(aba).toHaveURL(ferramenta);
    await page.waitForTimeout(500);
    expect(corpos).toEqual([]);
  });
}

for (const [quem, preparar] of [
  [
    'quem pede para não ser rastreado',
    () => Object.defineProperty(navigator, 'doNotTrack', { get: () => '1' }),
  ],
  ['quem desligou a própria contagem', () => localStorage.setItem('umami.disabled', '1')],
] as const) {
  test(`não envia nada de ${quem}`, async ({ page }) => {
    await page.addInitScript(preparar);
    await page.goto(calculadora);
    await assentar(page);
    await provocarErro(page);
    await sair(page);
    const aba = await emNovaAba(page, () => page.getByRole('link', { name: 'Abrir' }).click());
    await expect(aba).toHaveURL(ferramenta);
    await page.waitForTimeout(500);
    expect(corpos).toEqual([]);
  });
}

test('a visita não deixa cookies nem grava nada no navegador', async ({ page, context }) => {
  await page.goto(`${site}/pt-br/`);
  await expect.poll(() => paginas().length).toBe(1);
  await page.getByRole('link', { name: 'Calculadora de dias úteis' }).click();
  await expect.poll(() => paginas().length).toBe(2);
  await assentar(page);
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
});
