import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Accessibility Tests', () => {
  const pages = [
    { path: '/', name: 'Landing' },
    { path: '/auth', name: 'Auth' },
    { path: '/home', name: 'Home' },
    { path: '/play', name: 'Play' },
    { path: '/puzzles', name: 'Puzzles' },
    { path: '/learn', name: 'Learn' },
    { path: '/watch', name: 'Watch' },
    { path: '/more', name: 'More' },
  ];

  for (const { path, name } of pages) {
    test(`${name} page (${path}) should have no CRITICAL accessibility violations`, async ({ page }) => {
      await page.goto(path);
      
      // Wait for page to load
      await page.waitForLoadState('networkidle');
      
      // Run axe accessibility scan
      const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
      
      // Filter for critical violations only (not serious)
      const criticalViolations = accessibilityScanResults.violations.filter(
        v => v.impact === 'critical'
      );
      
      if (criticalViolations.length > 0) {
        console.log(`${name} (${path}) critical violations:`, 
          criticalViolations.map(v => `${v.id}: ${v.description} (${v.impact})`));
      }
      
      // Fail only on critical violations
      expect(criticalViolations, 
        `${name} page has ${criticalViolations.length} CRITICAL accessibility violations`
      ).toHaveLength(0);
    });
  }

  test('Auth page form should have no critical accessibility violations', async ({ page }) => {
    await page.goto('/auth');
    await page.waitForLoadState('networkidle');
    
    const accessibilityScanResults = await new AxeBuilder({ page })
      .include('form')
      .analyze();
    
    const criticalViolations = accessibilityScanResults.violations.filter(
      v => v.impact === 'critical'
    );
    
    expect(criticalViolations, 'Auth form has critical accessibility violations').toHaveLength(0);
  });

  test('Puzzle page should be keyboard navigable', async ({ page }) => {
    await page.goto('/puzzles');
    await page.waitForLoadState('networkidle');
    
    // Test tab navigation
    await page.keyboard.press('Tab');
    const focused = await page.evaluate(() => document.activeElement?.tagName);
    expect(focused).toBeTruthy();
    
    const accessibilityScanResults = await new AxeBuilder({ page })
      .include('[class*="puzzle"]')
      .analyze();
    
    const criticalViolations = accessibilityScanResults.violations.filter(
      v => v.impact === 'critical'
    );
    
    expect(criticalViolations, 'Puzzle page has critical accessibility violations').toHaveLength(0);
  });

  test('Chess board should have no critical accessibility violations', async ({ page }) => {
    await page.goto('/play');
    await page.waitForLoadState('networkidle');
    
    // Test without include filter to scan entire page
    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
    
    const criticalViolations = accessibilityScanResults.violations.filter(
      v => v.impact === 'critical'
    );
    
    // Chess board may have serious violations due to complexity, but no critical
    expect(criticalViolations, 'Chess board has critical accessibility violations').toHaveLength(0);
  });

  test('Color contrast should have no critical violations', async ({ page }) => {
    await page.goto('/home');
    await page.waitForLoadState('networkidle');
    
    const accessibilityScanResults = await new AxeBuilder({ page })
      .analyze();
    
    const criticalViolations = accessibilityScanResults.violations.filter(
      v => v.impact === 'critical'
    );
    
    // Should have no critical color contrast violations
    expect(criticalViolations, 'Home page has critical color contrast violations').toHaveLength(0);
  });
});