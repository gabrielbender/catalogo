# CLAUDE.md

Oficina do Gabriel: um site estático, em português e inglês, que reúne os projetos do usuário.

Responda em português do Brasil.

## Onde está cada coisa

- **Design doc**, com todas as decisões: `docs/superpowers/specs/2026-12-09-catalogo-design.md`. Leia antes de mexer no projeto.
- **Plano**, com a ordem de construção: `docs/superpowers/plans/2026-12-21-plano-implementacao.md`.
- **ADRs**, com as decisões novas: `docs/decisoes/NNNN-titulo.md`. Como funcionam: ADR 0001.
- **Mapa do site:** `docs/sitemap.md`.
- **Ambiente**, para preparar uma máquina nova ou resolver versão errada do Node: `docs/ambiente.md`.
- **Hospedagem**, com a configuração da Cloudflare: `docs/hospedagem.md`.
- **Analytics**, com o que é contado e como ver os números: `docs/analytics.md`.
- **Entrevista inicial**, congelada, só como histórico: `docs/descoberta/`.

## Estado do projeto

Etapas 1 (direções visuais), 2 (configuração do Claude), 3 (fundação), 4 (CI e ruleset), 5 (hospedagem), 6 (páginas), 7 (busca e filtro) e 8 (analytics) concluídas. A próxima é a 9: skills, ficha do Plimbo e lançamento. O site está no ar com a calculadora de dias úteis e fica fora dos buscadores até o lançamento. Atualize esta seção no PR que conclui cada etapa.

- No repositório, instale ou crie só o que a etapa em andamento prevê.
- Ferramentas fora do repositório (skills globais, CLIs, plugins do Orca ou do Claude Code) podem ser instaladas quando o usuário pedir.

## Comandos

- Worktree nova: rode `pnpm install` antes de tudo. Sem ele, nem o hook de formatação funciona.
- Para trocar a versão do Node, siga `docs/ambiente.md`. Editar o `.node-version` antes de instalar a versão bloqueia o terminal do Claude.
- `pnpm dev` abre o site em `localhost:4321`. `pnpm build` gera a pasta `dist`.
- `pnpm verificar` roda tudo e precisa passar antes de todo PR. As partes: `formato`, `lint`, `tipos`, `test`, `test:scripts` e `test:e2e`.
- `pnpm test:e2e` roda só no Chrome, no computador e no celular emulado. O Firefox e o Safari rodam no CI. Defeito num deles se corrige com CSS ou HTML padrão, igual para todos, nunca com regra para um navegador só.
- `pnpm lighthouse` confere as notas mínimas. Fica fora do `verificar` por ser lento, mas o CI exige.
- `pnpm build:exemplos` monta o site com projetos de exemplo, como na prévia dos PRs. Eles nunca vão para a produção.
- `pnpm previas` refaz as imagens que as redes mostram junto do link. Rode quando mudar o nome, o subtítulo ou o visual.
- `pnpm formatar` corrige a formatação. Um hook já faz isso em cada arquivo que o Claude edita.
- Pacotes: `pnpm add -E <pacote>@<versão>`, com `-D` se não for para o site. Nunca use `npm install`.

## Como trabalhar com o usuário

- Se um pedido apontar para uma prática não ideal, avise, explique o melhor método e discuta se isso vira regra neste arquivo.
- O usuário decide negócio, produto, direção de UX e o que for crítico (dinheiro, contas, permissões, segurança, algo irreversível). O resto é do orquestrador (ADR 0009). Não traga perguntas técnicas ao usuário.
- Relatórios curtos e em linguagem simples.
- Explique o porquê de cada prática de git, PR, CI e deploy enquanto trabalha, e mostre também como fazer à mão. Aprender esses fluxos é um objetivo do projeto.
- Custo zero: nada pago sem discutir antes.
- Tudo o que o projeto precisa para funcionar fica no repositório, não só em conversas ou links.
- Se a tecnologia atrapalhar o objetivo, proponha rever a escolha.
- Quando o usuário explicar o mesmo procedimento pela terceira vez, proponha transformá-lo numa skill do projeto.

## Tamanho da tarefa

Estas regras prevalecem sobre a instrução do superpowers de usar as skills sempre.

- **Mudança pequena** (texto, ajuste visual, correção óbvia): faça direto, mostre o resultado e abra o PR.
- **Funcionalidade nova ou mudança de estrutura:** o orquestrador planeja, executores fazem com TDD, e o orquestrador revisa antes do PR. Direção de UX nova passa antes pelo usuário.
- **Bug:** primeiro a causa, depois a correção com um teste que impeça a volta dele.
- Na dúvida sobre o tamanho, o orquestrador decide.

