# Oficina do Gabriel – design doc

**Status:** aprovado pelo usuário em 09/12/2026. A seção 7.2 (design system) e as menções a ela foram acrescentadas e aprovadas em 21/12/2026. No mesmo dia, o documento foi atualizado com as decisões da etapa 1: a direção visual ([ADR 0002](../../decisoes/0002-direcao-visual-quadro.md)), o visual trocável ([ADR 0003](../../decisoes/0003-visual-trocavel.md)) e os pontos que o mapa do site revelou ([ADR 0004](../../decisoes/0004-navegacao-e-buscadores.md)). Em 22/12/2026, a etapa 3 conferiu as versões e as travas (8.3, 8.4 e 8.7, [ADR 0007](../../decisoes/0007-fundacao.md)).
**Data:** 09/12/2026.
**Origem:** consolida a entrevista de descoberta (`docs/descoberta/2026-12-04-entrevista-setup.md`). Quando este documento for aprovado, aquele arquivo fica congelado como registro histórico, e as decisões novas passam a ser ADRs em `docs/decisoes/`.

**Como ler:** o que está escrito sem marcação foi decidido pelo usuário na entrevista. O que está marcado como **(decisão do Claude)** preenche uma lacuna que a entrevista não cobriu. O usuário pode trocar qualquer uma delas ao revisar. **(conferir na configuração)** marca uma premissa que precisa ser checada na documentação oficial na hora de implementar.

---

## 1. O que é e por quê

Um site que reúne os projetos do Gabriel num lugar só: ferramentas pequenas (ex.: uma calculadora de dias úteis em HTML/CSS/JS), projetos maiores (ex.: um emulador de videogames retrô em Rust) e projetos que vivem em outros lugares (CodePen, loja de apps, YouTube). Cada projeto tem uma página de apresentação para leigos e um botão para abrir ou baixar.

**Nome:** **Oficina do Gabriel** (PT-BR) / **Gabriel's Workshop** (EN), sempre com o subtítulo "Ferramentas e projetos que eu fiz" / "Tools and projects I've made".

**Para quem:**

1. Pessoas a quem o Gabriel mostra o que está fazendo e o que já fez (portfólio).
2. O próprio Gabriel, que quer achar as ferramentas sempre no mesmo lugar.
3. Colegas que recebem o link direto de uma ferramenta útil.
4. Pessoas que chegam pelo Google procurando uma solução.

**Sucesso:** não há métrica nem objetivo comercial. É um catálogo bem organizado, de uso esporádico, que funciona bem com poucos projetos e continua funcionando com muitos.

## 2. Objetivos, não objetivos e antiobjetivos

**Objetivos**

- Cadastrar um projeto criando arquivos no repositório, sem painel nem banco de dados.
- Cada projeto com uma URL estável, que um colega pode receber e o Google pode indexar.
- Site bilíngue (PT-BR e EN), com todo projeto aparecendo nos dois idiomas.
- Interface fácil para o público geral: abrir ou baixar com um clique na página do projeto, sem jargão de programador.
- Trocar o visual inteiro sem mexer no conteúdo nem na estrutura (7.3).
- Aprender, no caminho, os fluxos de git, PR, CI e deploy. Este é um objetivo explícito do projeto.

**Não objetivos**

- Não é um GitHub para programadores. O código-fonte não é o foco da página.
- O catálogo não hospeda, não constrói e não incorpora os projetos. Ele aponta para eles.
- Não lista projetos de terceiros recomendados. Se um dia fizer sentido, vira uma seção separada.
- Não tem painel administrativo, login, comentários nem conta de usuário.

**Antiobjetivos (falharia mesmo funcionando)**

- Parecer um site vazio ou abandonado por ter só dois projetos.
- Rastrear o visitante com cookies ou carregar rastreadores de terceiros sem consentimento.
- Gerar custo mensal.
- Ficar preso à hospedagem: o site precisa poder mudar de provedor sem reescrita.
- Amarrar os projetos às regras do catálogo. As regras deste repositório valem para o site, inclusive as páginas de detalhes, e não para os projetos que ele lista.

## 3. Restrições

- **Custo zero** no MVP. Só um domínio próprio seria aceitável, mais tarde, e depois de discutir.
- **Sem cookies.** O analytics não usa cookies, para dispensar o banner de consentimento da LGPD.
- **Nenhum texto fixo no código.** Toda string de interface vem dos arquivos de tradução.
- **Tudo o que importa fica no repositório** (regras, scripts, versões, configuração do Claude), para funcionar em qualquer máquina e em qualquer ferramenta.
- **Repositório público**, na conta GitHub do usuário, porque também funciona como portfólio.
- **Ambiente:** Windows, Orca IDE com Claude Code, uma tarefa = uma branch = um worktree.

## 4. Abordagens consideradas

As principais escolhas de arquitetura, com o que foi descartado e por quê. Os detalhes estão na tabela de decisões da entrevista.

