const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    ignoreHTTPSErrors: true,
  });
  // Clear all cache
  await context.clearCookies();
  
  const page = await context.newPage();
  
  // Set cache to no-cache
  await page.route('**/*', route => {
    const request = route.request();
    const headers = {
      ...request.headers(),
      'cache-control': 'no-cache, no-store, must-revalidate',
      'pragma': 'no-cache',
      'expires': '0'
    };
    return route.continue({ headers });
  });
  
  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(`CONSOLE_ERROR: ${msg.text()}`);
    else if (msg.type() === 'warning') errors.push(`CONSOLE_WARN: ${msg.text()}`);
  });
  page.on('pageerror', err => errors.push(`PAGE_ERROR: ${err.message}`));
  
  await page.goto('https://checkmaitrex.vercel.app/', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(5000);
  
  const title = await page.title();
  const rootHtml = await page.locator('#root').innerHTML();
  const hasLoader = await page.locator('#app-loader').isVisible();
  
  console.log('=== Home page (no cache) ===');
  console.log('TITLE:', title);
  console.log('ROOT_HTML_LENGTH:', rootHtml.length);
  console.log('ROOT_HTML_PREVIEW:', rootHtml.substring(0, 300));
  console.log('LOADER_VISIBLE:', hasLoader);
  console.log('JS_ERRORS:', errors.length > 0 ? errors : 'none');
  
  await browser.close();
})().catch(err => { console.error('ERROR:', err.message); process.exit(1); });
