// A porta de entrada do visual Quadro: o resto do site só conhece o que sai daqui.
import './tokens.css';
import './estilo.css';
import type { Idioma } from '../../i18n/idiomas';
import cavalete from './desenhos/cavalete.svg';
import ferramentaQueFalta from './desenhos/ferramenta-que-falta.svg';
import ferramentas from './desenhos/ferramentas.svg';
// no-inline: pequeno assim, o Vite o embutiria no HTML de toda página.
import enderecoDoIcone from './desenhos/icone.svg?url&no-inline';
import fonte from './fontes/rubik-latin-wght-normal.woff2?url';
import previaEn from './previas/en.png';
import previaPtBr from './previas/pt-br.png';
import tokensCss from './tokens.css?raw';

export const desenhos: Record<'ferramentas' | 'ferramentaQueFalta' | 'cavalete', ImageMetadata> = {
  ferramentas,
  ferramentaQueFalta,
  cavalete,
};

/**
 * A imagem da prévia de link das páginas sem capa, 1200×630. É o único texto em
 * imagem do site, porque WhatsApp e redes só mostram imagem. Mudou o nome, o
 * subtítulo ou o visual, gere de novo.
 */
export const previas: Record<Idioma, ImageMetadata> = { 'pt-br': previaPtBr, en: previaEn };

export const fontesParaPrecarregar: string[] = [fonte];

export const icone: string = enderecoDoIcone;

export const tokens: string = tokensCss;
