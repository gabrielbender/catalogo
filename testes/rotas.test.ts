import { expect, test } from 'vitest';
import {
  alternativasDaHome,
  alternativasDoProjeto,
  alternativasDoSobre,
  rotaDaHome,
  rotaDoProjeto,
  rotaDoSobre,
  segmentoDeProjetos,
} from '../src/rotas';

test('cada idioma tem a sua home', () => {
  expect(rotaDaHome('pt-br')).toBe('/pt-br/');
  expect(rotaDaHome('en')).toBe('/en/');
});

test('o segmento de projetos é traduzido', () => {
  expect(segmentoDeProjetos).toEqual({ 'pt-br': 'projetos', en: 'projects' });
});

test('a rota do projeto traduz o segmento e mantém o id', () => {
  expect(rotaDoProjeto('pt-br', 'calculadora-dias-uteis')).toBe(
    '/pt-br/projetos/calculadora-dias-uteis/',
  );
  expect(rotaDoProjeto('en', 'calculadora-dias-uteis')).toBe(
    '/en/projects/calculadora-dias-uteis/',
  );
});

test('nas homes, o x-default é a raiz', () => {
  expect(alternativasDaHome()).toEqual([
    { hreflang: 'pt-BR', href: '/pt-br/' },
    { hreflang: 'en', href: '/en/' },
    { hreflang: 'x-default', href: '/' },
  ]);
});

test('nos detalhes, o x-default é a versão em inglês', () => {
  expect(alternativasDoProjeto('emulador')).toEqual([
    { hreflang: 'pt-BR', href: '/pt-br/projetos/emulador/' },
    { hreflang: 'en', href: '/en/projects/emulador/' },
    { hreflang: 'x-default', href: '/en/projects/emulador/' },
  ]);
});

test('a página Sobre tem um endereço traduzido em cada idioma', () => {
  expect(rotaDoSobre('pt-br')).toBe('/pt-br/sobre/');
  expect(rotaDoSobre('en')).toBe('/en/about/');
});

test('no Sobre, o x-default é a versão em inglês', () => {
  expect(alternativasDoSobre()).toEqual([
    { hreflang: 'pt-BR', href: '/pt-br/sobre/' },
    { hreflang: 'en', href: '/en/about/' },
    { hreflang: 'x-default', href: '/en/about/' },
  ]);
});
