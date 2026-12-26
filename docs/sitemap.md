# Mapa do site – Oficina do Gabriel

**Status:** atualizado em 25/12/2026 com as decisões do usuário.
**Base:** [design doc](superpowers/specs/2026-12-09-catalogo-design.md), que é a fonte da verdade, e [plano de implementação](superpowers/plans/2026-12-21-plano-implementacao.md). As seções citadas aqui são do design doc.

Este documento mostra quais páginas existem, o que há em cada uma e como as pessoas circulam entre elas. Ele não é o `sitemap.xml`, que é um arquivo gerado para os buscadores.

Os pontos que este mapa revelou e o design doc não resolvia estão decididos no [ADR 0004](decisoes/0004-navegacao-e-buscadores.md).

O visual escolhido, o Quadro ([ADR 0002](decisoes/0002-direcao-visual-quadro.md)), muda a aparência das páginas, não este mapa.

## 1. Diagrama

São três tipos de página para o visitante, a home, os detalhes de um projeto e o Sobre, em dois idiomas. A raiz e a 404 servem para encaminhar as pessoas.

Cada caixa com dois endereços representa duas páginas, uma por idioma. O seletor de idioma alterna entre elas, e todos os outros caminhos ficam no mesmo idioma. `ID` é o identificador do projeto: `calculadora-dias-uteis` e `plimbo`.

```mermaid
flowchart TD
    raiz["Raiz<br>/"]
    nf["Página não encontrada<br>/404.html"]
    ds["Design system<br>/design-system/<br>(interna, sem links até ela)"]

    home["Home<br>PT-BR: /pt-br/<br>EN: /en/"]
    filtro["Home filtrada<br>?categoria=... e ?q=..."]
    det["Detalhes de um projeto<br>PT-BR: /pt-br/projetos/ID/<br>EN: /en/projects/ID/"]

    sobre["Sobre<br>PT-BR: /pt-br/sobre/<br>EN: /en/about/"]

    subgraph fora["Fora do site"]
        abrir["Ferramenta ou<br>site externo"]
        baixar["GitHub Releases<br>ou loja"]
        codigo["Código-fonte"]
        youtube["YouTube"]
        colab["Site do<br>colaborador"]
        repo["Repositório<br>do catálogo"]
        linkedin["LinkedIn<br>do Gabriel"]
    end

    raiz -->|"idioma do navegador"| home
    nf -->|"um link por idioma"| home
    home -->|"seletor de idioma"| home
    home <-->|"filtrar, buscar, limpar"| filtro
    home -->|"card"| det
    filtro -->|"card"| det
    det -->|"seletor de idioma"| det
    det -->|"nome do site, no cabeçalho"| home

    det -->|"Abrir"| abrir
    det -->|"Baixar"| baixar
    det -->|"link discreto"| codigo
    det -->|"player do vídeo"| youtube
    det -->|"créditos"| colab
    home -->|"rodapé"| repo
    det -->|"rodapé"| repo
    home -->|"Sobre, no cabeçalho"| sobre
    det -->|"Sobre, no cabeçalho"| sobre
    sobre -->|"seletor de idioma"| sobre
    sobre -->|"nome do site"| home
    home -->|"rodapé"| linkedin
    det -->|"rodapé"| linkedin
    sobre -->|"nome, botão e rodapé"| linkedin
    sobre -->|"rodapé"| repo
```

- Cada saída do projeto só existe quando a ficha tem o link correspondente (ver a seção 3).
- Links diretos e o Google podem levar a qualquer home ou página de detalhes, sem passar pela raiz.
- Todo link para fora do site, menos o Baixar, abre em nova aba, e o catálogo continua aberto na primeira. O catálogo não exige que os projetos tenham um link de volta (seção 2).

## 2. Rotas

