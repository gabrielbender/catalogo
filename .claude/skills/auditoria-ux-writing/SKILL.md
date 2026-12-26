---
name: auditoria-ux-writing
description: Use ao criar ou mudar qualquer texto que o visitante do site lê, como textos da interface, fichas de projeto, nomes de categoria, texto alternativo e a descrição para o Google e para a prévia de links.
---

# Auditoria de UX writing

1. **Leia o texto no lugar onde aparece**, em PT-BR e em EN. Use `pnpm dev` quando ele for para a tela. Os textos ficam em `src/i18n/`, `src/content/projetos/` e `src/content/categorias.yaml`.
2. **Confira os critérios:**
   - **Clareza:** quem não é programador entende de primeira, sem ambiguidade?
   - **Concisão:** dá para cortar sem perder sentido?
   - **Consistência:** usa as mesmas palavras de `src/i18n/` e das outras fichas para as mesmas coisas?
   - **Utilidade:** ajuda o visitante a entender ou a decidir?
   - **Tom de voz:** segue o design doc (`docs/superpowers/specs/2026-12-09-catalogo-design.md`, seção 6.3)?
   - **Adaptação:** cada idioma soa natural, sem tradução ao pé da letra?
   - **Privacidade:** a página é pública. Há algum dado do usuário ou de outra pessoa que não precisa estar ali?
   - **Tamanho:** cabe no lugar, inclusive no celular, e respeita os limites de `src/content.config.ts`?
3. **Confira se o que o texto afirma é verdade**, no código ou usando o que ele descreve. O que não der para conferir, pergunte ao usuário.
4. **Corrija** o que não passou.
5. **Ponha no PR** uma tabela com o critério e o que mudou. Se o texto é novo, diga como ele atende ao critério. Em ajuste de uma frase, basta uma linha.
