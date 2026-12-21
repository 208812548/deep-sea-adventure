import puppeteer from 'puppeteer';

async function analyzeCreatures() {
  const browser = await puppeteer.launch({
    headless: false,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });

  await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Get detailed creature positioning data
  const creatures = await page.evaluate(() => {
    const creatureElements = Array.from(document.querySelectorAll('.creature-item'));
    return creatureElements.map((el, index) => {
      const rect = el.getBoundingClientRect();
      const style = window.getComputedStyle(el);
      const nameEl = el.querySelector('.creature-name');
      return {
        index,
        name: nameEl ? nameEl.textContent : 'Unknown',
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
        cssLeft: style.left,
        cssTop: style.top,
        position: style.position,
        transform: style.transform
      };
    });
  });

  console.log('Total creatures found:', creatures.length);
  console.log('\nFirst 20 creatures with positioning:');
  creatures.slice(0, 20).forEach(c => {
    console.log(`${c.index}. ${c.name}: left=${c.left.toFixed(0)}px, top=${c.top.toFixed(0)}px, cssLeft=${c.cssLeft}, cssTop=${c.cssTop}`);
  });

  // Check if creatures are stacked (same left position)
  const leftPositions = creatures.map(c => Math.round(c.left));
  const uniqueLeftPositions = [...new Set(leftPositions)];

  console.log('\nUnique left positions:', uniqueLeftPositions.length);
  console.log('Total creatures:', creatures.length);

  if (uniqueLeftPositions.length < creatures.length / 2) {
    console.log('\nWARNING: Creatures appear to be stacked! Many share the same left position.');
  } else {
    console.log('\nCreatures appear to be spread horizontally.');
  }

  // Group creatures by approximate left position
  const positionGroups = {};
  creatures.forEach(c => {
    const roundedLeft = Math.round(c.left / 100) * 100;
    if (!positionGroups[roundedLeft]) {
      positionGroups[roundedLeft] = [];
    }
    positionGroups[roundedLeft].push(c.name);
  });

  console.log('\nCreatures grouped by left position (rounded to nearest 100px):');
  Object.keys(positionGroups).sort((a, b) => a - b).forEach(pos => {
    console.log(`  ${pos}px: ${positionGroups[pos].length} creatures - ${positionGroups[pos].slice(0, 5).join(', ')}...`);
  });

  await new Promise(resolve => setTimeout(resolve, 10000));
  await browser.close();
}

analyzeCreatures().catch(console.error);
