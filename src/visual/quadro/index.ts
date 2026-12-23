// A porta de entrada do visual Quadro: o resto do site só conhece o que sai daqui.
import './tokens.css';
import './estilo.css';
import cavalete from './desenhos/cavalete.svg';
import ferramentaQueFalta from './desenhos/ferramenta-que-falta.svg';
import ferramentas from './desenhos/ferramentas.svg';
// no-inline: pequeno assim, o Vite o embutiria no HTML de toda página.
import enderecoDoIcone from './desenhos/icone.svg?url&no-inline';
import fonte from './fontes/rubik-latin-wght-normal.woff2?url';
import tokensCss from './tokens.css?raw';

export const desenhos: Record<'ferramentas' | 'ferramentaQueFalta' | 'cavalete', ImageMetadata> = {
  ferramentas,
  ferramentaQueFalta,
  cavalete,
};

export const fontesParaPrecarregar: string[] = [fonte];

export const icone: string = enderecoDoIcone;

export const tokens: string = tokensCss;
