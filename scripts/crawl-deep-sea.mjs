/**
 * Neal.fun Deep Sea 爬虫 (ES Module 版本)
 *
 * 运行: node scripts/crawl-deep-sea.mjs
 */

import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const OUTPUT_FILE = path.join(__dirname, '..', 'data', 'neal-deep-sea-data.json');

async function crawlDeepSea() {
  console.log('🌊 启动深海爬虫...\n');

  const browser = await puppeteer.launch({
    headless: false,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--window-size=1920,1080'
    ]
  });

  const page = await browser.newPage();

  await page.setUserAgent(
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  );

  await page.setViewport({ width: 1920, height: 1080 });

  try {
    console.log('📡 正在访问 neal.fun/deep-sea ...');
    await page.goto('https://neal.fun/deep-sea/', {
      waitUntil: 'networkidle2',
      timeout: 60000
    });

    console.log('⏳ 等待页面加载...');
    await new Promise(r => setTimeout(r, 5000));

    // 检查是否成功加载
    const title = await page.title();
    console.log(`📄 页面标题: ${title}`);

    // 获取页面高度
    let scrollHeight = await page.evaluate(() => document.body.scrollHeight);
    console.log(`📏 页面高度: ${scrollHeight}px`);

    // 滚动加载所有内容
    console.log('\n📜 滚动页面加载所有内容...');
    let currentScroll = 0;
    const scrollStep = 1000;

    while (currentScroll < scrollHeight) {
      await page.evaluate((y) => window.scrollTo(0, y), currentScroll);
      await new Promise(r => setTimeout(r, 300));
      currentScroll += scrollStep;

      // 检查是否有新内容加载
      const newHeight = await page.evaluate(() => document.body.scrollHeight);
      if (newHeight > scrollHeight) {
        scrollHeight = newHeight;
        process.stdout.write(`\r   已滚动: ${currentScroll}px / ${scrollHeight}px`);
      }
    }

    console.log('\n\n🔍 开始提取数据...');

    // 提取数据
    const data = await page.evaluate(() => {
      const results = {
        creatures: [],
        pageInfo: {
          url: window.location.href,
          title: document.title,
          scrollHeight: document.body.scrollHeight
        }
      };

      // 获取所有可能包含生物的元素
      const allElements = document.querySelectorAll('*');
      const processed = new Set();

      allElements.forEach(el => {
        // 查找有背景图或包含图片的元素
        const style = window.getComputedStyle(el);
        const bgImage = style.backgroundImage;
        const hasImg = el.querySelector('img');
        const isImg = el.tagName === 'IMG';

        // 检查元素位置（在页面上有明确位置的）
        const rect = el.getBoundingClientRect();
        const absTop = rect.top + window.scrollY;

        // 获取文本内容
        let text = '';
        if (el.childNodes.length > 0) {
          for (const child of el.childNodes) {
            if (child.nodeType === 3) { // 文本节点
              text += child.textContent.trim() + ' ';
            }
          }
        }
        text = text.trim();

        // 如果有图片或背景图，且有文本，可能是生物
        if ((bgImage !== 'none' || hasImg || isImg) && text && text.length > 1 && text.length < 100) {
          const key = `${text}-${Math.round(absTop)}`;
          if (!processed.has(key)) {
            processed.add(key);

            let imgSrc = '';
            if (isImg) imgSrc = el.src;
            else if (hasImg) imgSrc = hasImg.src;
            else if (bgImage !== 'none') {
              const match = bgImage.match(/url\(["']?([^"')]+)["']?\)/);
              if (match) imgSrc = match[1];
            }

            results.creatures.push({
              name: text,
              depth: Math.round(absTop / 10), // 估算深度
              image: imgSrc,
              top: absTop,
              className: el.className,
              tagName: el.tagName
            });
          }
        }
      });

      // 按深度排序
      results.creatures.sort((a, b) => a.depth - b.depth);

      return results;
    });

    console.log(`✅ 提取完成！找到 ${data.creatures.length} 个可能的生物`);

    // 保存数据
    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(data, null, 2), 'utf-8');
    console.log(`💾 数据已保存到: ${OUTPUT_FILE}`);

    // 打印预览
    if (data.creatures.length > 0) {
      console.log('\n📋 数据预览:');
      data.creatures.slice(0, 15).forEach((c, i) => {
        console.log(`   ${i + 1}. ${c.name} - ${c.depth}m`);
      });
    }

    // 截图
    await page.evaluate(() => window.scrollTo(0, 0));
    await new Promise(r => setTimeout(r, 1000));
    const screenshotPath = path.join(__dirname, 'screenshot.png');
    await page.screenshot({ path: screenshotPath });
    console.log(`\n📸 截图已保存: ${screenshotPath}`);

    return data;

  } catch (error) {
    console.error('❌ 出错:', error.message);

    // 保存页面源码
    const html = await page.content();
    const htmlPath = path.join(__dirname, 'page-source.html');
    fs.writeFileSync(htmlPath, html);
    console.log(`📄 页面源码已保存: ${htmlPath}`);

    // 截图
    const errPath = path.join(__dirname, 'error-screenshot.png');
    await page.screenshot({ path: errPath });
    console.log(`📸 错误截图已保存: ${errPath}`);

  } finally {
    console.log('\n等待 10 秒后关闭浏览器...');
    await new Promise(r => setTimeout(r, 10000));
    await browser.close();
    console.log('🌊 爬虫结束');
  }
}

crawlDeepSea().catch(console.error);
