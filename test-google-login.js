const puppeteer = require('puppeteer');

(async () => {
  try {
    // Launch browser
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu']
    });

    // Create new page
    const page = await browser.newPage();
    await page.setViewport({ width: 1200, height: 800 });

    // Navigate to login page
    console.log('Navigating to login page...');
    await page.goto('http://localhost:8088/login', { waitUntil: 'networkidle2' });
    console.log('Successfully navigated to login page');

    // Wait for buttons to load
    await page.waitForSelector('button', { timeout: 5000 });
    console.log('Buttons loaded');

    // Find Google login button
    const buttons = await page.$$('button');
    let googleButton = null;
    
    for (let i = 0; i < buttons.length; i++) {
      const text = await buttons[i].evaluate(el => el.textContent || '');
      if (text.includes('Google') || text.includes('google')) {
        googleButton = buttons[i];
        console.log('Found Google login button');
        break;
      }
    }

    if (!googleButton) {
      console.error('Google login button not found');
      await browser.close();
      return;
    }

    // Click Google button and wait for navigation
    console.log('Clicking Google login button...');
    await Promise.all([
      googleButton.click(),
      page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 10000 })
    ]);

    const currentUrl = await page.url();
    console.log('Current URL after Google button click:', currentUrl);

    // Check if we were redirected to Google OAuth page
    if (currentUrl.includes('accounts.google.com')) {
      console.log('✅ Success: Redirected to Google OAuth page');
      console.log('Google login flow is working correctly');
    } else {
      console.log('ℹ️  Current URL:', currentUrl);
      console.log('Check if Google OAuth flow is properly configured');
    }

    // Close browser
    await browser.close();
    console.log('Test completed successfully');

  } catch (error) {
    console.error('Error during test:', error);
    process.exit(1);
  }
})();
