import { test, expect } from './coverage-fixture.js';
import AxeBuilder from '@axe-core/playwright';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { ACCESS_EASTER_EGG_PHRASE, unlockViva } from './access-gate.ts';

const routes = ['pulse', 'owner', 'history', 'current', 'rivalry', 'trophy', 'dynasty', 'draft', 'gauntlet', 'shotguns'];

test('fresh sessions stay locked and make no canonical JSON request', async ({ page }) => {
  const jsonRequests = [];
  page.on('request', request => {
    if (/\/assets\/[^/]+\.json(?:\?|$)/i.test(request.url())) jsonRequests.push(request.url());
  });
  await page.goto('/');
  await expect(page.locator('#accessGate')).toBeVisible();
  await expect(page.locator('#accessGateInstructions')).toHaveText('Enter the password to continue in this browser tab.');
  await expect(page.locator('label[for="accessPhrase"]')).toHaveText('Password');
  await expect(page.locator('#accessRemember')).toBeVisible();
  await expect(page.locator('#accessRemember')).not.toBeChecked();
  await expect(page.locator('.access-gate-boundary')).toHaveCount(0);
  await expect(page.locator('#accessPhrase')).toBeFocused();
  await expect(page.locator('#appShell')).toBeHidden();
  await expect(page.locator('#appShell')).toHaveAttribute('inert', '');
  await expect(page.locator('#appShell')).toHaveAttribute('aria-hidden', 'true');
  await expect(page.locator('#primaryNavigation')).toBeHidden();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('viva:casual-access:v1'))).toBeNull();
  expect(jsonRequests).toEqual([]);
});

test('wrong and Easter-egg phrases stay locked without exposing the entered value', async ({ page }) => {
  await page.goto('/');
  const input = page.locator('#accessPhrase');
  await input.fill('not-the-phrase');
  await input.press('Enter');
  await expect(page.locator('#accessGate')).toBeVisible();
  await expect(input).toBeFocused();
  await expect(input).toHaveValue('');
  await expect(input).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#accessGateStatus')).toContainText('did not work');
  await expect(page.locator('#accessGateStatus')).not.toContainText('not-the-phrase');
  const rejectionResults = await new AxeBuilder({ page }).analyze();
  expect(rejectionResults.violations).toEqual([]);

  await input.fill(ACCESS_EASTER_EGG_PHRASE);
  await input.press('Enter');
  await expect(page.locator('#accessGateStatus')).toHaveText("Dulberger's one too");
  await expect(input).toBeFocused();
  await expect(input).toHaveValue('');
  await expect(page.locator('#appShell')).toBeHidden();
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem('viva:casual-access:v1'))).toBeNull();
  const eggResults = await new AxeBuilder({ page }).analyze();
  expect(eggResults.violations).toEqual([]);
  await page.waitForTimeout(3_700);
  await expect(page.locator('#accessGateStatus')).toHaveText('');
});

