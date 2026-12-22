# 0007 – Fundação: versões, TypeScript 6 e travas

**Status:** aceita.
**Data:** 22/12/2026.

## Contexto

A etapa 3 criou o projeto Astro. Ao conferir a documentação e os pacotes, apareceram pontos que o design doc deixava em aberto ou não previa.

## Decisão

- **O mise escolhe o Node.** Ele lê o `.node-version`, mas essa leitura vem desligada e precisa ser ativada. As pastas do mise vêm antes do Node instalado no Windows, no Path do sistema. O passo a passo está em [`docs/ambiente.md`](../ambiente.md).
- **O pnpm troca de versão sozinho.** Ele lê o campo `packageManager` e usa a versão de lá. Dispensa o Corepack.
- **TypeScript 6, não o 7.** O `typescript-eslint` 8.76 aceita só versões abaixo da 6.1, e o `@astrojs/check` 0.9, só a 5 e a 6.
- **`eslint-plugin-jsx-a11y-x` no lugar do `eslint-plugin-jsx-a11y`.** O original não declara suporte ao ESLint 10, que o plugin do Astro exige, e não tem versão nova desde outubro de 2024.
- **Exceção à idade mínima de 3 dias.** Uma correção de segurança urgente entra em `minimumReleaseAgeExclude`, no `pnpm-workspace.yaml`, como `pacote@versão`, num PR que explica o motivo. O `pnpm audit --fix` faz isso sozinho quando a trava impede a versão corrigida. A exceção sai da lista quando o projeto deixa de usar aquela versão (`minimumReleaseAgeExcludePrune`).
- **Dependabot com a mesma espera de 3 dias** nas atualizações comuns. As correções de segurança chegam na hora e podem esbarrar na trava do pnpm. Um PR comum também pode esbarrar, se trouxer uma dependência indireta nova demais, porque o pnpm confere todas. Nesses casos, a gente espera ou abre a exceção acima.
- **Nenhum pacote pode rodar script de instalação.** O pnpm bloqueia por padrão, e nenhum dos atuais precisa. Se um precisar, entra em `allowBuilds`, com a aprovação do usuário.

## Alternativas descartadas

- **TypeScript 7:** deixaria o lint e a checagem de tipos sem suporte oficial.
- **Ficar no ESLint 9 para usar o `jsx-a11y` original:** o plugin do Astro atual exige o ESLint 10.
- **Trocar o Node do Windows pelo 26:** mudaria a versão dos outros projetos do usuário.

## Consequências

- O `eslint-plugin-jsx-a11y-x` é bem menos usado que o original (0,8 contra 67 milhões de downloads por semana, em dezembro de 2026). Se for abandonado, o axe continua testando a acessibilidade no navegador.
- O Dependabot ignora versões *major* do `typescript` e do `@types/node`. Rever a do `typescript` quando as duas ferramentas aceitarem o 7. A do `@types/node` acompanha a troca do Node.
- `.node-version`, `engines` e o Node em uso são comparados por um teste (`testes/versoes.test.ts`).
