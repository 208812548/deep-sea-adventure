/**
 * Neal.fun Deep Sea 爬虫 (Stealth 版本)
 * 使用 puppeteer-extra + stealth 插件绑过 Cloudflare
 */

import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// 启用 stealth 插件
puppeteer.use(StealthPlugin());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const OUTPUT_FILE = path.join(__dirname, '..', 'data', 'neal-deep-sea-data.json');

async function crawlDeepSea() {
  console.log('🌊 启动深海爬虫 (Stealth 模式)...\n');

  const browser = await puppeteer.launch({
    headless: false,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-blink-features=AutomationControlled',
      '--window-size=1920,1080'
    ],
    ignoreDefaultArgs: ['--enable-automation']
  });

  const page = await browser.newPage();

  // 设置更真实的浏览器指纹
  await page.setUserAgent(
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  );

  await page.setViewport({ width: 1920, height: 1080 });

  // 移除 webdriver 标志
  await page.evaluateOnNewDocument(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
  });

  try {
    console.log('📡 正在访问 neal.fun/deep-sea ...');
    console.log('⏳ 如果遇到 Cloudflare 验证，请在浏览器中手动完成验证...\n');

    await page.goto('https://neal.fun/deep-sea/', {
      waitUntil: 'domcontentloaded',
      timeout: 60000
    });

    // 等待并检查 Cloudflare
    let attempts = 0;
    const maxAttempts = 30;

    while (attempts < maxAttempts) {
      const title = await page.title();
      console.log(`   [${attempts + 1}/${maxAttempts}] 页面标题: ${title}`);

      if (!title.includes('请稍候') && !title.includes('Just a moment') && !title.includes('Checking')) {
        console.log('✅ Cloudflare 验证通过！\n');
        break;
      }

      await new Promise(r => setTimeout(r, 2000));
      attempts++;
    }

    if (attempts >= maxAttempts) {
      console.log('⚠️ Cloudflare 验证超时，尝试继续...\n');
    }

    // 等待页面完全加载
    await new Promise(r => setTimeout(r, 3000));

    // 获取页面高度
    let scrollHeight = await page.evaluate(() => document.body.scrollHeight);
    console.log(`📏 页面高度: ${scrollHeight}px`);

    if (scrollHeight < 2000) {
      console.log('⚠️ 页面高度太小，可能未正确加载，等待更长时间...');
      await new Promise(r => setTimeout(r, 5000));
      scrollHeight = await page.evaluate(() => document.body.scrollHeight);
      console.log(`📏 重新获取页面高度: ${scrollHeight}px`);
    }

    // 滚动加载所有内容
    console.log('\n📜 滚动页面加载所有内容...');
    let currentScroll = 0;
    const scrollStep = 800;

    while (currentScroll < scrollHeight) {
      await page.evaluate((y) => window.scrollTo(0, y), currentScroll);
      await new Promise(r => setTimeout(r, 200));
      currentScroll += scrollStep;

      const newHeight = await page.evaluate(() => document.body.scrollHeight);
      if (newHeight > scrollHeight) {
        scrollHeight = newHeight;
      }

      if (currentScroll % 5000 === 0) {
        console.log(`   已滚动: ${currentScroll}px / ${scrollHeight}px`);
      }
    }

    console.log(`   滚动完成: ${scrollHeight}px\n`);

    // 提取数据
    console.log('🔍 开始提取数据...');

    const data = await page.evaluate(() => {
      const results = {
        creatures: [],
        pageInfo: {
          url: window.location.href,
          title: document.title,
          scrollHeight: document.body.scrollHeight,
          extractedAt: new Date().toISOString()
        }
      };

      // 查找所有可能的生物容器
      const containers = document.querySelectorAll('[class*="creature"], [class*="animal"], [class*="item"], [class*="entry"]');

      console.log(`找到 ${containers.length} 个容器元素`);

      containers.forEach((container, index) => {
        try {
          // 获取文本内容
          const textContent = container.textContent.trim();

          // 获取图片
          const img = container.querySelector('img');
          const imgSrc = img ? (img.src || img.dataset.src) : '';

          // 获取位置
          const rect = container.getBoundingClientRect();
          const top = rect.top + window.scrollY;

          if (textContent && textContent.length > 0 && textContent.length < 200) {
            results.creatures.push({
              id: index + 1,
              name: textContent.split('\n')[0].trim(),
              depth: Math.round(top / 10),
              image: imgSrc,
              fullText: textContent,
              className: container.className,
              top: top
            });
          }
        } catch (e) {
          console.warn(`处理元素 ${index} 时出错`);
        }
      });

      // 如果上面方法没找到，尝试查找所有带文本的元素
      if (results.creatures.length < 10) {
        console.log('尝试备用方法...');

        const allElements = document.body.querySelectorAll('*');
        const seen = new Set();

        allElements.forEach(el => {
          const rect = el.getBoundingClientRect();
          if (rect.width < 50 || rect.height < 50) return;

          const text = el.innerText?.trim();
          if (!text || text.length < 2 || text.length > 100) return;

          const top = rect.top + window.scrollY;
          const key = `${text.slice(0, 30)}-${Math.round(top / 100)}`;

          if (!seen.has(key) && top > 100) {
            seen.add(key);

            const img = el.querySelector('img');
            results.creatures.push({
              id: results.creatures.length + 1,
              name: text,
              depth: Math.round(top / 10),
              image: img?.src || '',
              top: top
            });
          }
        });
      }

      // 按深度排序并去重
      results.creatures.sort((a, b) => a.depth - b.depth);

      return results;
    });

    console.log(`✅ 提取完成！找到 ${data.creatures.length} 个条目`);

    // 过滤掉明显不是生物的条目
    data.creatures = data.creatures.filter(c =>
      c.name &&
      c.name.length > 1 &&
      !c.name.includes('验证') &&
      !c.name.includes('Cloudflare') &&
      !c.name.includes('cookie')
    );

    console.log(`   过滤后: ${data.creatures.length} 个条目`);

    // 保存数据
    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(data, null, 2), 'utf-8');
    console.log(`💾 数据已保存到: ${OUTPUT_FILE}`);

    // 打印预览
    if (data.creatures.length > 0) {
      console.log('\n📋 数据预览 (前20个):');
      data.creatures.slice(0, 20).forEach((c, i) => {
        console.log(`   ${i + 1}. [${c.depth}m] ${c.name.slice(0, 40)}`);
      });
    }

    // 截图
    await page.evaluate(() => window.scrollTo(0, 0));
    await new Promise(r => setTimeout(r, 1000));
    const screenshotPath = path.join(__dirname, 'screenshot.png');
    await page.screenshot({ path: screenshotPath, fullPage: false });
    console.log(`\n📸 截图已保存: ${screenshotPath}`);

    // 保存完整页面截图
    const fullScreenshotPath = path.join(__dirname, 'full-page.png');
    await page.screenshot({ path: fullScreenshotPath, fullPage: true });
    console.log(`📸 完整页面截图已保存: ${fullScreenshotPath}`);

    return data;

  } catch (error) {
    console.error('❌ 出错:', error.message);

    const html = await page.content();
    fs.writeFileSync(path.join(__dirname, 'page-source.html'), html);
    console.log('📄 页面源码已保存');

    await page.screenshot({ path: path.join(__dirname, 'error.png') });
    console.log('📸 错误截图已保存');

  } finally {
    console.log('\n⏳ 等待 15 秒后关闭浏览器（你可以在浏览器中查看页面）...');
    await new Promise(r => setTimeout(r, 15000));
    await browser.close();
    console.log('🌊 爬虫结束');
  }
}

crawlDeepSea().catch(console.error);
