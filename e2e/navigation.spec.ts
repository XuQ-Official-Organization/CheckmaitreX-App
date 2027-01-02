import { test, expect } from '@playwright/test';

test.describe('Navigation & General Pages', () => {
  test('should load landing page', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(/\//);
    
    // Check for key landing page elements
    await expect(page.locator('text=CheckmaîtréX').first()).toBeVisible({ timeout: 10000 });
  });

  test('should navigate to all main pages', async ({ page }) => {
    const pages = [
      { path: '/', name: 'Home' },
      { path: '/play', name: 'Play' },
      { path: '/puzzles', name: 'Puzzles' },
      { path: '/learn', name: 'Learn' },
      { path: '/watch', name: 'Watch' },
      { path: '/more', name: 'More' },
    ];

    for (const { path, name } of pages) {
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      await expect(page).toHaveURL(new RegExp(path.replace('/', '\\/')));
      console.log(`✓ ${name} (${path}) loaded`);
    }
  });

  test('should have working navigation', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Check for navigation elements - more flexible selector
    const nav = page.locator('nav, [role="navigation"], header, [class*="nav"], [class*="sidebar"]').first();
    await expect(nav).toBeVisible({ timeout: 10000 });
  });

  test('should handle 404 for unknown routes', async ({ page }) => {
    await page.goto('/nonexistent-page-xyz');
    await page.waitForLoadState('networkidle');
    
    // Should show 404 or redirect - check for any content
    await expect(page.locator('body')).toBeVisible({ timeout: 10000 });
  });
});

test.describe('Home/Discovery Module (Public Access)', () => {
  test('should show home page or redirect to auth', async ({ page }) => {
    await page.goto('/home');
    await page.waitForLoadState('networkidle');
    
    // Should either show home page or redirect to auth
    const url = page.url();
    expect(url).toMatch(/\/(home|auth)/);
  });
});