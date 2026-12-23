# 0009 – Orquestrador e executores

**Status:** aceita.
**Data:** 22/12/2026.

## Contexto

O usuário recebia perguntas técnicas demais e pedidos de OK em série, que o deixavam perdido e atrasavam o site.

## Decisão

- Um agente **orquestrador**, no modelo mais avançado, age como PM/PO: planeja, tira dúvidas, revisa e aprova.
- Agentes **executores** fazem as tarefas.
- O usuário decide negócio, produto, direção de UX e questões críticas. O merge continua sendo dele.
- A sessão principal faz a ponte: entrega as tarefas, leva as dúvidas ao orquestrador e fala com o usuário.

Os papéis estão em `.claude/agents/`.

## Consequências

- Os planos das etapas 6 e 7 são aprovados pelo orquestrador, não mais pelo usuário.
- O commit e o push não esperam mais o usuário ver o resultado: ele vê no PR, com a prévia. A guarda de comandos continua como está.
- O orquestrador custa mais por uso. Mudança pequena vai direto, sem ele.
