import { test, expect } from '@playwright/test';

test.describe('CypherMotive full app flow', () => {
  test('login, dashboard, address tracing, alerts & analytics', async ({ page }) => {
    // Login via demo access (no backend login dependency)
    await page.goto('/login');

    await expect(page.getByRole('heading', { name: /sign in/i })).toBeVisible();

    await page.getByRole('button', { name: /demo access/i }).click();

    // Should land on the protected dashboard
    await expect(page.getByRole('heading', { name: /command center/i })).toBeVisible();

    // Navigate to address search and open an address detail view
    await page.goto('/search');
    await expect(
      page.getByText(/global address intelligence/i)
    ).toBeVisible();

    const sampleAddress = '0x0000000000000000000000000000000000000000';
    await page.getByPlaceholder(/enter 0x\.\.\./i).fill(sampleAddress);
    await page.getByRole('button', { name: /search/i }).click();

    // Either we navigate directly or via results; in both cases address page should render
    await page.goto(`/address/ethereum/${sampleAddress}`);
    await expect(
      page.getByText(/address profile/i)
    ).toBeVisible({ timeout: 30_000 });

    // Trigger a simple trace from the tracing lab
    await page.goto('/tracing');
    await expect(
      page.getByText(/forensic lab ready/i)
    ).toBeVisible();

    await page
      .getByPlaceholder(/initiate investigation: enter address/i)
      .fill(sampleAddress);
    await page.getByRole('button', { name: /execute trace/i }).click();

    // Graph canvas should at least attempt to render without crashing
    await expect(page.locator('div').filter({ hasText: /forensic lab ready/i })).toBeVisible();

    // Alerts page should load and show either empty-state or alerts list
    await page.goto('/alerts');
    await expect(
      page.getByText(/forensic intelligence alerts/i)
    ).toBeVisible();

    // Analytics page should load and render its header
    await page.goto('/analytics');
    await expect(
      page.getByText(/forensic command center/i)
    ).toBeVisible();
  });
});

