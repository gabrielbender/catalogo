export const ptBr = {
  nomeDoSite: 'Oficina do Gabriel',
  subtitulo: 'Ferramentas e projetos que eu fiz',
  seletor: 'Idioma',
  aviso: {
    titulo: 'Oficina em construção',
    texto: 'Os primeiros projetos ainda não estão na parede. Volte mais tarde para ver.',
  },
  rodape: 'Ver o código deste site no GitHub',
  // Lido depois do nome de todo link que sai do site. O visitante vê o ícone.
  novaAba: '(abre em nova aba)',
  avisoDeContagem:
    'Este site registra visitas, cliques e o texto das buscas, sem usar cookies. As estatísticas ficam no Umami, nos Estados Unidos.',
  sobre: {
    link: 'Sobre',
    titulo: 'Oi, eu sou o Gabriel Bender',
    descricao: 'Quem é o Gabriel Bender, por que esta oficina existe e como falar com ele.',
    paragrafos: [
      'Trabalho no mercado digital desde 2004 e com UX desde 2010. Na prática, faz tempo que me pagam para perguntar “mas por quê?” até a coisa fazer sentido.',
      'Minha cabeça tem mil ideias falando ao mesmo tempo, e nenhuma delas sabe esperar a vez. Esta oficina é onde eu dou vazão a elas: ferramentas que faço para usar no dia a dia e experimentos de todo tipo.',
      'Algumas resolvem um problema de verdade. Outras são meio esquisitas e só existem porque eu precisava saber se dava certo. É o meu catálogo pessoal, e ele cresce conforme eu invento.',
      'Estou aberto a parcerias, com empresas e com qualquer projeto maluco. Estranho, bizarro, difícil de explicar para a família? Melhor ainda.',
    ],
    foto: 'Foto do Gabriel Bender',
    linkedin: 'LinkedIn',
    conversar: 'Conversar no LinkedIn',
    noRodape: 'Gabriel no LinkedIn',
  },
  linkDaRaiz: 'Ver em português',
  naoEncontrada: {
    titulo: 'Página não encontrada',
    texto: 'O endereço pode ter mudado ou estar com um erro de digitação.',
    botao: 'Ver os projetos',
  },
  acoes: { abrir: 'Abrir', baixar: 'Baixar', codigo: 'Ver o código' },
  semAcao: 'Ainda não está disponível.',
  andamento: 'Em desenvolvimento',
  // Aparece quando a ferramenta não funciona no idioma da página.
  soNoOutroIdioma: 'Disponível só em inglês',
  // Filtro e busca da home. `{total}`, `{busca}` e `{categoria}` são trocados na tela.
  controles: {
    filtro: 'Filtrar por categoria',
    todos: 'Todos',
    busca: 'Buscar projeto',
    umResultado: '1 projeto encontrado',
    variosResultados: '{total} projetos encontrados',
    semResultado: {
      titulo: 'Nenhum projeto encontrado',
      texto: 'Não achei nada com “{busca}”. Tente outra palavra ou veja todos os projetos.',
      textoNaCategoria:
        'Não achei nada com “{busca}” em {categoria}. Tente outra palavra ou veja todos os projetos.',
      botao: 'Ver todos os projetos',
    },
  },
  quadro: { funcionaEm: 'Funciona em', atualizadoEm: 'Atualizado em', feitoCom: 'Feito com' },
  idiomasNoQuadro: { 'pt-br': 'Português', en: 'Inglês' },
  video: {
    rotulo: (titulo: string) => `Assistir no YouTube: ${titulo}`,
    nota: 'O vídeo vem do YouTube e só carrega quando você aperta o play.',
  },
};

export type Textos = typeof ptBr;
