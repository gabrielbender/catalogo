import { expect, test, type Page } from '@playwright/test';
import { esperarSemViolacoes } from './acessibilidade';

// O filtro e a busca da home, com os projetos de exemplo. Os cards são achados
// pelo nome: o total muda a cada projeto novo.

const homes = [
  {
    caminho: '/pt-br/',
    grupo: 'Filtrar por categoria',
    chips: ['Todos', 'Utilidades', 'Jogos'],
    rotulo: 'Buscar projeto',
    calculadora: 'Calculadora de dias úteis',
    emIngles: 'Exemplo: ferramenta em inglês',
  },
  {
    caminho: '/en/',
    grupo: 'Filter by category',
    chips: ['All', 'Utilities', 'Games'],
    rotulo: 'Search projects',
    calculadora: 'Business day calculator',
    emIngles: 'Example: English-only tool',
  },
];

const calculadora = 'Calculadora de dias úteis';
const emIngles = 'Exemplo: ferramenta em inglês';
const calendario = 'Exemplo: calendário de férias';
const memoria = 'Exemplo: jogo da memória';

// `includeHidden` acha também o card escondido: sem isso, um nome errado
// passaria por "escondido".
const card = (page: Page, nome: string) =>
  page.locator('.grade .projeto').filter({
    has: page.getByRole('heading', { level: 2, name: nome, exact: true, includeHidden: true }),
  });
const chip = (page: Page, nome: string) => page.getByRole('button', { name: nome, exact: true });
const campo = (page: Page) => page.getByRole('searchbox', { name: 'Buscar projeto' });
const status = (page: Page) => page.getByRole('status');
const vazio = (page: Page) => page.locator('.vazio');
const verTodos = (page: Page) => page.getByRole('button', { name: 'Ver todos os projetos' });
const cardsVisiveis = (page: Page) => page.locator('.grade .projeto:visible');
const semFiltro = async (page: Page) => {
  await expect(chip(page, 'Todos')).toHaveAttribute('aria-pressed', 'true');
  await expect(campo(page)).toHaveValue('');
  await expect(card(page, calculadora)).toBeVisible();
  await expect(card(page, memoria)).toBeVisible();
  await expect(vazio(page)).toBeHidden();
};
const escolhido = async (page: Page, nome: string) => {
  await expect(page.locator('.chip[aria-pressed="true"]')).toHaveText(nome);
};
const tamanhoDoHistorico = (page: Page) => page.evaluate(() => history.length);
const sobraLateral = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

for (const home of homes) {
  test.describe(`controles em ${home.caminho}`, () => {
    test('mostra a busca e os chips na ordem, com o primeiro escolhido', async ({ page }) => {
      await page.goto(home.caminho);
      await expect(page.getByRole('searchbox', { name: home.rotulo })).toBeVisible();
      const chips = page.getByRole('group', { name: home.grupo }).getByRole('button');
      await expect(chips).toHaveText(home.chips);
      await expect(chips.first()).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('.chip[aria-pressed="true"]')).toHaveCount(1);
      await expect(vazio(page)).toBeHidden();
    });

    test('a categoria secundária também vale', async ({ page }) => {
      await page.goto(home.caminho);
      await chip(page, home.chips[2]).click();
      await expect(card(page, home.emIngles)).toBeVisible();
      await expect(card(page, home.calculadora)).toBeHidden();
      await expect(page).toHaveURL(`${home.caminho}?categoria=jogos`);
    });
  });
}

test('a busca ignora acentos, maiúsculas e a ordem das palavras', async ({ page }) => {
  await page.goto('/pt-br/');
  for (const busca of ['calendario', 'CALENDÁRIO', 'ferias calendário']) {
    await campo(page).fill(busca);
    await expect(card(page, calendario), busca).toBeVisible();
    await expect(cardsVisiveis(page), busca).toHaveCount(1);
  }
});

test('a busca acha pelo nome da categoria', async ({ page }) => {
  await page.goto('/pt-br/');
  await campo(page).fill('jogos');
  await expect(card(page, memoria)).toBeVisible();
  await expect(card(page, emIngles)).toBeVisible();
  await expect(card(page, calculadora)).toBeHidden();
});

