// Gera src/visual/quadro/previas/{pt-br,en}.png: o CSS de verdade do Quadro,
// com os textos de src/i18n, num quadro de 800×420 em escala 1,5 (1200×630).
// Rode com pnpm previas quando mudar o nome, o subtítulo ou o visual.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import { en } from '../src/i18n/en.ts';
import { ptBr } from '../src/i18n/pt-br.ts';

const raiz = resolve(import.meta.dirname, '..');
const pnpm = join(raiz, 'node_modules/.pnpm');
const pasta = readdirSync(pnpm).find((nome) => nome.startsWith('sharp@'));
const sharp = createRequire(join(pnpm, pasta, 'node_modules/sharp/package.json'))('sharp');

const tipos = {
  html: 'text/html; charset=utf-8',
  css: 'text/css',
  svg: 'image/svg+xml',
  woff2: 'font/woff2',
};
const navegador = await chromium.launch();
const pagina = await navegador.newPage({
  viewport: { width: 800, height: 420 },
  deviceScaleFactor: 1.5,
});

for (const [arquivo, lang, textos] of [
  ['pt-br', 'pt-BR', ptBr],
  ['en', 'en', en],
]) {
  const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8">
<link rel="stylesheet" href="/src/visual/quadro/tokens.css">
<link rel="stylesheet" href="/src/visual/quadro/estilo.css">
<style>
  body { height: 420px; min-height: 0; overflow: hidden; justify-content: center; }
  .cabecalho { background: none; }
  .topo { flex-direction: column; align-items: center; gap: 28px; padding: 0; text-align: center; }
  .topo > * { flex: none; }
  .topo > img { width: 540px; }
</style></head><body><header class="cabecalho"><div class="topo">
<div><h1 class="nome-site">${textos.nomeDoSite}</h1><p class="subtitulo">${textos.subtitulo}</p></div>
<img src="/src/visual/quadro/desenhos/ferramentas.svg" alt="">
</div></header></body></html>`;

  await pagina.unrouteAll();
  await pagina.route('http://previa.local/**', (rota) => {
    const { pathname } = new URL(rota.request().url());
    if (pathname === `/${arquivo}`) return rota.fulfill({ contentType: tipos.html, body: html });
    return rota.fulfill({
      contentType: tipos[pathname.split('.').pop()],
      body: readFileSync(join(raiz, pathname)),
    });
  });
  await pagina.goto(`http://previa.local/${arquivo}`);
  await pagina.evaluate('document.fonts.ready.then(() => null)');
  const foto = await pagina.screenshot();
  const destino = join(raiz, `src/visual/quadro/previas/${arquivo}.png`);
  // Poucas cores chapadas: a paleta indexada reduz bem sem diferença visível.
  await sharp(foto)
    .png({ palette: true, quality: 90, compressionLevel: 9, effort: 10 })
    .toFile(destino);
  console.log(arquivo, foto.length, '->', statSync(destino).size, pathToFileURL(destino).href);
}
await navegador.close();
