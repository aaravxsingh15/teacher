import { expect, test, type Page } from '@playwright/test';
test.use({ permissions: ['clipboard-read', 'clipboard-write'] });
async function setup(page: Page, code = 'test-code') {
  await page.goto('/settings');
  await page.getByLabel('Your name').fill('Dr. Anita Singh');
  await page.getByLabel('Designation').fill('TGT Mathematics');
  await page.getByLabel('School', { exact: true }).fill('Green Valley School');
  await page.getByLabel('Your classes').fill('10 B');
  await page.getByLabel('Access code').fill(code);
  await page.getByRole('link', { name: 'Write' }).click();
}
const message = (page: Page) => page.getByLabel('Message', { exact: true });

test('writes a message, keeps names on the phone, revises, undoes and saves', async ({ page, request }) => {
  await setup(page);
  await page.getByRole('link', { name: 'Homework not done' }).click();
  await page.getByLabel('Student’s name').fill('Zoya Mirza');
  await page.getByLabel('Which work').fill('Exercise 4.2');
  await page.getByLabel('Submit by').fill('2027-01-08');
  await page.getByLabel('Anything else to mention').fill('Zoya forgot twice. Tell Green Valley School office.');
  await page.getByRole('button', { name: 'Write message' }).click();
  await expect(message(page)).toHaveValue(/Zoya Mirza of 10 B did not submit[\s\S]*Dr\. Anita Singh\nGreen Valley School$/);
  await expect(page.getByText('Fill in before sending: [date]')).toBeVisible();
  await message(page).fill((await message(page).inputValue()).replace('[date]', 'Friday'));
  await expect(page.getByText('Fill in before sending')).toBeHidden();
  await page.getByRole('button', { name: 'Shorter' }).click();
  await expect(message(page)).toHaveValue('Dear Parent,\nShort version for Zoya Mirza.\nDr. Anita Singh');
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(message(page)).toHaveValue(/by Friday/);
  await page.getByRole('button', { name: 'Copy' }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('Zoya Mirza of 10 B');
  expect(decodeURIComponent((await page.getByRole('link', { name: 'WhatsApp' }).getAttribute('href'))!)).toContain('by Friday');

  const sent = (await (await request.get('http://localhost:4180/seen')).json()).filter((b: object) => /4\.2/.test(JSON.stringify(b)));
  expect(sent).toHaveLength(2);
  expect(JSON.stringify(sent)).not.toMatch(/Zoya|Mirza|Anita|Singh|Green Valley/);
  expect(sent[0].messages[0].content).toContain('Friday, 8 January, 2027'.replace('January,', 'January'));

  await page.goto('/saved');
  await page.getByRole('link', { name: /Homework not done: Zoya Mirza/ }).click();
  await expect(message(page)).toHaveValue(/by Friday/);
  await page.goto('/saved');
  await page.getByRole('button', { name: 'Delete Homework not done' }).click();
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(page.getByText('Every message you write is kept here')).toBeVisible();
});
test('wrong access code goes back to the form with the details kept', async ({ page }) => {
  await setup(page, 'nope');
  await page.getByRole('link', { name: 'Parent-teacher meeting' }).click();
  await page.getByLabel('Venue').fill('Maths Lab');
  await page.getByRole('button', { name: 'Write message' }).click();
  await expect(page.getByRole('alert')).toContainText('access code is not right');
  await expect(page.getByLabel('Venue')).toHaveValue('Maths Lab');
});
test('explains refusals, account problems and being offline', async ({ page, context }) => {
  await setup(page);
  await page.getByRole('link', { name: 'Describe it in your own words' }).click();
  const go = async (t: string) => { await page.getByLabel('What should it say?').fill(t); await page.getByRole('button', { name: 'Write message' }).click(); };
  await go('REFUSE'); await expect(page.getByRole('alert')).toContainText('could not write this one');
  await go('NO-CREDIT'); await expect(page.getByRole('alert')).toContainText('credit may have run out');
  await context.setOffline(true);
  await go('Hello'); await expect(page.getByRole('alert')).toContainText('No connection');
});
test('the endpoint refuses strangers and bad input', async ({ request }) => {
  expect((await request.post('/api/write', { data: {} })).status()).toBe(401);
  expect((await request.post('/api/write', { data: { mode: 'write' }, headers: { 'x-access-code': 'test-code' } })).status()).toBe(400);
  const pre = await request.fetch('/api/write', { method: 'OPTIONS', headers: { origin: 'https://localhost' } });
  expect(pre.headers()['access-control-allow-origin']).toBe('https://localhost');
  const evil = await request.fetch('/api/write', { method: 'OPTIONS', headers: { origin: 'https://evil.example' } });
  expect(evil.headers()['access-control-allow-origin']).toBeUndefined();
});
test('takes the screenshots', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await setup(page);
  await page.screenshot({ path: 'public/screenshots/home.png' });
  await page.getByRole('link', { name: 'Parent-teacher meeting' }).click();
  await page.getByLabel('Date').fill('2027-01-09'); await page.getByLabel('Time').fill('09:30'); await page.getByLabel('Venue').fill('Maths Lab');
  await page.screenshot({ path: 'public/screenshots/form.png' });
  await page.getByRole('button', { name: 'Write message' }).click();
  await expect(page.getByRole('button', { name: 'Shorter' })).toBeVisible();
  await page.screenshot({ path: 'public/screenshots/message.png' });
  await page.goto('/download');
  await page.screenshot({ path: 'test-results/download.png', fullPage: true });
});
