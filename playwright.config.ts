import { defineConfig, devices } from '@playwright/test';

// Porta só dos testes, diferente da 4321 do `pnpm dev`.
const endereco = 'http://localhost:4329/';
const noCi = !!process.env.CI;

export default defineConfig({
  testDir: 'testes/e2e',
  forbidOnly: noCi,
  // No CI, um teste por vez e sem repetir os que falham: repetir esconderia um
  // teste instável. Se falhar, o relatório e o trace ficam anexados à execução.
  workers: noCi ? 1 : undefined,
  retries: 0,
  reporter: noCi ? [['github'], ['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: endereco, trace: noCi ? 'retain-on-failure' : 'off' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    // Testa o site construído, igual ao que vai para o ar.
    command: 'pnpm build && pnpm preview --port 4329',
    url: endereco,
    // Porta ocupada dá erro, em vez de testar o site de outra worktree.
    reuseExistingServer: false,
  },
});
