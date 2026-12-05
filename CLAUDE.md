# CLAUDE.md

> Versão provisória, só para a fase de descoberta. O CLAUDE.md definitivo será escrito depois que o design doc for aprovado.

## Estado do projeto

Fase de descoberta: a entrevista de setup ainda não terminou. **Não há código, e nada deve ser instalado ou criado** (framework, dependências, configuração) antes de o design doc ser aprovado pelo usuário.

Antes de qualquer coisa, leia `docs/descoberta/2026-12-04-entrevista-setup.md`. Ele tem as decisões já tomadas, as regras candidatas, a pergunta pendente e os tópicos que faltam. Continue a entrevista a partir da pergunta pendente e mantenha esse arquivo atualizado a cada decisão nova.

## Regras que já valem

- Sempre que um pedido apontar para uma prática não ideal, avise, explique o melhor método e discuta com o usuário se isso vira regra neste arquivo.
- Nunca faça commit ou push sem o usuário ver o resultado antes.
- Uma tarefa = uma branch = um worktree. Nada de commit direto na `main`, que só recebe mudanças por pull request.
- Só faça merge de um PR quando o usuário pedir explicitamente, para aquele PR, depois de revisar. Nunca por iniciativa própria, mesmo com tudo verde; um "ok" num PR não vale para o próximo. Antes do merge, confira se o PR está mergeável e se as verificações passaram. Motivo: o `gh` usa a conta do usuário, então o GitHub não distingue o merge do Claude do merge do usuário.
- Depois que um PR for mesclado, limpe a tarefa a partir da pasta principal (`D:\dev\catalogo`), nesta ordem:
  1. Confirme que o PR está `MERGED` e que o último commit dele é o mesmo da branch local (`gh pr view <n> --json state,headRefOid` comparado com `git rev-parse <branch>`). Assim tudo o que está na branch entrou no PR. Com squash merge o Git não reconhece a branch como mesclada, então essa conferência substitui o `git branch -d`.
  2. `orca worktree rm --worktree path:<pasta>`, para o Orca também esquecer o workspace.
  3. `git branch -D <branch>` e `git pull --ff-only`, depois `git fetch --prune`.
  Se houver mudança sem commit na worktree ou commit local que não entrou no PR, pare e avise em vez de apagar.
  Se a sessão estiver dentro da worktree a ser removida, atualize a `main` e passe ao usuário os comandos de remoção, para rodar a partir da pasta principal. Motivo: o `orca worktree rm` não roda a partir de um terminal da própria worktree (isso encerraria a sessão), e o Git não apaga uma branch aberta numa worktree.
- Explique o porquê de cada prática de git, PR, CI e deploy enquanto trabalha. Aprender esses fluxos é um objetivo do projeto.
- Custo zero: nada pago sem discutir antes.
- Responda em português do Brasil.