for (const width of [320, 390]) {
  test(`locked gate stays readable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 320 ? 568 : 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('#accessGate')).toBeVisible();
    await expect(page.locator('#accessRemember')).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    await page.locator('#accessPhrase').fill('wrong');
    await page.locator('#accessPhrase').press('Enter');
    await expect(page.locator('#accessGateStatus')).toBeVisible();
    if (width === 320) {
      await page.evaluate(() => { document.documentElement.style.zoom = '2'; });
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
      await expect(page.locator('#accessRemember')).toBeVisible();
      await expect(page.locator('#accessGateStatus')).toBeVisible();
    }
  });
}

test('exact unlock starts the app only after submission and preserves a deep link', async ({ page }) => {
  const jsonRequests = [];
  page.on('request', request => {
    if (/\/assets\/[^/]+\.json(?:\?|$)/i.test(request.url())) jsonRequests.push(request.url());
  });
  await page.goto('/?tab=shotguns');
  expect(jsonRequests).toEqual([]);
  await unlockViva(page);
  await expect(page).toHaveURL(/\?tab=shotguns/);
  await expect(page.locator('#appStatus')).toBeHidden({ timeout: 15_000 });
  expect(jsonRequests.length).toBeGreaterThan(0);
});

test('same-tab reload bypasses the form while a new browser context is locked', async ({ page, browser }) => {
  await page.goto('/');
  await unlockViva(page);
  await expect.poll(() => page.evaluate(() => localStorage.getItem('viva:casual-access:v1'))).toBeNull();
  await page.reload();
  await expect(page.locator('#accessGate')).toBeHidden();
  await expect(page.locator('#appStatus')).toBeHidden({ timeout: 15_000 });

  const context = await browser.newContext();
  const freshPage = await context.newPage();
  await freshPage.goto('/');
  await expect(freshPage.locator('#accessGate')).toBeVisible();
  await expect(freshPage.locator('#accessPhrase')).toBeFocused();
  await context.close();
});

test('remembered access survives a new browser context and Forget re-locks without reload', async ({ page, browser }) => {
  await page.goto('/');
  await unlockViva(page, { remember: true });
  await expect.poll(() => page.evaluate(() => localStorage.getItem('viva:casual-access:v1'))).toBe('granted');
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem('viva:casual-access:v1'))).toBe('granted');

  const context = await browser.newContext({ storageState: await page.context().storageState() });
  const rememberedPage = await context.newPage();
  await rememberedPage.goto('/');
  await expect(rememberedPage.locator('#accessGate')).toBeHidden();
  await expect(rememberedPage.locator('#appStatus')).toBeHidden({ timeout: 15_000 });

  const urlBeforeForget = rememberedPage.url();
  await rememberedPage.locator('#forgetAccessButton').click();
  await expect(rememberedPage).toHaveURL(urlBeforeForget);
  await expect(rememberedPage.locator('#accessGate')).toBeVisible();
  await expect(rememberedPage.locator('#appShell')).toBeHidden();
  await expect(rememberedPage.locator('#accessPhrase')).toBeFocused();
  await expect.poll(() => rememberedPage.evaluate(() => localStorage.getItem('viva:casual-access:v1'))).toBeNull();
  await expect.poll(() => rememberedPage.evaluate(() => sessionStorage.getItem('viva:casual-access:v1'))).toBeNull();

  await rememberedPage.locator('#accessPhrase').fill('ShotgunsDueSoon');
  await rememberedPage.locator('#accessPhrase').press('Enter');
  await expect(rememberedPage.locator('#accessGate')).toBeHidden();
  await expect(rememberedPage.locator('#mainContent')).toBeFocused();
  await context.close();
});

test('Viva shell exposes the supported route matrix and omits Transactions', async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto('/');
  await unlockViva(page);
  await expect(page).toHaveTitle(/Viva|Preview|Year in Review/);
  await expect(page.locator('#headerOwnerIdentity')).toBeHidden();
  await expect(page.locator('#tabShotgunsBtn')).toHaveCount(1);
  await expect(page.getByText('Transactions', { exact: true })).toHaveCount(0);

  for (const route of routes) {
    await page.goto(route === 'pulse' ? '/' : `/?tab=${route}`);
    await expect(page.locator('#appStatus')).toBeHidden({ timeout: 15_000 });
    await expect(page.locator(`#page-${route}`)).toHaveAttribute('data-feature-state', 'ready');
  }
});

test('table runtime unmounts a registered current-season table', async ({ page }) => {
  await page.goto('/?tab=current');
  await unlockViva(page);
  await expect(page.locator('#appStatus')).toBeHidden({ timeout: 15_000 });
  await expect(page.locator('#page-current')).toHaveAttribute('data-feature-state', 'ready');
  expect(await page.evaluate(() => {
    window.vivaTables?.unmount('current-standings');
    return true;
  })).toBe(true);
});

