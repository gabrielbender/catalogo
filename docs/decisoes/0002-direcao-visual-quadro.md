# 0002 – Direção visual: Painel, layout Quadro

**Status:** aceita.
**Data:** 21/12/2026.

O número 0001 está reservado para o ADR que aponta para o design doc, previsto na etapa 2 do plano.

## Contexto

O site não tinha marca nem referências visuais. A etapa 1 previa no mínimo três direções em mockup, com os casos difíceis, para o usuário escolher. As três primeiras eram Painel, Manual e Gavetas ([mockups](https://claude.ai/artifact/CxPJLRYCCdaguCyosGbiho)). O usuário gostou do Painel, pelo uso de metáforas visuais de uma oficina, e observou que as três tinham quase a mesma estrutura. Por isso, o Painel ganhou três layouts diferentes: Quadro, Bancada e Parede ([comparação](https://claude.ai/artifact/3e8mfqNBXLDuikfeP2Pp67)).

## Decisão

Usar a direção **Painel** no layout **Quadro**: uma parede de ferramentas amarela, com o nome do site ao lado de ferramentas penduradas. Cada projeto é um card branco pendurado num gancho, com capa, título, resumo e selos, numa grade alinhada.

O usuário chegou a escolher a Parede e trocou no mesmo dia, antes de qualquer implementação: gostou dela, mas quer algo um pouco mais organizado.

## Alternativas descartadas

- **Manual** (branco, traço técnico azul): a mais limpa, mas dependia de boas capas para ter personalidade.
- **Gavetas** (uma cor por categoria): cada categoria nova precisaria de uma cor, e acima de umas oito elas se confundem.
- **Parede** (projetos pendurados direto na parede, sem card): a que mais usa a metáfora, mas menos organizada. Também dependia de capas com fundo transparente.
- **Bancada** (parede fixa à esquerda e lista à direita): a melhor para muitos itens, mas a que menos usa a metáfora.

## Consequências

- A capa fica numa moldura, então serve tanto um print quanto uma ilustração.
- Nos projetos, a metáfora aparece só no gancho e na parede ao fundo. O topo da página é o que mais a carrega.
- O amarelo ocupa a tela toda e pode cansar numa lista longa. O tema escuro vai exigir uma solução própria.
- Na mesma data, o usuário escolheu a 404 ("a ferramenta que falta") e a home sem projetos ("aviso pendurado"), entre três versões de cada.
- A capa do card é um print aproximado ou uma ilustração. O print da tela inteira fica ilegível nesse tamanho.
- A direção virou o [design system no claude.ai](https://claude.ai/artifact/4a54CV9v2ZAgvfo6hJMQkK).
- A escolha pode mudar sem reescrever o site ([ADR 0003](0003-visual-trocavel.md)).
