/**
 * 完整版浏览器控制台脚本
 *
 * 使用方法：
 * 1. 打开 https://neal.fun/deep-sea/
 * 2. 先手动滚动到最底部（确保所有内容加载）
 * 3. 按 F12 打开开发者工具 -> Console
 * 4. 粘贴此脚本并运行
 */

(async function extractAllDeepSeaData() {
  console.log('🌊 深海数据提取工具 v2.0');
  console.log('=' .repeat(50));

  const data = {
    creatures: [],
    landmarks: [],
    pageInfo: {
      url: window.location.href,
      title: document.title,
      extractedAt: new Date().toISOString()
    }
  };

  // 方法1：从 DOM 元素提取
  console.log('\n📍 方法1: 从 DOM 提取...');

  // 尝试多种选择器
  const selectorPatterns = [
    { selector: '[class*="creature"]', type: 'creature' },
    { selector: '[class*="animal"]', type: 'creature' },
    { selector: '[class*="fish"]', type: 'creature' },
    { selector: '[class*="item"]', type: 'item' },
    { selector: '[data-depth]', type: 'depth-data' },
    { selector: 'img[alt]', type: 'image' }
  ];

  const allElements = new Set();

  selectorPatterns.forEach(({ selector, type }) => {
    const elements = document.querySelectorAll(selector);
    console.log(`   ${selector}: 找到 ${elements.length} 个元素`);
    elements.forEach(el => allElements.add(el));
  });

  console.log(`   总计: ${allElements.size} 个唯一元素`);

  // 提取每个元素的数据
  let idCounter = 1;
  allElements.forEach(el => {
    const item = extractElementData(el, idCounter++);
    if (item && item.name) {
      data.creatures.push(item);
    }
  });

  // 方法2：从 JavaScript 变量提取
  console.log('\n📍 方法2: 搜索全局变量...');

  const globalVars = ['creatures', 'animals', 'data', 'items', 'deepSeaData', 'content'];
  globalVars.forEach(varName => {
    if (window[varName]) {
      console.log(`   找到 window.${varName}:`, typeof window[varName]);
      if (Array.isArray(window[varName])) {
        data.creatures = data.creatures.concat(window[varName]);
      }
    }
  });

  // 方法3：从 script 标签提取内联数据
  console.log('\n📍 方法3: 搜索内联数据...');

  const scripts = document.querySelectorAll('script:not([src])');
  scripts.forEach((script, i) => {
    const content = script.textContent;
    if (content.includes('creature') || content.includes('depth') || content.includes('animal')) {
      console.log(`   Script ${i}: 可能包含数据 (${content.length} 字符)`);

      // 尝试提取 JSON 数据
      const jsonMatches = content.match(/\[[\s\S]*?\]/g);
      if (jsonMatches) {
        jsonMatches.forEach(match => {
          try {
            const parsed = JSON.parse(match);
            if (Array.isArray(parsed) && parsed.length > 0) {
              console.log(`   找到数组数据: ${parsed.length} 项`);
              if (parsed[0].name || parsed[0].depth) {
                data.creatures = data.creatures.concat(parsed);
              }
            }
          } catch (e) {}
        });
      }
    }
  });

  // 去重
  const uniqueCreatures = [];
  const seen = new Set();
  data.creatures.forEach(c => {
    const key = `${c.name}-${c.depth}`;
    if (!seen.has(key) && c.name) {
      seen.add(key);
      uniqueCreatures.push(c);
    }
  });

  data.creatures = uniqueCreatures.sort((a, b) => (a.depth || 0) - (b.depth || 0));

  // 输出结果
  console.log('\n' + '=' .repeat(50));
  console.log(`✅ 提取完成！共 ${data.creatures.length} 个生物`);
  console.log('=' .repeat(50));

  // 打印数据表格
  console.log('\n📋 数据列表:');
  console.table(data.creatures.map(c => ({
    名称: c.name,
    深度: c.depth + 'm',
    描述: (c.description || '').slice(0, 30) + '...'
  })));

  // 下载 JSON
  downloadJSON(data, 'neal-deep-sea-data.json');

  // 同时生成我们项目需要的格式
  const formattedData = formatForProject(data.creatures);
  downloadJSON(formattedData, 'creatures-formatted.json');

  console.log('\n💾 已下载两个文件:');
  console.log('   1. neal-deep-sea-data.json - 原始数据');
  console.log('   2. creatures-formatted.json - 项目格式数据');

  return data;

  // 辅助函数
  function extractElementData(el, id) {
    const data = { id };

    // 名称
    const nameEl = el.querySelector('[class*="name"], [class*="title"], h2, h3, h4, span');
    data.name = nameEl?.textContent?.trim() || el.alt || el.title || '';

    // 深度
    data.depth = parseInt(el.dataset?.depth) || 0;
    if (!data.depth) {
      const style = el.getAttribute('style') || '';
      const match = style.match(/top:\s*(-?\d+)/);
      if (match) data.depth = Math.abs(parseInt(match[1]));
    }
    if (!data.depth) {
      const rect = el.getBoundingClientRect();
      data.depth = Math.round((rect.top + window.scrollY) / 10);
    }

    // 图片
    const img = el.tagName === 'IMG' ? el : el.querySelector('img');
    data.image = img?.src || '';

    // 描述
    const desc = el.querySelector('[class*="desc"], [class*="info"], p');
    data.description = desc?.textContent?.trim() || '';

    // 英文名（如果有）
    const enMatch = data.name.match(/\(([^)]+)\)/);
    if (enMatch) {
      data.nameEn = enMatch[1];
      data.name = data.name.replace(/\([^)]+\)/, '').trim();
    }

    return data;
  }

  function downloadJSON(data, filename) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function formatForProject(creatures) {
    const zones = [
      { id: 'sunlight', name: '阳光层', range: [0, 200] },
      { id: 'twilight', name: '暮光层', range: [200, 1000] },
      { id: 'midnight', name: '午夜层', range: [1000, 4000] },
      { id: 'abyss', name: '深渊层', range: [4000, 6000] },
      { id: 'hadal', name: '超深渊层', range: [6000, 11000] }
    ];

    function getZone(depth) {
      for (const zone of zones) {
        if (depth >= zone.range[0] && depth < zone.range[1]) {
          return zone.id;
        }
      }
      return 'hadal';
    }

    return {
      creatures: creatures.map((c, i) => ({
        id: c.name.toLowerCase().replace(/\s+/g, '_'),
        name: c.name,
        nameEn: c.nameEn || c.name,
        scientificName: null,
        depth: c.depth,
        zone: getZone(c.depth),
        rarity: Math.min(5, Math.ceil(c.depth / 2000)),
        image: c.image,
        description: c.description || `生活在 ${c.depth} 米深处的深海生物`,
        features: [],
        bionics: [],
        size: null
      }))
    };
  }
})();