test('Dynasty last-place window shows normalized matchup result', async ({ page }) => {
  await page.goto('/?tab=dynasty');
  await unlockViva(page);
  const slumps = page.locator('#dynastySlumpsDisclosure');
  await slumps.locator('summary').click();
  const lastPlaceWindow = slumps.locator('[data-window-kind="saunders"]').first();
  await expect(lastPlaceWindow).toBeVisible();
  await lastPlaceWindow.click();
  await expect(page.locator('#dynastyWindowModal')).toBeVisible();
  await expect(page.locator('#dynastyWindowModal')).toContainText('Last place');
});

test('Shotguns renders the preserved record states without loading video bytes', async ({ page }) => {
  const videoRequests = [];
  page.on('request', request => {
    if (request.resourceType() === 'media' || /\.(?:mov|mp4|webm)(?:\?|$)/i.test(request.url())) videoRequests.push(request.url());
  });
  await page.goto('/?tab=shotguns');
  await unlockViva(page);
  await expect(page.locator('.shotgun-metric').nth(0)).toContainText('Owed10');
  await expect(page.locator('.shotgun-metric').nth(1)).toContainText('Completed164');
  await expect(page.locator('#shotgunDialog')).toBeHidden();
  await expect(page.locator('.shotgun-owner-tile')).toHaveCount(13);
  await expect(page.locator('.shotgun-owner-tile:not([open])')).toHaveCount(13);
  await expect(page.locator('.shotgun-owner-tile .shotgun-record')).toHaveCount(164);
  await page.locator('.shotgun-owner-tile').first().locator('summary').click();
  await expect(page.locator('.shotgun-owner-tile').first()).toHaveAttribute('open', '');
  await expect(page.locator('#recentShotgunsHeading')).toHaveText('Recently complete');
  await expect(page.locator('section[aria-labelledby="recentShotgunsHeading"] .shotgun-record')).toHaveCount(5);
  const latestCompletionDates = await page.locator('.shotgun-owner-tile .shotgun-record-list').evaluateAll(lists => lists.map(list => list.querySelector('.shotgun-record strong')?.textContent || ''));
  expect(latestCompletionDates).toEqual([...latestCompletionDates].sort((a, b) => b.localeCompare(a)));
  await expect(page.locator('.shotgun-owed-record')).toHaveCount(10);
  await expect(page.locator('.shotgun-owner-overview-card')).toHaveCount(13);
  await expect(page.locator('#shotgunOwnerFilter option')).toHaveCount(14);
  const labels = await page.locator('.shotgun-play').evaluateAll(buttons => buttons.map(button => button.getAttribute('aria-label')));
  expect(labels).toHaveLength(169);
  expect(new Set(labels).size).toBe(169);
  expect(labels.every(label => label?.startsWith('Play '))).toBe(true);
  expect(videoRequests).toEqual([]);
});

