import { test, expect } from '@playwright/test';

test('responsive layout, asset requests, and console', async ({ page }, testInfo) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('response', response => { if (!response.ok() && response.status() !== 304) errors.push(response.url()); });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [width, height] of [...[320,375,390,430,768,820,1024,1280,1440,1920].map(w => [w, w < 768 ? 844 : 1024]), [667,375], [844,390], [768,500]]) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    if ([390, 820, 1440].includes(width)) {
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.querySelectorAll('.product-image img, .gallery-photo img')].map(img => { img.loading = 'eager'; return img.decode(); }));
      });
      const screenshot = testInfo.outputPath(`nightlux-${width}.png`);
      await page.screenshot({ path: screenshot, fullPage: true });
      await testInfo.attach(`Nightlux ${width}px`, { path: screenshot, contentType: 'image/png' });
    }
  }
  expect(errors).toEqual([]);
});

test('mobile keyboard navigation, independent socket selection, and inquiry', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  const menu = page.getByRole('button', { name: 'Open navigation' });
  await menu.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog', { name: 'Mobile navigation' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await menu.click();
  await page.getByRole('navigation', { name: 'Mobile navigation' }).getByRole('link', { name: 'Products' }).click();
  await expect(page).toHaveURL(/#products$/);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  const cards = page.locator('.product-card');
  await cards.nth(1).getByRole('radio', { name: 'H4' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(cards.nth(1).getByRole('radio', { name: 'H11' })).toBeChecked();
  await expect(cards.nth(0).getByRole('radio', { name: 'H4' })).toBeChecked();
  await expect(cards.nth(1).locator('.price')).toContainText('₱1,400');
  const inquire = cards.nth(1).getByRole('button', { name: 'Inquire about S2' });
  await inquire.click();
  const dialog = page.getByRole('dialog', { name: 'NIGHTLUX S2' });
  await expect(dialog.getByRole('textbox')).toHaveValue(/NIGHTLUX S2, H11 \(₱1,400\)/);
  await dialog.getByRole('button', { name: 'Copy message' }).click();
  await expect(dialog.getByRole('status')).toHaveText('Message copied.');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('NIGHTLUX S2, H11');
  await expect(dialog.getByRole('link', { name: 'Open Facebook' })).toHaveAttribute('href', 'https://www.facebook.com/people/Nightlux-Led/61589553603663/');
  await page.keyboard.press('Escape');
  await expect(inquire).toBeFocused();
  const contact = page.locator('#contact');
  await expect(contact.getByText(/Become a NIGHTLUX partner and earn commissions/)).toBeVisible();
  await expect(contact.getByRole('link', { name: 'Message NIGHTLUX on Facebook' })).toHaveAttribute('href', 'https://www.facebook.com/people/Nightlux-Led/61589553603663/');
  await expect(contact.getByRole('link', { name: '09762797953' })).toHaveAttribute('href', 'tel:+639762797953');
});

test('video selects one source, responds to rotation, and falls back on error or reduced motion', async ({ page }) => {
  const videoRequests = [];
  page.on('request', request => { if (request.url().endsWith('.mp4')) videoRequests.push(new URL(request.url()).pathname); });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const video = page.locator('.hero video');
  await expect(video).toHaveAttribute('src', /portrait\.mp4$/);
  await expect(page.getByRole('button', { name: 'Pause hero video' })).toBeVisible();
  await expect.poll(() => video.evaluate(el => el.duration)).toBeGreaterThan(9.9);
  expect([...new Set(videoRequests)]).toEqual(['/media/hero/portrait.mp4']);
  const pause = page.getByRole('button', { name: 'Pause hero video' });
  await expect(pause).toHaveCSS('clip-path', 'inset(50%)');
  await pause.press('Enter');
  await expect.poll(() => video.evaluate(el => el.paused)).toBe(true);
  await page.getByRole('button', { name: 'Play hero video' }).press('Enter');
  await expect.poll(() => video.evaluate(el => el.paused)).toBe(false);
  await page.setViewportSize({ width: 667, height: 375 });
  await expect(video).toHaveAttribute('src', /landscape\.mp4$/);
  await expect(page.getByRole('button', { name: 'Pause hero video' })).toBeVisible();
  await expect.poll(() => video.evaluate(el => el.duration)).toBeGreaterThan(9.9);
  await video.evaluate(el => { el.currentTime = el.duration - 0.2; });
  await expect.poll(() => video.evaluate(el => el.currentTime)).toBeLessThan(1);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(video).toHaveCount(0);
  await expect(page.locator('.hero picture img')).toBeVisible();
  const failed = page.waitForEvent('requestfailed', request => request.url().endsWith('landscape.mp4'));
  await page.route('**/*.mp4', route => route.abort());
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await failed;
  await expect(video).toHaveCount(0);
  await expect(page.locator('.hero picture img')).toBeVisible();
});

test('data saver avoids video requests and clipboard denial selects the message', async ({ page }) => {
  await page.addInitScript(() => {
    const connection = Object.assign(new EventTarget(), { saveData: true });
    Object.defineProperty(navigator, 'connection', { value: connection });
    Object.defineProperty(navigator, 'clipboard', { value: undefined });
  });
  const videos = [];
  page.on('request', request => { if (request.url().endsWith('.mp4')) videos.push(request.url()); });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Play hero video' })).toBeVisible();
  await expect(page.locator('.hero video')).toHaveCount(0);
  await page.getByRole('button', { name: 'Inquire about S3' }).click();
  await page.getByRole('button', { name: 'Copy message' }).click();
  const message = page.getByRole('textbox');
  await expect(message).toBeFocused();
  expect(await message.evaluate(field => field.selectionEnd - field.selectionStart)).toBe((await message.inputValue()).length);
  expect(videos).toEqual([]);
});

test('visible ads autoplay muted, pause with the marquee, and open on demand', async ({ page }) => {
  const ads = [];
  page.on('request', request => { if (/\/ads\/.*\.mp4$/.test(request.url())) ads.push(new URL(request.url()).pathname); });
  await page.goto('/');
  const card = page.locator('.product-card').first();
  await card.hover();
  await expect(card).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, -5)');
  const strip = page.locator('.video-strip');
  expect(ads).toEqual([]);
  await strip.scrollIntoViewIfNeeded();
  await page.mouse.move(1, 1);
  await expect.poll(() => strip.evaluate(row => row.scrollLeft)).toBeGreaterThan(1);
  const preview = strip.locator('video').first();
  await expect.poll(() => preview.evaluate(video => !video.paused && video.muted && video.loop)).toBe(true);
  await page.locator('#home').scrollIntoViewIfNeeded();
  await expect.poll(() => preview.evaluate(video => video.paused)).toBe(true);
  await strip.scrollIntoViewIfNeeded();
  await expect.poll(() => preview.evaluate(video => video.paused)).toBe(false);
  await page.getByRole('button', { name: 'Pause video marquee' }).click();
  await expect(page.getByRole('button', { name: 'Play video marquee' })).toBeVisible();
  await expect.poll(() => preview.evaluate(video => video.paused)).toBe(true);
  const ad = page.getByRole('button', { name: 'Watch Headlamps' });
  await ad.click();
  const dialog = page.getByRole('dialog', { name: 'Headlamps' });
  await expect(dialog).toBeVisible();
  await expect.poll(() => dialog.locator('video').evaluate(el => el.duration)).toBeGreaterThan(20);
  expect(ads).toContain('/media/ads/ad-1.mp4');
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(ad).toBeFocused();
});

test('all ten photos load and the photo viewer restores keyboard focus', async ({ page }) => {
  await page.goto('/#photos');
  const gallery = page.locator('#photos');
  const photos = gallery.getByRole('button', { name: /^View photo:/ });
  await expect(photos).toHaveCount(10);
  await gallery.locator('img').evaluateAll(async images => {
    await Promise.all(images.map(image => { image.loading = 'eager'; return image.decode(); }));
  });
  const lastPhoto = photos.last();
  await lastPhoto.focus();
  await page.keyboard.press('Enter');
  const viewer = page.getByRole('dialog', { name: 'Photo viewer' });
  await expect(viewer.getByRole('img')).toHaveAttribute('src', '/media/gallery/10.webp');
  await page.keyboard.press('Escape');
  await expect(lastPhoto).toBeFocused();
});

test('each collection card swaps to its own alternate photo and opens both views', async ({ page }) => {
  await page.goto('/#products');
  await expect(page.getByText('Your best-value choice for automotive LED bulbs.')).toBeVisible();
  for (const id of ['s3', 's2', 's1']) {
    const card = page.locator('.product-card').filter({ has: page.getByRole('heading', { name: 'NIGHTLUX ' + id.toUpperCase() }) });
    const alternate = card.locator('.product-image-alternate');
    await page.mouse.move(1, 1);
    await expect(alternate).toHaveCSS('opacity', '0');
    await card.hover();
    await expect(alternate).toHaveCSS('opacity', '1');
    await expect(alternate).toHaveAttribute('src', '/media/products/' + id + '-alternate.webp');
    expect(await alternate.evaluate(async image => { await image.decode(); return image.naturalWidth; })).toBeGreaterThan(0);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  const open = page.getByRole('button', { name: 'View photos of NIGHTLUX S2' });
  await open.click();
  const dialog = page.getByRole('dialog', { name: 'NIGHTLUX S2 photos' });
  await expect(dialog.getByRole('img')).toHaveCount(2);
  await dialog.getByRole('button', { name: 'Close product photos' }).click();
  await expect(open).toBeFocused();
});
