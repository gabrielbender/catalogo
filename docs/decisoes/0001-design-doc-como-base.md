# 0001 – O design doc é a base das decisões

**Status:** aceita.
**Data:** 22/12/2026.

## Contexto

As decisões iniciais saíram de uma entrevista e foram consolidadas no [design doc](../superpowers/specs/2026-12-09-catalogo-design.md), aprovado em 09/12/2026. Faltava dizer como ele convive com os ADRs.

## Decisão

- O design doc reúne as decisões tomadas até a aprovação dele, com os motivos. Elas não são repetidas em ADRs.
- Cada decisão nova, ou mudança numa decisão antiga, vira um ADR nesta pasta, com contexto, decisão, alternativas descartadas, consequências e status.
- Quando um ADR muda algo do design doc, o mesmo PR atualiza o design doc e põe nele um link para o ADR. Assim, o design doc mostra sempre o estado atual, e o ADR explica a mudança.
- Um ADR nunca é apagado. Quando a decisão muda, ele recebe o status "substituída por NNNN".

## Alternativas descartadas

- **Um ADR para cada decisão da entrevista:** dezenas de arquivos repetindo o que o design doc já diz.
- **Só o design doc, sem ADRs:** não mostraria o que mudou nem por quê.

## Consequências

- Para saber como o site é, lê-se o design doc. Para saber por que algo mudou, lê-se o ADR.
- O registro da entrevista (`docs/descoberta/`) fica congelado, só como histórico.
