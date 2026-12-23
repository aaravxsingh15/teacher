import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
const LIST = 'Roll No\tName\n1\tAarav Gupta\n2\tDiya Nair\n3\tKabir Khan\n4\tMeera Iyer\n5\tRohan Das\n6\tZoya Mirza';
async function classWithTest(page: Page, marks: (string | null)[] = ['38', '31.5', '12', '31.5', null, '25']) {
  await page.goto('/marks');
  await page.getByLabel('Class name').fill('10 B');
  await page.getByLabel('Students').fill(LIST);
  await expect(page.getByText('6 students:')).toBeVisible();
  await page.getByRole('button', { name: 'Save class' }).click();
  await addTest(page, 'Unit Test 1', '40', marks);
}
async function addTest(page: Page, name: string, max: string, marks: (string | null)[]) {
  await page.getByLabel('Test name').fill(name);
  await page.getByLabel('Maximum marks').fill(max);
  await page.getByLabel('Date').fill('2027-01-09');
  await page.getByRole('button', { name: 'Enter marks' }).click();
  await page.getByLabel('Marks for Aarav Gupta').focus();
  // Typed the way a teacher would: number, then Next.
  for (const m of marks) { if (m) await page.keyboard.type(m); await page.keyboard.press('Enter'); }
}
const row = (page: Page, name: string) => page.getByRole('listitem').filter({ hasText: name });

