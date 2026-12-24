// O que o site conta, além das páginas vistas (docs/analytics.md). Roda no build
// e no navegador: não importa nada do Astro nem de `src/i18n`.
import { normalizar } from './conteudo/filtro';

export type Dados = Record<string, string>;

/** Marca o elemento: o clique nele vira o evento (ver `Analytics.astro`). */
export const atributosDoEvento = (nome: string, dados: Dados) => ({
  'data-evento': nome,
  'data-evento-dados': JSON.stringify(dados),
});

/** O Umami pode não existir: bloqueado, carregando ou numa página não contada. */
export const registrar = (nome: string, dados: Dados) => {
  window.umami?.track(nome, dados);
};

/** O que vai do texto buscado. `''` é nada a registrar. */
export function termoParaRegistro(texto: string): string {
  const termo = normalizar(texto).replace(/\s+/g, ' ').trim();
  if (termo.length < 2) return '';
  // E-mail, telefone e documento. Nomes de pessoas este filtro não reconhece.
  if (termo.includes('@') || termo.replace(/\D/g, '').length >= 6) return '(omitido)';
  return termo.slice(0, 60);
}

const CAMPANHA = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];

/** Só os parâmetros de campanha. `fbclid` e `gclid` identificam o clique de uma pessoa. */
export function utmDe(parametros: URLSearchParams): URLSearchParams {
  const utm = new URLSearchParams();
  for (const nome of CAMPANHA) {
    const valor = parametros.get(nome);
    if (valor) utm.set(nome, valor);
  }
  return utm;
}

/** A origem que a raiz pôs no `#de=`, ou `''`. Só serve para a estatística. */
export function origemDe(hash: string): string {
  try {
    const url = new URL(new URLSearchParams(hash.slice(1)).get('de') ?? '');
    return url.protocol === 'http:' || url.protocol === 'https:' ? `${url.origin}/` : '';
  } catch {
    return '';
  }
}