Agentes, em `.claude/agents/`: `orquestrador` (PM/PO, no modelo mais avançado) e `executor`. A sessão principal entrega as tarefas, leva as dúvidas ao orquestrador e fala com o usuário. Mudança pequena não precisa de agentes. Duas tarefas em paralelo nunca mexem nos mesmos arquivos.

## Git e PRs

Um hook (`.claude/hooks/guarda.mjs`, ADRs 0006 e 0011) bloqueia merge de PR, commit na `main` e push forçado. Commit e push comuns passam direto. Não tente contorná-lo.

- Commit e push numa branch não esperam o usuário: ele vê o resultado no PR e na prévia. As verificações precisam ter passado.
- Uma tarefa = uma branch = uma worktree. A `main` só recebe mudanças por pull request.
- Crie worktrees com `orca worktree create`.
- Logo depois do `gh pr create`, vincule o PR à worktree com `orca reference add <link do PR> --worktree path:<caminho>`. Se ela já tinha outro PR, rode também `orca worktree set --worktree path:<caminho> --pr <número>`, porque o Orca continua mostrando o antigo como principal. Motivo: sem o vínculo, o PR não aparece no painel do Orca, onde o usuário acompanha e mescla.
- **O merge é sempre do usuário**, mesmo que ele peça para você fazer. Confira se o PR está mergeável e se as verificações passaram, e avise que está pronto.
- Para atualizar uma branch já enviada, traga a `main` com `git merge origin/main`. Rebase exigiria push forçado.

### CI e ruleset

O merge só é liberado com as cinco verificações aprovadas e a branch atualizada com a `main` (ADR 0008).

- Verificação que falhou: leia o erro com `gh run view <id> --log-failed`, ache a causa e corrija na branch. Rodar de novo sem mudar nada só vale para variação da nota do Lighthouse: `gh run rerun <id> --failed`.
- Verificação que nunca começa: o PR tem conflito com a `main`, ou o nome do job no `ci.yml` não bate com o do ruleset.
- Mudança no ruleset: altere `.github/rulesets/proteger-main.json` num PR e, com o OK do usuário, rode `pnpm ruleset:aplicar --confirmar`. Nunca mude direto no site do GitHub.

### Faxina depois do merge

Só pelo script, a partir da pasta principal (`D:\dev\catalogo`), nunca com comandos soltos:

- `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/faxina.ps1` mostra o relatório, e `-Aplicar` executa.
- Quando o usuário disser "mesclei", rode o relatório, mostre e aplique depois do OK. Faça o mesmo se o relatório automático do início da sessão apontar algo a limpar.
- Dentro de uma worktree, não limpe, porque ela não consegue remover a si mesma. Peça ao usuário para dizer "mesclei" numa sessão da pasta principal.

## Regras do site

Valem para o site do catálogo, inclusive as páginas de detalhes, e não para os projetos que ele lista. Cada projeto segue as próprias regras de hospedagem, analytics, tecnologia e idioma. Não proponha mudanças dentro de um projeto como se ele fizesse parte do site.

- **Visual trocável (ADR 0003).** Todo o visual fica em `src/visual/<nome>/`. Os componentes têm só HTML e comportamento, sem estilo. O HTML diz o que a coisa é, não como ela aparece. Texto é sempre texto, nunca imagem.
- **Textos.** Nenhum texto de interface fixo no código: tudo vem dos arquivos de tradução, em PT-BR e EN.
- **UX writing.** Todo texto proposto para o site vem com uma auditoria: clareza, concisão, consistência, utilidade, tom de voz e adaptação entre os dois idiomas.
- **Mockups**, quando a direção de UX for nova. No mínimo 3 versões, com os casos difíceis quando for pertinente (texto longo, lista vazia, um item só, erro, tela pequena). Exceção: ajuste fino numa versão já escolhida vem numa versão só, a não ser que o usuário peça variações.
- **Pacotes.** Um pacote novo precisa da aprovação do orquestrador e de justificativa no PR: o que resolve, por que não serve o que já existe, por que não escrever o código, peso no navegador, manutenção e licença. Não afrouxe as travas do pnpm (idade mínima de 3 dias, scripts de instalação bloqueados) sem discutir.
- **Analytics.** Sem cookies. Rastreamento com cookies, só depois de discutir e com banner de consentimento (LGPD).