| Escolha | Escolhido | Descartado | Por quê |
| --- | --- | --- | --- |
| Papel do site | Índice com página de detalhes por projeto, botões que apontam para fora | Incorporar as ferramentas no site | Cada projeto continua onde vive e com as próprias regras. O build do catálogo não depende do código de ninguém |
| Repositórios | Um para o catálogo, um por projeto | Monorepo | Misturar Rust e site complica o build e o CI sem ganho |
| Tecnologia | Astro, saída estática, script próprio só na busca e no filtro ([ADR 0012](../../decisoes/0012-busca-e-filtro-sem-react.md)) | Next.js; SPA com Vite | O Astro tem i18n, coleções de conteúdo e SEO prontos. O Next.js é pesado demais para o caso, e uma SPA é ruim para o SEO |
| Conteúdo | Arquivos MDX e YAML no repositório, validados no build | Painel administrativo; CMS | O painel exigiria servidor, banco, login e custo |
| Hospedagem do site | Cloudflare, plano gratuito (provisória) | GitHub Pages; Netlify; Vercel como segunda opção | Prévia por PR, banda sem limite, subdomínio gratuito. O GitHub Pages não tem prévia por PR |
| Hospedagem das ferramentas | Cada projeto decide. As que estão no GitHub ficam no GitHub Pages do próprio repositório | Cloudflare por ferramenta; ferramentas dentro do site | Atualizar a ferramenta no próprio repositório, sem outro serviço no caminho |
| Analytics | Umami Cloud gratuito, sem cookies, só no site | GA4 | Custo zero e LGPD sem banner |
| Lint e formatação | Prettier + ESLint | Biome | Suporte maduro a `.astro` e regras de acessibilidade |
| Atualização de dependências | Dependabot | Renovate; atualização manual | Padrão do GitHub, sem app de terceiros com acesso ao código |
| Design system | No repositório (oficial) e espelhado num artefato Design System do claude.ai | Só no claude.ai; só no repositório | O usuário quer ver o recurso do claude.ai sem tirar do repositório o que importa |
| Tema | Só claro no MVP, com tokens em duas camadas prontos para o escuro | Claro e escuro desde o início | Simplicidade agora; o tema escuro vem depois como exercício, sem retrabalho |
| Direção visual | Painel, no layout Quadro | Manual; Gavetas; os layouts Parede e Bancada | A metáfora da oficina é o que o usuário mais gostou, e o Quadro é mais organizado que a Parede |
| Onde fica o visual | Numa pasta só, trocável por inteiro | Estilo dentro de cada componente; só variáveis de cor e espaçamento | O usuário quer poder mudar tudo de repente, inclusive para uma interface desenhada à mão. Variáveis mudam a aparência, mas não o layout |

## 5. Como o site funciona

### 5.1 Páginas e rotas

O site tem dois idiomas, cada um com o seu prefixo. Os dois têm exatamente as mesmas páginas.

| Página | PT-BR | EN |
| --- | --- | --- |
| Catálogo (home) | `/pt-br/` | `/en/` |
| Detalhes de um projeto | `/pt-br/projetos/<id>/` | `/en/projects/<id>/` |
| Sobre | `/pt-br/sobre/` | `/en/about/` |
| Página não encontrada | `/404.html`, uma página só, nos dois idiomas | (a mesma) |
| Raiz | `/`, escolhe o idioma | (a mesma) |

O [mapa do site](../../sitemap.md) mostra como as páginas se ligam e o que há em cada uma.

- **A página 404 é uma só, com o texto nos dois idiomas e links para as duas homes** **(decisão do Claude)**. Motivo: uma 404 por idioma depende de regras da hospedagem, e o site não deve depender delas.

- **O `<id>` do projeto é o mesmo nos dois idiomas** e nunca muda depois de publicado. Ele é a URL estável. **(decisão do Claude.)** Motivo: o seletor de idioma só troca o prefixo, e um `id` único facilita os links entre idiomas e o analytics. O custo é que o endereço em inglês terá um `id` em português, ou o contrário. Para evitar isso, escolha `id`s neutros (ex.: `calculadora-dias-uteis` funciona bem nos dois; um nome próprio como `pippo` também).
- **O segmento `projetos`/`projects` é traduzido** **(decisão do Claude)**, porque faz parte da página e não da identidade do projeto.
- **A raiz `/`** é uma página estática mínima: um script curto lê o idioma do navegador e redireciona para `/pt-br/` ou `/en/`. Sem JavaScript, a página mostra dois links. **(decisão do Claude.)** Motivo: não depende de regra de redirecionamento da hospedagem, então continua funcionando se o provedor mudar. Qualquer variante de português vai para `/pt-br/`, e os outros idiomas vão para `/en/`. O redirecionamento substitui a raiz no histórico, para o botão Voltar não prender a pessoa. O site não guarda a escolha de idioma. O redirecionamento repassa os parâmetros do endereço e o site de origem, para a contagem de visitas ([ADR 0013](../../decisoes/0013-contagem-de-visitas.md)).
- **Cabeçalho** nas homes, nas páginas de detalhes e no Sobre, com o link **Sobre** e, fora das homes, o nome do site levando à home do idioma atual. É o caminho para o resto do catálogo de quem chega direto a um projeto.
- **Seletor de idioma** nas homes, nas páginas de detalhes e no Sobre, levando para a mesma página no outro idioma. Em telas estreitas, mostra "PT" e "EN". Ao trocar de idioma numa home filtrada, a categoria continua e o texto da busca é descartado. A raiz e a 404 têm links para as duas homes, e a página do design system não tem seletor.
- **Rodapé** nas homes, nas páginas de detalhes e no Sobre, com o aviso da contagem de visitas e os links para o LinkedIn do Gabriel e para o repositório do catálogo no GitHub ([ADR 0013](../../decisoes/0013-contagem-de-visitas.md)).
- **Página Sobre**, com quem fez a oficina, uma foto e o contato só pelo LinkedIn ([ADR 0014](../../decisoes/0014-pagina-sobre.md)). Tinha ficado fora do MVP em 09/12/2026 e voltou por decisão do usuário em 25/12/2026.

### 5.2 Catálogo (home)

