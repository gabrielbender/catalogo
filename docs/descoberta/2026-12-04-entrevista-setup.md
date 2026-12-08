# Catálogo de projetos – registro da entrevista de setup

**Status:** entrevista de descoberta em andamento. Nada de código foi construído ainda.
**Última atualização:** 08/12/2026.

## Como retomar (leia primeiro)

- Qualquer sessão nova deve ler este documento inteiro antes de continuar.
- Retomar a entrevista pela **Pergunta pendente** (abaixo), uma pergunta por vez, resumindo o que foi entendido a cada bloco.
- Ordem combinada: entrevista → abordagens → design doc escrito → aprovação do usuário → plano de implementação → só então código e dependências.
- Mockups da interface (privados, abrem com a conta do usuário no claude.ai): https://claude.ai/artifact/13KX7d8XZSQxPENUSUqjwo
- Regra permanente pedida pelo usuário: sempre que um pedido apontar para uma prática não ideal, avisar, explicar o melhor método e discutir se vira regra no CLAUDE.md.

## O projeto

Um hub/catálogo dos projetos do usuário: ferramentas pequenas (ex.: calculadora de dias úteis, feita em HTML/CSS/JS) e projetos maiores (ex.: um emulador em Rust), além de projetos externos. O próprio usuário decide o que entra. Tudo organizado por categorias. Interface fácil para o público geral, com ferramentas prontas para uso ou download. Não é um GitHub para programadores.

**Públicos:**

1. Pessoas a quem o usuário mostra o que está fazendo e o que já produziu (portfólio).
2. O próprio usuário, que quer achar as ferramentas sempre no mesmo lugar.
3. Colegas de trabalho que recebem o link direto de uma ferramenta útil.
4. Pessoas que chegam pelo Google procurando uma solução.

**Sucesso:** não há métrica definida nem objetivo comercial. É um catálogo bem organizado, de uso esporádico.

## Decisões tomadas

