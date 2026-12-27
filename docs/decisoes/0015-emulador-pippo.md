# 0015 – O emulador passa a se chamar Pippo

**Status:** aceita.
**Data:** 27/12/2026.

## Contexto

O emulador entrou no ar em 25/12/2026 como Plimbo. Dois dias depois, o usuário descobriu que o nome já tinha dono. O `id` de um projeto não muda depois de publicado (design doc 5.1), e aqui isso precisa de uma exceção.

## Decisão

**Do usuário, em 27/12/2026:** o emulador se chama **Pippo**. É o nome da versão inicial. Se um dia houver um lançamento maior, ele pode ganhar outro nome, junto com uma marca própria.

**Do projeto**

- O `id` muda junto: `/pt-br/projetos/pippo/` e `/en/projects/pippo/`. Manter o antigo deixaria o nome no endereço.
- O endereço antigo **não redireciona**. Ele responde com a página não encontrada, que leva às duas homes. O site estava no ar havia dois dias, e um redirecionamento manteria o nome em uso.
- A regra do `id` fixo continua valendo. Só um motivo assim, de fora do projeto, abre exceção.

## Consequências

- Quem guardou o link antigo precisa achar o projeto pela home.
- No Umami, os cliques anteriores continuam sob `plimbo`, e os novos entram como `pippo`.
- Os planos já executados, os ADRs 0004 e 0005 e o histórico do git ainda citam o nome antigo, como registro do que aconteceu.
