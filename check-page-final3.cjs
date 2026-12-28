const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  // Track all requests
  const requests = [];
  page.on('request', req => {
    if (req.url().includes('.js')) {
      requests.push(req.url());
    }
  });
  
  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(`CONSOLE_ERROR: ${msg.text()}`);
    else if (msg.type() === 'warning') errors.push(`CONSOLE_WARN: ${msg.text()}`);
  });
  page.on('pageerror', err => errors.push(`PAGE_ERROR: ${err.message}`));
  
  await page.goto('https://checkmaitrex.vercel.app/', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(5000);
  
  console.log('JS REQUESTS:');
  requests.forEach(r => console.log('  ', r));
  console.log('JS_ERRORS:', errors.length > 0 ? errors : 'none');
  
  // Fetch the main JS and check basename
  const mainJs = requests.find(r => r.includes('index-') && r.endsWith('.js'));
  if (mainJs) {
    const fetch = require('https?').https || require('http');
    // Use page.evaluate to fetch
    const jsContent = await page.evaluate(async (url) => {
      const res = await fetch(url);
      return res.text();
    }, mainJs);
    const basenameMatch = jsContent.match(/basename[^,]*=/);
    console.log('MAIN_JS_BASENAME:', basenameMatch ? basenameMatch[0] : 'not found');
  }
  
  await browser.close();
})().catch(err => { console.error('ERROR:', err.message); process.exit(1); });
