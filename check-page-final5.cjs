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
  
  // Get the main JS content
  const jsContent = await page.evaluate(async () => {
    const res = await fetch('/assets/index-C6bMOFGg.js');
    return res.text();
  });
  
  // Find all basename occurrences
  const basenameMatches = jsContent.match(/basename[^,)]*/g);
  console.log('ALL_BASENAME_MATCHES:');
  (basenameMatches || []).forEach(m => console.log('  ', m.substring(0, 80)));
  
  // Find all CheckmaitreX-App occurrences  
  const cmAppMatches = jsContent.match(/CheckmaitreX-App[^,)]*/g);
  console.log('ALL_CheckmaitreX-App_MATCHES:');
  (cmAppMatches || []).forEach(m => console.log('  ', m.substring(0, 80)));
  
  console.log('JS_ERRORS:', errors.length > 0 ? errors : 'none');
  
  await browser.close();
})().catch(err => { console.error('ERROR:', err.message); process.exit(1); });
