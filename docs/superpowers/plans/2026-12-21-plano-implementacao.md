# Plano de implementação – Oficina do Gabriel

**Status:** aprovado pelo usuário em 21/12/2026.

Base: `docs/superpowers/specs/2026-12-09-catalogo-design.md`.

Cada etapa tem worktree, branch e PR próprios, e começa depois que você mescla a anterior, salvo onde o plano indica outra coisa.

## Etapas

1. **Direções visuais.** No mínimo 3 mockups com os casos difíceis; você escolhe um, que vira o artefato Design System no claude.ai. Escolha feita em 21/12/2026: Painel, layout Quadro (ADR 0002). As telas que faltavam foram desenhadas e escolhidas no mesmo dia, e o [design system](https://claude.ai/artifact/4a54CV9v2ZAgvfo6hJMQkK) foi criado e aprovado pelo usuário em 22/12/2026. Pronto quando: artefato aprovado e escolha registrada em ADR.
2. **Configuração do Claude.** CLAUDE.md definitivo (com a regra do visual trocável, ADR 0003), superpowers declarado, ADR que aponta para o design doc e guarda de comandos (bloqueia merge, commit na `main` e push forçado; pede confirmação para commit e push comuns). Pronto quando: os casos bloqueados e os permitidos passam no teste da guarda.
3. **Fundação.** Astro, TypeScript, versões e travas do pnpm, Prettier (com o hook), ESLint, Vitest, Playwright com axe e Dependabot, com cada pacote justificado no PR. Pronto quando: build, lint, tipos e testes passam na sua máquina. Detalhes no [plano da etapa](2026-12-22-fundacao.md) e no ADR 0007.
4. **CI e ruleset.** Cinco verificações obrigatórias, scripts do ruleset, avisos de ruleset e de LTS na faxina, e correção do "PR #10 9" no relatório. Pronto quando: um PR de teste com erro de lint é barrado. Detalhes no [plano da etapa](2026-12-22-ci-e-ruleset.md) e no ADR 0008.
5. **Hospedagem.** Cloudflare, prévia por PR, `docs/hospedagem.md`, endereço público e uma página provisória com uma frase de "em construção". Pronto quando: um PR mostra a prévia e o merge publica.
6. **Páginas, em 3 PRs.**
   - 6a: pasta do visual (`src/visual/quadro/`), componentes sem estilo próprio, `/design-system/` e teste do visual.
   - 6b: schemas das fichas e categorias, traduções, layout com cabeçalho e rodapé, home e página de detalhes.
   - 6c: raiz, 404, seletor de idioma e SEO.
   - Pronto quando: end-to-end, axe e Lighthouse passam com fichas de exemplo, que não vão para a produção.
7. **Busca e filtro.** Ilha React, busca sem acentos, limites (2 categorias, 8 projetos), estado vazio e URL compartilhável. Vem depois da 6b, porque usa a home; pode andar em paralelo com a 6c.
8. **Analytics.** Umami e eventos de Abrir e Baixar. Pronto quando: um clique de teste aparece no painel.
9. **Skills e primeiros projetos.** `auditoria-ux-writing`, `novo-projeto` e as fichas da calculadora e do emulador. Pronto quando: você aprova os textos e o site é lançado.

## Como trabalhamos

- As etapas 3, 4, 6 e 7 ganham um plano detalhado, com tarefas e testes, para você aprovar antes do código. Desde 22/12/2026, quem aprova os das etapas 6 e 7 é o orquestrador (ADR 0009). As outras seguem direto daqui.
- O que o design doc manda "conferir na configuração" é checado na documentação oficial, na etapa em que aparece.
- O site fica público já na etapa 5, ainda incompleto. Por isso, ele leva `noindex` só na produção até o lançamento, por uma variável da hospedagem; o CI testa sem ele, para não derrubar a nota de SEO.

## O que depende de você

- Etapa 3: autorizar a instalação do mise e do pnpm (feito em 22/12/2026).
- Etapas 5 e 8: criar as contas gratuitas na Cloudflare e no Umami.
- Até a etapa 9: definir o `id` do emulador, que não muda depois de publicado.
- Até o lançamento: pôr o arquivo do emulador num lugar público, porque o repositório dele é privado (ADR 0005).
