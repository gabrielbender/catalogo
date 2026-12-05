# CLAUDE.md

> Versão provisória, só para a fase de descoberta. O CLAUDE.md definitivo será escrito depois que o design doc for aprovado.

## Estado do projeto

Fase de descoberta: a entrevista de setup ainda não terminou. **Não há código, e nada deve ser instalado ou criado** (framework, dependências, configuração) antes de o design doc ser aprovado pelo usuário.

Antes de qualquer coisa, leia `docs/descoberta/2026-12-04-entrevista-setup.md`. Ele tem as decisões já tomadas, as regras candidatas, a pergunta pendente e os tópicos que faltam. Continue a entrevista a partir da pergunta pendente e mantenha esse arquivo atualizado a cada decisão nova.

## Regras que já valem

- Sempre que um pedido apontar para uma prática não ideal, avise, explique o melhor método e discuta com o usuário se isso vira regra neste arquivo.
- Nunca faça commit ou push sem o usuário ver o resultado antes.
- Uma tarefa = uma branch = um worktree. Nada de commit direto na `main`, que só recebe mudanças por pull request.
- Explique o porquê de cada prática de git, PR, CI e deploy enquanto trabalha. Aprender esses fluxos é um objetivo do projeto.
- Custo zero: nada pago sem discutir antes.
- Responda em português do Brasil.
