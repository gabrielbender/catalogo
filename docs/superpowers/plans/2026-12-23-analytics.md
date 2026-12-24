# Etapa 8 – Analytics

**Status:** aprovado pelo orquestrador em 23/12/2026 (ADR 0009). Revisado no mesmo dia, com a diretriz do usuário: registrar o máximo possível sem precisar de consentimento. Ele aceitou a localização aproximada e o aviso no rodapé.
**Base:** design doc (2, 3 e 8.9), ADRs 0003 e 0004, `docs/hospedagem.md`.

É um PR só, com um executor.

## Decisões

**O que é registrado**

| O quê | Como |
| --- | --- |
| Página vista | Homes, detalhes e 404. Uma por carregamento de página |
| Eventos | Ver a tabela da parte A |
| Origem de campanha | Os cinco `utm_`, na página vista |
| Site de origem | Também de quem entra pela raiz |
| Desempenho e erros de JavaScript | Enviados pelo script do Umami |
| O que o Umami acrescenta | Navegador, sistema, tipo de aparelho, tamanho da tela, idioma do navegador e localização aproximada |

**O que não é registrado**

- Parâmetros que não sejam `utm_`, e o `#`. O texto buscado só vai no evento da busca, nunca no endereço.
- A raiz e o design system.
- Prévias, testes, Lighthouse e desenvolvimento.
- Gravação de sessão, mapa de calor, identificação de pessoas, `fbclid` e `gclid`.

**Construção**

- **Script oficial do Umami, com os envios restritos por atributos.** É o caminho mais simples e se atualiza sozinho. `integrity` não serve, porque o arquivo muda sem aviso.
- **A página só entra na contagem se pedir** (`contarVisitas` no `Base`). Uma página nova não começa a ser contada por esquecimento.
- **Só o domínio de produção envia** (`data-domains`, tirado do `site` do Astro). Não há variável de build. Nos outros endereços o script é baixado, mas não envia nada, e o Lighthouse mede o peso real.
- **O clique é nosso, sem `data-umami-event`.** No script de 23/12, aquele atributo só segura o link com `before-send` assíncrono, mas o arquivo muda sem aviso.
- **Identificador mensal,** o padrão do Umami. Mostra quem volta no mesmo mês. O cálculo é feito no servidor, sem gravar nada no aparelho.
- **`data-exclude-search` continua,** e um `before-send` síncrono recoloca os `utm_`. Se o nosso código falhar, nada a mais sai.
- **"Não rastrear" é respeitado** (`data-do-not-track`). Perde poucos dados, e ignorar quem recusou enfraqueceria a razão para não pedir consentimento.
- **404:** fica registrado o endereço digitado, sem parâmetros, com o título "Página não encontrada · Page not found". Filtrar por esse título mostra os links quebrados.

**Medido num rascunho, com o script de 23/12/2026**

- Digitar na busca não gerou registro. O texto não apareceu nem na página de origem do registro seguinte.
- Sem `data-exclude-search`, digitar "segredo" gerou 8 páginas vistas e 8 envios de desempenho.
- A origem de quem entra pela raiz chegou certa.
- Com a coleta sem responder, o link abriu em 121 ms.
- Com servidores locais e coleta atrasada em até 2 s, 20 de 20 cliques chegaram depois da troca de página. Isso vale para o Chromium. Outros navegadores podem perder algum clique, mas não atrasam o link.

**Privacidade e LGPD** (leitura técnica, não parecer jurídico)

- **Banner: não.** Não há cookies nem gravação no navegador. O design doc já decidiu isso.
- **Aviso curto: sim.** O Umami usa o IP na hora para calcular o identificador e a localização, e não o guarda nas estatísticas. Os registros técnicos dele podem guardá-lo. A LGPD pede transparência sobre isso, e os dados ficam nos Estados Unidos.
- O identificador mensal vem do IP e do navegador. Não é anonimato absoluto.
- O texto buscado pode conter algo pessoal. Há filtro e aviso, mas o filtro não reconhece nomes.

**Custo em eventos**

- Página vista custa 1. Cada evento custa 1, mais 1 por dado.
- O Umami não diz quanto custa o envio de desempenho. Supondo 1, uma visita de 3 páginas com Abrir, filtro e busca custa cerca de 16. São umas 6 mil visitas por mês.
- Se cada medida contar em separado, são umas 3 mil. Confira em **Settings > Usage** depois de uma semana.