test('filtro e busca valem juntos, e o endereço guarda os dois', async ({ page }) => {
  await page.goto('/pt-br/');
  await campo(page).fill('ferramenta');
  await chip(page, 'Jogos').click();
  await expect(card(page, emIngles)).toBeVisible();
  await expect(cardsVisiveis(page)).toHaveCount(1);
  await expect(page).toHaveURL('/pt-br/?categoria=jogos&q=ferramenta');
  await campo(page).fill('');
  await expect(page).toHaveURL('/pt-br/?categoria=jogos');
});

test('o link direto abre filtrado', async ({ page }) => {
  await page.goto('/pt-br/?q=memoria&categoria=jogos');
  await escolhido(page, 'Jogos');
  await expect(campo(page)).toHaveValue('memoria');
  await expect(card(page, memoria)).toBeVisible();
  await expect(cardsVisiveis(page)).toHaveCount(1);
});

for (const consulta of ['?categoria=nada', '?categoria=Jogos', '?q=%20%20', '?categoria=&q=']) {
  test(`${consulta} é ignorado, e o endereço fica como está`, async ({ page }) => {
    await page.goto(`/pt-br/${consulta}`);
    await semFiltro(page);
    await expect(page).toHaveURL(`/pt-br/${consulta}`);
  });
}

test('parâmetro repetido: vale o primeiro', async ({ page }) => {
  await page.goto('/pt-br/?categoria=jogos&categoria=utilidades');
  await escolhido(page, 'Jogos');
  await expect(card(page, calculadora)).toBeHidden();
});

test('a próxima interação limpa o inválido e preserva o resto do endereço', async ({ page }) => {
  await page.goto('/pt-br/?categoria=nada&origem=teste#topo');
  await chip(page, 'Jogos').click();
  await expect(page).toHaveURL('/pt-br/?origem=teste&categoria=jogos#topo');
});

test('Voltar e Avançar andam entre as categorias', async ({ page }) => {
  await page.goto('/pt-br/');
  await chip(page, 'Jogos').click();
  await chip(page, 'Utilidades').click();
  await expect(page).toHaveURL('/pt-br/?categoria=utilidades');

  await page.goBack();
  await escolhido(page, 'Jogos');
  await expect(card(page, calculadora)).toBeHidden();
  await page.goBack();
  await semFiltro(page);
  await page.goForward();
  await escolhido(page, 'Jogos');
  await expect(card(page, memoria)).toBeVisible();
  await expect(card(page, calculadora)).toBeHidden();
});

test('digitar e repetir a categoria não criam entradas no histórico', async ({ page }) => {
  await page.goto('/pt-br/');
  const antes = await tamanhoDoHistorico(page);
  await campo(page).pressSequentially('memoria');
  await chip(page, 'Todos').click();
  await expect(page).toHaveURL('/pt-br/?q=memoria');
  expect(await tamanhoDoHistorico(page)).toBe(antes);
});

test('Voltar desfaz a escolha e traz o campo junto', async ({ page }) => {
  await page.goto('/pt-br/');
  await chip(page, 'Jogos').click();
  await campo(page).fill('memoria');
  await page.goBack();
  await semFiltro(page);
  await page.goForward();
  await expect(campo(page)).toHaveValue('memoria');
  await expect(cardsVisiveis(page)).toHaveCount(1);
});

test('ir a um projeto e voltar mantém o filtro e a busca', async ({ page }) => {
  await page.goto('/pt-br/');
  await chip(page, 'Utilidades').click();
  await campo(page).fill('calendario');
  await card(page, calendario).getByRole('link', { name: calendario }).click();
  await expect(page).toHaveURL('/pt-br/projetos/exemplo-calendario/');
  await page.goBack();
  await expect(page).toHaveURL('/pt-br/?categoria=utilidades&q=calendario');
  await escolhido(page, 'Utilidades');
  await expect(campo(page)).toHaveValue('calendario');
  await expect(cardsVisiveis(page)).toHaveCount(1);
});