test('Shotguns owner filter narrows and restores the completed archive', async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto('/?tab=shotguns');
  await unlockViva(page);
  const filter = page.locator('#shotgunOwnerFilter');
  await filter.selectOption({ label: 'Taylor' });
  await expect(filter).toHaveValue('Taylor');
  await expect(page.locator('.shotgun-owner-tile')).toHaveCount(1);
  await expect(page.locator('.shotgun-owner-tile[open]')).toHaveCount(1);
  await expect(page.locator('.shotgun-owner-tile .shotgun-record')).toHaveCount(6);
  await page.locator('.shotgun-owner-tile [data-shotgun-id="shotgun-taylor-2026-10-11-week-5-player-4432773"]').click();
  await expect(page.locator('#shotgunDialog')).toBeVisible();
  await expect(page.locator('#shotgunVideo')).toHaveAttribute('src', /\/Taylor\/2026-10-12-week-5-brian-thomas-jr\.mov$/);
  await page.locator('[data-shotgun-close]').click();
  await page.locator('.shotgun-owner-tile [data-shotgun-id="shotgun-taylor-2026-10-11-week-5-player-2976212"]').click();
  await expect(page.locator('#shotgunVideo')).toHaveAttribute('src', /\/Taylor\/2026-10-12-week-5-second-shotgun\.mov$/);
  await page.locator('[data-shotgun-close]').click();
  await expect(page.locator('#shotgunFilterStatus')).toContainText('Taylor');
  await filter.selectOption({ label: 'Malcolm' });
  await page.locator('.shotgun-owner-tile [data-shotgun-id="shotgun-malcolm-2026-10-04-week-4-player-4697815"]').click();
  await expect(page.locator('#shotgunVideo')).toHaveAttribute('src', /\/Malcolm\/2026-10-09-week-4-rachaad-white\.mov$/);
  await page.locator('[data-shotgun-close]').click();
  await filter.selectOption({ label: 'Will' });
  await page.locator('.shotgun-owner-tile [data-shotgun-id="shotgun-will-2026-10-11-week-5-player-4595342"]').click();
  await expect(page.locator('#shotgunVideo')).toHaveAttribute('src', /\/Will\/2026-10-11-week-5-oronde-gadsden\.mov$/);
  await page.locator('[data-shotgun-close]').click();
  await filter.selectOption({ label: 'Kylie' });
  await page.locator('.shotgun-owner-tile [data-shotgun-id="shotgun-kylie-2026-10-11-week-5-player-16003"]').click();
  await expect(page.locator('#shotgunVideo')).toHaveAttribute('src', /\/Kylie\/2026-10-15\.mov$/);
  await page.locator('[data-shotgun-close]').click();
  await filter.selectOption({ label: 'Mino' });
  await page.locator('.shotgun-owner-tile [data-shotgun-id="shotgun-mino-2026-10-11-week-5-player-16006"]').click();
  await expect(page.locator('#shotgunVideo')).toHaveAttribute('src', /\/Mino\/2026-10-15\.mp4$/);
  await page.locator('[data-shotgun-close]').click();
  await filter.selectOption({ label: 'Erin' });
  await page.locator('.shotgun-owner-tile [data-shotgun-id="shotgun-erin-2026-10-11-week-5-player-17427"]').click();
  await expect(page.locator('#shotgunVideo')).toHaveAttribute('src', /\/Erin\/2026-10-15\.mp4$/);
  await page.locator('[data-shotgun-close]').click();
  await page.locator('.shotgun-owner-tile [data-shotgun-id="shotgun-erin-2026-10-11-week-5-player-4431492"]').click();
  await expect(page.locator('#shotgunVideo')).toHaveAttribute('src', /\/Erin\/2026-10-15-second\.mp4$/);
  await page.locator('[data-shotgun-close]').click();
  await filter.selectOption('Dulberger');
  await page.locator('.shotgun-owner-tile [data-shotgun-id="shotgun-dulberger-2026-10-11-week-5-player-16023"]').click();
  await expect(page.locator('#shotgunVideo')).toHaveAttribute('src', /\/Dulberger\/2026-10-15\.mp4$/);
  await page.locator('[data-shotgun-close]').click();
  for (const [owner, id, mediaKey] of [
    ['Kylie', 'shotgun-kylie-2026-11-19-commissioner-redo', 'Kylie/IMG_3186.mov'],
    ['Joe', 'shotgun-joe-2026-11-15-week-10-player-4723820', 'Joe/IMG_2650.mov'],
    ['Wei', 'shotgun-wei-2026-11-15-week-10-player-4429205', 'Wei/IMG_7856.mov'],
    ['Mino', 'shotgun-mino-2026-11-08-week-9-player-4426354', 'Mino/IMG_5320.mov'],
    ['Leah', 'shotgun-leah-2026-11-08-week-9-player-16017', 'Leah/IMG_5320.mov'],
    ['Mino', 'shotgun-mino-2026-11-15-week-10-player-4035538', 'Mino/IMG_5376.mov'],
    ['Marian', 'shotgun-marian-2026-11-08-week-9-player-4612826', 'Marian/IMG_6409.mov'],
    ['Will', 'shotgun-will-2026-11-08-week-9-player-4597500', 'Will/IMG_7179.mov'],
    ['Will', 'shotgun-will-2026-11-12-week-10-carryover', 'Will/IMG_7180.MOV'],
    ['Joe', 'shotgun-joe-2026-11-22-week-11-player-3128429', 'Joe/IMG_2657.mov'],
    ['Malcolm', 'shotgun-malcolm-2026-11-22-week-11-player-4697815', 'Malcolm/IMG_6504.mov'],
    ['Malcolm', 'shotgun-malcolm-2026-11-26-week-12-carryover-rachaad-white', 'Malcolm/IMG_6611.mov'],
    ['Malcolm', 'shotgun-malcolm-2026-11-30-inferred-redo', 'Malcolm/IMG_6613.mov'],
    ['Erin', 'shotgun-erin-2026-10-29-week-8-carryover', 'Erin/IMG_0340.mov'],
    ['Erin', 'shotgun-erin-2026-11-01-week-8-player-16033', 'Erin/IMG_0341.mov'],
    ['Leah', 'shotgun-leah-2026-11-01-week-8-player-4428718', 'Leah/IMG_8049.mov'],
    ['Wei', 'shotgun-wei-2026-11-01-week-8-player-3916387', 'Wei/IMG_7795.mov'],
    ['Seth', 'shotgun-seth-2026-11-01-week-8-player-4608810', 'Seth/IMG_1416.mov'],
    ['Erin', 'shotgun-erin-2026-10-25-week-7-player-16033', 'Erin/IMG_0338.mov'],
    ['Marian', 'shotgun-marian-2026-10-22-week-7-carryover', 'Marian/IMG_6340.mov'],
    ['Marian', 'shotgun-marian-2026-10-29-week-8-carryover', 'Marian/IMG_6347.mov'],
    ['Malcolm', 'shotgun-malcolm-2026-11-01-week-8-player-16007', 'Malcolm/IMG_6226.mov'],
  ]) {
    await filter.selectOption(owner);
    await page.locator(`.shotgun-owner-tile [data-shotgun-id="${id}"]`).click();
    await expect(page.locator('#shotgunDialog')).toBeVisible();
    expect((await page.locator('#shotgunVideo').getAttribute('src')).endsWith(`/${mediaKey}`)).toBe(true);
    await page.locator('[data-shotgun-close]').click();
  }
  await filter.selectOption('');
  await expect(page.locator('.shotgun-owner-tile')).toHaveCount(13);
  await expect(page.locator('.shotgun-owner-tile .shotgun-record')).toHaveCount(164);
});

