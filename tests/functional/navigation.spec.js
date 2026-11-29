const { expect, test } = require('@playwright/test');

const header = (page) => page.locator('#site-navigation');
const footer = (page) => page.locator('#colophon .main-navigation');
// Desktop dropdown arrows contribute a CSS-generated glyph to the link name.
const link = (nav, name) => nav.getByRole('link', { name: new RegExp(`^${name}(?: |$)`) });
const branch = (nav, path) => nav.locator(`a[href$="/${path}/"]`).locator('..');

test('desktop hover opens both header submenu levels and follows the leaf', async ({ page }) => {
  await page.goto('/');
  const nav = header(page);
  await expect(page.locator('#menu-toggle')).toBeHidden();
  await expect(footer(page)).toBeHidden();
  await expect(link(nav, 'About')).not.toBeInViewport();
  await link(nav, 'Fixture index').hover();
  await expect(link(nav, 'About')).toBeInViewport();
  await link(nav, 'Image widths').hover();
  await expect(link(nav, 'Image attachments')).toBeInViewport();
  await link(nav, 'Image attachments').click();
  await expect(page).toHaveURL('/image-attachments/');
});

test('desktop Tab and Enter reach nested links through focus', async ({ page }) => {
  await page.goto('/');
  const nav = header(page);
  const parent = branch(nav, 'fixture-index');
  await link(nav, 'Home').focus();
  for (const name of ['Fixture index', 'About', 'Image widths', 'Image attachments']) {
    await page.keyboard.press('Tab');
    await expect(link(nav, name)).toBeFocused();
    await expect(link(nav, name)).toBeInViewport();
    await expect(parent).toHaveClass(/\bfocus\b/);
  }
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/image-attachments/');
});

test('909/910px switches header, footer and menu ARIA while preserving the open state', async ({ page }) => {
  await page.setViewportSize({ width: 909, height: 900 });
  await page.goto('/');
  const toggle = page.locator('#menu-toggle');
  const panel = page.locator('#site-header-menu');
  const controlled = [toggle, header(page), page.locator('#social-navigation')];
  await expect(toggle).toHaveAttribute('aria-controls', 'site-navigation social-navigation');
  await expect(panel).toBeHidden();
  await expect(footer(page)).toBeVisible();
  for (const element of controlled) await expect(element).toHaveAttribute('aria-expanded', 'false');

  await toggle.click();
  await expect(panel).toBeVisible();
  await expect(panel).toHaveClass(/\btoggled-on\b/);
  for (const element of controlled) await expect(element).toHaveAttribute('aria-expanded', 'true');

  await page.setViewportSize({ width: 910, height: 900 });
  await expect(toggle).toBeHidden();
  await expect(header(page)).toBeVisible();
  await expect(footer(page)).toBeHidden();
  await expect(toggle).not.toHaveAttribute('aria-controls', /.+/);
  for (const element of controlled) await expect(element).not.toHaveAttribute('aria-expanded', /.+/);

  await page.setViewportSize({ width: 909, height: 900 });
  await expect(toggle).toHaveAttribute('aria-controls', 'site-navigation social-navigation');
  for (const element of controlled) await expect(element).toHaveAttribute('aria-expanded', 'true');
  await toggle.click();
  await expect(panel).toBeHidden();
  for (const element of controlled) await expect(element).toHaveAttribute('aria-expanded', 'false');
});

