# 0005 – Projeto em desenvolvimento pode aparecer sem botão

**Status:** aceita. Substitui o ponto "Download do emulador" do [ADR 0004](0004-navegacao-e-buscadores.md).
**Data:** 21/12/2026.

## Contexto

O ADR 0004 dizia que a ficha do emulador só seria publicada quando houvesse algo para baixar, e a ficha de todo projeto precisava ter `abrir` ou `baixar`. O usuário quer o emulador no catálogo desde já, como "em desenvolvimento". Ele pretende terminá-lo antes de lançar o site, mas o site fica no ar, ainda sem divulgação, desde a etapa 5.

## Decisão

- Um projeto com `status: em_desenvolvimento` pode ter a ficha sem `abrir` e sem `baixar`. A página dele mostra a frase "Ainda não está disponível." / "Not available yet." no lugar do botão.
- Um projeto `pronto` continua precisando de pelo menos um dos dois. Sem nenhum, o build falha.
- Quando o emulador tiver uma versão para baixar, o link continua sendo o direto (`.../releases/latest/download/<arquivo>`), começando por um sistema operacional.

## Alternativas descartadas

- **Esperar o download para publicar a ficha:** deixaria de fora um projeto que o usuário quer mostrar.
- **Botão desabilitado:** não explica por que não funciona, e o teclado costuma pular botões desabilitados.

## Consequências

- O repositório do emulador é privado e ainda não tem versão publicada. Um repositório privado não oferece download ao público, então o arquivo precisa ficar num lugar público quando a Alpha sair. Em 24/12/2026, o usuário decidiu lançar o site sem esperar a Alpha.
- O `id` do emulador precisa ser definido antes de a ficha ir para o ar, porque não muda depois. Definido em 23/12/2026: `plimbo`. Trocado em 27/12/2026 por `pippo` ([ADR 0015](0015-emulador-pippo.md)).
