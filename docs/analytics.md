# Analytics

O site registra visitas, cliques e buscas com o **Umami Cloud**, sem cookies. O porquê de cada escolha está no [ADR 0013](decisoes/0013-contagem-de-visitas.md).

## O que é registrado

- **Páginas vistas:** homes, detalhes, Sobre e 404. Uma por carregamento de página.
- **Eventos:** a tabela abaixo.
- **Origem:** o site de onde a pessoa veio, inclusive quando entra pela raiz, e os `utm_` do link.
- **Desempenho e erros de JavaScript.**
- **O que o Umami acrescenta:** navegador, sistema, tipo de aparelho, tamanho da tela, idioma do navegador e localização aproximada.

Na 404 fica o endereço digitado, sem parâmetros. Para achar links quebrados, filtre as páginas pelo título "Página não encontrada · Page not found".

## Eventos

| Evento | Dados | Quando |
| --- | --- | --- |
| `abrir`, `baixar`, `ver-codigo` | `projeto`, `idioma` | Clique no botão |
| `ver-video` | `projeto`, `idioma` | Clique na miniatura |
| `ver-colaborador` | `projeto`, `idioma` | Clique no link, sem o nome |
| `ver-repositorio` | `idioma` | Link do rodapé |
| `ver-linkedin` | `idioma`, `onde` (`nome`, `botao` ou `rodape`) | Link para o LinkedIn: sob o nome e no botão do Sobre, ou no rodapé |
| `trocar-idioma` | `para` | Clique no outro idioma |
| `filtrar` | `categoria` (ou `todos`), `idioma` | Escolha de outro chip |
| `buscar` | `termo`, `resultados`, `idioma`, e `categoria` se houver | Busca com resultado |
| `buscar-sem-resultado` | `termo`, `idioma`, e `categoria` se houver | Busca sem resultado |

O clique com o botão do meio do mouse também conta.

## Regras da busca

- Registra 1,5 s depois da última letra, ou quando a pessoa sai do campo ou aperta Enter.
- Não repete o mesmo termo em seguida e ignora menos de 2 letras.
- Um link que já chega com `?q=` não é registrado.
- O termo vai sem maiúsculas nem acentos, com no máximo 60 caracteres.
- Com `@` ou com 6 ou mais algarismos, vai `(omitido)`. O filtro não reconhece nomes de pessoas. Se a pessoa parar no meio de um e-mail ou número, a parte já digitada pode ser registrada.

## O que não é registrado

- Parâmetros que não sejam `utm_` (inclusive `fbclid` e `gclid`) e o `#`. O texto buscado só vai no evento da busca, nunca no endereço.
- A raiz e o design system.
- Prévias, testes, Lighthouse e desenvolvimento: só o domínio de produção envia.
- Quem pede para não ser rastreado ("Do Not Track"), nem desempenho nem erros.

Os números são aproximados: bloqueadores de anúncio escondem parte das visitas.

**Não ligue gravação de sessão, mapa de calor nem identificação de pessoas.** Exigiriam consentimento.

## Limites do plano gratuito

Conferidos em 23/12/2026 em [umami.is/pricing](https://umami.is/pricing), plano Hobby:

- 1 site.
- 100 mil eventos por mês. Acima disso, a coleta para até o mês seguinte.
- Os dados ficam guardados por 6 meses.

**Custo em eventos:**

- Página vista custa 1. Cada evento custa 1, mais 1 por dado.
- O Umami não diz quanto custa o envio de desempenho. Supondo 1, uma visita de 3 páginas com Abrir, filtro e busca custa cerca de 16. São umas 6 mil visitas por mês.
- Se cada medida contar em separado, são umas 3 mil. Confira em **Settings > Usage** depois de uma semana.

## Ver os números

Entre em `cloud.umami.is` e abra "Oficina do Gabriel". A tela inicial mostra visitas e páginas. Os relatórios:

- **Events:** cliques e buscas. **Properties** separa por projeto ou por termo.
- **UTM:** as campanhas.
- **Performance:** velocidade das páginas para quem visitou.
- **Errors:** erros de JavaScript.
- **Retention:** quem volta, dentro do mesmo mês.

## Marcar um link

Para saber de onde veio a visita, ponha `utm_source` no link que você divulgar, como em `https://oficina.gabrielbender.workers.dev/?utm_source=linkedin`. Valem também `utm_medium`, `utm_campaign`, `utm_content` e `utm_term`.

## Não contar as próprias visitas

Abra o site, aperte F12, vá em **Console**, cole a linha abaixo e aperte Enter:

```js
localStorage.setItem('umami.disabled', 1)
```

Vale só para aquele navegador, naquele aparelho. No celular não há jeito simples. Para voltar a contar, use `localStorage.removeItem('umami.disabled')`.

## Onde está no código

| O quê | Arquivo |
| --- | --- |
| Endereço do script e ID do site | `src/config.ts` |
| O script, as restrições, os `utm_`, a origem e os cliques | `src/components/Analytics.astro` |
| Nomes dos eventos e o filtro do termo | `src/analytics.ts` |
| Filtro e busca | `src/components/Controles.astro` |
| Origem de quem entra pela raiz | `src/pages/index.astro` |
| Os testes | `testes/e2e/analytics.spec.ts`, `testes/analytics.test.ts` |

Para contar uma página nova, ponha `contarVisitas` no `Base` dela. Para desligar a contagem, tire `contarVisitas` das páginas que o têm e atualize o aviso do rodapé.

## Atualizar a cópia dos testes

Os testes usam uma cópia do script oficial, em `testes/terceiros/umami-script.txt`. Assim, o CI não depende do Umami no ar. O site publicado sempre usa o script oficial, que pode mudar sem aviso.

1. Baixe `https://cloud.umami.is/script.js`.
2. Troque o código da cópia, mantendo o comentário do topo (origem e licença MIT), e atualize a data nele.
3. Rode `pnpm test:e2e 'analytics\.spec'`.

Nos testes, o navegador não consegue achar os endereços do Umami (`playwright.config.ts`), então nada é enviado.
