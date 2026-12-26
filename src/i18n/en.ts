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
  sobre: {
    link: 'About',
    titulo: 'Hi, I’m Gabriel Bender',
    descricao: 'Who Gabriel Bender is, why this workshop exists and how to get in touch.',
    paragrafos: [
      'I’ve worked in digital since 2004 and in UX since 2010. In practice, people have been paying me for years to ask “but why?” until things make sense.',
      'My head has a thousand ideas talking at once, and not one of them will wait its turn. This workshop is where I let them out: tools I make for everyday use and experiments of all kinds.',
      'Some solve a real problem. Others are a bit odd and only exist because I had to know if they’d work. It’s my personal catalog, and it grows with every new idea.',
      'I’m open to partnerships, with companies and with any wild project. Strange, bizarre, hard to explain to your family? Even better.',
    ],
    foto: 'Photo of Gabriel Bender',
    linkedin: 'LinkedIn',
    conversar: 'Talk to me on LinkedIn',
    noRodape: 'Gabriel on LinkedIn',
  },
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
