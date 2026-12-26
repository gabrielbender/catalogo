---
name: novo-projeto
description: Use quando o usuário pedir para adicionar um projeto ao site ou criar uma nova ficha, e também para atualizar uma ficha existente, por exemplo quando sai uma versão para baixar.
---

# Ficha de projeto

Antes de começar, leia o design doc (`docs/superpowers/specs/2026-12-09-catalogo-design.md`, seções 5.3, 5.4 e 6) e `src/content.config.ts`, que define os campos. Use a ficha da calculadora, em `src/content/projetos/`, como exemplo.

## Projeto novo

1. **Conheça o projeto:** leia o README e o código, e use-o quando der. Se não der, tire o que o texto afirma do código e pergunte o resto ao usuário.
2. **Pergunte** 2 ou 3 coisas numa mensagem só: por que foi feito, para quem é e o que faltar (nome, `id`, categoria).
3. **Crie a pasta** `src/content/projetos/<id>/` com `projeto.yaml`, `pt-br.mdx`, `en.mdx` e a capa. O `id` é o nome da pasta e não muda depois de publicado.
4. **Faça a capa:** PNG, JPG ou WebP, na proporção 8:5, com cerca de 1000 px de largura ou mais. Mostre de perto a parte que importa, ou use uma ilustração (design doc 7.1), convertida em PNG se for SVG. Sem dados pessoais nem material de terceiros.
5. **Escreva os textos:** o topo de cada `.mdx` e o corpo, com "O que é", "O que faz" e "Bom saber" ("What it is", "What it does" e "Good to know"). O inglês é adaptado, não traduzido.
   - A página é pública. O que o usuário contar sobre outras pessoas, principalmente crianças, fica de fora ou entra sem idade, nome ou outro dado que identifique.
   - Num projeto em desenvolvimento, o "Bom saber" diz o que ainda falta, sem prometer data.
   - O `atualizado_em` é a data da última mudança que o visitante percebe no projeto, e não a da ficha. Procure no histórico do git ou na publicação dele.
6. **Confira e publique:** rode a skill `auditoria-ux-writing` e o `pnpm verificar`, e abra o PR. Olhe também a home, no computador e no celular: o card novo muda a parede e pode criar um filtro. O usuário revisa os textos na prévia.

## Atualização

Mude o que mudou em `projeto.yaml` (em geral `status`, `baixar` e `atualizado_em`), reveja os textos dos dois idiomas e siga o passo 6.
