# Hospedagem

O site fica na Cloudflare, no plano gratuito, como arquivos estáticos do Workers: https://oficina.gabrielbender.workers.dev

Tudo o que é específico da Cloudflare está aqui e no `wrangler.jsonc`. O site é só a pasta `dist`, então trocar de hospedagem não muda o código das páginas.

## Como funciona

- **Merge na `main`:** a Cloudflare constrói o site e publica.
- **Push num PR:** ela constrói uma prévia e comenta no PR quando termina, mas sem o link. O endereço é o nome da branch, com `-` no lugar de `/`: `https://gabrielbender-hospedagem-oficina.gabrielbender.workers.dev`. O Claude põe o link na descrição do PR. A prévia não é obrigatória para o merge.

## O que a prévia tem de diferente

- **Projetos de exemplo.** O `pnpm hospedagem:previa` constrói o site de novo com `pnpm build:exemplos` antes de enviar, então a prévia mostra também os projetos de `testes/exemplos/`, com "Exemplo:" no título. Eles não vão para produção. O painel não muda: o Preview command continua `pnpm hospedagem:previa`.
- **Página não encontrada.** Na prévia, um endereço que não existe mostra só "Not found", e não a nossa 404, porque o `wrangler preview` põe um programa vazio (`no-op-worker.js`) na frente dos arquivos. Em produção e no `wrangler dev`, a 404 aparece. Para vê-la na prévia, abra `/404/`.

## Configuração no painel

Em Workers & Pages, projeto `oficina`, Settings, Build:

| Campo | Valor |
| --- | --- |
| Repositório e branch | `gabrielbender/catalogo`, `main` |
| Build command | `pnpm build` |
| Deploy command | `pnpm hospedagem:publicar` |
| Preview command | `pnpm hospedagem:previa` |

O `pnpm hospedagem:publicar` constrói o site de novo antes de enviar. Assim, uma publicação à mão nunca leva um `dist` com projetos de exemplo.

Em Domains, os dois endereços `workers.dev` (produção e prévia) ficam ligados. O `wrangler.jsonc` cuida disso a cada publicação, mas só a partir da primeira: num projeto novo, ligue o da prévia à mão, senão a prévia fica sem endereço.

A Cloudflare lê a versão do Node no `.node-version` e a do pnpm no `packageManager`. A versão do `wrangler`, a ferramenta que publica, está nos comandos `hospedagem:` do `package.json` e é atualizada à mão.

## Buscadores

- **Produção:** aparece nos buscadores desde o lançamento. Só a 404 e o design system pedem para ficar de fora.
- **Prévias:** nunca aparecem. A Cloudflare põe o cabeçalho `X-Robots-Tag: noindex` em todas elas, sem configuração nossa. Para conferir: `curl -I <endereço da prévia>`.
- **Google Search Console:** mostra como o site aparece no Google. A propriedade é o endereço de produção, e o código que prova que o site é nosso fica em `src/config.ts` e sai no `<head>` da raiz. Se ele sair de lá, o Google deixa de reconhecer a propriedade.

## Voltar uma versão

O caminho normal é desfazer o PR no GitHub, com o botão Revert. Numa urgência, o painel também volta para uma publicação anterior, em Deployments.
