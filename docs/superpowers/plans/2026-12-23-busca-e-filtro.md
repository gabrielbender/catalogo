# Etapa 7 – Busca e filtro

**Status:** aprovado pelo orquestrador em 23/12/2026 (ADR 0009). O React previsto no design doc dá lugar a um script próprio (ADR 0012): a razão dele era só técnica, e o que se vê na tela não muda. A troca é confirmada pelo usuário no merge.
**Base:** design doc (5.1, 5.2, 7.2, 8.4 e 8.8), ADRs 0003, 0004 e 0010, `docs/sitemap.md`.

É um PR só. Em produção nada muda por enquanto: com um projeto, nenhum dos dois controles aparece. A prévia mostra os dois.

## Decisões

**Construção**

- **Script próprio, sem React e sem pacote novo.** A grade já vem pronta no HTML, e o script só esconde e mostra cards. O React pesaria dezenas de KB para fazer o mesmo.
- **Sem controles, sem script.** Abaixo dos limites, a home não recebe controles, atributos extras nem JavaScript.
- **Limites em `src/config.ts`:** `limites = { categoriasParaFiltrar: 2, projetosParaBuscar: 8 }`. O segundo conta todos os projetos do catálogo.

**Filtro**

- Categoria em uso é a que tem algum projeto, como principal ou em `outras_categorias`.
- "Todos" vem primeiro e começa escolhido. As outras seguem a ordem do `categorias.yaml`, que o usuário controla.
- Só uma categoria por vez. Clicar na que já está escolhida não faz nada.

**Busca**

- Procura no título, no resumo e nos nomes de todas as categorias do projeto, no idioma da página. Filtra a cada letra.
- Ignora maiúsculas, acentos e a diferença entre `’` e `'`.
- Todas as palavras precisam aparecer, em qualquer ordem, inteiras ou em parte: "uteis calculadora" encontra "Calculadora de dias úteis".

**Endereço**

| Situação | O que acontece |
| --- | --- |
| Escolher uma categoria | Entrada nova no histórico: Voltar desfaz a escolha |
| Digitar na busca | Troca a entrada atual: Voltar não passa letra por letra |
| "Ver todos os projetos" | Entrada nova, sem os dois parâmetros |
| Voltar e avançar | A tela, o campo e os chips seguem o endereço |
| Abrir um projeto e voltar | O filtro e a busca continuam |
| `categoria` inexistente, ou parâmetro sem controle visível | Ignorado. O endereço só é limpo na próxima interação |
| `q` vazio ou só com espaços | Igual a não ter busca |
| Outros parâmetros e `#` | Preservados |
| Parâmetro repetido | Vale o primeiro |

- A ordem é sempre `categoria`, depois `q`. A canônica não muda.
- **Seletor de idioma:** os links levam a categoria e descartam a busca (ADR 0004).

**Acessibilidade**

- **Anúncio:** um único `role="status"`, só para leitor de tela, com o número de resultados. É escrito 500 ms depois da última mudança, para não falar a cada letra. Sem resultado, diz o título e o texto do estado vazio, que por isso não tem `aria-live` próprio. Na abertura, só anuncia se o link já vier filtrado.
- **Teclado:** botões e campo nativos, na ordem busca, filtro, grade. O foco fica onde está ao filtrar.
- **"Ver todos os projetos"** some ao ser usado, então o foco vai para o link do primeiro card. O campo de busca abriria o teclado do celular por cima dos resultados.
- **Marcação:** os controles ficam num `<search>`; os chips, num `role="group"` com nome; o rótulo da busca fica sempre visível.
- **Sem JavaScript:** a grade aparece completa, e o CSS esconde os controles com `@media (scripting: none)`. Escondê-los no HTML e mostrar por script empurraria a grade para baixo. Conferido no Chromium do Playwright.

## Referência