test('Shotguns year filter updates every section and combines with the owner filter', async ({ page }) => {
  await page.goto('/?tab=shotguns');
  await unlockViva(page);
  const year = page.getByLabel('Filter by year');
  const owner = page.getByLabel('Filter by owner');
  await expect(year.locator('option')).toHaveText(['All years', '2026', '2025']);
  await year.selectOption('2025');
  await expect(page.locator('.shotgun-metric').nth(0)).toContainText('Owed0');
  await expect(page.locator('.shotgun-metric').nth(1)).toContainText('Completed80');
  await expect(page.locator('.shotgun-metric').nth(2)).toContainText('Total80');
  await expect(page.locator('.shotgun-owed-record')).toHaveCount(0);
  await expect(page.locator('.shotgun-owner-overview-card')).toHaveCount(12);
  await expect(page.locator('.shotgun-owner-tile .shotgun-record')).toHaveCount(80);
  await expect(page.locator('section[aria-labelledby="recentShotgunsHeading"] .shotgun-record')).toHaveCount(5);
  await expect(page.locator('section[aria-labelledby="recentShotgunsHeading"] .shotgun-record').first()).toContainText('2025');
  await owner.selectOption('Taylor');
  await expect(page.locator('.shotgun-owner-tile .shotgun-record')).toHaveCount(4);
  await year.selectOption('2026');
  await expect(owner).toHaveValue('Taylor');
  await expect(page.locator('.shotgun-metric').nth(0)).toContainText('Owed10');
  await expect(page.locator('.shotgun-metric').nth(1)).toContainText('Completed84');
  await expect(page.locator('.shotgun-metric').nth(2)).toContainText('Total94');
  await expect(page.locator('.shotgun-owed-record')).toHaveCount(10);
  await expect(page.locator('.shotgun-owner-overview-card')).toHaveCount(13);
  await expect(page.locator('.shotgun-owner-tile .shotgun-record')).toHaveCount(2);
  await expect(page.locator('#shotgunFilterStatus')).toContainText('Taylor completed Shotguns from 2026');
  await page.locator('[data-shotgun-clear-filter]').first().click();
  await expect(owner).toHaveValue('');
  await expect(year).toHaveValue('2026');
  await expect(page.locator('.shotgun-owner-tile .shotgun-record')).toHaveCount(84);
  await owner.selectOption('Taylor');
  await year.selectOption('');
  await expect(owner).toHaveValue('Taylor');
  await expect(page.locator('.shotgun-metric').nth(2)).toContainText('Total174');
  await expect(page.locator('.shotgun-owner-tile .shotgun-record')).toHaveCount(6);
  await page.locator('[data-shotgun-clear-filter]').first().click();
  await expect(owner).toHaveValue('');
  await expect(year).toHaveValue('');
  await expect(page.locator('.shotgun-owner-tile .shotgun-record')).toHaveCount(164);
});

