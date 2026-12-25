import { expect, test, type Page } from '@playwright/test';
import { esperarSemViolacoes } from './acessibilidade';

// A página de detalhes. A calculadora é real; os "Exemplo:" são de testes/exemplos.

const site = 'https://oficina.gabrielbender.workers.dev';

const youtube =
  /^https:\/\/([\w-]+\.)*(youtube(-nocookie)?\.com|youtu\.be|ytimg\.com|googlevideo\.com)\//;

// Os pedidos ao YouTube que a página tentou fazer. Nenhum sai da máquina.
let pedidosAoYoutube: string[] = [];

test.beforeEach(async ({ context }) => {
  pedidosAoYoutube = [];
  await context.route(youtube, (rota) => {
    pedidosAoYoutube.push(rota.request().url());
    return rota.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Falso</title>' });
  });
});

const pt = (id: string) => `/pt-br/projetos/${id}/`;
const en = (id: string) => `/en/projects/${id}/`;

const calculadora = 'calculadora-dias-uteis';
const emDesenvolvimento = 'exemplo-em-desenvolvimento';
const soEmIngles = 'exemplo-so-em-ingles';
const textoLongo = 'exemplo-texto-longo';
const todos = [calculadora, emDesenvolvimento, soEmIngles, textoLongo];

const abrir = async (page: Page, caminho: string) => {
  const resposta = await page.goto(caminho);
  expect(resposta?.status()).toBe(200);
};

const selos = (page: Page) => page.locator('.apresentacao .selo');
// O valor (ou os valores) que vêm depois de um rótulo do quadro.
const informacao = (page: Page, rotulo: string) =>
  page
    .locator('.informacoes > div')
    .filter({ has: page.getByText(rotulo, { exact: true }) })
    .locator('dd');

test('a calculadora em português mostra o topo, o texto e o quadro', async ({ page }) => {
  await abrir(page, pt(calculadora));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Calculadora de dias úteis');
  await expect(page).toHaveTitle('Calculadora de dias úteis | Oficina do Gabriel');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    'Descubra quantos dias úteis há entre duas datas ou quando termina um prazo, já sem os feriados nacionais.',
  );
  await expect(page.locator('.apresentacao .resumo')).toHaveText(
    'Conta os dias úteis entre duas datas, já sem os feriados nacionais.',
  );
  await expect(selos(page)).toHaveText(['Utilidades']);
  await expect(page.getByRole('link', { name: 'Abrir' })).toHaveAttribute(
    'href',
    'https://gabrielbender.github.io/calculadora-dias-uteis/',
  );
  await expect(page.getByRole('link', { name: 'Abrir' })).not.toHaveAttribute('data-tipo');
  await expect(page.getByRole('link', { name: /^Ver o código \(/ })).toHaveAttribute(
    'data-tipo',
    'secundario',
  );
  const capa = page.getByRole('img', { name: /^Tela da calculadora: 7 dias úteis/ });
  await expect(capa).toBeVisible();
  await expect
    .poll(() => capa.evaluate((i: HTMLImageElement) => i.naturalWidth))
    .toBeGreaterThan(0);
  await expect(page.locator('.texto').getByRole('heading', { level: 2 })).toHaveText([
    'O que é',
    'O que faz',
    'Bom saber',
  ]);
  await expect(informacao(page, 'Funciona em')).toHaveText(['Português']);
  await expect(informacao(page, 'Atualizado em')).toHaveText(['4 de dezembro de 2026']);
  await expect(page.getByText('Feito com', { exact: true })).toHaveCount(0);
  await expect(page.locator('.fachada-de-video')).toHaveCount(0);
});

