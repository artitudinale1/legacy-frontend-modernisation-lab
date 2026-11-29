const { expect, test } = require('@playwright/test');

test('attachment arrows follow sibling links and leave focused input alone', async ({ page }) => {
  await page.goto('/image-attachments/');
  const fixtureLinks = page.locator('article .entry-content');
  const narrowLink = fixtureLinks.getByRole('link', { name: 'Narrow attachment', exact: true });
  await fixtureLinks.getByRole('link', { name: 'Wide attachment', exact: true }).click();
  const wide = page.url();
  await page.goBack();
  await narrowLink.click();
  const narrow = page.url();
  await expect(page.locator('.image-navigation .nav-next a')).toHaveAttribute('href', wide);
  await expect(page.locator('.image-navigation .nav-previous a')).toHaveCount(0);

  for (const [key, destination] of [['ArrowRight', wide], ['ArrowLeft', narrow]]) {
    const input = page.locator('input[type="search"]').first();
    await expect(input).toBeVisible();
    await input.fill('abc');
    await input.press(key === 'ArrowRight' ? 'Home' : 'End');
    await input.press(key);
    await expect(input).toBeFocused();
    await expect(input).toHaveJSProperty('selectionStart', key === 'ArrowRight' ? 1 : 2);
    await input.blur();
    await page.keyboard.press(key);
    await expect(page).toHaveURL(destination);
  }
});

test('reply to a nested comment moves and restores the form', async ({ page }) => {
  await page.goto('/threaded-comments/');
  const parent = page.locator('li.comment').filter({ has: page.locator(':scope > article').getByText('Parent comment.', { exact: true }) });
  const child = parent.locator(':scope > .children > li.comment').filter({ hasText: 'Child comment.' });
  await expect(child.locator(':scope > .children > li.comment')).toContainText('Grandchild comment.');
  const reply = child.locator(':scope > article .comment-reply-link');
  const commentId = await reply.getAttribute('data-commentid');
  await reply.click();
  const form = page.locator('#respond');
  await expect(child.locator(':scope > #respond')).toBeVisible();
  await expect(form.locator('#comment_parent')).toHaveValue(commentId);
  await expect(form.locator('#comment')).toBeEditable();
  await form.getByRole('link', { name: 'Cancel reply' }).click();
  await expect(page.locator('#comments > #respond')).toBeVisible();
  await expect(form.locator('#comment_parent')).toHaveValue('0');
  await expect(page).toHaveURL('/threaded-comments/');
});

const jquery = '/wp-includes/js/jquery/';
const media = '/wp-includes/js/mediaelement/';
const modernised = process.env.THEME_ARM === 'twentysixteen-modernised';

for (const [path, hasVideo] of [['/fixture-index/', false], ['/', true], ['/video-control/', true]]) {
  test(`public script requests on ${path}`, async ({ page }) => {
    const responses = new Map();
    page.on('response', (response) => {
      const url = new URL(response.url());
      if (response.request().resourceType() === 'script' && url.origin === 'http://127.0.0.1:18080') {
        responses.set(url.pathname, { version: url.searchParams.get('ver'), status: response.status() });
      }
    });
    await page.goto(path);
    if (modernised && !hasVideo) {
      expect([...responses.keys()].filter((url) => url.startsWith(jquery))).toEqual([]);
    } else {
      expect(responses.get(`${jquery}jquery.min.js`)).toEqual({ version: '3.7.1', status: 200 });
      expect(responses.get(`${jquery}jquery-migrate.min.js`)).toEqual({ version: '3.4.1', status: 200 });
    }
    expect(responses.get('/wp-content/themes/twentysixteen/js/functions.js')?.status).toBe(200);

    if (hasVideo) {
      for (const file of ['mediaelement-and-player.min.js', 'wp-mediaelement.min.js']) {
        expect(responses.get(`${media}${file}`)?.status).toBe(200);
      }
      await expect(page.locator('.mejs-container video')).toBeVisible();
    } else {
      expect([...responses.keys()].filter((url) => url.startsWith(media))).toEqual([]);
      await expect(page.locator('video')).toHaveCount(0);
    }
  });
}

test('aligned blockquote below the entry meta loses its class on mobile', async ({ page }) => {
  await page.goto('/aligned-blockquotes/');
  const content = page.locator('article .entry-content');
  const right = content.locator('blockquote.alignright');
  await expect(right).toHaveClass(/\bbelow-entry-meta\b/);
  await expect(content.locator('blockquote.below-entry-meta')).toHaveCount(1);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(right).not.toHaveClass(/\bbelow-entry-meta\b/);
});

test('only the wide image extends into the meta column when both images are below it', async ({ page }) => {
  await page.goto('/image-widths/');
  const content = page.locator('article .entry-content');
  const wide = content.locator('img.size-full[width="1200"]');
  const narrow = content.locator('img.size-full[width="400"]');
  await expect(wide).not.toHaveClass(/\bbelow-entry-meta\b/);

  // The shipped wide image starts beside the meta. Add space only in this page.
  await content.locator('figure').first().evaluate((figure) => {
    const spacer = document.createElement('div');
    spacer.style.height = '250px';
    figure.before(spacer);
  });
  await page.setViewportSize({ width: 1281, height: 900 });
  const meta = await page.locator('article .entry-footer').boundingBox();
  for (const image of [wide, narrow]) {
    expect((await image.boundingBox()).y).toBeGreaterThan(meta.y + meta.height + 28);
  }
  await expect(wide).toHaveClass(/\bbelow-entry-meta\b/);
  await expect(content.locator('img[width="1200"] + figcaption')).toHaveClass(/\bbelow-entry-meta\b/);
  await expect(narrow).not.toHaveClass(/\bbelow-entry-meta\b/);
  expect((await wide.boundingBox()).x).toBeLessThan((await content.boundingBox()).x);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(wide).not.toHaveClass(/\bbelow-entry-meta\b/);
  // The original resize handler leaves the sibling caption class behind.
  await expect(content.locator('img[width="1200"] + figcaption')).toHaveClass(/\bbelow-entry-meta\b/);
});
