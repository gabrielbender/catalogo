import { describe, expect, test } from 'vitest';
import { ehExterno } from '../src/links';

const site = new URL('https://oficina.gabrielbender.workers.dev');

describe('ehExterno', () => {
  test.each([
    'https://example.com/',
    'http://example.com/',
    'https://github.com/gabrielbender/catalogo',
    '//example.com/sem-protocolo',
    // Outro subdomínio e outro protocolo também são outra origem.
    'https://gabrielbender.workers.dev/',
    'http://oficina.gabrielbender.workers.dev/',
  ])('%s sai do site', (endereco) => {
    expect(ehExterno(endereco, site)).toBe(true);
  });

  test.each([
    '/pt-br/',
    '#conteudo',
    'outra-pagina/',
    '?q=feriados',
    'https://oficina.gabrielbender.workers.dev/en/',
    // Abrem um programa, e não uma página.
    'mailto:alguem@example.com',
    'tel:+5500000000',
  ])('%s fica na mesma aba', (endereco) => {
    expect(ehExterno(endereco, site)).toBe(false);
  });
});
