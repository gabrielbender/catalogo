# 0012 – Busca e filtro sem React

**Status:** aceita.
**Data:** 23/12/2026.

## Contexto

O design doc previa ilhas React para a busca e o filtro. A razão era só técnica, e a grade já vem pronta no HTML: basta esconder e mostrar cards. Faltava também definir como a busca compara o texto e como o endereço acompanha as escolhas.

As ilhas React constavam no design doc aprovado pelo usuário. A sessão principal propôs a troca, o orquestrador concordou, e ela passa a valer quando o usuário mesclar o PR. O que se vê na tela não muda.

## Decisão

**Um script próprio, sem React e sem pacote novo.** Abaixo dos limites (2 categorias, 8 projetos), a home não recebe controles nem JavaScript.

**Busca**

- Procura no título, no resumo e nos nomes de todas as categorias do projeto, no idioma da página, a cada letra.
- Ignora maiúsculas, acentos e a diferença entre `’` e `'`.
- Todas as palavras precisam aparecer, em qualquer ordem, inteiras ou em parte: "uteis calculadora" encontra "Calculadora de dias úteis".

**Endereço**

| Situação | O que acontece |
| --- | --- |
| Escolher uma categoria | Entrada nova no histórico: Voltar desfaz a escolha |
| Digitar na busca | Troca a entrada atual: Voltar não passa letra por letra |
| "Ver todos os projetos" | Entrada nova, sem `categoria` e sem `q` |
| Voltar e avançar | A tela, o campo e os chips seguem o endereço |
| Abrir um projeto e voltar | O filtro e a busca continuam |
| `categoria` inexistente, ou parâmetro sem controle visível | Ignorado. O endereço só é limpo na próxima interação |
| `q` vazio ou só com espaços | Igual a não ter busca |
| Outros parâmetros e `#` | Preservados |
| Parâmetro repetido | Vale o primeiro |

A ordem é sempre `categoria`, depois `q`. A canônica e o seletor de idioma seguem a [ADR 0004](0004-navegacao-e-buscadores.md).

## Alternativas descartadas

- **Ilha React:** pesaria dezenas de KB no navegador para fazer o mesmo.

## Consequências

- As regras de busca e de endereço ficam em funções próprias, com testes.
- O `id` de uma categoria só aceita letras minúsculas sem acento, números e hífen, porque vai para o endereço.
- Se um dia o site precisar de React, dá para voltar atrás.
