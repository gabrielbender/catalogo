# 0008 – CI, Lighthouse e ruleset no repositório

**Status:** aceita.
**Data:** 22/12/2026.

## Contexto

A etapa 4 criou o CI e guardou o ruleset da `main` no repositório. O design doc (8.4 a 8.7) definia as cinco verificações, mas deixava em aberto as ferramentas e alguns detalhes.

## Decisão

- **`@lhci/cli` para o Lighthouse.** Ele serve a pasta `dist`, roda 3 vezes, usa a mediana e compara com as notas mínimas do `lighthouserc.json`. Os relatórios ficam em disco, sem envio para fora. O `pnpm lighthouse` fica fora do `pnpm verificar`, porque é lento e a nota varia com o que estiver aberto no computador.
- **`pnpm/setup` para preparar o CI.** É a action do próprio pnpm. Instala o pnpm do `packageManager`, o Node do `.node-version` e os pacotes.
- **Actions fixadas pelo código do commit**, com a versão em comentário. Uma tag pode passar a apontar para outro código; o commit, não. O Dependabot atualiza os dois.
- **Um script do ruleset em Node** (`scripts/ruleset.mjs`), no lugar dos dois `.ps1` previstos. O PowerShell 5.1 atrapalha acentos e formatação de JSON, e a faxina usa a mesma comparação.
- **O ruleset aceita as verificações só do GitHub Actions** (`integration_id` 15368). Outro serviço não consegue marcar uma delas como aprovada.
- **Aviso de Node só quando importa:** LTS de número maior ou correção de segurança na linha em uso. Avisar de toda versão viraria ruído.
- **Nenhum teste é repetido sozinho no CI.** Repetir esconderia um teste instável.
- **Ponta a ponta nos três motores (Chromium, Firefox e WebKit) e em celular emulado**, um job por motor. O job obrigatório "End-to-end e acessibilidade" só confere o resultado deles, então o ruleset não muda.

## Alternativas descartadas

- **`lighthouse` puro:** exigiria escrever a mediana, os limites e o servidor.
- **`treosh/lighthouse-ci-action`:** action de terceiros em volta do mesmo `@lhci/cli`, e não roda na máquina local.
- **`pnpm/action-setup` com `actions/setup-node`:** duas actions para o que uma faz.
- **Aplicar o ruleset pelo CI:** o CI precisaria de uma senha com poder de desligar a proteção da `main`.

## Consequências

- Os nomes dos jobs e as verificações do ruleset precisam ser iguais. O `testes/ci.test.ts` barra a diferença entre os arquivos, e a faxina avisa quando o GitHub não bate com o arquivo.
- Mudar o ruleset tem dois passos: o PR que altera o arquivo e o `pnpm ruleset:aplicar --confirmar`.
- Cada merge deixa os outros PRs abertos desatualizados. Eles precisam receber a `main` e rodar o CI de novo.
- O teste da faxina só roda no Windows, porque o script é do PowerShell 5.1. No CI, ele é pulado.
- Hoje o Lighthouse testa só a página `/`. As três páginas do design doc entram na etapa 6b.