| Tema | Decisão | Motivo |
| --- | --- | --- |
| Papel do catálogo | Índice que aponta para os projetos; não os reescreve | Cada projeto continua onde já vive |
| Repositórios | Um repo para o catálogo e um por projeto | Misturar Rust e site complica build e CI sem ganho |
| Ferramentas web | Abrem em página própria, com link no catálogo (opção B) | Mais simples; dá para incorporar no site depois |
| Downloads | Releases do GitHub; o visitante vê só o botão "Baixar" | Versionado, gratuito, link estável |
| Página de detalhes | Cada projeto tem uma página no catálogo, estilo README para leigos (o que é, o que faz, prints), com botão Abrir/Baixar | O visitante escolhe entre ler os detalhes ou ir direto ao projeto |
| URLs | Uma URL estável por projeto | Link direto para colegas e indexação no Google |
| Conteúdo | Ficha por projeto em Markdown/MDX; cadastrar um projeto é criar um arquivo | Custo mínimo para adicionar projetos |
| Idiomas do site | Bilíngue PT-BR e EN, rotas `/pt-br/` e `/en/`, com `hreflang` | SEO por idioma |
| Idiomas das ferramentas | Cada uma tem o seu: só PT, só EN, uma versão por idioma ou bilíngue | Campo "idiomas em que funciona" na ficha |
| Projeto em um só idioma | Aparece nos dois catálogos, com etiqueta ("disponível só em português") | Ninguém deixa de descobrir o trabalho |
| Página de detalhes | Existe sempre nos dois idiomas, mesmo quando a ferramenta tem um só | Decisão do usuário |
| Layout do catálogo | Grade de cards (opção A dos mockups), com busca e filtro por categoria | Aprovado; mostra melhor o trabalho com poucos projetos |
| Analytics | Umami Cloud (plano gratuito), sem cookies; sem dados demográficos | Custo zero e LGPD sem banner. GA4 descartado. Confirmar os limites do plano gratuito na configuração |
| Custo | Custo zero no MVP. Só o domínio próprio seria aceitável, mais tarde | Requisito do usuário |
| Domínio | MVP em endereço gratuito; domínio próprio depois de validar | Site estático: trocar depois é simples |
| Tecnologia | Astro, com ilhas React só onde há interatividade (busca/filtro) | SEO, i18n nativo, coleções de conteúdo, saída estática. Next.js é pesado demais para o caso; SPA com Vite é ruim para SEO |
| Gerenciador de pacotes | pnpm (proposto, sem objeção) | Economiza disco e tempo com vários worktrees |
| Fluxo git | GitHub Flow: `main` protegida, branch por tarefa, PR com verificações automáticas e link de prévia, merge após aprovação do usuário (proposto, sem objeção) | Simples para projeto solo com deploy contínuo; Git Flow seria burocracia |
| Repositório | Público, na conta GitHub existente do usuário | Funciona como portfólio |
| Proteção da `main` (aplicada em 04/12/2026) | Ruleset "Proteger main": PR obrigatório com 0 aprovações, conversas resolvidas antes do merge, sem force push, sem exclusão, histórico linear, bypass vazio. Repo aceita só squash merge (título e corpo vêm do PR) e apaga a branch após o merge | 0 aprovações porque o GitHub não deixa o autor aprovar o próprio PR; quem revisa é o usuário, ao clicar em Merge. Bypass vazio para que a regra barre também os erros do Claude. Status checks obrigatórios entram quando houver CI. Testado: push direto na `main` é recusado |
| Ambiente de trabalho | Orca IDE com Claude Code, um worktree por tarefa | Ferramenta que o usuário já usa |
| Nome do site | **Oficina do Gabriel** (PT-BR) / **Gabriel's Workshop** (EN), sempre com subtítulo: "Ferramentas e projetos que eu fiz" / "Tools and projects I've made" | Claro sem depender do subtítulo, caloroso, abrange ferramentas pequenas e projetos grandes, e funciona no título das páginas e no Google. Descartados: "Coisas que eu fiz" (ruim no título da aba; frase guardada para a home), "Feito pelo Gabriel" (neutro demais), "Caixa de ferramentas" (não abrange os projetos grandes) |
| Tom de voz (todos os textos do site) | Amigável, acessível e bem-humorado sem ser bobo. Nada burocrático, nada exageradamente lúdico, nada ambíguo. Em caso de conflito, as boas práticas de UX writing (clareza, concisão, consistência, utilidade) vencem o humor | Decisão do usuário |
| Identidade visual | O Claude propõe no mínimo 3 direções visuais (como nos mockups), o usuário escolhe e ajusta; depois viram design tokens. Não há marca pessoal nem referências: parte do zero | Decisão do usuário. Sem material prévio, uma rodada de direções é o caminho mais rápido |
| Primeiros projetos (08/12/2026) | Só dois: o emulador (Rust) e a calculadora de dias úteis | É o que existe hoje no gênero que o usuário quer. O catálogo precisa funcionar bem com poucos projetos |
| Categorias | Flexíveis: o usuário cria, exclui e renomeia quando quiser | O catálogo vai abrigar interesses variados: utilidades do dia a dia, mini apps, automações, visualização de dados, apps conceituais (ex.: um app só por voz, em estudo) e projetos maker (Arduino). Uma lista fixa não daria conta |
| Edição das categorias | Por arquivo no repositório (ex.: `categorias.yaml`). Cada categoria tem um `id` fixo, usado no link, e o nome em PT-BR e EN. Renomear muda só o nome. Excluir uma categoria ainda usada por algum projeto faz o build falhar com aviso | Os links não quebram quando o nome muda e nenhum projeto fica órfão. O painel administrativo foi descartado porque exigiria servidor, banco, login e custo |
| Categorias por projeto | Uma categoria principal (`categoria`), que define o selo do card e a cor, se houver cor por categoria, e outras opcionais (`outras_categorias`). O filtro encontra o projeto por qualquer uma delas (opção C) | Projetos de interesses cruzados (ex.: Arduino com visualização de dados) aparecem em todos os filtros certos, e o card continua com uma identidade clara |
| Busca e filtro com poucos projetos | Automáticos: o filtro mostra só categorias com projetos e aparece a partir de 2 categorias em uso; a busca aparece a partir de 8 projetos (número configurável). Os mockups mostram os dois mesmo assim | Com dois projetos, busca e filtro parecem site vazio. Dá para criar categorias com antecedência sem que apareçam vazias |
| Categorias dos primeiros projetos | Calculadora de dias úteis: **Utilidades**. Emulador de videogames retrô: categoria ainda não decidida (fica para depois). "Projetos pessoais" foi descartado porque tudo no site é projeto pessoal; "Experimentos" é aceitável, mas não ideal | Decisão do usuário |
| Projetos em andamento | Entram no catálogo com o selo "em desenvolvimento". O emulador é o primeiro caso | Decisão do usuário: mostrar o trabalho em curso faz parte do portfólio |
| Projetos externos | Entram (A) projetos do usuário que vivem em outro lugar (CodePen, loja de apps, vídeo no YouTube etc.), com o crédito dele e só o link apontando para fora, e (C) projetos feitos em colaboração, com crédito dividido (a ficha lista os colaboradores). Ficam de fora (B) projetos de terceiros que o usuário recomenda | O subtítulo promete "Ferramentas e projetos que eu fiz"; recomendações de terceiros enfraqueceriam essa promessa. Se um dia fizer sentido, viram uma seção separada (ex.: "Ferramentas que eu uso") |
| Textos das páginas de detalhes | O Claude faz 2 ou 3 perguntas ao usuário sobre o porquê do projeto, escreve o rascunho a partir delas, do README e do código, nos dois idiomas, com a auditoria de UX writing (regra 12). O usuário revisa e aprova no PR | O Claude não sabe sozinho a história do projeto, que costuma ser a parte mais interessante. Revisar no PR mostra a mudança linha por linha e deixa histórico |
| Fotos e vídeos | Fotos no repositório, otimizadas pelo Astro no build. Vídeos com som no YouTube, incorporados por uma fachada (miniatura; o player, via youtube-nocookie.com, só carrega depois do clique). Clipes curtos sem som podem ficar no repositório como MP4/WebM de poucos MB, no lugar de GIF | O git guarda todas as versões de cada arquivo para sempre, e vídeos grandes deixariam clones, worktrees e builds lentos. A fachada evita rastreadores de terceiros sem consentimento (coerente com a decisão de não ter cookies) e deixa a página mais rápida. MP4/WebM pesa bem menos que GIF |
| Hospedagem (provisória) | Cloudflare, no plano gratuito: Pages ou Workers com arquivos estáticos, o que a documentação oficial recomendar na hora da configuração. Conferir os limites do plano nessa hora. A decisão não é definitiva: o usuário pode querer trocar. Por isso, o site não deve depender de recursos exclusivos da hospedagem. A configuração específica dela fica isolada e documentada | Plano gratuito com banda sem limite, prévia por PR, subdomínio gratuito e domínio a preço de custo mais tarde. Vercel (Hobby) é a segunda opção. GitHub Pages foi descartado por não ter prévia por PR, e Netlify fica atrás pelo plano gratuito em créditos |
| Profundidade das páginas de detalhes | Varia por projeto: algumas são bem simples, outras longas, com fotos e vídeos. A ficha em MDX permite os dois casos | Decisão do usuário |

