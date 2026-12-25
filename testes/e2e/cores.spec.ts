import { expect, test } from '@playwright/test';

// O Chrome do Android pode escurecer por conta própria os sites sem tema escuro.
// O site só tem o tema claro, então as cores não podem mudar (issue #22).

for (const caminho of ['/pt-br/', '/en/projects/calculadora-dias-uteis/', '/404/']) {
  test(`${caminho} mantém as cores com o escurecimento automático do Chrome`, async ({ page }) => {
    await page.goto(caminho);
    await page.evaluate(() => document.fonts.ready);
    const claro = await page.screenshot();

    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setAutoDarkModeOverride', { enabled: true });
    await page.emulateMedia({ colorScheme: 'dark' });

    const escuro = await page.screenshot();
    expect(escuro.equals(claro)).toBe(true);
  });
}
