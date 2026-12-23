# 0011 – A guarda bloqueia ou fica quieta

**Status:** aceita. Muda parte da [ADR 0006](0006-guarda-de-comandos-e-plugin.md).
**Data:** 23/12/2026.

## Contexto

A guarda pedia confirmação em todo commit e push, porque o usuário via o resultado antes. Desde a [ADR 0009](0009-orquestrador-e-executores.md), ele vê no PR, com a prévia. A pergunta passou a ter uma resposta só, "Yes", e travava o trabalho.

## Decisão

- Commit e push comuns passam direto. O próprio usuário tirou as duas perguntas da guarda.
- Continuam bloqueados: merge de PR, commit na `main` e push forçado.
- A guarda ainda pergunta quando não consegue analisar um comando.

## Alternativas descartadas

- **O orquestrador responder à pergunta:** o Claude Code só aceita a resposta de uma pessoa.
- **Tirar a guarda inteira:** perderia os bloqueios, que protegem sem interromper.

## Consequências

- O usuário confere o trabalho no PR, e o merge continua sendo só dele.
- Quando a guarda não descobre em que pasta o commit vai rodar, ela não pergunta mais. Um commit feito assim na `main` local passaria, mas não chegaria ao GitHub: o ruleset recusa push direto.
- Apagar uma branch no GitHub com `git push --delete` também passa sem pergunta. O ruleset só protege a `main`.