test('enters marks, ranks the class and keeps everything after a reload', async ({ page }) => {
  await classWithTest(page);
  await expect(page.getByText('1 still to mark')).toBeVisible();
  await page.getByRole('button', { name: 'Rohan Das was absent' }).click();
  await expect(page.getByText('Everyone is marked')).toBeVisible();
  const box = page.getByLabel('Marks for Kabir Khan');
  await box.fill('41'); await expect(page.getByRole('alert')).toHaveText('Not saved. Enter 0 to 40.');
  await box.fill('12');
  await page.reload();
  await expect(page.getByText('1 absent. Not included')).toBeVisible();
  await expect(row(page, 'Diya Nair')).toContainText('231.5/40'.replace('231.5', '31.5'));
  for (const [n, r] of [['Aarav Gupta', 1], ['Diya Nair', 2], ['Meera Iyer', 2], ['Zoya Mirza', 4], ['Kabir Khan', 5]] as const) await expect(row(page, n).getByLabel(`Rank ${r}`, { exact: true })).toBeVisible();
  await expect(row(page, 'Kabir Khan')).toContainText('Grade E');
  await expect(page.getByText('4 of 5')).toBeVisible();
});
test('makes Excel and PDF files, adds up tests and works offline', async ({ page, context }) => {
  await classWithTest(page, ['38', '31.5', '12', '31.5', 'ab', '25']);
  await page.goBack();
  await page.getByRole('button', { name: 'Add a test' }).click();
  await addTest(page, 'Unit Test 2', '60', ['60', '30', '20', '40', '10', '0']);
  await page.goBack();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload(); await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.reload();
  await page.getByRole('button', { name: 'Total' }).click();
  await expect(row(page, 'Rohan Das')).toContainText('10/100');
  for (const kind of ['Excel', 'PDF']) {
    const dl = page.waitForEvent('download');
    await page.getByRole('button', { name: kind }).click();
    const f = await dl; expect(f.suggestedFilename()).toBe(`10-B-all-tests.${kind === 'PDF' ? 'pdf' : 'xlsx'}`);
    const path = `test-results/all.${kind === 'PDF' ? 'pdf' : 'xlsx'}`; await f.saveAs(path);
    expect(readFileSync(path).subarray(0, 4).toString()).toBe(kind === 'PDF' ? '%PDF' : 'PK\x03\x04');
  }
});
test('a result starts a message to the parent without sending the name', async ({ page, request }) => {
  await page.goto('/settings'); await page.getByLabel('Access code').fill('test-code');
  await classWithTest(page, ['38', '31', '12', '30', 'ab', '25']);
  await page.getByRole('button', { name: 'Results' }).click();
  await page.getByRole('link', { name: 'Message Kabir Khan’s parent' }).click();
  await expect(page.getByLabel('Student’s name')).toHaveValue('Kabir Khan');
  await expect(page.getByLabel('Marks')).toHaveValue('12 out of 40');
  await page.getByRole('button', { name: 'Write message' }).click();
  await expect(page.getByLabel('Message', { exact: true })).toHaveValue(/Kabir Khan of 10 B/);
  const sent = (await (await request.get('http://localhost:4180/seen')).text());
  expect(sent).toContain('12 out of 40'); expect(sent).not.toMatch(/Kabir|Khan/);
});
test('corrects the class list and the test, and deletes safely', async ({ page }) => {
  await classWithTest(page, ['38', '31', '12', '30', 'ab', '25']);
  await page.getByRole('button', { name: 'Edit test details' }).click();
  await page.getByLabel('Maximum marks').fill('30');
  await expect(page.getByText('already has 38')).toBeVisible();
  await page.getByLabel('Maximum marks').fill('50');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('Out of 50')).toBeVisible();
  await page.goBack(); await page.getByRole('button', { name: 'Students' }).click();
  await page.getByLabel('Name of roll number 3').fill('Kabir A. Khan');
  await page.getByLabel('Add more students').fill('New Girl');
  await page.getByRole('button', { name: 'Add 1' }).click();
  await expect(page.getByLabel('Name of roll number 7')).toHaveValue('New Girl');
  page.once('dialog', (d) => d.dismiss()); await page.getByRole('button', { name: 'Remove Diya Nair' }).click();
  await expect(page.getByLabel('Name of roll number 2')).toHaveValue('Diya Nair');
  page.once('dialog', (d) => d.accept()); await page.getByRole('button', { name: 'Remove Diya Nair' }).click();
  await expect(page.getByLabel('Name of roll number 2')).toHaveCount(0);
  await page.getByRole('button', { name: 'Total' }).click();
  await expect(row(page, 'Kabir A. Khan')).toContainText('12/50');
});
test('backup brings everything back except the access code', async ({ page, browser }) => {
  await page.goto('/settings'); await page.getByLabel('Your name').fill('Dr. Anita Singh'); await page.getByLabel('Access code').fill('secret-code');
  await classWithTest(page);
  await page.goto('/settings');
  const dl = page.waitForEvent('download'); await page.getByRole('button', { name: 'Save backup' }).click();
  await (await dl).saveAs('test-results/backup.json');
  expect(readFileSync('test-results/backup.json', 'utf8')).not.toContain('secret-code');
  const other = await (await browser.newContext({ baseURL: 'http://localhost:4175' })).newPage();
  other.on('dialog', (d) => d.accept());
  await other.goto('/settings');
  await other.getByLabel('Restore').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"app":"x"}') });
  await expect(other.getByText('not a ChalkDesk backup')).toBeVisible();
  await other.getByLabel('Restore').setInputFiles('test-results/backup.json');
  await expect(other.getByText('Backup restored')).toBeVisible();
  await expect(other.getByLabel('Your name')).toHaveValue('Dr. Anita Singh');
  await other.getByRole('link', { name: 'Classes' }).click(); await other.getByRole('link', { name: /10 B/ }).click();
  await expect(other.getByText('1 still to mark')).toBeVisible();
});
test('takes the marks screenshots', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await classWithTest(page, ['38', '31.5', '12', '31.5', 'ab', '25']);
  await page.evaluate(() => { (document.activeElement as HTMLElement)?.blur(); scrollTo(0, 0); });
  await page.screenshot({ path: 'public/screenshots/entry.png' });
  await page.getByRole('button', { name: 'Results' }).click();
  await page.screenshot({ path: 'public/screenshots/results.png' });
  await page.goto('/settings'); await page.screenshot({ path: 'test-results/settings.png', fullPage: true });
});
