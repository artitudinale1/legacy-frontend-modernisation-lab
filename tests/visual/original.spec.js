const { expect, test } = require('@playwright/test');

const menu = (page) => page.locator('#site-navigation');
const menuLink = (nav, path) => nav.locator(`a[href$="/${path}/"]`);
const dropdown = (nav, path) => menuLink(nav, path).locator('..').locator(':scope > .dropdown-toggle');

test.beforeEach(async ({ page, baseURL }) => {
  // WordPress author and comment avatars come from Gravatar. Keep their slots
  // but replace the remote bytes with the same blank image in every run.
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

async function ready(page) {
  await page.evaluate(async () => {
    const images = Array.from(document.images);
    for (const image of images) image.loading = 'eager';
    await Promise.all([document.fonts.ready, ...images.map((image) => image.decode())]);
  });
}

async function capture(page, filename, options) {
  await ready(page);
  await expect(page).toHaveScreenshot(filename, options);
}

for (const width of [375, 800, 909, 910, 1280]) {
  test(`fixture index with closed menus at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/fixture-index/');
    await expect(dropdown(menu(page), 'fixture-index')).toHaveCount(1);
    if (width < 910) {
      await expect(page.locator('#menu-toggle')).toHaveAttribute('aria-expanded', 'false');
      await expect(menu(page)).toBeHidden();
    } else {
      await expect(menu(page)).toBeVisible();
      await expect(menuLink(menu(page), 'image-attachments')).not.toBeInViewport();
    }
    await capture(page, `fixture-index-${width}.png`);
  });
}

test('desktop two-level header flyout', async ({ page }) => {
  await page.goto('/fixture-index/');
  await ready(page);
  await menuLink(menu(page), 'fixture-index').hover();
  await menuLink(menu(page), 'image-widths').hover();
  await expect(menuLink(menu(page), 'image-attachments')).toBeInViewport();
  await capture(page, 'desktop-header-nested-1280.png');
});

for (const location of ['header', 'footer']) {
  test(`mobile ${location} shows both nested menu levels`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 900 });
    await page.goto('/fixture-index/');
    await ready(page);
    if (location === 'header') await page.locator('#menu-toggle').click();
    const nav = location === 'header' ? menu(page) : page.locator('#colophon .main-navigation');
    await dropdown(nav, 'fixture-index').click();
    await dropdown(nav, 'image-widths').click();
    await expect(menuLink(nav, 'image-attachments')).toBeVisible();
    await capture(page, `mobile-${location}-nested-375.png`, { fullPage: true });
  });
}

for (const width of [375, 1280]) {
  test(`wide and narrow inline images at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/image-widths/');
    await expect(page.locator('article .entry-content img.size-full')).toHaveCount(2);
    await capture(page, `inline-images-${width}.png`, { fullPage: true });
  });
}

test('wide image expands below the entry meta', async ({ page }) => {
  await page.setViewportSize({ width: 1281, height: 900 });
  await page.goto('/image-widths/');
  await ready(page);
  const content = page.locator('article .entry-content');
  const wide = content.locator('img[width="1200"]');
  await expect(wide).not.toHaveClass(/\bbelow-entry-meta\b/);
  // Reuse the functional baseline's browser-only spacer. The fixture's first
  // image otherwise starts beside the meta at this viewport.
  await content.locator('figure').first().evaluate((figure) => {
    const spacer = document.createElement('div');
    spacer.style.height = '250px';
    figure.before(spacer);
  });
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(wide).toHaveClass(/\bbelow-entry-meta\b/);
  await expect(content.locator('img[width="1200"] + figcaption')).toHaveClass(/\bbelow-entry-meta\b/);
  expect((await wide.boundingBox()).x).toBeLessThan((await content.boundingBox()).x);
  await capture(page, 'below-entry-meta-1280.png', { fullPage: true });
});

test('aligned blockquotes', async ({ page }) => {
  await page.goto('/aligned-blockquotes/');
  await expect(page.locator('blockquote.alignright')).toHaveClass(/\bbelow-entry-meta\b/);
  await capture(page, 'aligned-blockquotes-1280.png', { fullPage: true });
});

for (const size of ['Narrow', 'Wide']) {
  test(`${size} image attachment and sibling navigation`, async ({ page }) => {
    await page.goto('/image-attachments/');
    await page.getByRole('link', { name: `${size} attachment`, exact: true }).click();
    await expect(page.locator('.image-navigation a')).toHaveCount(1);
    await capture(page, `attachment-${size.toLowerCase()}-1280.png`, { fullPage: true });
  });
}

test('threaded comments with the reply form open under the child', async ({ page }) => {
  await page.goto('/threaded-comments/');
  await ready(page);
  await page.getByRole('link', { name: 'Reply to Fixture Reply', exact: true }).click();
  await expect(page.locator('ol.comment-list #respond')).toBeVisible();
  await capture(page, 'threaded-reply-1280.png', { fullPage: true });
});

test.describe('JavaScript disabled', () => {
  test.use({ javaScriptEnabled: false });

  for (const width of [375, 1280]) {
    test(`nested navigation at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/fixture-index/');
      await ready(page);
      await expect(page.locator('html')).toHaveClass(/\bno-js\b/);
      if (width >= 910) {
        await menuLink(menu(page), 'fixture-index').hover();
        await menuLink(menu(page), 'image-widths').hover();
      }
      await expect(menuLink(menu(page), 'image-attachments')).toBeInViewport();
      await capture(page, `no-js-navigation-${width}.png`, { fullPage: width < 910 });
    });
  }
});
