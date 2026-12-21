import puppeteer from 'puppeteer';

async function checkNavigation() {
  const browser = await puppeteer.launch({
    headless: false,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });

  await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Screenshot showing the top with navigation
  await page.screenshot({ path: 'screenshot-4-navigation.png', fullPage: false });

  // Get navigation details
  const navInfo = await page.evaluate(() => {
    const nav = document.querySelector('nav, .navigation');
    if (!nav) return null;

    const navItems = Array.from(nav.querySelectorAll('li, .nav-item, button'));
    return {
      exists: true,
      text: nav.innerText,
      items: navItems.map(item => ({
        text: item.textContent?.trim(),
        className: item.className
      }))
    };
  });

  console.log('Navigation info:', JSON.stringify(navInfo, null, 2));

  await new Promise(resolve => setTimeout(resolve, 5000));
  await browser.close();
}

checkNavigation().catch(console.error);