| Página | URL em PT-BR | URL em EN | Objetivo | De onde se chega | Para onde leva | `sitemap.xml` | Indexável | Etapa |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Raiz | `/` | a mesma | Escolher o idioma | Endereço digitado ou link para o domínio | Home em PT-BR ou EN | Não | Sim | 6, PR 1 |
| Home | `/pt-br/` | `/en/` | Mostrar todos os projetos | Raiz, 404, Google, link direto, seletor de idioma | Detalhes; home no outro idioma | Sim | Sim | 6, PR 1 |
| Home filtrada por categoria | `/pt-br/?categoria=<id>` | `/en/?categoria=<id>` | Mostrar os projetos de uma categoria | Filtro da home, link compartilhado | Detalhes; home sem filtro | Não | Canônica aponta para a home | 7 |
| Home com busca | `/pt-br/?q=<texto>` | `/en/?q=<texto>` | Achar um projeto pelo texto | Busca da home, link compartilhado | Detalhes; home sem busca | Não | Canônica aponta para a home | 7 |
| Detalhes de um projeto (padrão) | `/pt-br/projetos/<id>/` | `/en/projects/<id>/` | Explicar o projeto e levar até ele | Card da home, Google, link direto, seletor de idioma | Ferramenta, download, código-fonte, vídeo, colaborador; detalhes no outro idioma | Sim | Sim | 6, PR 2 |
| Calculadora de dias úteis | `/pt-br/projetos/calculadora-dias-uteis/` | `/en/projects/calculadora-dias-uteis/` | Apresentar a calculadora | As mesmas do padrão | Abrir, no GitHub Pages dela | Sim | Sim | 6, PR 2 |
| Plimbo, emulador de videogames retrô | `/pt-br/projetos/plimbo/` | `/en/projects/plimbo/` | Apresentar o emulador | As mesmas do padrão | Baixar, com link direto para o arquivo, quando houver uma versão | Sim | Sim | 9 |
| Sobre | `/pt-br/sobre/` | `/en/about/` | Dizer quem fez a oficina e como falar com ele | Cabeçalho das homes e dos detalhes, Google, link direto, seletor de idioma | LinkedIn; home; Sobre no outro idioma | Sim | Sim | Depois do MVP ([ADR 0014](decisoes/0014-pagina-sobre.md)) |
| Página não encontrada | `/404.html` | a mesma | Avisar do erro e oferecer uma saída | Qualquer endereço que não existe | As duas homes | Não | Não, com `noindex` | 6, PR 1 |
| Design system | `/design-system/` (só em português) | não existe | Documentar tokens e componentes | Só pelo endereço | Nenhum destino definido | Não | Não, com `noindex` | 6, PR 1 |
| Mapa para buscadores | `/sitemap.xml` | o mesmo | Listar as páginas indexáveis | Buscadores, pelo `robots.txt` | Homes e detalhes | Não se aplica | Não se aplica | 6, PR 2 |
| Regras para robôs | `/robots.txt` | o mesmo | Orientar os buscadores | Buscadores | Mapa para buscadores | Não se aplica | Não se aplica | 6, PR 2 |

Observações:

- **O `<id>` é igual nos dois idiomas e não muda depois de publicado.** Só o prefixo e o segmento `projetos`/`projects` mudam (5.1).
- **Endereços com `?categoria=` e `?q=`.** Os dois parâmetros podem aparecer juntos. Eles não são páginas novas, e sim a mesma home com menos cards. Por isso, a URL canônica é sempre a home limpa do mesmo idioma, `/pt-br/` ou `/en/`. Assim, o Google entende que é uma página só. Elas não precisam de `noindex`, porque a canônica já resolve.
- **`hreflang`.** Homes, detalhes e Sobre apontam para si mesmas, para a versão no outro idioma e para o `x-default` (8.8). O `x-default` das homes é a raiz, e o dos detalhes e do Sobre é a versão em inglês.
- **Mapa para buscadores.** É um arquivo próprio, e não a integração oficial do Astro, que não relaciona `projetos` com `projects` (ADR 0010). O `robots.txt` também é nosso.
- **As fichas de exemplo da etapa 6 não vão para a produção.** Elas só aparecem nos testes e na prévia dos PRs. A primeira página de detalhes em produção é a da calculadora.

## 3. O que há em cada página

O design doc define os blocos, mas nem sempre a ordem. A ordem abaixo é uma sugestão, que se confirma no desenho de cada página.

### Home

| Ordem | Bloco | Quando aparece |
| --- | --- | --- |
| 1 | Cabeçalho com nome e subtítulo | Sempre |
| 2 | Link Sobre e seletor de idioma | Sempre |
| 3 | Busca no título, no resumo e nos nomes das categorias | Com 8 ou mais projetos e com JavaScript |
| 4 | Filtro por categoria, só com as categorias que têm projetos | Com 2 ou mais categorias em uso e com JavaScript |
| 5 | Grade de projetos | Sempre. Sem JavaScript, aparece completa |
| 6 | Estado vazio, com botão para limpar o filtro | No lugar da grade, quando nenhum projeto corresponde ao filtro e à busca |
| 7 | Rodapé, com o aviso da contagem de visitas e os links para o LinkedIn e para o repositório do catálogo | Sempre |

