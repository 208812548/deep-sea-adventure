/**
 * Neal.fun Deep Sea 爬虫
 *
 * 使用 Puppeteer 模拟真实浏览器来绑过 Cloudflare
 *
 * 安装依赖：npm install puppeteer
 * 运行：node crawl-deep-sea.js
 */

const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const OUTPUT_FILE = path.join(__dirname, '..', 'data', 'neal-deep-sea-data.json');

async function crawlDeepSea() {
  console.log('🌊 启动深海爬虫...\n');

  // 启动浏览器
  const browser = await puppeteer.launch({
    headless: false, // 设为 false 可以看到浏览器操作
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-web-security',
      '--window-size=1920,1080'
    ]
  });

  const page = await browser.newPage();

  // 设置用户代理，模拟真实浏览器
  await page.setUserAgent(
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  );

  // 设置视口大小
  await page.setViewport({ width: 1920, height: 1080 });

  try {
    console.log('📡 正在访问 neal.fun/deep-sea ...');
    await page.goto('https://neal.fun/deep-sea/', {
      waitUntil: 'networkidle2',
      timeout: 60000
    });

    // 等待 Cloudflare 检查完成
    console.log('⏳ 等待页面加载...');
    await page.waitForTimeout(5000);

    // 检查是否有 Cloudflare 挑战
    const hasChallenge = await page.$('.cf-browser-verification');
    if (hasChallenge) {
      console.log('🔐 检测到 Cloudflare 验证，等待完成...');
      await page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 30000 });
    }

    // 等待页面内容加载
    await page.waitForSelector('body', { timeout: 30000 });
    console.log('✅ 页面加载完成\n');

    // 获取页面高度并滚动到底部以加载所有内容
    console.log('📜 滚动页面加载所有生物...');

    const scrollHeight = await page.evaluate(() => document.body.scrollHeight);
    const viewportHeight = 1080;
    let currentPosition = 0;

    while (currentPosition < scrollHeight) {
      await page.evaluate((pos) => window.scrollTo(0, pos), currentPosition);
      await page.waitForTimeout(500);
      currentPosition += viewportHeight;

      // 更新滚动高度（可能会动态加载）
      const newScrollHeight = await page.evaluate(() => document.body.scrollHeight);
      if (newScrollHeight > scrollHeight) {
        console.log(`   页面高度更新: ${scrollHeight} -> ${newScrollHeight}`);
      }
    }

    // 滚动回顶部
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(1000);

    // 提取数据
    console.log('\n🔍 开始提取数据...');

    const data = await page.evaluate(() => {
      const creatures = [];
      const landmarks = [];

      // 尝试多种选择器
      const selectors = [
        '.creature',
        '[class*="creature"]',
        '[class*="animal"]',
        '[class*="fish"]',
        '[data-depth]',
        '.item',
        '[class*="item"]'
      ];

      let elements = [];
      for (const selector of selectors) {
        const found = document.querySelectorAll(selector);
        if (found.length > elements.length) {
          elements = found;
          console.log(`使用选择器 "${selector}" 找到 ${found.length} 个元素`);
        }
      }

      // 如果没找到，尝试获取所有有图片的元素
      if (elements.length === 0) {
        elements = document.querySelectorAll('img');
      }

      elements.forEach((el, index) => {
        try {
          // 获取名称
          let name = '';
          const nameEl = el.querySelector('[class*="name"], [class*="title"], h2, h3, span');
          if (nameEl) {
            name = nameEl.textContent.trim();
          } else if (el.alt) {
            name = el.alt;
          } else if (el.title) {
            name = el.title;
          }

          // 获取深度
          let depth = 0;
          if (el.dataset.depth) {
            depth = parseInt(el.dataset.depth);
          } else {
            const style = el.getAttribute('style') || '';
            const match = style.match(/(?:top|transform).*?(-?\d+)/);
            if (match) {
              depth = Math.abs(parseInt(match[1]));
            }
          }

          // 获取位置信息
          const rect = el.getBoundingClientRect();
          const computedTop = rect.top + window.scrollY;

          // 获取图片
          let image = '';
          const imgEl = el.tagName === 'IMG' ? el : el.querySelector('img');
          if (imgEl) {
            image = imgEl.src || imgEl.dataset.src;
          }

          // 获取描述
          let description = '';
          const descEl = el.querySelector('[class*="desc"], [class*="info"], p');
          if (descEl) {
            description = descEl.textContent.trim();
          }

          if (name || image) {
            creatures.push({
              id: index + 1,
              name: name || `未知生物 ${index + 1}`,
              depth: depth || Math.round(computedTop / 10),
              image: image,
              description: description,
              rawTop: computedTop,
              className: el.className,
              tagName: el.tagName
            });
          }
        } catch (err) {
          console.warn(`提取元素 ${index} 时出错`);
        }
      });

      // 按深度排序
      creatures.sort((a, b) => a.depth - b.depth);

      // 获取页面元信息
      const pageInfo = {
        title: document.title,
        url: window.location.href,
        scrollHeight: document.body.scrollHeight,
        extractedAt: new Date().toISOString()
      };

      return { creatures, landmarks, pageInfo };
    });

    console.log(`\n✅ 提取完成！`);
    console.log(`   - 生物数量: ${data.creatures.length}`);
    console.log(`   - 页面高度: ${data.pageInfo.scrollHeight}px`);

    // 打印部分数据预览
    console.log('\n📋 数据预览 (前10个):');
    data.creatures.slice(0, 10).forEach((c, i) => {
      console.log(`   ${i + 1}. ${c.name} - ${c.depth}m`);
    });

    // 保存数据
    const jsonData = JSON.stringify(data, null, 2);
    fs.writeFileSync(OUTPUT_FILE, jsonData, 'utf-8');
    console.log(`\n💾 数据已保存到: ${OUTPUT_FILE}`);

    // 截图保存
    const screenshotPath = path.join(__dirname, 'deep-sea-screenshot.png');
    await page.screenshot({ path: screenshotPath, fullPage: false });
    console.log(`📸 截图已保存到: ${screenshotPath}`);

    return data;

  } catch (error) {
    console.error('❌ 爬取失败:', error.message);

    // 保存错误页面截图
    const errorScreenshot = path.join(__dirname, 'error-screenshot.png');
    await page.screenshot({ path: errorScreenshot });
    console.log(`📸 错误截图已保存: ${errorScreenshot}`);

    // 保存页面源码用于调试
    const html = await page.content();
    fs.writeFileSync(path.join(__dirname, 'page-source.html'), html);
    console.log('📄 页面源码已保存: page-source.html');

  } finally {
    await browser.close();
    console.log('\n🌊 爬虫结束');
  }
}

// 运行爬虫
crawlDeepSea().catch(console.error);
