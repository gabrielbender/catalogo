export const ptBr = {
  nomeDoSite: 'Oficina do Gabriel',
  subtitulo: 'Ferramentas e projetos que eu fiz',
  seletor: 'Idioma',
  aviso: {
    titulo: 'Oficina em construção',
    texto: 'Os primeiros projetos ainda não estão na parede. Volte mais tarde para ver.',
  },
  rodape: 'Ver o código deste site no GitHub',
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
  quadro: { funcionaEm: 'Funciona em', atualizadoEm: 'Atualizado em', feitoCom: 'Feito com' },
  idiomasNoQuadro: { 'pt-br': 'Português', en: 'Inglês' },
  video: {
    rotulo: (titulo: string) => `Assistir no YouTube: ${titulo}`,
    nota: 'O vídeo vem do YouTube e só carrega quando você aperta o play.',
  },
};

export type Textos = typeof ptBr;
