# 0013 – Como o site conta visitas

**Status:** aceita.
**Data:** 23/12/2026.

## Contexto

O design doc já previa o Umami Cloud, sem cookies, contando páginas vistas e os cliques em Abrir e Baixar. Faltava definir como ligar o script sem atrasar os links. Depois, o usuário pediu para registrar mais.

## Respostas do usuário

Todas de 23/12/2026.

- **Diretriz:** quer "o máximo de dados possíveis sem que precise pedir cookies".
- **Onde ficam os dados:** Estados Unidos.
- **Localização aproximada:** aceita, como consequência da diretriz. O Umami a deduz pelo IP, e o design doc dizia "sem dados demográficos".
- **Aviso no rodapé:** aceito. A frase que ele aprovou começava com "Este site conta visitas e cliques, sem cookies...". A frase publicada cita também o texto das buscas. Essa mudança é nossa, e o PR avisa dela.

## Decisão

- **Script oficial do Umami, com os envios restritos por atributos.** É o caminho mais simples e se atualiza sozinho. Só o domínio de produção envia.
- **Uma página só é contada se pedir** (`contarVisitas`). Uma página nova não entra na contagem por esquecimento.
- **Clique próprio.** O nosso código chama o Umami e deixa o link seguir na hora.
- **Identificador mensal,** o padrão do Umami. Mostra quem volta no mesmo mês, sem gravar nada no aparelho.
- **Parâmetros fora do endereço, menos os `utm_`,** recolocados na página vista por um `before-send` síncrono. Se o nosso código falhar, nada a mais sai.
- **Origem de quem entra pela raiz:** o redirecionamento passa adiante o site de onde a pessoa veio e os parâmetros.
- **Eventos** de botões, vídeo, colaborador, repositório, idioma, filtro e busca. Lista em [docs/analytics.md](../analytics.md).
- **Texto buscado,** com ou sem resultado, com um filtro que omite e-mail, telefone e documento.
- **Desempenho e erros de JavaScript,** incluídos no plano gratuito.
- **"Não rastrear" é respeitado.** Banner não é preciso: não há cookies nem gravação no navegador. O aviso no rodapé ajuda na transparência que a LGPD pede. É leitura técnica, não parecer jurídico.

## Alternativas descartadas

- **`data-umami-event` nos botões:** o Umami assume o clique, e o script tem um caminho em que ele segura o link até um envio terminar. No script de 23/12/2026, isso só acontece com um `before-send` assíncrono, que não usamos, mas o arquivo muda sem aviso.
- **Tirar `data-exclude-search`:** cada letra digitada virava uma página vista, com o texto no endereço.
- **Guardar só as buscas sem resultado:** não reduziria o risco, porque nomes de pessoas cairiam justamente ali.
- **Ignorar "Não rastrear":** ganharia poucos dados, enfraqueceria a razão para não pedir consentimento e pegaria mal.
- **`fbclid` e `gclid`:** identificam o clique de uma pessoa.
- **Gravação de sessão, mapa de calor e identificação de pessoas:** exigiriam consentimento.
- **Cópia do script no site:** envelhece sem aviso.
- **Envio próprio, sem o script:** mais código para manter.
- **`integrity` no script:** o arquivo oficial muda sem aviso, e a contagem pararia.

## Consequências

- Um nome próprio, ou o começo de um e-mail ou número, digitado na busca pode ficar guardado por até 6 meses.
- O identificador vem do IP e do navegador: não é anonimato absoluto.
- O site passa a carregar um script de outro domínio. Uma mudança nele chega sem passar por PR.
- Mais eventos gastam mais cedo o limite mensal do plano gratuito.
- Alguns cliques podem se perder em navegadores que cortam o envio na troca de página, mas o link nunca atrasa.
- Os testes usam uma cópia do script e não alcançam o Umami.
