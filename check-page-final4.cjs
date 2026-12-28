const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(`CONSOLE_ERROR: ${msg.text()}`);
    else if (msg.type() === 'warning') errors.push(`CONSOLE_WARN: ${msg.text()}`);
  });
  page.on('pageerror', err => errors.push(`PAGE_ERROR: ${err.message}`));
  
  await page.goto('https://checkmaitrex.vercel.app/', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(5000);
  
  // Get the main JS content from the page context
  const jsContent = await page.evaluate(async () => {
    const res = await fetch('/assets/index-C6bMOFGg.js');
    return res.text();
  });
  
  const basenameMatch = jsContent.match(/basename[^,]*=/);
  console.log('JS_BASENAME_IN_BROWSER:', basenameMatch ? basenameMatch[0] : 'not found');
  
  // Check for CheckmaitreX-App in the JS
  const hasCheckmaitreXApp = jsContent.includes('/CheckmaitreX-App/');
  console.log('HAS_CheckmaitreX-App_PATH:', hasCheckmaitreXApp);
  
  const rootHtml = await page.locator('#root').innerHTML();
  console.log('ROOT_HTML_LENGTH:', rootHtml.length);
  console.log('JS_ERRORS:', errors.length > 0 ? errors : 'none');
  
  await browser.close();
})().catch(err => { console.error('ERROR:', err.message); process.exit(1); });
