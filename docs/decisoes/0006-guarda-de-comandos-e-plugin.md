# 0006 – Guarda de comandos e plugin superpowers

**Status:** aceita. A confirmação de commit e push foi substituída pela [ADR 0011](0011-guarda-sem-perguntas.md).
**Data:** 22/12/2026.

## Contexto

Uma regra no CLAUDE.md é um pedido; um hook é executado sempre, sem depender da memória do Claude. O design doc previa uma guarda de comandos e o superpowers declarado no repositório, e deixou uma dúvida: se o pedido de confirmação de um hook funciona no modo de permissões ignoradas.

## Decisão

**A guarda** (`.claude/hooks/guarda.mjs`) roda antes de cada comando de terminal do Claude:

| Comando | O que acontece |
| --- | --- |
| Merge de PR (`gh pr merge` ou `gh api`) | Bloqueado, mesmo a pedido. O merge é sempre do usuário |
| Commit na `main`, inclusive por `cherry-pick`, `revert`, `am` ou `merge` | Bloqueado |
| Push forçado, inclusive `--force-with-lease` | Bloqueado |
| `git commit` e `git push` comuns | Pede confirmação ao usuário |
| O resto | Passa |

O merge a pedido, que a regra anterior permitia, acabou. Assim, a proteção não depende de o Claude interpretar bem um pedido.

**O superpowers** fica declarado no `.claude/settings.json` como `superpowers@claude-plugins-official`.

## O que foi conferido

- **Confirmação no modo de permissões ignoradas:** num teste com o Claude Code 2.1.354, o comando marcado para confirmação não rodou sem resposta. O teste foi no modo não interativo; a janela de confirmação ainda precisa ser vista numa sessão comum.
- **Plugin declarado não é instalado sozinho**, segundo a documentação. Numa máquina nova, rode uma vez `claude plugin install superpowers@claude-plugins-official --scope project`. Na máquina atual, o superpowers já chega pela conta do claude.ai.

## Alternativas descartadas

- **Regras de permissão no `settings.json`:** comparam o texto do comando, mas não sabem em que branch ele vai rodar.
- **Guarda em PowerShell**, como a faxina: demora mais para iniciar, e a guarda roda a cada comando. O Node já é necessário para o site.
- **Hook do próprio git:** valeria também para os commits do usuário e não alcançaria o `gh pr merge`.

## Consequências

- A guarda evita descuidos, não um drible: um comando escondido num script ou montado com variáveis passa. O ruleset do GitHub continua protegendo a `main`, mas não impede um merge.
- Sem push forçado, uma branch já enviada é atualizada com `git merge`, não com `rebase`. O histórico da `main` continua linear, porque o PR entra por squash.
- Se a guarda não conseguir rodar (por exemplo, sem o Node), os comandos de terminal do Claude ficam bloqueados até o conserto.
- Os testes rodam com `node --test ".claude/hooks/*.test.mjs"`.
