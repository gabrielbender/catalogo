# Etapa 4: CI e ruleset

**Status:** aprovado pelo usuário em 22/12/2026, com as seis decisões e a execução em sequência, com revisão no final.

> **Para quem executa:** use superpowers:executing-plans, tarefa por tarefa.

**Objetivo:** todo PR roda cinco verificações no GitHub, e o merge só é liberado quando todas passam.
**Base:** design doc, seções 8.4 a 8.7.
**Fora desta etapa:** hospedagem (5) e as outras páginas no Lighthouse (6b).
**Depois do seu OK:** o plano vai para `docs/superpowers/plans/2026-12-22-ci-e-ruleset.md`, no primeiro commit.

## Decisões para você

1. **Pacote novo: `@lhci/cli` 0.18.0.** É o Lighthouse CI que o design doc prevê.
   - Só de desenvolvimento, não pesa para o visitante. Licença Apache-2.0, lançado em 17/12/2026, 2,9 milhões de downloads por semana.
   - Usar o `lighthouse` puro exigiria escrever à mão a mediana, os limites e o servidor.
2. **Action `pnpm/setup`, do próprio pnpm.** Instala o pnpm do `packageManager` e o Node do `.node-version` num passo só. A alternativa são duas actions, `pnpm/action-setup` e `actions/setup-node`.
3. **Actions fixadas pelo código do commit, não pela versão.** Uma tag como `v7` pode ser trocada por código malicioso; o commit, não. O Dependabot atualiza os dois.
4. **Scripts do ruleset em Node, num arquivo só, em vez dos dois `.ps1` do design doc.** O PowerShell 5.1 atrapalha acentos e formatação de JSON, e a faxina precisa da mesma comparação.
5. **Aviso de Node só quando importa:** uma LTS de número maior ou uma correção de segurança na linha atual. A linha 26 teve cinco versões desde o fim de outubro, então avisar de todas viraria ruído.
6. **Mudar o ruleset no GitHub durante o PR,** depois que as cinco verificações rodarem uma vez. Eu mostro a diferença e espero seu OK antes de aplicar.

Recomendo sim nas seis.

## Regras gerais

- Os nomes dos jobs não mudam sem mudar o ruleset: `Tipos e build`, `Lint e formatação`, `Testes unitários`, `End-to-end e acessibilidade` e `Lighthouse`.
- O CI só lê o repositório. Não usa senhas nem muda o ruleset.
- Os scripts chamados pela faxina usam só o que já vem no Node, porque a pasta principal pode não ter `node_modules`.
- Tudo no D:, e você vê o resultado antes de cada commit.

## Pontos de atenção, cada um com seu teste

- Branch com um PR mesclado e outro aberto (tarefa 1).
- Sem internet, a sessão não pode travar nem falhar ao abrir (tarefa 3).
- O GitHub devolve o ruleset em outra ordem, e isso não é diferença (tarefa 2).
- Os testes dos hooks nunca rodaram em Linux, que é o sistema do CI (tarefa 5).
- Um job renomeado deixa o PR esperando para sempre (tarefa 5).

## Tarefa 1: corrigir a faxina

**Arquivos:** `scripts/faxina.ps1`, `scripts/faxina.test.mjs` (novo), `package.json`.

- [ ] Escrever o teste num repositório temporário, com `gh` e `orca` falsos, e vê-lo falhar: com o PR #9 mesclado e o #10 aberto, a faxina diz "PR #10 ainda aberto" e mantém a worktree.
- [ ] Testar também o caso normal: com um só PR, já mesclado, ela pode ser removida.
- [ ] Corrigir separando a lista que o PowerShell 5.1 entrega como um item só.
- [ ] Trocar `test:hooks` por `test:scripts`, que roda os testes de `.claude/hooks` e de `scripts`. O da faxina só roda no Windows, porque o defeito é do PowerShell 5.1.
- [ ] Commit: `fix: faxina confundia PRs da mesma branch`.

## Tarefa 2: ruleset no repositório

**Arquivos:** `scripts/ruleset.mjs`, `scripts/ruleset.test.mjs`, `.github/rulesets/proteger-main.json`.
**Interface:** `normalizar(ruleset): object` e `diferencas(arquivo, github): string[]`.

