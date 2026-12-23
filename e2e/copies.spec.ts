import { expect, test, type Page } from '@playwright/test';
test.use({ permissions: ['clipboard-read', 'clipboard-write'] });
async function room(page: Page) {
  await page.goto('/marks');
  await page.getByLabel('Class name').fill('10 B');
  await page.getByLabel('Students').fill('1 Aarav Gupta\n2 Diya Nair\n3 Kabir Khan\n4 Meera Iyer');
  await page.getByRole('button', { name: 'Save class' }).click();
}
const box = (page: Page, n: string) => page.getByRole('checkbox', { name: n });
test('follows copies from collecting to returning', async ({ page }) => {
  await room(page);
  await page.getByRole('button', { name: 'Copies' }).click();
  await page.getByLabel('What are you collecting?').fill('Homework copy');
  await page.getByLabel('Submit by').fill('2027-01-08');
  await page.getByRole('button', { name: 'Start' }).click();
  await page.getByRole('button', { name: 'Tick all' }).click();
  await expect(page.getByRole('status')).toHaveText('Everyone submitted');
  await box(page, 'Kabir Khan').click();
  await expect(page.getByRole('status')).toHaveText('1 not submitted');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: 'test-results/copies.png' });
  await page.getByRole('button', { name: 'Copy', exact: true }).click(); await expect(page.getByText('Copied')).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('Homework copy, 10 B\nNot submitted yet:\n3. Kabir Khan');
  await page.getByRole('button', { name: 'Check (3)' }).click();
  await expect(box(page, 'Kabir Khan')).toHaveCount(0);
  await box(page, 'Diya Nair').click();
  await page.reload();
  await expect(page.getByRole('status')).toHaveText('2 to check');
  await page.getByRole('button', { name: 'Return (1)' }).click(); await box(page, 'Diya Nair').click();
  await expect(page.getByRole('status')).toHaveText('All returned');
  await page.getByRole('button', { name: 'Collect (1)' }).click();
  await expect(box(page, 'Diya Nair')).toBeDisabled();
  await page.getByRole('link', { name: 'Message Kabir Khan’s parent' }).click();
  await expect(page.getByLabel('Which work')).toHaveValue('Homework copy'); await expect(page.getByLabel('Submit by')).toHaveValue('2027-01-08');
  await page.goBack(); await page.goBack(); await page.getByRole('button', { name: 'Copies' }).click();
  await expect(page.getByText('1 not submitted, 2 to check')).toBeVisible();
});
test('adds up a paper question by question', async ({ page }) => {
  await room(page);
  await page.getByLabel('Test name').fill('Unit Test 1'); await page.getByLabel('Maximum marks').fill('10');
  await page.getByRole('button', { name: 'Enter marks' }).click();
  await page.getByRole('button', { name: 'Add up' }).click();
  const add = async (...ns: number[]) => { for (const n of ns) await page.getByRole('button', { name: `Add ${n}`, exact: true }).click(); };
  await add(2, 1.5, 0, 0.5);
  await expect(page.getByRole('status')).toHaveText('4 / 10');
  await page.setViewportSize({ width: 390, height: 844 }); await page.screenshot({ path: 'test-results/addup.png' });
  await page.reload(); await page.getByRole('button', { name: 'Add up' }).click();
  await expect(page.getByRole('status')).toHaveText('4 / 10'); // half-checked paper kept
  await add(8); await expect(page.getByText('More than 10')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Save and next' })).toBeDisabled();
  await page.getByRole('button', { name: 'Remove last question' }).click();
  await page.getByRole('button', { name: 'Save and next' }).click();
  await expect(page.getByRole('heading', { name: 'Diya Nair' })).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('0 / 10');
  await page.getByRole('button', { name: 'Enter marks' }).click();
  await expect(page.getByLabel('Marks for Aarav Gupta')).toHaveValue('4');
  await page.getByLabel('Marks for Aarav Gupta').fill('6');
  await page.getByRole('button', { name: 'Add up' }).click(); await page.getByRole('button', { name: 'Previous student' }).click();
  await expect(page.getByText('Already marked: 6')).toBeVisible();
});
test('opens class lists saved by the previous version', async ({ page }) => {
  await page.goto('/marks');
  await page.evaluate(() => localStorage.setItem('chalkdesk', JSON.stringify({ rooms: [{ id: 'r', name: '9 A', students: [{ id: 's', roll: 1, name: 'Old Student' }], tests: [{ id: 't', name: 'UT', date: '2027-01-01', max: 20, marks: { s: 15 } }] }] })));
  await page.reload(); await page.getByRole('link', { name: /9 A/ }).click();
  await expect(page.getByText('Average 15 out of 20')).toBeVisible();
  await page.getByRole('button', { name: 'Copies' }).click();
  await expect(page.getByLabel('What are you collecting?')).toBeVisible();
});
