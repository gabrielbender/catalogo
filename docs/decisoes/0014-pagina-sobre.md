# 0014 – A página Sobre

**Status:** aceita.
**Data:** 25/12/2026.

## Contexto

Em 09/12/2026, o usuário deixou a página "Sobre" ou de contato fora do MVP. Depois do lançamento, o site não dizia quem fez a oficina nem como falar com essa pessoa.

## Decisão

**Do usuário, em 25/12/2026**

- O site ganha a página Sobre, nos dois idiomas, com o link no topo de todas as páginas que têm cabeçalho. Isso reverte o "Sobre fora do MVP" (design doc 5.1 e ADR 0004).
- O contato é **só pelo LinkedIn**, sem telefone nem e-mail.
- Desenho aprovado: um cartão pendurado na parede por dois ganchos, com o retrato, o texto e o botão.

**Do projeto**

| Ponto | Decisão |
| --- | --- |
| Endereços | `/pt-br/sobre/` e `/en/about/`. O `x-default` é a versão em inglês |
| Buscadores | Entra no `sitemap.xml`, sem `noindex`. A prévia de link é a imagem fixa do idioma. Sem dados estruturados |
| Foto | `src/content/sobre/gabriel.jpg`, quadrada, já em preto e branco no arquivo e sem metadados. A original colorida não vai para o repositório |
| Por que só o LinkedIn faz sentido | O site e o repositório são públicos: um contato direto escrito ali pode ser colhido por robôs e continua no histórico mesmo depois de apagado |
| Links do LinkedIn | Sob o nome, no botão do fim e no rodapé de todas as páginas |
| Cabeçalho | O link fica fora do seletor de idioma, porque o filtro da home reescreve os links de lá. A raiz e a 404 não mudam |
| Seletor no celular | Mostra "PT" e "EN". O leitor de tela ouve a sigla e o nome completo |
| Contagem | A página conta visitas, e cada link do LinkedIn registra `ver-linkedin` ([docs/analytics.md](../analytics.md)) |

## Alternativas descartadas

- **Mais de um meio de contato, ou um formulário:** expõe mais dados ou exige um serviço para receber as mensagens.
- **Uma faixa sobre o autor na home:** tiraria espaço dos projetos, e quem chega direto a um projeto não a veria.
- **Preto e branco por `filter` no CSS:** o arquivo colorido iria para o repositório e para o navegador.

## Consequências

- O rodapé passa a ter dois links.
- Para caber o "Sobre" numa linha a partir de 360 px, o seletor usa siglas em telas estreitas.
- Quem quiser falar com o Gabriel precisa de uma conta no LinkedIn.