## Tarefa

### A. Contagem

**Eventos.** Todos os valores são texto; `resultados` também.

| Evento | Dados | Quando |
| --- | --- | --- |
| `abrir`, `baixar`, `ver-codigo` | `projeto`, `idioma` | Clique no botão |
| `ver-video` | `projeto`, `idioma` | Clique na miniatura |
| `ver-colaborador` | `projeto`, `idioma` | Clique no link, sem mandar o nome |
| `ver-repositorio` | `idioma` | Link do rodapé |
| `trocar-idioma` | `para` | Só no link do outro idioma |
| `filtrar` | `categoria` (ou `todos`), `idioma` | Escolha de outro chip |
| `buscar` | `termo`, `resultados`, `idioma`, e `categoria` se houver | Busca com resultado |
| `buscar-sem-resultado` | `termo`, `idioma`, e `categoria` se houver | Busca sem resultado |

**Regras da busca**

- Registra 1,5 s depois da última letra ou no `change` do campo, o que vier antes. Voltar e avançar registram o que estava pendente.
- Não repete o mesmo termo em seguida, ignora menos de 2 letras e não registra um link que já chega com `?q=`.
- O termo passa por `normalizar`, perde espaços repetidos e é cortado em 60 caracteres.
- Com `@` ou com 6 ou mais algarismos, vai `(omitido)`.

**Arquivos**

- `src/config.ts`: `umami = { script, site }`. O ID é público.
- `src/analytics.ts`:
  - `atributosDoEvento(nome, dados)`: devolve `data-evento` e `data-evento-dados`, em JSON;
  - `registrar(nome, dados)`: chama `window.umami?.track`;
  - `termoParaRegistro(texto)`;
  - `utmDe(parametros)`: só os cinco nomes;
  - `origemDe(hash)`: só aceita origem `http` ou `https`.
- `Analytics.astro`:
  - o script oficial, `is:inline defer`, com `data-website-id`, `data-domains`, `data-before-send`, `data-exclude-search`, `data-exclude-hash`, `data-do-not-track`, `data-performance` e `data-errors`. Os ligados valem `"true"`;
  - um script próprio define a função global síncrona. Ela só mexe na página vista (`type` `event`, sem `name`), com `utm_` e origem;
  - o mesmo script tira o `#de=` do endereço e escuta os cliques no `document`, na fase de captura: `click` e `auxclick` com o botão do meio.
- `Base`: `contarVisitas?: boolean`, desligado por padrão. Ligado nas homes, nos detalhes e na 404.
- `Acoes`: `projeto?: string`. Os três botões usam `atributosDoEvento`.
- `FachadaDeVideo`, `Informacoes`: ganham `projeto?: string`, passado pela página de detalhes.
- `Rodape`, `SeletorDeIdioma`: ganham os atributos.
- `Controles.astro`: ganha `data-idioma` e chama `registrar` para o filtro e a busca.
- `src/pages/index.astro`: o redirecionamento leva `location.search` e, se a origem for outro site, `#de=<origem>`. O destino continua sendo uma das duas homes.
- `src/umami.d.ts`: os tipos de `window.umami` e da função global.

**Rede dos testes**

- `playwright.config.ts`: `launchOptions.args` com `--host-resolver-rules=MAP *.umami.is ~NOTFOUND`. Nenhum teste alcança o Umami, mesmo que esqueça de interceptar.
- `testes/terceiros/umami-script.txt` é uma cópia do script oficial, com a licença MIT e a data no topo. É `.txt` para o lint e o Prettier ignorarem. Só os testes usam, e o CI não depende do Umami no ar.
- O teste abre o endereço de produção com `route`, que busca a página no servidor local com o `fetch` do Node. A coleta falsa responde com os cabeçalhos de CORS.

**Testes antes do código**

