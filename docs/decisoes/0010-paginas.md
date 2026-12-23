# 0010 – Como as páginas são construídas

**Status:** aceita.
**Data:** 23/12/2026.

## Contexto

O design doc define o que cada página mostra. Faltava decidir a ordem de entrega, os endereços nos dois idiomas, os pacotes e como testar páginas de projeto antes de haver muitos projetos.

## Decisão

- **Dois PRs, não três.** Cada um põe algo visível no ar: primeiro a cara do site, depois os projetos.
- **A calculadora de dias úteis entra no segundo PR**, não na etapa 9. O emulador continua na etapa 9, porque o `id` dele não está definido.
- **`src/rotas.ts` monta os endereços.** A configuração de idiomas do Astro não traduz `projetos` para `projects`.
- **A fonte e os desenhos ficam na pasta do visual**, e `src/visual/atual.ts` escolhe o visual ativo.
- **Um pacote novo, `@astrojs/mdx`**, no segundo PR: o Astro não lê MDX sozinho. O mapa para buscadores será um arquivo próprio.
- **Projetos de exemplo ficam nos testes** e só aparecem no end-to-end e nas prévias, nunca em produção.

## Alternativas descartadas

- **`@astrojs/sitemap`:** não relaciona `projetos` com `projects`.
- **Fonts API do Astro:** levaria parte do visual para a configuração do site, contra a ADR 0003.

## Consequências

- Trocar o visual é criar outra pasta e mudar uma linha em `atual.ts`.
- Um teste falha se houver estilo fora da pasta do visual ou cor fora dos tokens.
- Uma capa em SVG não funciona com as imagens otimizadas do Astro. Capas são PNG, JPG ou WebP.
