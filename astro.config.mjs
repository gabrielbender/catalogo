import mdx from '@astrojs/mdx';
import { defineConfig } from 'astro/config';

// Cada modo tem o seu cache, para os projetos de exemplo não se misturarem com o
// site de produção nem sumirem da prévia.
const exemplos = process.argv.includes('exemplos');

export default defineConfig({
  cacheDir: exemplos ? './node_modules/.astro-exemplos' : './node_modules/.astro',
  site: 'https://oficina.gabrielbender.workers.dev',
  output: 'static',
  trailingSlash: 'always',
  integrations: [mdx()],
});