test('o seletor de idioma leva a categoria e descarta a busca', async ({ page }) => {
  await page.goto('/pt-br/');
  const seletor = page.getByRole('navigation', { name: 'Idioma' });
  const ingles = seletor.getByRole('link', { name: 'English' });
  const portugues = seletor.getByRole('link', { name: 'Português' });

  await chip(page, 'Jogos').click();
  await campo(page).fill('memoria');
  await expect(ingles).toHaveAttribute('href', '/en/?categoria=jogos');
  await expect(portugues).toHaveAttribute('href', '/pt-br/?categoria=jogos');
  await chip(page, 'Todos').click();
  await expect(ingles).toHaveAttribute('href', '/en/');
  await page.goBack();
  await expect(ingles).toHaveAttribute('href', '/en/?categoria=jogos');

  await ingles.click();
  await expect(page).toHaveURL('/en/?categoria=jogos');
  await expect(page.getByRole('searchbox', { name: 'Search projects' })).toHaveValue('');
  await escolhido(page, 'Games');
});

test('o anúncio espera meio segundo e diz quantos aparecem', async ({ page }) => {
  await page.clock.install();
  await page.goto('/pt-br/');
  await page.clock.pauseAt(Date.now() + 60_000);
  await expect(status(page)).toHaveText('');

  await campo(page).fill('exemplo');
  await page.clock.runFor(400);
  await expect(status(page)).toHaveText('');
  await page.clock.runFor(200);
  const total = await cardsVisiveis(page).count();
  expect(total).toBeGreaterThan(1);
  await expect(status(page)).toHaveText(`${total} projetos encontrados`);

  await campo(page).fill('exemplo cronometro');
  await page.clock.runFor(600);
  await expect(status(page)).toHaveText('1 projeto encontrado');

  await campo(page).fill('impressora');
  await page.clock.runFor(600);
  await expect(status(page)).toHaveText(
    'Nenhum projeto encontrado. Não achei nada com “impressora”. Tente outra palavra ou veja todos os projetos.',
  );
});

test('na abertura, só anuncia se o link já vier filtrado', async ({ page }) => {
  await page.goto('/pt-br/');
  await page.waitForTimeout(800);
  await expect(status(page)).toHaveText('');
  await page.goto('/pt-br/?q=cronometro');
  await expect(status(page)).toHaveText('1 projeto encontrado');
});

test('há um só anúncio na página', async ({ page }) => {
  await page.goto('/pt-br/');
  await expect(status(page)).toHaveCount(1);
  await expect(page.locator('[aria-live]')).toHaveCount(0);
});

for (const [nome, consulta, texto] of [
  [
    'sem categoria',
    '?q=impressora',
    'Não achei nada com “impressora”. Tente outra palavra ou veja todos os projetos.',
  ],
  [
    'com categoria',
    '?categoria=jogos&q=calendario',
    'Não achei nada com “calendario” em Jogos. Tente outra palavra ou veja todos os projetos.',
  ],
]) {
  test(`estado vazio ${nome}: o botão limpa tudo e leva ao primeiro card`, async ({ page }) => {
    await page.goto(`/pt-br/${consulta}`);
    await expect(
      vazio(page).getByRole('heading', { name: 'Nenhum projeto encontrado' }),
    ).toBeVisible();
    await expect(vazio(page).locator('p')).toHaveText(texto);
    await expect(page.locator('.grade')).toBeHidden();

    await verTodos(page).click();
    await semFiltro(page);
    await expect(page.locator('.grade .projeto a').first()).toBeFocused();
    await expect(page).toHaveURL('/pt-br/');
    // Entrada nova: Voltar traz a busca de volta.
    await page.goBack();
    await expect(vazio(page)).toBeVisible();
  });
}

test('o que foi digitado aparece como texto', async ({ page }) => {
  await page.goto('/pt-br/');
  await campo(page).fill('<b>x</b> $& {categoria}');
  await expect(vazio(page).locator('p')).toContainText('com “<b>x</b> $& {categoria}”.');
  await expect(vazio(page).locator('b')).toHaveCount(0);
  await expect(status(page)).toContainText('“<b>x</b> $& {categoria}”');
  await expect(status(page).locator('b')).toHaveCount(0);
});

