import { en } from './en';
import type { Idioma } from './idiomas';
import { ptBr, type Textos } from './pt-br';

export * from './idiomas';
export type { Textos };

export const textos: Record<Idioma, Textos> = { 'pt-br': ptBr, en };
