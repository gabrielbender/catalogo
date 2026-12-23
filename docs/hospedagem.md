# Hospedagem

O site fica na Cloudflare, no plano gratuito, como arquivos estáticos do Workers: https://oficina.gabrielbender.workers.dev

Tudo o que é específico da Cloudflare está aqui e no `wrangler.jsonc`. O site é só a pasta `dist`, então trocar de hospedagem não muda o código das páginas.

## Como funciona

- **Merge na `main`:** a Cloudflare constrói o site e publica.
- **Push num PR:** ela constrói uma prévia e comenta no PR quando termina, mas sem o link. O endereço é o nome da branch, com `-` no lugar de `/`: `https://gabrielbender-hospedagem-oficina.gabrielbender.workers.dev`. O Claude põe o link na descrição do PR. A prévia não é obrigatória para o merge.

## Configuração no painel

Em Workers & Pages, projeto `oficina`, Settings, Build:

| Campo | Valor |
| --- | --- |
| Repositório e branch | `gabrielbender/catalogo`, `main` |
| Build command | `pnpm build` |
| Deploy command | `pnpm hospedagem:publicar` |
| Preview command | `pnpm hospedagem:previa` |
| Variável de build | `SEM_INDEXAR` = `1` |

Em Domains, os dois endereços `workers.dev` (produção e prévia) ficam ligados. O `wrangler.jsonc` cuida disso a cada publicação, mas só a partir da primeira: num projeto novo, ligue o da prévia à mão, senão a prévia fica sem endereço.

A Cloudflare lê a versão do Node no `.node-version` e a do pnpm no `packageManager`. A versão do `wrangler`, a ferramenta que publica, está nos comandos `hospedagem:` do `package.json` e é atualizada à mão.

## No lançamento

Enquanto `SEM_INDEXAR` valer `1`, as páginas pedem aos buscadores para não aparecer nos resultados. No lançamento, tire a variável da produção e mantenha nas prévias.

## Voltar uma versão

O caminho normal é desfazer o PR no GitHub, com o botão Revert. Numa urgência, o painel também volta para uma publicação anterior, em Deployments.
