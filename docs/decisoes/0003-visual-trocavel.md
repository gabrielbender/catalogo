# 0003 – Visual trocável, separado da estrutura

**Status:** aceita.
**Data:** 21/12/2026.

## Contexto

O usuário quer poder mudar o visual inteiro com facilidade, por três motivos:

- o visual atual corre o risco de ficar datado;
- o usuário pode querer mudar de direção de repente;
- mais para a frente, talvez faça uma versão desenhada à mão, tanto na interface quanto nas páginas dos projetos.

O design doc previa só variáveis de cor, tipografia e espaçamento (design tokens). Elas mudam a aparência, mas não o layout.

## Decisão

**A estrutura e o conteúdo são o que dura, e o visual é descartável.** Todo o visual fica numa pasta, `src/visual/<nome>/`, e trocá-lo é criar outra pasta e mudar uma linha. As regras completas estão na seção 7.3 do [design doc](../superpowers/specs/2026-12-09-catalogo-design.md). Em resumo:

1. O HTML diz o que cada coisa é, não como ela aparece.
2. A pasta do visual guarda tokens, CSS, fontes e os desenhos da interface.
3. Os componentes não têm estilo próprio.
4. Cada projeto tem uma capa comum, e um visual pode ter capas próprias.
5. Texto é sempre texto, nunca imagem.
6. Os testes conferem o comportamento, não a aparência.

O MVP tem um visual só, sem seletor para o visitante.

## Como foi testada

Um protótipo com um HTML só recebeu seis visuais, um deles imitando desenho à mão. Cada um tem cerca de 20 linhas de CSS, mais as imagens, e nenhum exigiu mudar o HTML ([protótipo](https://claude.ai/artifact/3e8mfqNBXLDuikfeP2Pp67)). O teste cobriu só a home e foi feito fora do Astro. A página de detalhes ainda não foi testada assim.

## Alternativas descartadas

- **Estilo dentro de cada componente**, o jeito mais comum no Astro: trocar o visual exigiria abrir todos os componentes.
- **Classes utilitárias no HTML**, como no Tailwind: a aparência ficaria misturada à estrutura.
- **Só tokens:** não mudam o layout.
- **Componentes trocáveis por visual desde já:** flexibilidade que ninguém precisa hoje. Se um desenho futuro pedir outro HTML, troca-se só aquele componente.

## Consequências

- O CSS de um componente fica longe do HTML dele. É o preço de poder trocar tudo de uma vez.
- Um teste no CI barra estilo dentro dos componentes, além de cor solta fora do `tokens.css`.
- O CSS não muda a ordem do conteúdo, porque isso atrapalha quem navega por teclado ou leitor de tela. Outra ordem ou uma informação nova exige mudar o HTML.
- As categorias deixam de guardar cor. Se um visual usar cor por categoria, ela fica na pasta dele.
- A página `/design-system/` vira o gabarito para desenhar um visual novo.
