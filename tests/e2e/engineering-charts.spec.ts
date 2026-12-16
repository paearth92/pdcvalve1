import { expect, test, type Page } from '@playwright/test';

async function expectPlottedLine(page: Page) {
  const line = page.locator('.recharts-line-curve').first();
  await expect(line).toBeVisible();
  await expect(line).toHaveAttribute('d', /^M.*[CL]/);
}

test('valve torque and Cv charts plot the source values on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/products/butterfly-damper-valves/econotrol');

  await expectPlottedLine(page);
  await expect(page.getByText('150 / 95 lb-in', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Cv / Flow', exact: true }).click();
  await expect(page.getByText('90 / 90 Cv', { exact: true })).toBeVisible();
  await expectPlottedLine(page);
});

test('same-size valves retain their separate Cv curves by pressure class', async ({ page }) => {
  await page.goto('/products/butterfly-valves/high-performance');

  for (const [pressureClass, fullOpenCv] of [[150, '2,200'], [300, '1,900'], [600, '1,100']] as const) {
    await page.getByRole('button', { name: `8" · ANSI Class ${pressureClass}`, exact: true }).click();
    await expect(page.getByText(`90 / ${fullOpenCv} Cv`, { exact: true })).toBeVisible();
    await expectPlottedLine(page);
  }
});

for (const [name, route] of [
  ['double-acting actuator', '/products/pneumatic-actuators/double-acting'],
  ['spring-return actuator', '/products/pneumatic-actuators/spring-return'],
  ['electric actuator', '/products/electric-actuators/pdcq'],
]) {
  test(`${name} plots its torque data`, async ({ page }) => {
    await page.goto(route);
    await expectPlottedLine(page);
  });
}