test('tudo funciona só com o teclado', async ({ page }) => {
  await page.goto('/pt-br/');
  // O "Sobre" e os dois links de idioma vêm antes.
  for (let vez = 0; vez < 4; vez++) await page.keyboard.press('Tab');
  await expect(campo(page)).toBeFocused();
  await page.keyboard.type('exemplo');
  await expect(card(page, calculadora)).toBeHidden();

  await page.keyboard.press('Tab');
  await expect(chip(page, 'Todos')).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(chip(page, 'Jogos')).toBeFocused();
  await escolhido(page, 'Jogos');
  await page.keyboard.press('Tab');
  await expect(cardsVisiveis(page).first().getByRole('link')).toBeFocused();

  await campo(page).focus();
  await page.keyboard.type(' impressora');
  for (let vez = 0; vez < 4; vez++) await page.keyboard.press('Tab');
  await expect(verTodos(page)).toBeFocused();
  await page.keyboard.press('Space');
  await semFiltro(page);
  await expect(page.locator('.grade .projeto a').first()).toBeFocused();
});

test.describe('sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('a grade vem completa, sem controles nem estado vazio', async ({ page }) => {
    await page.goto('/pt-br/?categoria=jogos');
    await expect(card(page, calculadora)).toBeVisible();
    await expect(card(page, memoria)).toBeVisible();
    await expect(page.locator('.controles')).toHaveCount(1);
    await expect(page.locator('.controles')).toBeHidden();
    await expect(vazio(page)).toBeHidden();
  });
});

// Com poucas categorias ou poucos projetos, a home tem um controle só.
const semOControle = async (page: Page, trecho: RegExp) => {
  await page.route(
    (url) => url.pathname === '/pt-br/',
    async (rota) => {
      const resposta = await rota.fetch();
      const html = await resposta.text();
      expect(html).toMatch(trecho);
      await rota.fulfill({ response: resposta, body: html.replace(trecho, '') });
    },
  );
};

test('só com o filtro, a busca do endereço é ignorada', async ({ page }) => {
  await semOControle(page, /<label class="busca"[\s\S]*?<\/label>/);
  await page.goto('/pt-br/?categoria=jogos&q=impressora');
  await expect(campo(page)).toHaveCount(0);
  await escolhido(page, 'Jogos');
  await expect(card(page, memoria)).toBeVisible();
  await expect(vazio(page)).toBeHidden();
  await chip(page, 'Utilidades').click();
  await expect(page).toHaveURL('/pt-br/?categoria=utilidades');
});

test('só com a busca, a categoria do endereço é ignorada', async ({ page }) => {
  await semOControle(page, /<div class="filtro"[\s\S]*?<\/div>/);
  await page.goto('/pt-br/?categoria=jogos&q=calendario');
  await expect(page.locator('.chip')).toHaveCount(0);
  await expect(card(page, calendario)).toBeVisible();
  await expect(page.getByRole('link', { name: 'English' })).toHaveAttribute('href', '/en/');
  await campo(page).fill('memoria');
  await expect(page).toHaveURL('/pt-br/?q=memoria');
});

for (const [nome, consulta] of [
  ['com filtro ativo', '?categoria=jogos'],
  ['no estado vazio', '?categoria=jogos&q=impressora'],
]) {
  test(`não tem violações de acessibilidade ${nome}`, async ({ page }) => {
    await page.goto(`/pt-br/${consulta}`);
    await escolhido(page, 'Jogos');
    await esperarSemViolacoes(page);
  });
}

test('não tem rolagem lateral em 320px, nem com uma palavra enorme', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/pt-br/?categoria=jogos');
  await escolhido(page, 'Jogos');
  expect(await sobraLateral(page)).toBeLessThanOrEqual(0);
  await campo(page).fill('a'.repeat(80));
  await expect(vazio(page)).toBeVisible();
  await expect(status(page)).toContainText('a'.repeat(80));
  expect(await sobraLateral(page)).toBeLessThanOrEqual(0);
});
