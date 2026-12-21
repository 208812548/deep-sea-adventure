/**
 * Neal.fun Deep Sea 数据提取脚本
 *
 * 使用方法：
 * 1. 打开 https://neal.fun/deep-sea/
 * 2. 按 F12 打开开发者工具
 * 3. 切换到 Console (控制台) 标签
 * 4. 复制粘贴此脚本并按回车运行
 * 5. 数据会自动下载为 JSON 文件
 */

(function extractDeepSeaData() {
  console.log('🌊 开始提取深海数据...');

  // 获取所有生物元素
  const creatures = [];
  const creatureElements = document.querySelectorAll('.creature');

  creatureElements.forEach((el, index) => {
    try {
      // 提取名称
      const nameEl = el.querySelector('.creature-name');
      const name = nameEl ? nameEl.textContent.trim() : '';

      // 提取深度 (从元素的 style 或 data 属性)
      const style = el.getAttribute('style') || '';
      const topMatch = style.match(/top:\s*([\d.]+)px/);

      // 尝试从 data 属性获取深度
      const depth = el.dataset.depth ||
                    el.getAttribute('data-depth') ||
                    (topMatch ? Math.round(parseFloat(topMatch[1]) / 10) : 0);

      // 提取图片
      const imgEl = el.querySelector('img');
      const image = imgEl ? imgEl.src : '';

      // 提取描述（如果有）
      const descEl = el.querySelector('.creature-description, .creature-info');
      const description = descEl ? descEl.textContent.trim() : '';

      if (name) {
        creatures.push({
          id: index + 1,
          name: name,
          depth: parseInt(depth) || 0,
          image: image,
          description: description,
          element: el.className
        });
      }
    } catch (err) {
      console.warn(`提取第 ${index + 1} 个生物时出错:`, err);
    }
  });

  // 按深度排序
  creatures.sort((a, b) => a.depth - b.depth);

  console.log(`✅ 找到 ${creatures.length} 个生物`);
  console.log(creatures);

  // 创建下载
  const dataStr = JSON.stringify(creatures, null, 2);
  const blob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = 'deep-sea-creatures.json';
  a.click();

  URL.revokeObjectURL(url);

  console.log('📁 数据已下载为 deep-sea-creatures.json');

  return creatures;
})();
