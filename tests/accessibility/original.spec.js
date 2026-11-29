const { writeFile } = require('node:fs/promises');
const { AxeBuilder } = require('@axe-core/playwright');
const { expect, test } = require('@playwright/test');

const mobile = { width: 390, height: 844 };
const header = (page) => page.locator('#site-navigation');
const footer = (page) => page.locator('#colophon .main-navigation');
const menuLink = (nav, slug) => nav.locator(`a[href$="/${slug}/"]`);

test.beforeEach(async ({ page, baseURL }) => {
  // Keep fixture scans independent of external avatar and other remote requests.
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.origin === baseURL) return route.continue();
    if (url.hostname.endsWith('.gravatar.com') && route.request().resourceType() === 'image') {
      return route.fulfill({
        contentType: 'image/svg+xml',
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>',
      });
    }
    return route.abort();
  });
});

async function audit(page, testInfo) {
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const results = await new AxeBuilder({ page }).analyze();
  await writeFile(testInfo.outputPath('axe-results.json'), JSON.stringify(results, null, 2));

  const findings = results.violations.flatMap(({ id, impact, nodes }) =>
    nodes.map((node) => ({ rule: id, impact: node.impact ?? impact, target: node.target })),
  );
  const blocking = findings.filter(({ impact }) => ['serious', 'critical'].includes(impact));
  const counts = Object.fromEntries(results.violations.map(({ id, nodes }) => [id, nodes.length]));
  console.log(`${testInfo.title}: ${JSON.stringify(counts)}, ${results.incomplete.length} rule(s) for manual review`);
  expect(blocking, 'New serious or critical axe findings. See the full axe report.').toEqual([]);
}

async function hoverNested(page) {
  await menuLink(header(page), 'fixture-index').hover();
  await menuLink(header(page), 'image-widths').hover();
  await expect(menuLink(header(page), 'image-attachments')).toBeInViewport();
}

async function openNested(nav) {
  for (const slug of ['fixture-index', 'image-widths']) {
    const toggle = menuLink(nav, slug).locator('..').locator(':scope > button');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  }
  await expect(menuLink(nav, 'image-attachments')).toBeVisible();
}

test('desktop homepage with video player', async ({ page }, testInfo) => {
  await page.goto('/');
  await expect(page.locator('.mejs-container video')).toBeVisible();
  await audit(page, testInfo);
});

test('desktop fixture index with dropdowns closed', async ({ page }, testInfo) => {
  await page.goto('/fixture-index/');
  await expect(menuLink(header(page), 'image-attachments')).not.toBeInViewport();

  const skip = page.getByRole('link', { name: 'Skip to content' });
  await page.keyboard.press('Tab');
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/fixture-index/#content');
  await page.keyboard.press('Tab');
  await expect(page.locator('main').getByRole('link', { name: 'Image widths' })).toBeFocused();
  await audit(page, testInfo);
});

test('desktop fixture index with nested header expanded', async ({ page }, testInfo) => {
  await page.goto('/fixture-index/');
  await hoverNested(page);
  await audit(page, testInfo);
});

test.describe('mobile public pages', () => {
  test.use({ viewport: mobile });

  test('mobile fixture index with navigation closed', async ({ page }, testInfo) => {
    await page.goto('/fixture-index/');
    const toggle = page.getByRole('button', { name: /^Menu\b/ });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(header(page)).toBeHidden();
    await audit(page, testInfo);
  });

  test('mobile fixture index with nested header expanded', async ({ page }, testInfo) => {
    await page.goto('/fixture-index/');
    const toggle = page.getByRole('button', { name: /^Menu\b/ });
    await toggle.press('Enter');
    await expect(toggle).toBeFocused();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Tab');
    await expect(header(page).getByRole('link', { name: 'Home', exact: true })).toBeFocused();
    await openNested(header(page));
    await audit(page, testInfo);
  });

  test('mobile fixture index with nested footer expanded', async ({ page }, testInfo) => {
    await page.goto('/fixture-index/');
    await openNested(footer(page));
    await audit(page, testInfo);
  });

  test('mobile attachment post with current ancestors expanded', async ({ page }, testInfo) => {
    await page.goto('/image-attachments/');
    await page.getByRole('button', { name: /^Menu\b/ }).click();
    await expect(menuLink(header(page), 'image-attachments')).toBeVisible();
    await expect(menuLink(header(page), 'image-attachments')).toHaveAttribute('aria-current', 'page');
    await audit(page, testInfo);
  });

  test('mobile threaded comments with a child reply active', async ({ page }, testInfo) => {
    await page.goto('/threaded-comments/');
    await page.getByRole('link', { name: 'Reply to Fixture Reply', exact: true }).click();
    await expect(page.locator('ol.comment-list #respond')).toBeVisible();
    await expect(page.locator('#comment')).toHaveAccessibleName(/^Comment/);
    await expect(page.locator('#comment')).toBeFocused();
    await audit(page, testInfo);
    await page.getByRole('link', { name: 'Cancel reply' }).click();
    // Core removes the focused link from view without restoring focus to Reply.
    await expect(page.locator('body')).toBeFocused();
  });
});

for (const width of [390, 1280]) {
  test(`inline images at ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/image-widths/');
    const content = page.locator('article .entry-content');
    for (const [size, name] of [[1200, '1200 by 800'], [400, '400 by 300']]) {
      await expect(content.locator(`img[width="${size}"]`)).toHaveAccessibleName(`Solid fixture image, ${name} pixels`);
    }
    await audit(page, testInfo);
  });
}

for (const [size, viewport, sibling] of [
  ['Narrow', mobile, 'Next Image'],
  ['Wide', { width: 1280, height: 900 }, 'Previous Image'],
]) {
  test(`${size.toLowerCase()} attachment at ${viewport.width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize(viewport);
    await page.goto('/image-attachments/');
    await page.getByRole('link', { name: `${size} attachment`, exact: true }).click();
    await expect(page.locator('#image-navigation').getByRole('link', { name: new RegExp(sibling) })).toBeVisible();
    await audit(page, testInfo);
  });
}

test('desktop threaded comments with top-level form', async ({ page }, testInfo) => {
  await page.goto('/threaded-comments/');
  await expect(page.locator('#comments > #respond')).toBeVisible();
  await audit(page, testInfo);
});

test.describe('JavaScript disabled', () => {
  test.use({ javaScriptEnabled: false });

  test('mobile fallback navigation with visible nested links', async ({ page }) => {
    await page.setViewportSize(mobile);
    await page.goto('/fixture-index/');
    await expect(page.locator('html')).toHaveClass(/\bno-js\b/);
    await expect(page.getByRole('button', { name: /^Menu\b/ })).toHaveCount(0);
    const home = header(page).getByRole('link', { name: 'Home', exact: true });
    await home.focus();
    for (const slug of ['fixture-index', 'about', 'image-widths', 'image-attachments']) {
      await page.keyboard.press('Tab');
      await expect(menuLink(header(page), slug)).toBeFocused();
      await expect(menuLink(header(page), slug)).toBeInViewport();
    }
  });

  test('desktop fallback navigation with CSS hover and offscreen keyboard focus', async ({ page }) => {
    await page.goto('/fixture-index/');
    await expect(page.locator('html')).toHaveClass(/\bno-js\b/);
    await header(page).getByRole('link', { name: 'Home', exact: true }).focus();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    const about = menuLink(header(page), 'about');
    await expect(about).toBeFocused();
    // The fallback's desktop hover styling does not bring keyboard focus onscreen.
    await expect(about).not.toBeInViewport();
    await hoverNested(page);
  });
});