## Regras candidatas ao CLAUDE.md

1. Avisar sempre que um pedido apontar para uma prática não ideal, explicar a melhor e discutir se vira regra.
2. Nunca fazer commit ou push sem o usuário ver o resultado antes.
3. Decisões relevantes (dependência nova, mudança de estrutura, serviço novo) vêm com recomendação e motivo; o usuário decide.
4. Explicar o porquê de cada prática (git, PRs, deploy, CI) enquanto se trabalha; aprender é um objetivo do projeto. Mostrar as duas formas: manual e com IA.
5. Custo zero é requisito: serviço, dependência ou hospedagem paga só depois de discutir.
6. Analytics sem cookies por padrão. Rastreamento com cookies só com banner de consentimento (LGPD) e depois de discutir.
7. Nenhum texto fixo no código: toda string de interface vem de arquivos de tradução (PT-BR/EN).
8. Uma tarefa = uma branch = um worktree; nada de commit direto na `main`.
9. Tudo o que importa fica no repositório (CLAUDE.md, scripts, versão do Node), para funcionar em qualquer ferramenta.
10. A tecnologia serve ao propósito: rever a escolha quando ela atrapalhar o objetivo.
11. Decisões de projeto ficam registradas no repositório (design doc em `docs/`), não só em conversas ou links externos.
12. Todo texto proposto para o site (nome, títulos, botões, mensagens, páginas de detalhes) vem acompanhado de uma auditoria de UX writing: clareza, concisão, consistência, utilidade, aderência ao tom de voz e adaptação PT-BR/EN. Pedido do usuário, já em vigor.
13. O Claude só faz merge de PR quando o usuário pedir explicitamente, para aquele PR, depois de revisar. Nunca por iniciativa própria, mesmo com tudo verde; um "ok" num PR não vale para o próximo. Antes do merge, conferir se o PR está mergeável e se as verificações passaram. Motivo: o `gh` usa a conta do usuário, então o GitHub não distingue o merge do Claude do merge do usuário. Já em vigor.
14. A limpeza depois do merge é feita só pelo script `scripts/faxina.ps1`, a partir da pasta principal. Ele remove uma worktree só quando o PR dela está mesclado, o último commit do PR é o mesmo da branch local e não há mudança sem commit, e depois atualiza a `main`. Sem `-Aplicar`, só mostra o relatório. Tem dois gatilhos: o "mesclei" do usuário numa sessão da pasta principal e um hook de início de sessão que roda o relatório. Nos dois casos, só aplica depois do OK do usuário. Motivo: a versão anterior, com passos manuais depois de cada merge, era frágil. Um esquecimento ou uma sessão no lugar errado deixava sobra, e uma worktree não consegue remover a si mesma (aconteceu no PR #3). A pesquisa mostrou que ferramentas como Worktrunk (`wt step prune`), Git Town (`sync --gone`) e a skill git-cleanup da Trail of Bits seguem o padrão de faxina que confere o estado e pode rodar a qualquer hora. Elas não foram adotadas porque não conhecem o Orca. A limpeza automática do Orca foi descartada porque não atualiza a `main` e não documenta como detecta o squash. Decisão do usuário em 05/12/2026: o merge continua sendo dele, pelo GitHub, e o hook começa só mostrando o relatório, até ele confiar no script.

15. Mockups vêm sempre em no mínimo 3 versões, para haver variação, testar a solução sob pressão e comparar alternativas. Quando for pertinente, mostram também edge cases e cenários que antecipem problemas, não só o cenário ideal. Exceção: ajuste fino numa versão já escolhida vem numa versão só, a não ser que o usuário peça variações. Pedido do usuário em 08/12/2026, já em vigor.

## Sobre o usuário e o jeito de trabalhar

- É designer, sabe programar e está voltando ao desenvolvimento, principalmente com IA. Um dos objetivos do projeto é aprender os fluxos e as boas práticas.
- Descreve o que quer e o Claude implementa. Quer acompanhar as mudanças relevantes e as que exigem decisão, e ver o resultado antes de qualquer commit/push.
- Tem vários projetos, mas não costuma rodá-los ao mesmo tempo.
- Entende mais ou menos o GitHub; quer aprender git, branches e PRs, tanto manualmente quanto com IA.
- Prefere respostas diretas, refinamento iterativo, recomendações com motivo e textos que soem humanos.

## Orca (informação não verificada)

Descrição vinda do Claude Chat; não foi conferida porque o site orca.dev estava bloqueado na sessão de origem.

- Orca IDE (orca.dev, github.com/stablyai/orca), da Stably AI, licença MIT, app desktop em Electron para macOS, Windows e Linux.
- É um "Agent Development Environment": orquestra vários agentes de linha de comando em paralelo (Claude Code, Codex, Gemini CLI etc.). Não tem IA própria.
- Cada sessão de agente roda em um git worktree isolado, com branch, terminal e workspace próprios. Tem diff com revisão linha a linha, status de PR/CI por worktree, notificações e acompanhamento pelo celular.
- CLI opcional (no Linux, `orca-ide`) para o agente adicionar projetos, criar worktrees e registrar checkpoints de progresso.
- Consequência para o setup: "uma tarefa, uma branch, um worktree" e pnpm se encaixam. Conferir se há convenção própria do Orca a adotar.

## Pergunta pendente

**Como as ferramentas web (ex.: a calculadora) serão hospedadas e medidas pelo analytics?** Ainda não perguntada.

## Tópicos ainda não cobertos

- Categoria do emulador (o usuário decide depois; pode sair da rodada visual).
- Rodada de direções visuais, já com o nome, o tom de voz e os dois primeiros projetos definidos.
- Qualidade: TypeScript, lint/format, testes (unitários e end-to-end), acessibilidade (WCAG AA), performance.
- CI no GitHub Actions. Quando existir, exigir as verificações no ruleset da `main`. Avaliar se o JSON do ruleset deve ficar guardado no repositório.
- Dependências: versão do Node fixada, atualização automática (Renovate ou Dependabot), política para adicionar pacotes.
- Orquestração dos agentes: quando usar subagentes, quais skills (o plugin superpowers foi usado na entrevista), skills próprias do projeto, hooks.
- Estrutura final do CLAUDE.md e da documentação (decisões em ADRs?).
- Como as ferramentas web (ex.: calculadora) serão hospedadas e medidas pelo analytics (pergunta pendente).

## Próximos passos

1. Terminar a entrevista nos tópicos acima.
2. Apresentar as abordagens que faltarem e registrar as escolhas neste arquivo.
3. Escrever o design doc em `docs/superpowers/specs/AAAA-MM-DD-catalogo-design.md` e obter aprovação.
4. Montar o CLAUDE.md definitivo, a configuração do projeto e o plano de implementação.
