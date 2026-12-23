import { describe, expect, test } from 'vitest';
import { corresponde, enderecoCom, lerEstado, normalizar, preencher } from '../src/conteudo/filtro';

describe('normalizar', () => {
  test.each([
    ['Calendário de FÉRIAS', 'calendario de ferias'],
    ['Cronômetro, Ação e Lição', 'cronometro, acao e licao'],
    ['Gabriel’s Workshop', "gabriel's workshop"],
    ["Gabriel's", "gabriel's"],
  ])('%s', (texto, esperado) => {
    expect(normalizar(texto)).toBe(esperado);
  });
});

describe('corresponde', () => {
  const calculadora = {
    categorias: ['utilidades', 'jogos'],
    texto: normalizar('Calculadora de dias úteis Utilidades Jogos'),
  };
  const com = (categoria: string, busca: string) => corresponde(calculadora, { categoria, busca });

  test('sem escolha', () => {
    expect(com('', '')).toBe(true);
  });

  test('só categoria, a principal ou uma secundária', () => {
    expect(com('utilidades', '')).toBe(true);
    expect(com('jogos', '')).toBe(true);
    expect(com('musica', '')).toBe(false);
  });

  test('só busca, inteira ou em parte, com ou sem acento', () => {
    expect(com('', 'calculadora')).toBe(true);
    expect(com('', 'ÚTE')).toBe(true);
    expect(com('', 'impressora')).toBe(false);
  });

  test('as duas precisam valer', () => {
    expect(com('jogos', 'dias')).toBe(true);
    expect(com('musica', 'dias')).toBe(false);
    expect(com('jogos', 'impressora')).toBe(false);
  });

  test('palavras fora de ordem', () => {
    expect(com('', '  uteis   calculadora ')).toBe(true);
  });

  test('uma palavra que falta', () => {
    expect(com('', 'calculadora impressora')).toBe(false);
  });
});

describe('lerEstado', () => {
  const controles = { categorias: ['utilidades', 'jogos'], comBusca: true };
  const ler = (consulta: string, visiveis = controles) =>
    lerEstado(new URLSearchParams(consulta), visiveis);
  const vazio = { categoria: '', busca: '' };

  test('os dois parâmetros, com a busca sem espaços nas pontas', () => {
    expect(ler('categoria=jogos&q=+dias+úteis+')).toEqual({
      categoria: 'jogos',
      busca: 'dias úteis',
    });
  });

  test('nenhum parâmetro', () => {
    expect(ler('')).toEqual(vazio);
  });

  test.each(['categoria=musica', 'categoria=Jogos', 'categoria=', 'q=+++'])(
    'ignora %s',
    (consulta) => {
      expect(ler(consulta)).toEqual(vazio);
    },
  );

  test('q sem busca visível', () => {
    expect(ler('categoria=jogos&q=dias', { ...controles, comBusca: false })).toEqual({
      categoria: 'jogos',
      busca: '',
    });
  });

  test('categoria sem filtro visível', () => {
    expect(ler('categoria=jogos&q=dias', { ...controles, categorias: [] })).toEqual({
      categoria: '',
      busca: 'dias',
    });
  });

  test('parâmetro repetido: vale o primeiro', () => {
    expect(ler('categoria=jogos&categoria=utilidades&q=a&q=b')).toEqual({
      categoria: 'jogos',
      busca: 'a',
    });
  });
});

describe('enderecoCom', () => {
  const em = (caminho: string) => new URL(caminho, 'https://example.com');

  test('a categoria vem antes da busca', () => {
    expect(enderecoCom(em('/pt-br/?q=x'), { categoria: 'jogos', busca: 'dias' })).toBe(
      '/pt-br/?categoria=jogos&q=dias',
    );
  });

  test('o que ficou vazio sai do endereço', () => {
    expect(enderecoCom(em('/pt-br/?categoria=jogos&q=a&q=b'), { categoria: '', busca: ' ' })).toBe(
      '/pt-br/',
    );
  });

  test('preserva os outros parâmetros e o #', () => {
    expect(enderecoCom(em('/en/?utm=a&q=x&n=1#grade'), { categoria: 'jogos', busca: '' })).toBe(
      '/en/?utm=a&n=1&categoria=jogos#grade',
    );
  });

  test('acento e & no texto voltam iguais, e o endereço recebido não muda', () => {
    const endereco = em('/pt-br/');
    const destino = enderecoCom(endereco, { categoria: '', busca: 'férias & feriados' });

    expect(em(destino).searchParams.get('q')).toBe('férias & feriados');
    expect([...em(destino).searchParams.keys()]).toEqual(['q']);
    expect(endereco.search).toBe('');
  });
});

describe('preencher', () => {
  test('troca as chaves do modelo', () => {
    expect(preencher('{total} em {categoria}', { total: '2', categoria: 'Jogos' })).toBe(
      '2 em Jogos',
    );
  });

  test('o valor sai como foi digitado, numa passada só', () => {
    expect(
      preencher('“{busca}” em {categoria}', { busca: '$& {categoria}', categoria: 'Jogos' }),
    ).toBe('“$& {categoria}” em Jogos');
  });
});