Os limites de 2 categorias e 8 projetos ficam num arquivo de configuração (5.2). Os projetos com `destaque` vêm primeiro, e os outros seguem do mais recente para o mais antigo.

**Cada projeto da grade** leva à página de detalhes e mostra:

| Item | Quando aparece |
| --- | --- |
| Capa, título, resumo e selo da categoria principal | Sempre |
| Selo "em desenvolvimento" | Quando o `status` é `em_desenvolvimento` |
| Etiqueta de idioma (ex.: "Disponível só em português") | Quando a ferramenta não funciona no idioma da página |

### Detalhes de um projeto

| Ordem | Bloco | Quando aparece |
| --- | --- | --- |
| 1 | Cabeçalho, com o nome do site levando à home, o link Sobre e o seletor de idioma | Sempre |
| 2 | Selos de categoria | Sempre |
| 3 | Selo "em desenvolvimento" | Quando o `status` é `em_desenvolvimento` |
| 4 | Selo de idioma | Quando a ferramenta não funciona no idioma da página |
| 5 | Título e resumo | Sempre |
| 6 | Botão **Abrir** | Quando a ficha tem `abrir` |
| 7 | Botão **Baixar** | Quando a ficha tem `baixar` |
| 8 | "Ainda não está disponível." | Quando a ficha não tem `abrir` nem `baixar` |
| 9 | Botão **Ver o código** | Quando a ficha tem `codigo` |
| 10 | Capa | Sempre |
| 11 | Texto: o que é, o que faz e para quem serve, com prints | Sempre. O tamanho varia de um parágrafo a uma página longa |
| 12 | Vídeo: miniatura com botão de play. O player do YouTube só carrega depois do clique | Quando a ficha tem `video` |
| 13 | Quadro de informações: idiomas em que funciona, data da atualização e colaboradores | Sempre. Os colaboradores, só quando houver |
| 14 | Rodapé | Sempre |

A ficha de um projeto pronto precisa ter `abrir` ou `baixar`. Um projeto em desenvolvimento pode não ter nenhum dos dois, e a página mostra "Ainda não está disponível." no lugar do botão ([ADR 0005](decisoes/0005-projeto-ainda-indisponivel.md)). Clipes curtos sem som podem fazer parte do texto (5.4).

### Sobre

1. Cabeçalho, com o nome do site, o link Sobre marcado como página atual e o seletor de idioma.
2. Um cartão com a foto, o título e o link do LinkedIn, o texto em quatro parágrafos e o botão para conversar no LinkedIn.
3. Rodapé.

### Raiz

1. Um script curto lê o idioma do navegador e redireciona para uma das homes, levando os parâmetros do endereço e o site de origem (ADR 0013).
2. Dois links, um para cada home, para quem está sem JavaScript.

### Página não encontrada

1. Aviso de que a página não existe, em português e em inglês.
2. Dois links, um para cada home.

### Design system

1. Tokens: cores, tipografia, espaçamento, raios, sombras e pontos de quebra de tela.
2. Componentes, em todos os estados: normal, foco, desabilitado e texto longo. A lista está na seção 7.2.

## 4. Caminhos de cada público

Os públicos são os da seção 1 do design doc.

1. **Quem vê o portfólio.** Recebe o endereço do site, passa pela raiz e chega à home no seu idioma. Olha os cards, entra num projeto e abre, baixa ou vê o código. O rodapé leva ao repositório do catálogo no GitHub.
2. **O próprio Gabriel.** Abre a home, acha a ferramenta pela grade, entra nos detalhes e clica em Abrir. São dois cliques a partir da home. O filtro e a busca ajudam quando houver mais projetos.
3. **Colega com link direto.** Vê a prévia do link com a capa e a descrição, chega aos detalhes e clica em Abrir ou Baixar. Não passa pela home, então a página precisa se explicar sozinha.
4. **Quem vem do Google.** Chega aos detalhes no idioma da pesquisa, confere se a ferramenta resolve o problema e clica em Abrir ou Baixar. Se não resolver, o nome do site, no cabeçalho, leva ao catálogo.

## 5. Fora do MVP

| O que | Onde entraria | Seção |
| --- | --- | --- |
| Tema escuro | Em todas as páginas, sem rota nova | 7.2 |
| Domínio próprio | Muda o começo de todos os endereços, não os caminhos. O endereço antigo redireciona para o novo | 8.10 |
| Projetos de terceiros recomendados | Uma seção separada, se um dia fizer sentido | 2 |

Painel administrativo, login, comentários e conta de usuário não têm lugar no mapa, porque são não objetivos do projeto (seção 2).

## 6. Em aberto

Sem pendências.
