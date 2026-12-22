import { defineConfig, devices } from '@playwright/test';

// Porta só dos testes, diferente da 4321 do `pnpm dev`.
const endereco = 'http://localhost:4329/';

export default defineConfig({
  testDir: 'testes/e2e',
  forbidOnly: !!process.env.CI,
  use: { baseURL: endereco },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    // Testa o site construído, igual ao que vai para o ar.
    command: 'pnpm build && pnpm preview --port 4329',
    url: endereco,
    // Porta ocupada dá erro, em vez de testar o site de outra worktree.
    reuseExistingServer: false,
  },
});
