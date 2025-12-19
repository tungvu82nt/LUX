const { chromium } = require('playwright');

(async () => {
  // Launch the browser
  const browser = await chromium.launch({
    headless: false
  });
  
  // Create a new page
  const page = await browser.newPage();
  
  // Navigate to a website
  await page.goto('https://www.google.com');
  
  // Take a screenshot
  await page.screenshot({ path: 'google-screenshot.png' });
  
  // Close the browser
  await browser.close();
  
  console.log('Playwright test completed successfully!');
})();