import { chromium } from 'playwright';

const baseURL = process.env.BASE_URL ?? 'http://127.0.0.1:4173';

async function main() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(baseURL + '/');
  await page.getByRole('heading', { name: 'Timeline' }).waitFor();
  await page.locator('canvas').waitFor();
  await page.goto(baseURL + '/admin/events');
  await page.locator('body').waitFor();
  await browser.close();
  console.log('smoke ok');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