- Cabeçalho com o nome e o subtítulo. A grade não tem título próprio: "Coisas que eu fiz" foi descartada porque repete o subtítulo.
- **Grade de cards** (opção A dos mockups). Cada card mostra: imagem de capa, título, resumo curto, selo da categoria principal, selo "em desenvolvimento" quando for o caso e a etiqueta de idioma quando a ferramenta não funciona no idioma da página (ex.: "Disponível só em português"). O card leva à página de detalhes. Os selos são só texto, não links.
- **Ordem dos cards:** do mais recente para o mais antigo, pelo campo `atualizado_em` da ficha **(decisão do Claude)**. Um campo opcional `destaque` coloca projetos no topo. Motivo: com poucos projetos, mostra primeiro o trabalho em curso, sem obrigar a manter uma ordem manual.
- **Filtro por categoria:** mostra só as categorias que têm projetos e só aparece quando há pelo menos 2 categorias em uso. Um projeto aparece no filtro da categoria principal e no de cada uma das outras categorias dele.
- **Busca:** só aparece a partir de 8 projetos (número configurável). Busca no título, no resumo e nos nomes das categorias, no idioma da página, sem diferenciar maiúsculas nem acentos ("calendario" encontra "calendário") **(decisão do Claude)**. Todas as palavras precisam aparecer, em qualquer ordem ([ADR 0012](../../decisoes/0012-busca-e-filtro-sem-react.md)).
- **Filtro e busca juntos:** os dois se combinam. A categoria escolhida e o texto buscado ficam na URL (`?categoria=<id>&q=<texto>`), para que um link filtrado possa ser compartilhado **(decisão do Claude)**. No histórico, escolher uma categoria cria uma entrada nova, e digitar na busca troca a atual ([ADR 0012](../../decisoes/0012-busca-e-filtro-sem-react.md)). Quando nenhum projeto corresponde, a página mostra um estado vazio com um botão para limpar o filtro. Uma categoria que não existe, ou um parâmetro cujo controle não está visível, é ignorado, e a grade aparece completa.
- **Sem nenhum projeto** (só acontece antes do lançamento), a home mostra uma frase curta de "em construção".
- **Sem JavaScript**, a grade aparece completa; só o filtro e a busca deixam de funcionar.
- Os limites (2 categorias, 8 projetos) ficam num arquivo de configuração do site.

### 5.3 Página de detalhes

