import { describe, expect, test } from 'vitest';
import { atributosDoEvento, origemDe, termoParaRegistro, utmDe } from '../src/analytics';

describe('termoParaRegistro', () => {
  test('sem maiúsculas, acentos nem espaços repetidos', () => {
    expect(termoParaRegistro('  Calendário   de\tFÉRIAS ')).toBe('calendario de ferias');
  });

  test('ignora menos de 2 letras', () => {
    for (const texto of ['', '   ', 'a', ' É ']) expect(termoParaRegistro(texto), texto).toBe('');
    expect(termoParaRegistro('ab')).toBe('ab');
  });

  test('corta em 60 caracteres', () => {
    expect(termoParaRegistro('x'.repeat(100))).toBe('x'.repeat(60));
  });

  test('omite e-mail, telefone e CPF', () => {
    for (const texto of [
      'fulano@example.com',
      '@fulano',
      '(11) 98765-4321',
      '+55 11 3333 4444',
      '123.456.789-09',
      'pedido 123456',
      `${'x'.repeat(70)}@example.com`,
    ]) {
      expect(termoParaRegistro(texto), texto).toBe('(omitido)');
    }
  });

  test('deixa passar números curtos', () => {
    expect(termoParaRegistro('feriados 2026')).toBe('feriados 2026');
    expect(termoParaRegistro('12345')).toBe('12345');
  });
});

test('utmDe fica só com os cinco nomes', () => {
  const parametros = new URLSearchParams(
    'utm_source=a&utm_medium=b&utm_campaign=c&utm_content=d&utm_term=e&utm_id=1&fbclid=x&gclid=y&q=z',
  );
  expect(utmDe(parametros).toString()).toBe(
    'utm_source=a&utm_medium=b&utm_campaign=c&utm_content=d&utm_term=e',
  );
  expect(utmDe(new URLSearchParams('q=z&utm_source=')).toString()).toBe('');
});

describe('origemDe', () => {
  test('lê a origem que a raiz pôs no endereço, sem o resto', () => {
    expect(origemDe('#de=https%3A%2F%2Fwww.google.com')).toBe('https://www.google.com/');
    expect(origemDe('#de=http%3A%2F%2Fexemplo.com%2Fa%3Fb%3D1')).toBe('http://exemplo.com/');
  });

  test('só aceita http e https', () => {
    for (const hash of [
      '',
      '#topo',
      '#de=',
      '#de=nada',
      '#de=javascript:alert(1)',
      '#de=javascript%3A%2F%2Fexemplo.com',
      '#de=data:text/html,x',
      '#de=file:///c:/x',
    ]) {
      expect(origemDe(hash), hash).toBe('');
    }
  });
});

test('atributosDoEvento leva o nome e os dados em JSON', () => {
  expect(atributosDoEvento('abrir', { projeto: 'x', idioma: 'en' })).toEqual({
    'data-evento': 'abrir',
    'data-evento-dados': '{"projeto":"x","idioma":"en"}',
  });
});
