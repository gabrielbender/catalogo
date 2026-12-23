import { codigoHtml, idiomas, type Idioma } from './i18n/idiomas';

export const segmentoDeProjetos: Record<Idioma, string> = { 'pt-br': 'projetos', en: 'projects' };

export const rotaDaHome = (idioma: Idioma) => `/${idioma}/`;

export const rotaDoProjeto = (idioma: Idioma, id: string) =>
  `/${idioma}/${segmentoDeProjetos[idioma]}/${id}/`;

export type Alternativa = { hreflang: string; href: string };

const alternativas = (rota: (idioma: Idioma) => string, semPreferencia: string): Alternativa[] => [
  ...idiomas.map((idioma) => ({ hreflang: codigoHtml[idioma], href: rota(idioma) })),
  { hreflang: 'x-default', href: semPreferencia },
];

// ADR 0004: o x-default é a raiz, nas homes, e a versão em inglês, nos detalhes.
export const alternativasDaHome = () => alternativas(rotaDaHome, '/');

export const alternativasDoProjeto = (id: string) =>
  alternativas((idioma) => rotaDoProjeto(idioma, id), rotaDoProjeto('en', id));