- Estilo README para leigos: o que é, o que faz, para quem serve, prints e, quando houver, vídeo.
- Botão principal **Abrir** (ferramenta web, site externo) e/ou **Baixar** (release do GitHub ou loja). O visitante vê só o botão, sem precisar entender o que é uma release. Um projeto em desenvolvimento que ainda não tem o que abrir nem baixar mostra "Ainda não está disponível." no lugar do botão ([ADR 0005](../../decisoes/0005-projeto-ainda-indisponivel.md)).
- Selos de categoria e de "em desenvolvimento". O selo de idioma só aparece quando a ferramenta não funciona no idioma da página. O quadro de informações lista todos.
- Créditos dos colaboradores, quando o projeto foi feito em conjunto.
- Link secundário para o código-fonte, quando o projeto for aberto **(decisão do Claude)**. Fica discreto, porque o público principal não é programador, mas é útil para quem vê o site como portfólio.
- Todo link que tira a pessoa do site, nesta e nas outras páginas, abre em nova aba, leva um ícone e avisa o leitor de tela. Baixar e o vídeo tocado na página não (issue #21).
- A profundidade varia: algumas páginas são de um parágrafo, outras longas, com fotos e vídeos. O MDX permite os dois casos.
- Sempre existe nos dois idiomas, mesmo quando a ferramenta funciona em um só.

### 5.4 Fotos e vídeos

- **Fotos** ficam no repositório, junto da ficha do projeto, e são otimizadas pelo Astro no build (tamanhos responsivos e formatos modernos). Toda imagem tem texto alternativo nos dois idiomas.
- **Vídeos com som** ficam no YouTube. A página mostra uma fachada: uma miniatura com botão de play. O player, via `youtube-nocookie.com`, só carrega depois do clique. A miniatura fica no repositório, para a página não contatar o YouTube antes do clique, e é um link comum para o vídeo, que funciona sem JavaScript.
- **Clipes curtos sem som** podem ficar no repositório como MP4/WebM de poucos MB, no lugar de GIF.
- **Ilustrações que explicam o projeto** são conteúdo: ficam na pasta do projeto e continuam lá quando o visual do site muda. Os desenhos da interface ficam na pasta do visual (7.3).

## 6. Conteúdo

### 6.1 Ficha de um projeto

Cadastrar um projeto é criar uma pasta. **(decisão do Claude, sobre a organização dos arquivos.)**

```
src/content/projetos/
  calculadora-dias-uteis/
    projeto.yaml     ← dados comuns aos dois idiomas
    pt-br.mdx        ← texto em português
    en.mdx           ← texto em inglês
    capa.png         ← imagens do projeto
    tela-1.png
```

Motivo: os dados que não dependem de idioma (links, categoria, status) ficam num lugar só e não se desencontram entre as duas versões. O build falha se faltar um dos dois idiomas.

**`projeto.yaml`** (o `id` é o nome da pasta):

| Campo | Obrigatório | O que é |
| --- | --- | --- |
| `categoria` | sim | `id` da categoria principal. Define o selo do card |
| `outras_categorias` | não | lista de `id`s; o filtro também encontra o projeto por elas |
| `status` | sim | `pronto` ou `em_desenvolvimento` |
| `abrir` | um dos dois, se `pronto` | URL para usar o projeto (ferramenta web, site externo) |
| `baixar` | um dos dois, se `pronto` | URL do download, que baixa o arquivo direto. Para releases do GitHub, o endereço `.../releases/latest/download/<arquivo>`, que não muda a cada versão se o arquivo mantiver o nome |
| `codigo` | não | URL do código-fonte |
| `idiomas` | sim | idiomas em que o projeto funciona: `[pt-br]`, `[en]` ou `[pt-br, en]` |
| `colaboradores` | não | lista de `{ nome, url? }` |
| `capa` | sim | imagem do projeto que serve em qualquer visual (7.3) |
| `video` | não | `id` do vídeo no YouTube |
| `video_miniatura` | com `video` | imagem da fachada do vídeo |
| `atualizado_em` | sim | data, usada na ordem dos cards |
| `destaque` | não | `true` coloca o projeto no topo |

**`pt-br.mdx` / `en.mdx`:** no topo, `titulo`, `resumo` (o texto do card, curto) e `descricao` (a descrição para o Google e para a prévia de links). Depois, o corpo da página.

O nome e o formato exato dos campos podem mudar na implementação. O que não muda é que tudo é validado por um schema das coleções de conteúdo do Astro: campo obrigatório faltando, URL inválida, idioma faltando ou categoria inexistente fazem o build falhar com uma mensagem clara.

### 6.2 Categorias

Ficam num arquivo só, `src/content/categorias.yaml`:

```yaml
- id: utilidades          # fixo; usado no link e nas fichas
  nome:
    pt-br: Utilidades
    en: Utilities
```

- O usuário cria, renomeia e exclui categorias quando quiser. Renomear muda só o `nome`; o `id` e os links continuam.
- Excluir uma categoria ainda usada por algum projeto faz o build falhar, com um aviso dizendo qual projeto a usa.
- Categorias sem projeto não aparecem no site, então dá para criá-las com antecedência.
- A ordem do arquivo é a ordem dos filtros na home. O `id` só aceita letras minúsculas sem acento, números e hífen.
- As categorias não guardam cor. Se um visual quiser uma cor por categoria, ela fica na pasta dele **(decisão do Claude)**. O Quadro não usa cor por categoria.

### 6.3 Textos da interface

- Toda string de interface fica em arquivos de tradução, um por idioma (ex.: `src/i18n/pt-br.ts` e `en.ts`).
- O arquivo em inglês é tipado a partir do português: uma chave faltando num dos idiomas é erro de TypeScript **(decisão do Claude)**.
- **Tom de voz:** amigável, acessível e bem-humorado sem ser bobo. Nada burocrático, nada exageradamente lúdico, nada ambíguo. Quando houver conflito, clareza, concisão, consistência e utilidade vencem o humor.
- Todo texto novo do site passa pela auditoria de UX writing (skill `auditoria-ux-writing`).

### 6.4 Primeiros projetos

| Projeto | Categoria | Status | Botão |
| --- | --- | --- | --- |
| Calculadora de dias úteis | Utilidades | pronto | Abrir (GitHub Pages do repositório dela) |
| Pippo, emulador de videogames retrô (Rust) | Jogos / Games | em desenvolvimento | Baixar, com link direto para o arquivo |

O Pippo entra no catálogo como "em desenvolvimento" (`status: em_desenvolvimento`), mesmo antes de haver algo para baixar ([ADR 0005](../../decisoes/0005-projeto-ainda-indisponivel.md)). A primeira versão pública será uma Alpha, sem prazo. O download começa por um sistema operacional. O campo `baixar` só passa a aceitar mais de um arquivo quando o segundo sistema existir. O nome e o `id`, `pippo`, foram decididos pelo usuário em 27/12/2026, no lugar de um nome que já tinha dono ([ADR 0015](../../decisoes/0015-emulador-pippo.md)). Os textos das duas páginas de detalhes são escritos com a skill `novo-projeto`: o Claude faz 2 ou 3 perguntas sobre o porquê do projeto, escreve o rascunho a partir delas, do README e do código, e o usuário revisa no PR.

## 7. Identidade visual e design system

### 7.1 Identidade visual

**Escolha do usuário em 21/12/2026: direção Painel, layout Quadro** ([ADR 0002](../../decisoes/0002-direcao-visual-quadro.md)). O site é uma parede de ferramentas amarela com furos. No topo, o nome do site fica ao lado de ferramentas penduradas, com a sombra pintada na parede. Cada projeto é um card branco pendurado num gancho, com capa, título, resumo e selos, numa grade alinhada.

- **Capas:** a capa fica numa moldura dentro do card. Ela é um print aproximado da parte que importa ou uma ilustração. O print da tela inteira fica ilegível no card, então vai só na página do projeto.
- **Página 404:** a fileira de ferramentas penduradas com uma faltando, só com a sombra pintada no lugar.
- **Home sem projetos:** um card de aviso com um cavalete de obra. Só existe antes do lançamento, então não merece mais trabalho do que isso.
- **Mockups:** [direções visuais](https://claude.ai/artifact/CxPJLRYCCdaguCyosGbiho) e [troca de visual](https://claude.ai/artifact/3e8mfqNBXLDuikfeP2Pp67), privados na conta do usuário.
- **Desenhados no Quadro:** home, catálogo cheio, página de detalhes, um projeto só, busca sem resultado, celular, 404, rodapé, home sem projetos e capa com print de verdade.
- A direção escolhida vira o design system (7.2).
- **Fontes servidas pelo próprio site**, sem o CDN do Google Fonts **(decisão do Claude)**. Motivo: coerente com a decisão de não carregar terceiros sem consentimento, e melhor para a performance.
- A meta de acessibilidade é WCAG 2.1 AA. Contraste e foco visível entram já nas direções.

### 7.2 Design system

Pedido do usuário em 21/12/2026: um design system simples, mesmo num projeto pequeno, também para aprender como ele funciona com o Claude.

**Onde mora (decisão do usuário, opção C):** nos dois lugares, com o **repositório como versão oficial**.

- **Na rodada visual (etapa 1)**, ainda sem código, o design system nasce no claude.ai, num artefato do tipo Design System, a partir da direção escolhida: [Oficina do Gabriel](https://claude.ai/artifact/4a54CV9v2ZAgvfo6hJMQkK), privado na conta do usuário. Os mockups seguintes se baseiam nele.
- **Na etapa das páginas (etapa 6)**, os tokens e os componentes passam para o repositório, que vira a versão oficial.
- **Daí em diante, o artefato é um espelho:** o Claude o atualiza a partir dos arquivos do repositório em todo PR que mexer nos tokens ou nos componentes. Nunca o contrário. Uma mudança feita direto no artefato não vale até virar PR.
- Descartados: só no claude.ai (A), porque ficaria fora do repositório e se desencontraria do código; só no repositório (B), porque o usuário não veria o recurso do claude.ai.

**Tokens** (escopo e formato: decisão do Claude, aceita pelo usuário):

- Ficam num arquivo só de variáveis CSS, `tokens.css`, na pasta do visual (`src/visual/quadro/`), sem ferramenta extra para gerar os tokens.
- **Duas camadas.** Os **primitivos** guardam os valores crus (ex.: `--azul-600`, `--espaco-4`). Os **semânticos** dizem para que serve cada um (ex.: `--cor-texto`, `--cor-fundo`, `--cor-acao`, `--espaco-card`).
- Incluem: cores, tipografia (famílias, escala de tamanhos, pesos, alturas de linha), espaçamento, raios, sombras e pontos de quebra de tela.

**Componentes:** botão (principal e secundário), card de projeto, selo (categoria, "em desenvolvimento", idioma), chip de filtro, campo de busca, cabeçalho, cartão do Sobre, rodapé, seletor de idioma, fachada de vídeo, quadro de informações, aviso e estado vazio. São exatamente os que o site usa, nada a mais. Componentes novos entram quando o site precisar deles.

**Tema:** o MVP tem **só o tema claro**, por decisão do usuário em 21/12/2026. Ele quer fazer o tema escuro depois, como exercício de aprendizado. Por isso, o design system nasce escalonável, com três regras que valem desde o primeiro componente:

1. **O CSS dos componentes, na pasta do visual, usa só tokens semânticos**, nunca primitivos nem valores soltos (`#2a4b8d`, `16px`). Um teste no CI procura valores de cor soltos e primitivos de cor fora do `tokens.css` e falha se encontrar **(decisão do Claude:** um teste com Vitest, sem pacote novo).
2. **Os semânticos de cor ficam num bloco próprio** (`:root`, ou `[data-theme="claro"]`), separados dos primitivos. O tema escuro será um segundo bloco que redefine só esses semânticos, sem tocar em nenhum componente.
3. **Nomes descrevem a função, não a aparência:** `--cor-fundo`, não `--cor-branco`. Um nome que descreve a aparência deixa de fazer sentido no tema escuro.

Até lá, o visual declara `color-scheme: only light`, para o Chrome do Android não escurecer o site sozinho (issue #22). O tema escuro troca essa linha.

**Limite conhecido:** o Samsung Internet tem uma opção própria que escurece os sites, e ela passa por cima dessa declaração. Em 25/12/2026, na versão 31, num Galaxy M55, testamos sete combinações da meta tag `color-scheme`, da propriedade CSS e de `prefers-color-scheme`, e nenhuma mudou o resultado. Com a opção ligada, o navegador também não avisa o site que está escurecendo (`prefers-color-scheme` continua claro), então um tema escuro próprio provavelmente não seria usado ali. O usuário pediu uma solução única e padrão, sem remendo por navegador, e por isso o site não tenta contornar.

**Página viva** em `/design-system/` (decisão do Claude, aceita pelo usuário):

- Mostra cada token e cada componente renderizados de verdade, em todos os estados (normal, foco, texto longo). O estado desabilitado entra com o primeiro componente que o tiver.
- Fica fora dos menus e do sitemap, e é marcada com `noindex`.
- É escrita só em português, como documentação interna. É uma exceção registrada à regra de que todo o site existe nos dois idiomas e à de textos só nos arquivos de tradução.
- O Playwright e o axe testam essa página também, então um problema de contraste nos tokens aparece no CI. Ela fica fora do Lighthouse, porque o `noindex` derrubaria a nota de SEO de propósito.
- É também o gabarito de um visual novo: como mostra todas as peças em todos os estados, dá para ver o que falta desenhar.

### 7.3 Visual trocável

Decisão do usuário em 21/12/2026 ([ADR 0003](../../decisoes/0003-visual-trocavel.md)). O visual pode ficar datado, o usuário pode mudar de ideia de repente e, mais para a frente, talvez queira uma interface desenhada à mão. Por isso, **a estrutura e o conteúdo são o que dura, e o visual é descartável**.

1. **O HTML diz o que cada coisa é, não como ela aparece.** As classes e os atributos descrevem a função (`projeto`, `capa`, `selos`), nunca a aparência.
2. **Todo o visual fica numa pasta**, `src/visual/<nome>/`: tokens, CSS de layout e de componentes, fontes e os desenhos da interface (molduras, ícones, ilustrações do topo, do estado vazio e da 404). Trocar o visual inteiro é criar outra pasta e mudar uma linha.
3. **Os componentes não têm estilo próprio**, nem bloco `<style>` nem atributo `style`. No Astro, esse estilo é aplicado por último e venceria o da pasta. As camadas do CSS (`@layer estrutura, visual`) garantem a ordem.
4. **Cada projeto tem uma capa comum, que serve em qualquer visual.** Um visual pode ter capas próprias, em `src/visual/<nome>/capas/<id>`. O projeto que não tiver capa própria usa a comum.
5. **Texto é sempre texto, nunca imagem.** Assim ele funciona nos dois idiomas, nos buscadores e nos leitores de tela. Os desenhos da interface não levam palavras. Uma letra desenhada à mão entra como fonte. A única exceção é a imagem de prévia que as redes mostram junto do link, porque elas só aceitam imagem ([ADR 0010](../../decisoes/0010-paginas.md)).
6. **Os testes conferem o comportamento, não a aparência**, para não quebrarem numa troca de visual.

**Limites:** o CSS não muda a ordem do conteúdo, porque isso atrapalha quem navega por teclado ou leitor de tela. Uma informação nova ou outra ordem exige mudar o HTML. Se um dia um desenho precisar de outro HTML, troca-se só aquele componente; esse mecanismo não é construído agora.

**No MVP existe um visual só.** Não há seletor de visual para o visitante.

## 8. Engenharia

### 8.1 Pilha

- **Astro** com saída estática e um **script próprio** só onde há interatividade (busca e filtro), sem React ([ADR 0012](../../decisoes/0012-busca-e-filtro-sem-react.md)).
- **TypeScript** no preset `strict` do Astro.
- **pnpm** como gerenciador de pacotes.
- **Node** na versão LTS ativa na hora da configuração, conferida na documentação oficial.

### 8.2 Estrutura do repositório

Orientativa. A implementação pode ajustar os nomes.

```
.claude/
  settings.json          ← hooks e plugins declarados (superpowers)
  skills/
    novo-projeto/
    auditoria-ux-writing/
.github/
  workflows/             ← CI
  rulesets/
    proteger-main.json   ← cópia do ruleset da main
  dependabot.yml
docs/
  decisoes/              ← ADRs (NNNN-titulo.md)
  descoberta/            ← entrevista, congelada
  ambiente.md            ← como preparar uma máquina nova
  analytics.md           ← o que é contado e como ver os números
  superpowers/specs/     ← design docs
  hospedagem.md          ← tudo o que é específico da Cloudflare
scripts/
  faxina.ps1
  avisos.mjs             ← avisos de Node e de ruleset, chamados pela faxina
  ruleset.mjs            ← exporta e aplica o ruleset
src/
  content/
    categorias.yaml
    projetos/<id>/...
  i18n/
  visual/
    quadro/              ← tudo o que é visual (7.3)
      tokens.css         ← design tokens (primitivos e semânticos)
      capas/             ← capas próprias deste visual (opcional)
  components/            ← só HTML e comportamento, sem estilo
  layouts/
  pages/
    design-system.astro  ← página viva do design system
  config.ts              ← limites de filtro e busca, dados do Umami
testes/                  ← testes unitários; os end-to-end ficam em testes/e2e
.node-version
package.json
pnpm-workspace.yaml      ← travas do pnpm
CLAUDE.md
```

### 8.3 Versões das ferramentas

- **`.node-version`** com a versão exata do Node é a única fonte dessa versão. O GitHub Actions e a Cloudflare leem esse arquivo.
- **Na máquina do usuário**, o mise lê o `.node-version`, sem um `mise.toml` repetindo a versão. Essa leitura vem desligada e é ativada uma vez por máquina ([`docs/ambiente.md`](../../ambiente.md)).
- **`packageManager`** no `package.json` fixa a versão exata do pnpm. O próprio pnpm lê o campo e troca para essa versão, sem o Corepack.
- **`engines`** com `engine-strict` faz a instalação falhar com a versão errada.

### 8.4 Qualidade

| Verificação | Ferramenta | O que barra |
| --- | --- | --- |
| Formatação | Prettier, com o plugin de Astro | arquivo fora do padrão |
| Lint | ESLint, com os plugins de Astro, TypeScript e `jsx-a11y-x` ([ADR 0007](../../decisoes/0007-fundacao.md)) | código suspeito e erros de acessibilidade no código |
| Tipos e conteúdo | `astro check` e o build | erro de TypeScript; ficha ou categoria inválida |
| Testes unitários | Vitest | lógica da busca, do filtro e das regras de exibição, escritos conforme a lógica surgir; e o teste do visual, que barra estilo dentro dos componentes e cor solta ou primitivo de cor fora do `tokens.css` |
| End-to-end | Playwright | os caminhos que não podem quebrar: abrir a home, filtrar, entrar numa página de detalhes, trocar de idioma; no CI, em Chromium, Firefox, WebKit e celulares emulados |
| Acessibilidade automática | axe, dentro do Playwright | violações do WCAG AA em todas as páginas |
| Performance e notas | Lighthouse CI, 3 execuções, mediana | performance abaixo de 90, boas práticas abaixo de 90, acessibilidade abaixo de 100, SEO abaixo de 100 |

O axe não pega tudo. Uma checagem manual com teclado e leitor de tela entra de vez em quando, principalmente quando a interface muda.

### 8.5 CI

- **GitHub Actions**, gratuito em repositório público.
- **Cinco verificações obrigatórias** no ruleset "Proteger main": (1) tipos e build, (2) lint e formatação, (3) testes unitários, (4) end-to-end com acessibilidade, (5) Lighthouse.
- **Os nomes dos jobs não podem mudar sem atualizar o ruleset** **(decisão do Claude, consequência técnica)**. O GitHub liga a verificação obrigatória ao nome do job, e um job renomeado deixa o PR esperando para sempre por uma verificação que não existe mais.
- **A verificação (4) resume um job por motor** (Chromium, Firefox e WebKit) e só passa se todos passarem ([ADR 0008](../../decisoes/0008-ci-e-ruleset.md)).
- **A branch precisa estar atualizada** com a `main` antes do merge.
- **Sem filtro por caminho** nos workflows obrigatórios: um PR só de documentação roda o CI inteiro. Uma verificação obrigatória pulada por filtro fica pendente e trava o PR.
- **A prévia da hospedagem não é obrigatória.** A hospedagem é provisória, e um serviço externo instável não deve travar o merge.
- **As actions são fixadas pelo código do commit** ([ADR 0008](../../decisoes/0008-ci-e-ruleset.md)).
- **Se o Lighthouse falhar por variação,** roda-se o job de novo, sem bypass.
- O Lighthouse roda contra o site construído e servido dentro do próprio CI (não contra a prévia), em pelo menos três páginas: home em PT-BR, home em EN e uma página de detalhes **(decisão do Claude)**. O Sobre em PT-BR também é testado ([ADR 0014](../../decisoes/0014-pagina-sobre.md)). Desde o primeiro PR da etapa 6, testa as duas homes; a página de detalhes entra no segundo. Motivo: não depende da hospedagem e dá o mesmo resultado em qualquer provedor.
- As verificações só podem ser marcadas como obrigatórias depois de rodarem uma vez. Por isso, entram no ruleset no PR que cria o CI, e o arquivo `.github/rulesets/proteger-main.json` é atualizado no mesmo PR.

### 8.6 Proteção da `main` e ruleset no repositório

- Ruleset "Proteger main", já aplicado: PR obrigatório com 0 aprovações, conversas resolvidas antes do merge, sem force push, sem exclusão, histórico linear, as cinco verificações do CI com a branch atualizada, bypass vazio. O repositório aceita só squash merge e apaga a branch depois do merge.
- O ruleset fica guardado em `.github/rulesets/proteger-main.json`. Toda mudança nele vira um PR que atualiza o arquivo, com o motivo na descrição.
- Dois comandos locais: `pnpm ruleset:exportar` grava o ruleset do GitHub no arquivo, e `pnpm ruleset:aplicar` mostra as diferenças e, com `--confirmar`, aplica o arquivo no GitHub. Só o usuário ou o Claude rodam esses comandos, na máquina local; o CI nunca.
- O script de faxina compara o arquivo com o ruleset do GitHub e avisa no relatório quando há diferença.

### 8.7 Dependências

- **Dependabot:** um PR por semana agrupando as atualizações *minor* e *patch*; um PR separado para cada *major*; alertas e atualizações de segurança na hora; também atualiza as actions do CI, todas num PR só, inclusive as *major*.
- **Os PRs do robô nunca são mesclados automaticamente.** O Claude pode resumir o que mudou; o usuário mescla.
- **O Node é atualizado à mão.** O relatório da faxina lembra quando houver uma LTS de número maior ou uma correção de segurança na linha em uso.
- **Pacote novo só com justificativa no PR:** o que resolve; por que não serve o que já existe (navegador, Astro, pacote já instalado); por que não vale escrever o código; peso para o visitante, se roda no navegador; manutenção (último lançamento, mantenedores, licença compatível). O orquestrador aprova ([ADR 0009](../../decisoes/0009-orquestrador-e-executores.md)). Isso vale também para os pacotes da configuração inicial: a lista deles vai no PR de fundação, com uma justificativa curta para cada um.
- **Duas travas no pnpm:** idade mínima de 3 dias para instalar uma versão, e scripts de instalação bloqueados, salvo para os pacotes de uma lista aprovada no repositório. A exceção para uma correção urgente e a convivência com o Dependabot estão no [ADR 0007](../../decisoes/0007-fundacao.md).

### 8.8 SEO

- As homes, as páginas de detalhes e o Sobre têm título, descrição, URL canônica e as tags `hreflang` apontando para si mesmas, para a versão no outro idioma e para o `x-default`. O `x-default` das homes é a raiz; o dos detalhes é a versão em inglês do mesmo projeto, para quem usa outro idioma não perder o projeto; o do Sobre, a versão em inglês.
- A raiz é indexável, leva as mesmas tags `hreflang` das homes e fica fora do sitemap. A 404 e o design system levam `noindex` e também ficam fora.
- Uma home com `?categoria=` ou `?q=` tem como canônica a home limpa do mesmo idioma.
- Tags Open Graph para a prévia de links (WhatsApp, Slack, redes), usando a capa do projeto nas páginas de detalhes **(decisão do Claude)**. Motivo: o público 3 recebe links diretos, e uma prévia com imagem e descrição ajuda a confiar no link.
- A prévia de link das homes e do Sobre usa uma imagem fixa por idioma, feita a partir do Quadro.
- Sitemap e `robots.txt` gerados no build. O `robots.txt` não bloqueia nenhuma página, porque um bloqueio impediria o buscador de ler o `noindex`.
- O endereço público do site precisa estar na configuração do Astro para as URLs canônicas e o sitemap. Ele só existe depois de criar o projeto na hospedagem, então essa é uma dependência da etapa de hospedagem.

### 8.9 Analytics

- **Umami Cloud**, plano gratuito, sem cookies. Os dados ficam nos Estados Unidos, por decisão do usuário. A diretriz dele é registrar o máximo possível sem precisar de consentimento ([ADR 0013](../../decisoes/0013-contagem-de-visitas.md)). O script entra nas homes, nas páginas de detalhes, no Sobre e na 404. Fica fora da raiz, para não contar a mesma visita duas vezes, e do design system, que é interno.
- São registrados páginas vistas, origem (inclusive os `utm_`), eventos de cliques, filtro e busca, desempenho, erros de JavaScript e localização aproximada. A [lista de eventos](../../analytics.md#eventos) está em `docs/analytics.md`.
- O texto buscado vai só no evento da busca, com filtro, e nunca no endereço. Só o domínio de produção envia, então as prévias ficam fora da contagem.
- Os projetos não recebem analytics do catálogo. Se um deles precisar, a decisão é tomada no projeto.
- **Limites do plano gratuito**, conferidos em 23/12/2026: 1 site, 100 mil eventos por mês e 6 meses de histórico. Detalhes em [`docs/analytics.md`](../../analytics.md).

### 8.10 Hospedagem

- **Cloudflare Workers com arquivos estáticos**, plano gratuito. É o que a documentação oficial recomenda para sites novos, no lugar do Pages. Limites que importam: 3.000 minutos de build por mês e 100 prévias por projeto.
- **Prévia por PR**, com o link na descrição do PR. A `404.html` é ligada por `not_found_handling`, no `wrangler.jsonc`. Detalhes em [`docs/hospedagem.md`](../../hospedagem.md).
- **Endereço gratuito** no MVP (subdomínio da Cloudflare). O domínio próprio vem depois de validar, e trocar é simples porque o site é estático. Quando o domínio mudar, o endereço antigo deve redirecionar para o novo.
- **Sem dependência da hospedagem:** o site é só a pasta gerada pelo build. Nada de funções, redirecionamentos ou recursos exclusivos da Cloudflare no código. Toda configuração específica dela fica isolada e documentada em `docs/hospedagem.md`, para que a troca de provedor seja trocar a configuração, não o site.

## 9. Como o Claude trabalha neste repositório

- **CLAUDE.md curto** (até cerca de 150 linhas), só com as regras que valem sempre e ponteiros para skills, ADRs e este documento. Procedimentos ficam nas skills. As regras candidatas 1 a 19 da entrevista são a base dele. A 19, de 21/12/2026, diz que as travas de instalação valem só para o que entra no repositório: ferramentas do ambiente de desenvolvimento (skills globais, CLIs, plugins do Orca ou do Claude Code) podem ser instaladas quando o usuário pedir. A 20, também de 21/12/2026, diz que todo PR aberto com `gh pr create` é vinculado em seguida à sua worktree com `orca reference add`, para aparecer no painel do Orca.
- **Fluxo proporcional ao tamanho da tarefa:**
  - mudança pequena (texto, ajuste visual, correção óbvia): direto, com o resultado mostrado e PR;
  - funcionalidade nova ou mudança de estrutura: o orquestrador planeja, executores fazem com TDD, e o orquestrador revisa antes do PR ([ADR 0009](../../decisoes/0009-orquestrador-e-executores.md)). Direção de UX nova passa antes pelo usuário;
  - bug: primeiro a causa, depois a correção com um teste que impede a volta do bug;
  - na dúvida sobre o tamanho, o orquestrador decide.
- **O superpowers fica declarado** no `.claude/settings.json` do repositório, para que qualquer sessão, worktree ou máquina use os mesmos plugins. Declarar não instala: numa máquina nova, é preciso instalar uma vez ([ADR 0006](../../decisoes/0006-guarda-de-comandos-e-plugin.md)).
- **Agentes:** um orquestrador, no modelo mais avançado, decide o dia a dia como PM/PO, e executores fazem as tarefas. O usuário decide negócio, produto, direção de UX e questões críticas, e faz o merge ([ADR 0009](../../decisoes/0009-orquestrador-e-executores.md)).
- **Skills próprias:** `novo-projeto` e `auditoria-ux-writing` desde o início. As outras nascem da repetição: quando o usuário explicar o mesmo procedimento pela terceira vez, o Claude propõe transformá-lo em skill.
- **Hooks** no `.claude/settings.json`, além do relatório da faxina no início da sessão:
  - **guarda de comandos**, antes de executar: bloqueia `gh pr merge`, commit direto na `main` e push forçado. Commit e push comuns passam direto ([ADR 0006](../../decisoes/0006-guarda-de-comandos-e-plugin.md) e [ADR 0011](../../decisoes/0011-guarda-sem-perguntas.md)).
  - **formatação automática**, depois de editar: roda o Prettier no arquivo editado.
- **Decisões novas** viram ADRs em `docs/decisoes/NNNN-titulo.md` (contexto, decisão, alternativas descartadas, consequências, status). Uma decisão nunca é apagada; quando muda, recebe o status "substituída por NNNN".
- **Limpeza depois do merge** só pelo `scripts/faxina.ps1`, como já funciona hoje.

## 10. Ordem de construção

Proposta para o plano de implementação. Cada etapa é uma branch, um worktree e um PR. **(decisão do Claude, a detalhar no plano.)**

1. **Direções visuais e design system no claude.ai:** no mínimo 3 direções em mockup, escolha do usuário, e o artefato Design System criado a partir da direção escolhida (tokens, componentes, orientações). Só design, sem código do site.
2. **CLAUDE.md definitivo e configuração do Claude:** CLAUDE.md curto, plugins declarados, hooks, ADR 0001 apontando para este documento. Vem cedo porque as etapas seguintes já usam os hooks e as regras.
3. **Fundação:** projeto Astro, versões fixadas (Node, pnpm, mise), travas do pnpm, TypeScript, Prettier, ESLint, Vitest, Playwright, Dependabot. Lista de pacotes com justificativa no PR.
4. **CI e ruleset:** as cinco verificações, os scripts de exportar e aplicar o ruleset, as verificações obrigatórias no ruleset, a conferência do ruleset e o lembrete de LTS na faxina.
5. **Hospedagem e prévia:** projeto na Cloudflare, prévia por PR, `docs/hospedagem.md`, endereço público na configuração. Um site de uma página só já serve para testar o caminho todo até a produção.
6. **Design system no repositório, conteúdo e páginas:** a pasta do visual (`src/visual/quadro/`) e os componentes a partir do artefato, a página `/design-system/`, o teste do visual; depois o schema das fichas e das categorias, os arquivos de tradução, o layout, o catálogo, a página de detalhes, a raiz, a 404, o seletor de idioma e o SEO. A partir daqui, o artefato vira espelho.
7. **Busca e filtro:** o script próprio ([ADR 0012](../../decisoes/0012-busca-e-filtro-sem-react.md)), as regras de exibição e os testes.
8. **Analytics:** Umami, com páginas, eventos, desempenho e erros.
9. **Skills próprias e primeiros projetos:** `auditoria-ux-writing`, `novo-projeto` e, com ela, a ficha do emulador. A da calculadora veio para a etapa 6 ([ADR 0010](../../decisoes/0010-paginas.md)).

O site pode ir ao ar ao fim da etapa 9. As etapas 6 e 7 podem andar em paralelo se não mexerem nos mesmos arquivos.

## 11. Em aberto e deixado para a implementação

**Decide o usuário, mais tarde:**

- O domínio próprio, depois de validar o site.
- O tema escuro, como exercício, depois do MVP.

**Fica com quem implementa, dentro das regras deste documento:**

- Nomes exatos dos campos, componentes e arquivos.
- Detalhes do layout, dentro da direção visual escolhida.

**Premissas a conferir na documentação oficial na hora da configuração:**

- Cloudflare: Pages ou Workers com arquivos estáticos; limites do plano gratuito.
- Umami Cloud: conferido em 23/12/2026 (8.9).
- mise e pnpm: conferidos em 22/12/2026 ([ADR 0007](../../decisoes/0007-fundacao.md)).
- Orca: em 21/12/2026 foram verificados o nome do CLI (`orca`) e as skills oficiais, instaladas globalmente (ver o registro da entrevista). O resto da descrição do Orca no registro continua sem verificação; conferir se há convenção própria a adotar. Worktrees são criadas com `orca worktree create` e removidas pela faxina com `orca worktree rm`.
