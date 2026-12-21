/**
 * 解析 neal.fun deep-sea 数据
 * 从 2b4c1ed.js 提取所有生物和文本数据
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 读取 JS 文件
const jsContent = fs.readFileSync(path.join(__dirname, '..', 'test', '2b4c1ed.js'), 'utf-8');

// 提取生物数据
// 格式: new c("Name","image.png",depth,x,y,width,{options})
const creatureRegex = /new c\("([^"]+)","([^"]+)",(\d+),(\d+),(\d+),(\d+)(?:,\{([^}]*)\})?\)/g;

const creatures = [];
let match;

while ((match = creatureRegex.exec(jsContent)) !== null) {
  const [_, name, image, depth, x, y, width, options] = match;

  // 解析 mobile 选项
  let mobileConfig = null;
  if (options && options.includes('mobile')) {
    const mobileMatch = options.match(/mobile:\[([^\]]+)\]/);
    if (mobileMatch) {
      mobileConfig = mobileMatch[1].split(',').map(n => parseInt(n.trim()));
    }
  }

  creatures.push({
    name,
    image,
    imageUrl: `https://neal.fun/deep-sea/optimized2-large/${image}`,
    imageUrlSmall: `https://neal.fun/deep-sea/optimized2-small/${image}`,
    depth: parseInt(depth),
    position: { x: parseInt(x), y: parseInt(y), width: parseInt(width) },
    mobile: mobileConfig
  });
}

// 按深度排序
creatures.sort((a, b) => a.depth - b.depth);

// 提取文本/说明数据
// 格式: new h("text",depth,x,width,{options})
const textRegex = /new h\("([^"]+)",(\d+),(\d+),(\d+)(?:,\{([^}]*)\})?\)/g;

const texts = [];
while ((match = textRegex.exec(jsContent)) !== null) {
  const [_, text, depth, x, width, options] = match;

  const isTitle = options && options.includes('title:!0');

  texts.push({
    text,
    depth: parseInt(depth),
    position: { x: parseInt(x), width: parseInt(width) },
    isZoneTitle: isTitle
  });
}

// 按深度排序
texts.sort((a, b) => a.depth - b.depth);

// 分类区域
const zones = [
  { id: 'sunlight', name: '阳光层 (Sunlight Zone)', nameEn: 'Sunlight Zone', range: [0, 200] },
  { id: 'twilight', name: '暮光层 (Twilight Zone)', nameEn: 'Twilight Zone', range: [200, 1000] },
  { id: 'midnight', name: '午夜层 (Midnight Zone)', nameEn: 'Midnight Zone', range: [1000, 4000] },
  { id: 'abyssal', name: '深渊层 (Abyssal Zone)', nameEn: 'Abyssal Zone', range: [4000, 6000] },
  { id: 'hadal', name: '超深渊层 (Hadal Zone)', nameEn: 'Hadal Zone', range: [6000, 11000] }
];

function getZone(depth) {
  for (const zone of zones) {
    if (depth >= zone.range[0] && depth < zone.range[1]) {
      return zone.id;
    }
  }
  return 'hadal';
}

// 添加区域信息
creatures.forEach(c => {
  c.zone = getZone(c.depth);
});

// 统计
console.log('=' .repeat(60));
console.log('📊 Neal.fun Deep Sea 数据解析结果');
console.log('=' .repeat(60));
console.log(`\n🐠 生物总数: ${creatures.length}`);
console.log(`📝 文本/说明总数: ${texts.length}`);

console.log('\n📍 各区域生物数量:');
zones.forEach(zone => {
  const count = creatures.filter(c => c.zone === zone.id).length;
  console.log(`   ${zone.name}: ${count} 种`);
});

// 保存完整数据
const fullData = {
  metadata: {
    source: 'https://neal.fun/deep-sea/',
    extractedAt: new Date().toISOString(),
    totalCreatures: creatures.length,
    totalTexts: texts.length
  },
  zones,
  creatures,
  texts
};

const outputPath = path.join(__dirname, '..', 'data', 'neal-deep-sea-complete.json');
fs.writeFileSync(outputPath, JSON.stringify(fullData, null, 2), 'utf-8');
console.log(`\n💾 完整数据已保存: ${outputPath}`);

// 生成图片URL列表
const imageUrls = creatures.map(c => c.imageUrl);
const urlListPath = path.join(__dirname, '..', 'data', 'image-urls.txt');
fs.writeFileSync(urlListPath, imageUrls.join('\n'), 'utf-8');
console.log(`📋 图片URL列表已保存: ${urlListPath}`);

// 打印前20个生物预览
console.log('\n📋 生物列表预览 (前20个):');
creatures.slice(0, 20).forEach((c, i) => {
  console.log(`   ${i + 1}. [${c.depth}m] ${c.name} - ${c.image}`);
});

console.log('\n✅ 解析完成！');
console.log('\n下一步: 运行 node scripts/download-images.mjs 下载所有图片');
