/**
 * 下载 neal.fun deep-sea 所有图片
 */

import fs from 'fs';
import path from 'path';
import https from 'https';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 创建输出目录
const OUTPUT_DIR = path.join(__dirname, '..', 'public', 'images', 'creatures');
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

// 读取数据
const dataPath = path.join(__dirname, '..', 'data', 'neal-deep-sea-complete.json');
const data = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));

console.log('🌊 Neal.fun Deep Sea 图片下载器');
console.log('=' .repeat(50));
console.log(`📦 共 ${data.creatures.length} 张图片待下载`);
console.log(`📂 输出目录: ${OUTPUT_DIR}\n`);

// 下载函数
function downloadImage(url, filename) {
  return new Promise((resolve, reject) => {
    const filePath = path.join(OUTPUT_DIR, filename);

    // 检查文件是否已存在
    if (fs.existsSync(filePath)) {
      resolve({ status: 'skipped', filename });
      return;
    }

    const file = fs.createWriteStream(filePath);

    https.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'image/webp,image/apng,image/*,*/*;q=0.8',
        'Referer': 'https://neal.fun/deep-sea/'
      }
    }, (response) => {
      // 处理重定向
      if (response.statusCode === 301 || response.statusCode === 302) {
        const redirectUrl = response.headers.location;
        https.get(redirectUrl, (res) => {
          res.pipe(file);
          file.on('finish', () => {
            file.close();
            resolve({ status: 'downloaded', filename });
          });
        }).on('error', (err) => {
          fs.unlink(filePath, () => {});
          reject(err);
        });
        return;
      }

      if (response.statusCode !== 200) {
        reject(new Error(`HTTP ${response.statusCode}`));
        return;
      }

      response.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve({ status: 'downloaded', filename });
      });
    }).on('error', (err) => {
      fs.unlink(filePath, () => {});
      reject(err);
    });
  });
}

// 延迟函数
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// 主下载流程
async function downloadAll() {
  let downloaded = 0;
  let skipped = 0;
  let failed = 0;
  const errors = [];

  for (let i = 0; i < data.creatures.length; i++) {
    const creature = data.creatures[i];
    const url = creature.imageUrl;
    const filename = creature.image;

    process.stdout.write(`\r⏳ [${i + 1}/${data.creatures.length}] 下载中: ${filename.padEnd(35)}`);

    try {
      const result = await downloadImage(url, filename);
      if (result.status === 'downloaded') {
        downloaded++;
      } else {
        skipped++;
      }
    } catch (err) {
      failed++;
      errors.push({ filename, error: err.message });
    }

    // 避免请求太快被封
    await delay(200);
  }

  console.log('\n\n' + '=' .repeat(50));
  console.log('📊 下载完成统计:');
  console.log(`   ✅ 成功下载: ${downloaded}`);
  console.log(`   ⏭️  已跳过 (文件已存在): ${skipped}`);
  console.log(`   ❌ 失败: ${failed}`);

  if (errors.length > 0) {
    console.log('\n❌ 下载失败的文件:');
    errors.forEach(e => console.log(`   - ${e.filename}: ${e.error}`));
  }

  console.log(`\n📂 图片已保存到: ${OUTPUT_DIR}`);
}

downloadAll().catch(console.error);
