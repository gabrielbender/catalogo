import type { Textos } from './pt-br';

export const en: Textos = {
  nomeDoSite: 'Gabriel’s Workshop',
  subtitulo: 'Tools and projects I’ve made',
  seletor: 'Language',
  aviso: {
    titulo: 'Workshop under construction',
    texto: 'The first projects aren’t on the wall yet. Come back later to see them.',
  },
  rodape: 'See this site’s code on GitHub',
  novaAba: '(opens in a new tab)',
  avisoDeContagem:
    'This site records visits, clicks and search text, without using cookies. The statistics are stored by Umami, in the United States.',
  linkDaRaiz: 'View in English',
  naoEncontrada: {
    titulo: 'Page not found',
    texto: 'The address may have changed or have a typo.',
    botao: 'See the projects',
  },
  acoes: { abrir: 'Open', baixar: 'Download', codigo: 'See the code' },
  semAcao: 'Not available yet.',
  andamento: 'In development',
  soNoOutroIdioma: 'Only in Portuguese',
  controles: {
    filtro: 'Filter by category',
    todos: 'All',
    busca: 'Search projects',
    umResultado: '1 project found',
    variosResultados: '{total} projects found',
    semResultado: {
      titulo: 'No projects found',
      texto: 'I couldn’t find anything for “{busca}”. Try another word or see all projects.',
      textoNaCategoria:
        'I couldn’t find anything for “{busca}” in {categoria}. Try another word or see all projects.',
      botao: 'See all projects',
    },
  },
  quadro: { funcionaEm: 'Works in', atualizadoEm: 'Updated on', feitoCom: 'Made with' },
  idiomasNoQuadro: { 'pt-br': 'Portuguese', en: 'English' },
  video: {
    rotulo: (titulo) => `Watch on YouTube: ${titulo}`,
    nota: 'The video comes from YouTube and only loads when you press play.',
  },
};
