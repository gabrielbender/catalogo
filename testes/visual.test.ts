import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';

// As regras do visual trocável (ADR 0003): o estilo mora na pasta do visual,
// e as cores, no tokens.css dela.

const src = fileURLToPath(new URL('../src/', import.meta.url));

const arquivos = readdirSync(src, { recursive: true, encoding: 'utf8' })
  .map((caminho) => caminho.replaceAll('\\', '/'))
  // Os desenhos (SVG) têm as próprias cores; imagens e fontes não são texto.
  .filter((caminho) => /\.(astro|tsx|jsx|ts|js|mjs|css|mdx?|ya?ml|json)$/.test(caminho));

const ler = (caminho: string) => readFileSync(src + caminho, 'utf8');
const ehTokens = (caminho: string) => /^visual\/[^/]+\/tokens\.css$/.test(caminho);

const temEstilo = (texto: string) => /<style\b|(?<![\w-])style\s*=/i.test(texto);

const coresSoltas = (texto: string) =>
  texto
    .replaceAll('rgb(0 0 0 / 0)', '')
    .match(
      /(?<![\w&])#(?:[\da-f]{8}|[\da-f]{6}|[\da-f]{3,4})(?![\w-])|\b(?:rgba?|hsla?|hwb|oklab|oklch|lab|lch)\(/gi,
    ) ?? [];

// Primitivo de cor é a variável do tokens.css cujo valor é uma cor escrita.
const primitivosDe = (tokens: string) =>
  [...tokens.matchAll(/--([\w-]+):\s*#[\da-f]+\s*;/gi)].map(([, nome]) => nome);

const primitivosUsados = (texto: string, primitivos: string[]) =>
  primitivos.filter((nome) => new RegExp(`--${nome}(?![\\w-])`).test(texto));

describe('os detectores enxergam as violações', () => {
  test('estilo dentro de componente', () => {
    expect(temEstilo('<style>a {}</style>')).toBe(true);
    expect(temEstilo('<style is:global>')).toBe(true);
    expect(temEstilo('<p style="margin: 0">')).toBe(true);
    expect(temEstilo('<p style={estilo}>')).toBe(true);
    expect(temEstilo('<p class="estilo" data-style="x">')).toBe(false);
  });

  test('cor solta', () => {
    for (const cor of ['#fff', '#1b1b1f', 'rgb(0 0 0)', 'rgba(0,0,0,.5)', 'hsl(0 0% 0%)']) {
      expect(coresSoltas(`a { color: ${cor}; }`), cor).toHaveLength(1);
    }
    expect(coresSoltas('a { color: oklch(1 0 0); }')).toHaveLength(1);
    expect(coresSoltas('radial-gradient(rgb(0 0 0 / 0), var(--cor-fundo))')).toEqual([]);
    expect(coresSoltas('<a href="#conteudo">&#169;</a>')).toEqual([]);
  });

  test('primitivo de cor', () => {
    const primitivos = primitivosDe(':root { --azul-600: #1746d1; --cor-acao: var(--azul-600); }');
    expect(primitivos).toEqual(['azul-600']);
    expect(primitivosUsados('a { color: var(--azul-600); }', primitivos)).toEqual(['azul-600']);
    expect(primitivosUsados('a { color: var(--cor-acao); }', primitivos)).toEqual([]);
  });
});

test('componentes não têm estilo próprio', () => {
  const comEstilo = arquivos
    .filter((caminho) => /\.(astro|tsx)$/.test(caminho))
    // O design system mostra uma amostra de cada token, e a amostra precisa de style.
    .filter((caminho) => caminho !== 'pages/design-system.astro')
    .filter((caminho) => temEstilo(ler(caminho)));
  expect(comEstilo).toEqual([]);
});

test('cor escrita só aparece no tokens.css', () => {
  const soltas = arquivos
    .filter((caminho) => !ehTokens(caminho))
    .flatMap((caminho) => coresSoltas(ler(caminho)).map((cor) => `${caminho}: ${cor}`));
  expect(soltas).toEqual([]);
});

test('primitivo de cor só é usado no tokens.css', () => {
  const arquivosDeTokens = arquivos.filter(ehTokens);
  expect(arquivosDeTokens.length).toBeGreaterThan(0);
  const primitivos = [...new Set(arquivosDeTokens.flatMap((c) => primitivosDe(ler(c))))];
  expect(primitivos.length).toBeGreaterThan(0);
  const usos = arquivos
    .filter((caminho) => !ehTokens(caminho))
    .flatMap((caminho) =>
      primitivosUsados(ler(caminho), primitivos).map((nome) => `${caminho}: --${nome}`),
    );
  expect(usos).toEqual([]);
});

test('o atual.ts só aponta para uma pasta de visual que existe', () => {
  const linha = ler('visual/atual.ts').trim();
  const [, nome] = linha.match(/^export \* from '\.\/([\w-]+)';$/) ?? [];
  expect(nome, linha).toBeDefined();
  expect(existsSync(`${src}visual/${nome}/index.ts`)).toBe(true);
});