test('Shotguns shows an empty state for an owner with only owed records', async ({ page }) => {
  const records = JSON.parse(readFileSync(new URL('../../assets/Shotguns.json', import.meta.url), 'utf8'));
  records.push({ id: 'shotgun-chuck-owed-only', owner: 'Chuck', week: 17, date: '2026-01-02', due_date: '2026-01-09', cause: 'Owed-only fixture', completed: false, media_key: null });
  const sortJson = value => Array.isArray(value) ? value.map(sortJson) : value && typeof value === 'object' ? Object.fromEntries(Object.keys(value).sort().map(key => [key, sortJson(value[key])])) : value;
  const body = `${JSON.stringify(sortJson(records), null, 2)}\n`;
  const hash = `sha256:${createHash('sha256').update(body).digest('hex')}`;
  await page.route('**/assets/asset-manifest.json*', async route => {
    const response = await route.fetch();
    const manifest = await response.json();
    manifest.assets.Shotguns = { ...manifest.assets.Shotguns, sha256: hash, bytes: Buffer.byteLength(body) };
    await route.fulfill({ response, json: manifest });
  });
  await page.route('**/assets/Shotguns.json*', async route => {
    await route.fulfill({ status: 200, contentType: 'application/json', body });
  });
  await page.goto('/?tab=shotguns');
  await unlockViva(page);
  const filter = page.locator('#shotgunOwnerFilter');
  await expect(filter.locator('option[value="Chuck"]')).toHaveCount(1);
  await filter.selectOption('Chuck');
  await expect(page.locator('.shotgun-owner-tile')).toHaveCount(0);
  await expect(page.locator('.shotgun-empty-state')).toContainText('No completed Shotguns match this owner');
  await page.locator('[data-shotgun-clear-filter]').first().click();
  await expect(filter).toHaveValue('');
  await expect(page.locator('.shotgun-owner-tile')).toHaveCount(13);
});

for (const width of [320, 390]) {
  test(`Shotguns stays readable without document overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/?tab=shotguns');
    await unlockViva(page);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    await expect(page.locator('.shotgun-owed-record')).toHaveCount(10);
    await expect(page.locator('.shotgun-owner-overview-card').first()).toBeVisible();
  });
}

test('Viva shell has no automated accessibility violations', async ({ page }) => {
  await page.goto('/?tab=shotguns');
  await unlockViva(page);
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});