- [ ] Testes: ignora `id`, datas e links; ignora a ordem das regras; aponta regra a mais, a menos ou alterada; preserva acentos.
- [ ] `pnpm ruleset:exportar` grava o ruleset do GitHub no arquivo.
- [ ] `pnpm ruleset:aplicar` mostra as diferenças e só altera o GitHub com `--confirmar`.
- [ ] Exportar o ruleset atual e conferir que a comparação dá zero diferenças.
- [ ] Commit: `feat: ruleset da main guardado no repositório`.

## Tarefa 3: avisos na faxina

**Arquivos:** `scripts/avisos.mjs`, `scripts/avisos.test.mjs`, `scripts/faxina.ps1`.
**Interface:** `avisoDeNode(atual: string, lancamentos: { version: string, lts: string | false, security: boolean }[]): string | null`.

- [ ] Testes do Node:
  - 26.15.1 sem nada mais novo: nenhum aviso;
  - 26.13.0 com a 26.13.1 de segurança: avisa;
  - versão comum mais nova, na mesma linha: não avisa;
  - LTS 28 lançada: avisa.
- [ ] A faxina mostra os avisos de Node e de ruleset no relatório, inclusive quando não há nada a limpar.
- [ ] Limite de 5 segundos por consulta. Sem resposta, mostra "não consegui conferir" e segue.
- [ ] Commit: `feat: avisos de ruleset e de Node na faxina`.

## Tarefa 4: Lighthouse

**Arquivos:** `lighthouserc.json`, `src/i18n/pt-br.ts`, `src/pages/index.astro`, `package.json` e os arquivos de itens ignorados.

- [ ] `pnpm lighthouse` testa `dist`, com 3 execuções e mediana: performance e boas práticas a partir de 0,9; acessibilidade e SEO iguais a 1. O relatório fica em disco, sem envio para fora.
- [ ] Rodar e ver o SEO falhar, porque a página não tem descrição.
- [ ] Pôr como descrição o subtítulo já aprovado, "Ferramentas e projetos que eu fiz", e ver passar.
- [ ] Por enquanto, só a página `/`. As três do design doc entram na 6b.
- [ ] Deixar fora do `pnpm verificar`: é lento, e a nota varia com o que estiver aberto no seu computador.
- [ ] Commit: `feat: Lighthouse com notas mínimas`.

## Tarefa 5: workflow do CI

**Arquivos:** `.github/workflows/ci.yml`, `testes/ci.test.ts`, `playwright.config.ts`, `.github/dependabot.yml`.

- [ ] Teste que compara os nomes dos jobs do `ci.yml` com as verificações exigidas no `proteger-main.json`. Ele falha até a tarefa 6.
- [ ] Cinco jobs em paralelo, em Ubuntu 24.04, em todo PR e em todo push na `main`, sem filtro por caminho. Limite de 10 minutos cada; um push novo cancela a execução anterior do mesmo PR.
- [ ] No Playwright em CI: um teste por vez e sem repetição automática, para não esconder teste instável. Se falhar, o relatório fica anexado à execução.
- [ ] Dependabot passa a atualizar as actions toda semana, num PR só, com espera de 3 dias.
- [ ] Commit: `feat: CI com cinco verificações`.

## Tarefa 6: exigir as verificações e provar

- [ ] Pôr no `proteger-main.json` as cinco verificações, aceitas só do GitHub Actions, e a exigência de branch atualizada com a `main`.
- [ ] Rodar `pnpm verificar` e pedir a um subagente a revisão do diff.
- [ ] Mostrar tudo a você, enviar, abrir o PR e vinculá-lo no Orca.
- [ ] Corrigir o que falhar só no Linux, até os cinco jobs passarem.
- [ ] Com o seu OK, aplicar o ruleset e conferir que não há diferenças.
- [ ] **A prova:** enviar um erro de lint de propósito, ver o GitHub bloquear o merge e desfazer. O squash não leva isso para a `main`.
- [ ] Escrever o ADR 0008 e atualizar o design doc, o plano geral e o `CLAUDE.md`, com o que fazer quando uma verificação falha.

**Pronto quando:** o PR com erro de lint foi barrado, e o mesmo PR, corrigido, ficou liberado para o seu merge.

**O que muda para você:** cada merge deixa os outros PRs abertos desatualizados. Eles precisam receber a `main` e rodar o CI de novo antes de entrar.

## Como executar

Recomendo que eu faça tudo em sequência, com um subagente só na revisão final, porque cada tarefa usa a anterior. A alternativa é um subagente por tarefa: mais rigor, custo maior.
