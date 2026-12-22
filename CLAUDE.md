# CLAUDE.md

> Versão provisória. O CLAUDE.md definitivo é a etapa 2 do plano de implementação.

## Estado do projeto

O design doc foi aprovado em 09/12/2026 e o plano de implementação, em 21/12/2026 (`docs/superpowers/plans/2026-12-21-plano-implementacao.md`). O próximo passo é a etapa 1, direções visuais, que é só design. **Ainda não há código.** No projeto, instale ou crie só o que a etapa em andamento prevê; nas etapas 3, 4, 6 e 7, só depois de o usuário aprovar o plano detalhado da etapa. Essa trava vale só para o que entra no repositório. Ferramentas do ambiente de desenvolvimento, fora do repositório (skills globais, CLIs, plugins do Orca ou do Claude Code), podem ser instaladas quando o usuário pedir.

Antes de qualquer coisa, leia `docs/superpowers/specs/2026-12-09-catalogo-design.md`, que consolida todas as decisões, e o plano, que diz a ordem de construção. O registro da entrevista (`docs/descoberta/2026-12-04-entrevista-setup.md`) está congelado e serve só de histórico. Decisões novas viram ADRs em `docs/decisoes/NNNN-titulo.md`.

## Regras que já valem

- Sempre que um pedido apontar para uma prática não ideal, avise, explique o melhor método e discuta com o usuário se isso vira regra neste arquivo.
- Nunca faça commit ou push sem o usuário ver o resultado antes.
- Uma tarefa = uma branch = um worktree. Nada de commit direto na `main`, que só recebe mudanças por pull request.
- Crie as worktrees com `orca worktree create`. Logo depois de abrir um PR com `gh pr create`, vincule-o à worktree com `orca reference add <link do PR> --worktree path:<caminho da worktree>`. Se a worktree já tinha outro PR vinculado, rode também `orca worktree set --worktree path:<caminho da worktree> --pr <número>`, porque o `reference add` só acrescenta o PR novo à lista e o Orca continua mostrando o antigo como principal. Motivo: o Orca não liga um PR à worktree pelo nome da branch, e sem o vínculo o PR não aparece no painel do Orca, onde o usuário acompanha e mescla.
- Só faça merge de um PR quando o usuário pedir explicitamente, para aquele PR, depois de revisar. Nunca por iniciativa própria, mesmo com tudo verde; um "ok" num PR não vale para o próximo. Antes do merge, confira se o PR está mergeável e se as verificações passaram. Motivo: o `gh` usa a conta do usuário, então o GitHub não distingue o merge do Claude do merge do usuário.
- A limpeza depois do merge é feita só pelo script de faxina, sempre a partir da pasta principal (`D:\dev\catalogo`): `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/faxina.ps1` mostra o relatório, e `-Aplicar` executa. Não limpe com comandos soltos.
  - O script só remove uma worktree quando o PR dela está mesclado, o último commit do PR é o mesmo da branch local e não há mudança sem commit. As outras ficam, com o motivo no relatório. No fim, ele atualiza a `main` com `git pull --ff-only`.
  - Quando o usuário disser "mesclei" na pasta principal, rode o relatório, mostre ao usuário e aplique depois do OK dele.
  - Um hook de início de sessão (`.claude/settings.json`) roda o relatório sozinho em toda sessão nova da pasta principal. Se houver algo a limpar, avise o usuário e aplique depois do OK.
  - Numa sessão dentro de uma worktree, não limpe: uma worktree não consegue remover a si mesma. Peça ao usuário para dizer "mesclei" numa sessão da pasta principal.
  - Motivo: um comando de faxina que confere o estado e pode rodar a qualquer hora é mais seguro do que passos manuais depois de cada merge. Se alguém esquecer, a próxima execução pega o que ficou.
- Explique o porquê de cada prática de git, PR, CI e deploy enquanto trabalha. Aprender esses fluxos é um objetivo do projeto.
- Custo zero: nada pago sem discutir antes.
- Mockups vêm sempre em no mínimo 3 versões, para haver variação, testar a solução sob pressão e comparar alternativas. Quando for pertinente, mostre também edge cases e cenários que antecipem problemas (ex.: texto longo, lista vazia, um item só, erro, tela pequena), não só o cenário ideal. Exceção: ajuste fino numa versão já escolhida (ex.: "aumenta o espaço entre os cards") vem numa versão só, a não ser que o usuário peça variações.
- As regras deste repositório valem para o site do catálogo, inclusive as páginas de detalhes, e não para os projetos que ele lista. Cada projeto (ferramenta, app, site externo) segue as próprias regras de hospedagem, analytics, tecnologia e idioma. Não proponha mudanças dentro de um projeto como se ele fizesse parte do site.
- Responda em português do Brasil.
