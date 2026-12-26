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
  use: {
    baseURL: endereco,
    trace: noCi ? 'retain-on-failure' : 'off',
    // Nenhum teste alcança a internet, e por isso nem o Umami, mesmo que esqueça
    // de interceptar: tudo o que não é local vai para um proxy que não existe
    // (ADR 0013). Vale igual para os três motores.
    proxy: { server: 'http://127.0.0.1:9', bypass: 'localhost' },
  },
  // celular.spec.ts é o que só importa no celular: toque e tela pequena.
  projects: [
    ...Object.entries({
      chromium: 'Desktop Chrome',
      firefox: 'Desktop Firefox',
      webkit: 'Desktop Safari',
    }).map(([name, aparelho]) => ({
      name,
      use: { ...devices[aparelho] },
      testIgnore: 'celular.spec.ts',
    })),
    ...Object.entries({ chromium: 'Pixel 7', webkit: 'iPhone 15' }).map(([motor, aparelho]) => ({
      name: `${motor}-celular`,
      use: { ...devices[aparelho] },
      testMatch: 'celular.spec.ts',
    })),
  ],
  webServer: {
    // Testa o site construído, igual ao que vai para o ar, mais os projetos de
    // exemplo de testes/exemplos.
    command: 'pnpm build:exemplos && pnpm preview --port 4329',
    url: endereco,
    // Folga para um computador ocupado: a montagem leva uns 15 segundos.
    timeout: 120_000,
    // Porta ocupada dá erro, em vez de testar o site de outra worktree.
    reuseExistingServer: false,
  },
});
