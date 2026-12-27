# 0004 – Navegação e buscadores: pontos revelados pelo mapa do site

**Status:** aceita.
**Data:** 21/12/2026.

## Contexto

Ao desenhar o [mapa do site](../sitemap.md), apareceram 20 pontos que o design doc não resolvia. Eles estão reunidos aqui porque são pequenos e ligados entre si. Se um deles mudar, ganha um ADR próprio, e este recebe uma nota.

## Decisão

**O que o visitante vê**

| Ponto | Decisão |
| --- | --- |
| Volta dos detalhes para a home | O mesmo cabeçalho nas homes e nos detalhes, com o nome do site levando à home |
| Título "Coisas que eu fiz" | Descartado, porque repete o subtítulo |
| Download do emulador | **Substituído pelo [ADR 0005](0005-projeto-ainda-indisponivel.md).** A ficha só é publicada quando houver algo para baixar. O link baixa o arquivo direto (`.../releases/latest/download/<arquivo>`), começando por um sistema operacional |
| Categoria do emulador | Jogos / Games |
| Home sem projetos, antes do lançamento | Uma frase curta de "em construção" |
| Cliques até abrir uma ferramenta | Dois a partir da home, um na página do projeto. Um atalho no card pode ser avaliado depois |
| Link para o GitHub | Rodapé de uma linha, com link para o repositório do catálogo |

**Técnicas**

| Ponto | Decisão |
| --- | --- |
| `x-default` | A raiz, para as homes. A versão em inglês, para os detalhes |
| Raiz nos buscadores | Indexável, com o `hreflang` das homes, fora do `sitemap.xml` |
| Idioma na raiz | Português vai para `/pt-br/`, os outros vão para `/en/`. A escolha não é guardada, e o redirecionamento substitui a raiz no histórico |
| Páginas sem par em outro idioma | A raiz, a 404 e o design system não têm seletor. A 404 e o design system não têm `hreflang` |
| Troca de idioma numa home filtrada | Mantém a categoria e descarta o texto da busca |
| Parâmetro inválido ou sem controle visível | Ignorado; a grade aparece completa |
| Endereços com `?categoria=` e `?q=` | A canônica é a home limpa do mesmo idioma. Ficam fora do `sitemap.xml` |
| Estado vazio | Mantido na etapa 7 e testado com fichas de exemplo |
| Selos de categoria | Só texto, sem link |
| Vídeo | Miniatura guardada no repositório, que é um link comum para o YouTube quando não há JavaScript |
| Umami | Fora da raiz e do design system; dentro da 404, para descobrir links quebrados |
| `robots.txt` | Não bloqueia nada, para os buscadores conseguirem ler o `noindex` |
| 404 e prévias na Cloudflare | Conferir na etapa 5 e registrar em `docs/hospedagem.md` |
| Prévia de link das homes | Uma imagem fixa por idioma, feita a partir do Quadro |

## Alternativas descartadas

- **Página "Sobre" ou de contato** para levar ao GitHub: continua fora do MVP, e o rodapé resolve sem página nova.
- **Lembrar o idioma escolhido:** guardaria dados no navegador do visitante para um ganho pequeno.
- **`noindex` nas homes filtradas:** a canônica já resolve.

## Consequências

- O componente rodapé entra no design system.
- Em 25/12/2026, a página "Sobre" deixou de estar descartada ([ADR 0014](0014-pagina-sobre.md)).
- Em 23/12/2026, o rodapé ganhou o aviso da contagem de visitas, além do link, e a raiz passou a repassar os parâmetros e o site de origem ([ADR 0013](0013-contagem-de-visitas.md)).
- A ficha do projeto ganha o campo `video_miniatura`.
- O `id` do emulador continua em aberto. Ele não muda depois de publicado; se o emulador tiver nome próprio, usa esse nome. Definido em 23/12/2026: `plimbo`. Trocado em 27/12/2026 por `pippo` ([ADR 0015](0015-emulador-pippo.md)).
