import { test, expect } from '@playwright/test';

test.describe('Frontend Scaffold', () => {
  test('has title and main content', async ({ page }) => {
    await page.goto('/');

    // Check page title
    await expect(page).toHaveTitle(/Frontend Scaffold/);

    // Check main heading
    await expect(page.locator('h1')).toContainText('Frontend Scaffold');

    // Check feature cards are visible
    await expect(page.locator('.grid').first()).toBeVisible();
  });

  test('counter component works correctly', async ({ page }) => {
    await page.goto('/');

    // Wait for the counter component to be loaded
    await page.waitForSelector('.counter-container');

    // Check initial count
    const countDisplay = page.locator('.counter-container span').first();
    await expect(countDisplay).toContainText('5');

    // Test increment button
    await page.locator('sl-button').filter({ hasText: '+1' }).click();
    await expect(countDisplay).toContainText('6');

    // Test decrement button
    await page.locator('sl-button').filter({ hasText: '-1' }).click();
    await expect(countDisplay).toContainText('5');

    // Test reset button
    await page.locator('sl-button').filter({ hasText: 'Reset' }).click();
    await expect(countDisplay).toContainText('0');

    // Test badge changes based on count
    const badge = page.locator('sl-badge');
    await expect(badge).toContainText('Normal');

    // Increment to high number to test warning badge
    for (let i = 0; i < 12; i++) {
      await page.locator('sl-button').filter({ hasText: '+1' }).click();
    }
    await expect(badge).toContainText('High!');

    // Reset and decrement to test danger badge
    await page.locator('sl-button').filter({ hasText: 'Reset' }).click();
    await page.locator('sl-button').filter({ hasText: '-1' }).click();
    await expect(badge).toContainText('Negative');
  });

  test('Shoelace components are rendered', async ({ page }) => {
    await page.goto('/');

    // Check if Shoelace components are present
    await expect(page.locator('sl-icon').first()).toBeVisible();
    await expect(page.locator('sl-button').first()).toBeVisible();
    await expect(page.locator('sl-input')).toBeVisible();
    await expect(page.locator('sl-textarea')).toBeVisible();
    await expect(page.locator('sl-checkbox')).toBeVisible();
    await expect(page.locator('sl-switch')).toBeVisible();
    await expect(page.locator('sl-alert')).toBeVisible();
  });

  test('form interactions work', async ({ page }) => {
    await page.goto('/');

    // Test input field
    const emailInput = page.locator('sl-input[type="email"]');
    await emailInput.fill('test@example.com');
    
    // Test textarea
    const messageTextarea = page.locator('sl-textarea');
    await messageTextarea.fill('This is a test message');

    // Test checkbox
    const checkbox = page.locator('sl-checkbox');
    await checkbox.click();

    // Test switch
    const switchElement = page.locator('sl-switch');
    await switchElement.click();

    // Test submit button is clickable
    const submitButton = page.locator('sl-button').filter({ hasText: 'Submit' });
    await expect(submitButton).toBeVisible();
    await expect(submitButton).toBeEnabled();
  });

  test('responsive design works', async ({ page }) => {
    // Test desktop view
    await page.setViewportSize({ width: 1200, height: 800 });
    await page.goto('/');
    await expect(page.locator('.grid')).toBeVisible();

    // Test mobile view
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('.counter-container')).toBeVisible();
  });

  test('alerts are displayed correctly', async ({ page }) => {
    await page.goto('/');

    // Check that all alert variants are visible
    const primaryAlert = page.locator('sl-alert[variant="primary"]');
    const successAlert = page.locator('sl-alert[variant="success"]');
    const warningAlert = page.locator('sl-alert[variant="warning"]');

    await expect(primaryAlert).toBeVisible();
    await expect(successAlert).toBeVisible();
    await expect(warningAlert).toBeVisible();

    // Check alert content
    await expect(primaryAlert).toContainText('This is a primary alert');
    await expect(successAlert).toContainText('Form submitted successfully!');
    await expect(warningAlert).toContainText('Please check your input');
  });
});