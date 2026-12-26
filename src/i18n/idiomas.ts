export const idiomas = ['pt-br', 'en'] as const;

export type Idioma = (typeof idiomas)[number];

/** Valor de `lang` e de `hreflang`. */
export const codigoHtml: Record<Idioma, string> = { 'pt-br': 'pt-BR', en: 'en' };

/** Nome de cada idioma nele mesmo, para o seletor. */
export const nomeDoIdioma: Record<Idioma, string> = { 'pt-br': 'Português', en: 'English' };

/** O que o seletor mostra no celular, onde o nome não cabe. */
export const siglaDoIdioma: Record<Idioma, string> = { 'pt-br': 'PT', en: 'EN' };