O [mockup da troca de visual](https://claude.ai/artifact/3e8mfqNBXLDuikfeP2Pp67), no visual Quadro, tem o catálogo cheio e a busca sem resultado funcionando. Ele define o arranjo: **a busca vem antes do filtro**, na mesma linha enquanto couber, alinhados embaixo, e os dois ficam acima da grade.

## Ordem

T1, T2 e T4 em paralelo, sem arquivos em comum. Depois a T3, que usa a T1 e a T2. Depois o fechamento.

As três primeiras dividem a worktree. Por isso, `tipos`, build e end-to-end só rodam quando T1 e T2 terminarem.

## T1. Regras, textos e limites

- **Arquivos:** `src/config.ts`, `src/content.config.ts`, `src/conteudo/filtro.ts` (novo), `src/conteudo/regras.ts`, `src/conteudo/projetos.ts`, `src/pages/[idioma]/[secao]/[id].astro`, `src/i18n/pt-br.ts`, `src/i18n/en.ts`, `testes/filtro.test.ts` (novo), `testes/regras.test.ts`.
- **`filtro.ts`** roda no build e no navegador. Não importa nada do Astro nem de `src/i18n`:
  - `type Estado = { categoria: string; busca: string }`, com `''` quando não há escolha;
  - `normalizar(texto): string`;
  - `corresponde(projeto: { categorias: string[]; texto: string }, estado): boolean`, em que `texto` já vem normalizado;
  - `lerEstado(parametros: URLSearchParams, controles: { categorias: string[]; comBusca: boolean }): Estado`, com a busca sem espaços nas pontas;
  - `enderecoCom(endereco: URL, estado): string`, com caminho, parâmetros e `#`;
  - `preencher(modelo, valores: Record<string, string>): string`, que troca `{chave}` numa passada só.
- **`regras.ts`:** `type Categoria = { id: string; nome: string }` e `controlesDaHome(projetos: { categorias: Categoria[] }[], categorias: Categoria[], limites): { categorias: Categoria[]; comBusca: boolean }`. A lista volta vazia abaixo do limite.
- **`projetos.ts`:** `ProjetoNaPagina.categorias` passa a ser `Categoria[]`, com a principal primeiro. Novo `listarCategorias(idioma): Promise<Categoria[]>`, na ordem do arquivo. A página de detalhes passa a usar `nome`.
- **`content.config.ts`:** o `id` da categoria só aceita `/^[a-z0-9-]+$/`, porque vai para o endereço e para um atributo separado por espaços.
- **Textos:** chave `controles`, com a tabela do fim. Os modelos usam `{total}`, `{busca}` e `{categoria}`.
- **Testes antes do código:**
  - `normalizar`: acentos, cedilha, maiúsculas e os dois apóstrofos;
  - `corresponde`: sem escolha; só categoria; só busca; as duas; palavras fora de ordem; uma palavra que falta; categoria secundária;
  - `lerEstado`: os dois parâmetros; categoria inexistente; categoria com maiúscula (inválida); `q` só com espaços; `q` sem busca visível; categoria sem filtro visível; repetido;
  - `enderecoCom`: ordem, remoção, outros parâmetros e `#` preservados, acento e `&` no texto;
  - `preencher`: valores com `$&` e com `{categoria}` saem como foram digitados;
  - `controlesDaHome`: 1 e 2 categorias; 7 e 8 projetos; **nenhum dos dois controles**; categoria só como secundária; categoria sem projeto fica fora; ordem do arquivo.
- **Pronto quando:** cada teste foi visto falhando e passa, e `pnpm tipos` passa.

## T2. Mais projetos de exemplo

- **Arquivos:** cinco pastas novas em `testes/exemplos/projetos/`. Com as três atuais, são 8 exemplos, então a busca aparece na prévia sem depender dos projetos reais.

| Pasta | Título PT | Título EN | Categoria | `atualizado_em` |
| --- | --- | --- | --- | --- |
| `exemplo-calendario` | Exemplo: calendário de férias | Example: vacation calendar | utilidades | 2026-08-20 |
| `exemplo-jogo-da-memoria` | Exemplo: jogo da memória | Example: memory game | jogos | 2026-08-10 |
| `exemplo-lista-de-compras` | Exemplo: lista de compras | Example: shopping list | utilidades | 2026-07-20 |
| `exemplo-palavras-cruzadas` | Exemplo: palavras cruzadas | Example: crossword puzzle | jogos | 2026-07-10 |
| `exemplo-cronometro` | Exemplo: cronômetro de cozinha | Example: kitchen timer | utilidades | 2026-06-20 |

- Todos `pronto`, `abrir: https://example.com/`, idiomas `[pt-br, en]`, capa `../../../../src/amostras/capa.png` e um parágrafo de corpo, como nos atuais.
- Nos textos, não repita o título de outro exemplo nem use nomes de idioma, para não confundir os testes que procuram por nome.
- **Pronto quando:** `pnpm build:exemplos` passa, os testes end-to-end atuais continuam passando e `pnpm build` não deixa `exemplo-` no `dist`.

## T3. Controles na home e no design system

- **Depende de:** T1 e T2.
- **Arquivos:** `src/components/` (`Filtro`, `Busca`, `SemResultado` e `Controles`, novos; `CardDeProjeto`), `src/pages/[idioma]/index.astro`, `src/pages/design-system.astro`, `src/visual/quadro/estilo.css`, `testes/e2e/busca-e-filtro.spec.ts` (novo), `testes/e2e/design-system.spec.ts` (se preciso).
- **Interfaces:**
  - `Filtro { idioma; categorias: Categoria[] }`: chips com `data-categoria`, vazio em "Todos";
  - `Busca { idioma }`: `input type="search"` com `autocomplete="off"`, para o navegador não repor um texto antigo ao voltar;
  - `SemResultado { idioma; texto?: string; hidden?: boolean }`: o `.vazio`, com os modelos de texto em atributos `data-`;
  - `Controles { idioma; categorias; comBusca }`: `<search class="controles">` com `Busca`, `Filtro`, o status e o `<script>`;
  - `CardDeProjeto` ganha `filtro?: { categorias: string[]; texto: string }`, que vira `data-categorias` e `data-texto`.
- **Home:** `Controles`, grade, `SemResultado` escondido. Os três usos novos só entram se houver algum controle. Sem resultado, a grade também fica escondida.
- **Script:** usa só as funções de `filtro.ts`. Escreve sempre com `textContent`. Muda o endereço por último, porque o Safari limita a frequência dessas trocas e um erro ali não pode impedir o filtro.
- **CSS:**
  - na camada `estrutura`: `[hidden] { display: none !important }`, porque o `display: flex` do card venceria o atributo; `.controles` escondido em `scripting: none`; `.so-leitor`, invisível na tela e fora do fluxo;
  - na camada `visual`: `.controles` em linha que quebra, com vão `--espaco-card`, alinhado embaixo; a busca cresce até `--medida-busca`, e os chips descem quando não cabem.
- **Design system:** as amostras normais de chip, busca e estado vazio passam a usar os componentes. As de texto longo e de foco continuam em HTML. `Controles` não entra, porque o script dele mexe no endereço.
- **Testes antes do código.** Procure cards pelo nome, sem totais fixos, porque projetos reais vão entrar:
  - os chips aparecem na ordem certa, com "Todos" escolhido, nos dois idiomas;
  - filtrar por Jogos mostra também a "ferramenta em inglês", que tem Jogos como secundária, e esconde a calculadora;
  - "calendario", "CALENDÁRIO" e "ferias calendário" acham o calendário; "jogos" acha pelo nome da categoria;
  - filtro e busca juntos; link direto com os dois; os valores inválidos da tabela;
  - Voltar e Avançar entre categorias; digitar não cria entradas; ir a um projeto e voltar mantém tudo;
  - o seletor de idioma leva a categoria e não leva a busca;
  - o status mostra o mesmo número de cards visíveis, o singular ("exemplo cronometro") e o texto do estado vazio;
  - estado vazio com e sem categoria; o botão limpa tudo e leva o foco ao primeiro card;
  - `<b>x</b>` e `$&` na busca aparecem como texto;
  - tudo só com o teclado;
  - sem JavaScript: grade completa, controles e estado vazio invisíveis, mesmo com `?categoria=jogos`;
  - só filtro e só busca: retire um deles do HTML com `page.route`, como já faz o `inicio.spec.ts`, e confira que o parâmetro dele é ignorado;
  - axe com filtro ativo e no estado vazio; sem rolagem lateral em 320px, inclusive com uma palavra de 80 letras na busca.
- **Pronto quando:** `pnpm verificar` passa e as telas em 1280px e 390px batem com os mockups.

## T4. Documentos

- **ADR 0012 – Busca e filtro sem React:** a troca, o porquê, as regras de endereço e de busca, e a alternativa descartada (ilha React).
- **Design doc:** seções 4, 8.1 e 10 (sem ilha React, com link para o ADR 0012); 5.2 (palavras em qualquer ordem, histórico); 5.1 (o exemplo de nome próprio passa a ser `plimbo`); 6.4 (Plimbo, `id` `plimbo`, Alpha sem prazo, `em_desenvolvimento`, no lugar de "pretende terminá-lo antes de lançar o site"); 11 (saem o `id` do emulador e a dúvida sobre como fazer a busca).
- **`docs/sitemap.md`:** `emulador` vira `plimbo` no diagrama e nas rotas, sem "provisório". A seção 6 fica sem pendências. Atualize a data do status.
- **ADRs 0004 e 0005:** uma nota curta nas consequências, "Definido em 23/12/2026: `plimbo`", sem reescrever o resto.
- **Plano de implementação:**
  - etapa 7 concluída, com link para este plano;
  - sai a pendência do `id`;
  - o arquivo do Plimbo precisa estar num lugar público quando a Alpha sair;
  - na etapa 8, conferir se o Umami registra cada mudança de endereço: o texto buscado não pode ir para lá.
- **`CLAUDE.md`, só a seção "Estado do projeto":** etapas 1 a 7 concluídas; a próxima é a 8, analytics, que depende de o usuário criar a conta no Umami. Sai a frase sobre a aprovação das etapas 6 e 7.
- **Pronto quando:** `pnpm formato` passa, e uma busca por "emulador" e "React" só encontra histórico ou descrição do projeto.

## Fechamento

1. `pnpm verificar` e `pnpm lighthouse`.
2. Lighthouse também com os controles na tela: `pnpm build:exemplos && pnpm exec lhci autorun`. Valem as mesmas notas mínimas.
3. `pnpm build` por último. As homes do `dist` não podem ter `controles`, `vazio` nem `exemplo-`. Essa conferência é manual: um teste fixo quebraria quando o Plimbo entrar e o filtro aparecer de verdade.
4. Revisão do orquestrador, PR com a auditoria de textos e aviso de que a prévia mostra exemplos que não vão para o ar. Vincule o PR à worktree.
5. Depois do merge, a sessão principal espelha no artefato do design system os componentes e a regra nova do anúncio.

## Textos e auditoria de UX writing

| Uso | PT-BR | EN | Auditoria |
| --- | --- | --- | --- |
| Nome do grupo de chips (leitor de tela) | Filtrar por categoria | Filter by category | Diz a ação e o critério. Já estava no design system |
| Primeiro chip | Todos | All | Curto, e o nome do grupo dá o contexto |
| Rótulo da busca | Buscar projeto | Search projects | O inglês usa plural, que é o natural. Já estava no design system |
| Um resultado (leitor de tela) | 1 projeto encontrado | 1 project found | Singular próprio, sem "projeto(s)" |
| Vários resultados (leitor de tela) | {total} projetos encontrados | {total} projects found | O número vem primeiro, que é o que importa ouvir |
| Título sem resultado | Nenhum projeto encontrado | No projects found | Mesma construção do anúncio. Direto, sem culpar a pessoa |
| Texto, só busca | Não achei nada com “{busca}”. Tente outra palavra ou veja todos os projetos. | I couldn’t find anything for “{busca}”. Try another word or see all projects. | Repete o que foi buscado e dá duas saídas. Primeira pessoa, a voz do site |
| Texto, busca e categoria | Não achei nada com “{busca}” em {categoria}. Tente outra palavra ou veja todos os projetos. | I couldn’t find anything for “{busca}” in {categoria}. Try another word or see all projects. | Mostra que a categoria também limita o resultado |
| Botão | Ver todos os projetos | See all projects | Começa com verbo, repete as palavras do texto e segue o "Ver os projetos" da 404 |

Não há texto para "categoria sem projetos": o filtro só mostra categorias em uso, então isso não acontece.
