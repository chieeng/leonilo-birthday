// Renders tools/preview.html to public/preview.jpg (1200 x 630), the picture Facebook shows for the link.
const P = require('D:/Projects/video edits/node_modules/puppeteer-core');
const fs = require('fs');
const path = require('path');
const exe = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);

(async () => {
  const b = await P.launch({ executablePath: exe, headless: true, args: ['--allow-file-access-from-files'] });
  const p = await b.newPage();
  await p.setViewport({ width: 1200, height: 630 });
  await p.goto('file:///' + path.resolve(__dirname, 'preview.html').replace(/\\/g, '/'), { waitUntil: 'networkidle0' });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.resolve(__dirname, '../public/preview.jpg'), type: 'jpeg', quality: 88 });
  await b.close();
  console.log('saved public/preview.jpg');
})();