for (const [location, navigation] of [['header', header], ['footer', footer]]) {
  test(`mobile ${location} keyboard toggles both submenu levels and their ARIA state`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    if (location === 'header') await page.getByRole('button', { name: 'Menu', exact: true }).press('Enter');
    const nav = navigation(page);
    const outer = branch(nav, 'fixture-index');
    const inner = branch(nav, 'image-widths');
    for (const item of [outer, inner]) {
      const button = item.locator(':scope > button');
      const submenu = item.locator(':scope > ul');
      await expect(item).toHaveAttribute('aria-haspopup', 'true');
      await expect(button).toHaveAttribute('aria-expanded', 'false');
      await expect(button).toHaveAccessibleName(/^expand child menu\b/);
      await expect(submenu).toBeHidden();
      await button.press('Enter');
      await expect(button).toHaveAttribute('aria-expanded', 'true');
      await expect(button).toHaveAccessibleName(/^collapse child menu\b/);
      await expect(submenu).toBeVisible();
    }
    const leaf = link(nav, 'Image attachments');
    await page.keyboard.press('Tab');
    await expect(leaf).toBeFocused();
    const innerToggle = inner.locator(':scope > button');
    await innerToggle.press('Space');
    await expect(innerToggle).toHaveAttribute('aria-expanded', 'false');
    await expect(innerToggle).toHaveAccessibleName(/^expand child menu\b/);
    await expect(leaf).toBeHidden();
    await innerToggle.press('Space');
    await leaf.click();
    await expect(page).toHaveURL('/image-attachments/');
  });
}

test.describe('mobile contexts', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('touch opens the header and current ancestors are already expanded in both menus', async ({ page }) => {
    await page.goto('/image-attachments/');
    await page.locator('#menu-toggle').tap();
    for (const nav of [header(page), footer(page)]) {
      for (const path of ['fixture-index', 'image-widths']) {
        const item = branch(nav, path);
        await expect(item).toHaveClass(/\bcurrent-menu-ancestor\b/);
        await expect(item.locator(':scope > button')).toHaveClass(/\btoggled-on\b/);
        await expect(item.locator(':scope > ul')).toBeVisible();
        // Original theme exposes the open submenu with stale collapsed ARIA.
        await expect(item.locator(':scope > button')).toHaveAttribute('aria-expanded', 'false');
      }
      await expect(link(nav, 'Image attachments')).toHaveAttribute('aria-current', 'page');
    }
    const currentToggle = branch(footer(page), 'image-widths').locator(':scope > button');
    await currentToggle.tap();
    await expect(link(footer(page), 'Image attachments')).toBeHidden();
    await expect(currentToggle).toHaveAttribute('aria-expanded', 'true');
    await link(header(page), 'About').tap();
    await expect(page).toHaveURL('/about/');
  });
});

test.describe('wide touch', () => {
  test.use({ hasTouch: true });

  test('first tap reveals a submenu and an outside tap dismisses it', async ({ page }) => {
    await page.goto('/');
    const nav = header(page);
    const parent = branch(nav, 'fixture-index');
    await link(nav, 'Fixture index').tap();
    await expect(page).toHaveURL('/');
    await expect(parent).toHaveClass(/\bfocus\b/);
    await expect(link(nav, 'About')).toBeInViewport();
    await page.locator('.site-description').tap();
    await expect(parent).not.toHaveClass(/\bfocus\b/);
    await expect(link(nav, 'About')).not.toBeInViewport();
    await link(nav, 'Fixture index').tap();
    await link(nav, 'Fixture index').tap();
    await expect(page).toHaveURL('/fixture-index/');
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('mobile header and footer expose nested links without toggles', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/\bno-js\b/);
    await expect(page.locator('#menu-toggle')).toBeHidden();
    await expect(page.locator('.dropdown-toggle')).toHaveCount(0);
    for (const nav of [header(page), footer(page)]) await expect(link(nav, 'Image attachments')).toBeVisible();
    await link(footer(page), 'Image attachments').click();
    await expect(page).toHaveURL('/image-attachments/');
  });

  test('desktop CSS hover exposes nested header links', async ({ page }) => {
    await page.goto('/');
    const nav = header(page);
    await link(nav, 'Fixture index').hover();
    await link(nav, 'Image widths').hover();
    await expect(link(nav, 'Image attachments')).toBeInViewport();
    await link(nav, 'Image attachments').click();
    await expect(page).toHaveURL('/image-attachments/');
  });
});