- Unitários de `termoParaRegistro`, `utmDe` e `origemDe`, inclusive com e-mail, telefone, CPF e `#de=javascript:`.
- A trava: sem interceptar, um pedido a `gateway.umami.is` falha.
- Home, detalhes e 404 registram uma página cada, com o endereço e o título certos. A 404 usa um endereço inexistente com `?q=`.
- A raiz e o design system não têm o script.
- Digitar letra a letra gera uma página vista e uma busca. Precisa falhar ao tirar `data-exclude-search`. O texto só aparece em `data.termo`, nunca em `url`, `referrer` ou `title`.
- Clicar num card antes de 1,5 s ainda registra a busca.
- Entrada com `utm_source`, `fbclid` e `q`: só o `utm_source` sai.
- Raiz vinda de outro site: origem e `utm_` certos, e endereço final sem `#de=`.
- Cada evento da tabela, com os dados exatos, também com Enter nos botões. O clique do meio conta, e o idioma atual não.
- Um envio de desempenho por página, e um erro provocado que chega como `error`.
- Se o nosso `before-send` falhar, nada a mais sai.
- O link abre com a coleta sem responder e com o script bloqueado.
- `localhost` e um endereço de prévia não enviam nada.
- "Não rastrear" e `umami.disabled` também calam desempenho e erros.
- Depois da visita não há cookies, e o `localStorage` está vazio.

**Pronto quando**

- Cada teste novo foi visto falhando.
- `pnpm verificar` e `pnpm lighthouse` passam. O PR traz a nota de performance antes e depois.

### B. Aviso no rodapé

| PT-BR | EN |
| --- | --- |
| Este site registra visitas, cliques e o texto das buscas, sem usar cookies. As estatísticas ficam no Umami, nos Estados Unidos. | This site records visits, clicks and search text, without using cookies. The statistics are stored by Umami, in the United States. |

O usuário aprovou o aviso com uma frase anterior, que não falava das buscas. O texto acima é nosso, e o PR avisa disso.

**Auditoria**

- **Clareza:** "registra" substitui "conta", porque o texto da busca fica guardado.
- **Utilidade:** avisa sobre a busca, que é onde a pessoa pode evitar escrever algo pessoal.
- **Concisão:** duas frases. Navegador, localização e desempenho ficam em `docs/analytics.md`.
- **Consistência:** o texto é igual em todas as páginas, mesmo antes de a busca aparecer. Avisa a mais, nunca a menos.
- **Tom e idiomas:** direto, sem termo jurídico. O inglês é adaptado.

**Arquivos:** `Rodape.astro`, os dois arquivos de `src/i18n`, `estilo.css`, `design-system.astro` e `home.spec.ts`. A frase é um parágrafo antes do link, e o rodapé quebra linha.

**Pronto quando:** aparece nas homes e nos detalhes, passa no axe e não cria rolagem lateral em 320px. Depois do merge, a sessão principal espelha o rodapé no artefato do design system.

### C. Documentos

- **`docs/analytics.md`** (novo): o que é contado e o que não é, a tabela de eventos, as regras da busca, o custo em eventos, os limites do plano, onde ver os números, como marcar um link, como não contar as próprias visitas, como desligar e como atualizar a cópia dos testes.
- **ADR 0013 – Como o site conta visitas.**
- **Design doc:** 5.1 (rodapé e raiz), 8.2 (o novo documento), 8.9, 10 (item 8) e 11 (sai a pendência do Umami).
- **ADR 0004:** nota sobre o rodapé e a raiz.
- **Plano de implementação:** etapa 8 concluída, com link para este plano.
- **`CLAUDE.md`:** `docs/analytics.md` em "Onde está cada coisa". No estado, etapas 1 a 8 concluídas. A próxima é a 9: skills, ficha do Plimbo e lançamento.

## Prova em produção, depois do merge

1. A sessão principal confere que o HTML publicado tem o script nas homes, nos detalhes e na 404, e não na raiz.
2. O usuário abre `https://oficina.gabrielbender.workers.dev/?utm_source=teste` no navegador comum, sem bloqueador de anúncios, entra na calculadora e clica em **Abrir**. Depois abre `/pt-br/?q=teste`.
3. No painel aparecem o evento `abrir`, a origem `teste` em **UTM** e `/pt-br/` sem `?q=`.

Se o clique não aparecer, a etapa volta a ficar aberta e a correção vai num PR novo.

## Para o usuário, em linguagem simples

- **Ver os números:** entre em `cloud.umami.is` e abra "Oficina do Gabriel". A tela inicial mostra visitas e páginas. **Events** mostra os cliques e as buscas, e **Properties** separa por projeto.
- **Não contar as próprias visitas:** faça o clique de teste antes. Depois, abra o site, aperte F12, vá em **Console**, cole `localStorage.setItem('umami.disabled', 1)` e aperte Enter. Vale só para aquele navegador, naquele aparelho. No celular não há jeito simples, então essas visitas contam.
- **Os números são aproximados:** bloqueadores de anúncio escondem parte das visitas.
