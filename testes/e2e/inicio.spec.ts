import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('a página inicial abre e mostra o nome do site', async ({ page }) => {
  const resposta = await page.goto('/');
  expect(resposta?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Oficina do Gabriel');
});

test('a página inicial não tem violações de acessibilidade (WCAG 2.1 AA)', async ({ page }) => {
  await page.goto('/');
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(violations).toEqual([]);
});

test('a página inicial avisa que o site está em construção', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Site em construção. Os projetos vão aparecer aqui.')).toBeVisible();
});

test('sem a variável da hospedagem, os buscadores podem indexar a página', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
});
