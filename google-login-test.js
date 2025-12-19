const puppeteer = require('puppeteer');

async function testGoogleLogin() {
    try {
        // Launch browser
        const browser = await puppeteer.launch({
            headless: false,
            defaultViewport: null,
            args: ['--start-maximized']
        });

        // Create new page
        const page = await browser.newPage();

        // Navigate to localhost:8081 (Dior-clone frontend server)
        console.log('Navigating to http://localhost:8081...');
        await page.goto('http://localhost:8081', {
            waitUntil: 'networkidle2'
        });

        // Navigate directly to login page
        console.log('Navigating to login page...');
        await page.goto('http://localhost:8081/login', {
            waitUntil: 'networkidle2'
        });
        console.log('Login page loaded');

        // Click on Google login button using evaluate
        console.log('Clicking Google login button...');
        await page.evaluate(() => {
            const googleButtons = document.querySelectorAll('button');
            for (let button of googleButtons) {
                if (button.textContent && button.textContent.includes('Đăng Nhập bằng Google')) {
                    button.click();
                    break;
                }
            }
        });

        // Wait for navigation to Google auth page
        const [newPage] = await Promise.all([
            new Promise(resolve => browser.once('targetcreated', target => resolve(target.page()))),
            console.log('Waiting for Google authentication page...')
        ]);

        if (newPage) {
            console.log('Successfully navigated to Google authentication page');
            
            // Wait a bit to see the page
            await newPage.waitForTimeout(3000);
            
            // Close the browser
            await browser.close();
            console.log('Google login test completed successfully!');
        } else {
            console.log('Failed to navigate to Google authentication page');
            await browser.close();
        }

    } catch (error) {
        console.error('Error during Google login test:', error);
        throw error;
    }
}

testGoogleLogin();