test('em inglês, a calculadora avisa que só funciona em português', async ({ page }) => {
  await abrir(page, en(calculadora));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Business day calculator');
  await expect(selos(page)).toHaveText(['Utilities', 'Only in Portuguese']);
  await expect(page.getByRole('link', { name: /^Open \(/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /^See the code \(/ })).toBeVisible();
  await expect(informacao(page, 'Works in')).toHaveText(['Portuguese']);
  await expect(informacao(page, 'Updated on')).toHaveText(['December 4, 2026']);
});

test('o selo de idioma só aparece na página do outro idioma', async ({ page }) => {
  const selo = page.locator('.apresentacao .selo[data-tipo="idioma"]');
  await abrir(page, pt(calculadora));
  await expect(selo).toHaveCount(0);
  await abrir(page, pt(soEmIngles));
  await expect(selo).toHaveText('Disponível só em inglês');
  await abrir(page, en(soEmIngles));
  await expect(selo).toHaveCount(0);
  for (const caminho of [pt(textoLongo), en(textoLongo)]) {
    await abrir(page, caminho);
    await expect(selo).toHaveCount(0);
  }
});

test('mostra todas as categorias, baixar como principal e os colaboradores', async ({ page }) => {
  await abrir(page, pt(soEmIngles));
  await expect(selos(page)).toHaveText(['Utilidades', 'Jogos', 'Disponível só em inglês']);
  const baixar = page.getByRole('link', { name: 'Baixar' });
  await expect(baixar).toHaveAttribute('href', 'https://example.com/exemplo.zip');
  await expect(baixar).not.toHaveAttribute('data-tipo');
  await expect(page.locator('.acoes .botao')).toHaveText(['Baixar']);
  await expect(informacao(page, 'Funciona em')).toHaveText(['Inglês']);
  await expect(informacao(page, 'Feito com')).toHaveText([
    'Pessoa de Exemplo (abre em nova aba)',
    'Outra Pessoa',
  ]);
  const comLink = informacao(page, 'Feito com').getByRole('link');
  await expect(comLink).toHaveText(['Pessoa de Exemplo (abre em nova aba)']);
  await expect(comLink).toHaveAttribute('href', 'https://example.com/pessoa');
});

test('o vídeo fica como link até o clique', async ({ page }) => {
  await abrir(page, pt(soEmIngles));
  const link = page.getByRole('link', {
    name: 'Assistir no YouTube: um curta de animação usado como exemplo',
  });
  await link.scrollIntoViewIfNeeded();
  await page.waitForLoadState('networkidle');
  expect(pedidosAoYoutube).toEqual([]);
  await link.click();
  await expect(page.locator('iframe.video')).toHaveAttribute(
    'src',
    'https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ?autoplay=1',
  );
});

test('com abrir e baixar, só abrir é o principal', async ({ page }) => {
  await abrir(page, pt(textoLongo));
  const acoes = page.locator('.acoes .botao');
  await expect(acoes).toHaveText([
    'Abrir (abre em nova aba)',
    'Baixar',
    'Ver o código (abre em nova aba)',
  ]);
  await expect(acoes.nth(0)).not.toHaveAttribute('data-tipo');
  await expect(acoes.nth(1)).toHaveAttribute('data-tipo', 'secundario');
  await expect(acoes.nth(2)).toHaveAttribute('data-tipo', 'secundario');
});

test('projeto sem abrir nem baixar mostra a frase, sem botão', async ({ page }) => {
  await abrir(page, pt(emDesenvolvimento));
  await expect(selos(page)).toHaveText(['Jogos', 'Em desenvolvimento']);
  await expect(page.getByText('Ainda não está disponível.')).toBeVisible();
  await expect(page.locator('.botao')).toHaveCount(0);
  await abrir(page, en(emDesenvolvimento));
  await expect(selos(page)).toHaveText(['Games', 'In development', 'Only in Portuguese']);
  await expect(page.getByText('Not available yet.')).toBeVisible();
});

test('do card ao detalhe, só com o teclado', async ({ page }) => {
  await abrir(page, '/pt-br/');
  const card = page.getByRole('link', { name: 'Calculadora de dias úteis', exact: true });
  await expect(card).toBeVisible();
  // Tabula até o card, sem depender de quantos itens vêm antes dele.
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press('Tab');
    if (await card.evaluate((link) => link === document.activeElement)) break;
  }
  await expect(card).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(pt(calculadora));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Calculadora de dias úteis');
});

test('a troca de idioma mantém o projeto, e o nome do site leva à home', async ({ page }) => {
  await abrir(page, pt(calculadora));
  await page.getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(en(calculadora));
  await page.getByRole('link', { name: 'Português' }).click();
  await expect(page).toHaveURL(pt(calculadora));
  await page.getByRole('link', { name: 'Oficina do Gabriel' }).click();
  await expect(page).toHaveURL('/pt-br/');
});

for (const [caminho, codigo] of [
  [pt(calculadora), 'pt-BR'],
  [en(calculadora), 'en'],
]) {
  test(`${caminho} tem lang, canônica e hreflang`, async ({ page }) => {
    await abrir(page, caminho);
    await expect(page.locator('html')).toHaveAttribute('lang', codigo);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', site + caminho);
    for (const [idioma, destino] of [
      ['pt-BR', pt(calculadora)],
      ['en', en(calculadora)],
      ['x-default', en(calculadora)],
    ]) {
      await expect(page.locator(`link[rel="alternate"][hreflang="${idioma}"]`)).toHaveAttribute(
        'href',
        site + destino,
      );
    }
  });
}

for (const id of todos) {
  for (const caminho of [pt(id), en(id)]) {
    test(`${caminho} não tem violações de acessibilidade`, async ({ page }) => {
      await abrir(page, caminho);
      await esperarSemViolacoes(page);
    });

    test(`${caminho} não tem rolagem lateral em 320px`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 700 });
      await abrir(page, caminho);
      await expect(page.locator('.informacoes')).toBeVisible();
      const sobra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(sobra).toBeLessThanOrEqual(0);
    });
  }
}
