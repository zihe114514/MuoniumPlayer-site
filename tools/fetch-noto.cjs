/* ============================================================
   重新拉取 / 更新自托管的思源黑体分片
   ------------------------------------------------------------
   node tools/fetch-noto.cjs
   从 Google Fonts 取 Noto Sans SC 的可变字重区间 400..700，按 unicode-range
   落成 assets/fonts/noto-sans-sc/ns-*.woff2，并重写 assets/css/fonts.css。
   已存在的分片不重复下载；要整体换字重区间就改下面的 SRC。
   ============================================================ */
const fs = require('fs');
const path = require('path');
const https = require('https');

const ROOT = path.join(__dirname, '..');
const DIR = path.join(ROOT, 'assets/fonts/noto-sans-sc');
const CSS = path.join(ROOT, 'assets/css/fonts.css');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
const SRC = 'https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400..700&display=swap';

function get(url, bin) {
  return new Promise((res, rej) => {
    https.get(url, { headers: { 'User-Agent': UA }, timeout: 30000 }, r => {
      if (r.statusCode !== 200) { r.resume(); return rej(new Error(url + ' -> ' + r.statusCode)); }
      const cs = [];
      r.on('data', c => cs.push(c));
      r.on('end', () => res(bin ? Buffer.concat(cs) : Buffer.concat(cs).toString('utf8')));
    }).on('error', rej).on('timeout', function () { this.destroy(new Error('timeout ' + url)); });
  });
}

(async () => {
  fs.mkdirSync(DIR, { recursive: true });
  const css = await get(SRC, false);
  const blocks = css.split('@font-face').slice(1).map(b => b.slice(0, b.indexOf('}') + 1));
  const out = [];
  const jobs = [];
  blocks.forEach((b, i) => {
    const url = (b.match(/url\((https:[^)]+)\)/) || [])[1];
    const ur = (b.match(/unicode-range:\s*([^;]+);/) || [])[1];
    const fw = (b.match(/font-weight:\s*([^;]+);/) || [])[1];
    if (!url || !ur) { console.log('跳过第 ' + i + ' 块'); return; }
    const n = out.length + 1;
    const file = 'ns-' + n + '.woff2';
    out.push({ file, ur, fw, url });
    jobs.push((async () => {
      const p = path.join(DIR, file);
      if (fs.existsSync(p) && fs.statSync(p).size > 0) return;
      for (let k = 0; k < 3; k++) {
        try { fs.writeFileSync(p, await get(url, true)); return; }
        catch (e) { if (k === 2) throw new Error(file + ' ' + e.message); await new Promise(r => setTimeout(r, 800)); }
      }
    })());
  });
  // 8 路并发
  const chunk = 8, errs = [];
  for (let i = 0; i < jobs.length; i += chunk) {
    const r = await Promise.allSettled(jobs.slice(i, i + chunk));
    r.forEach(x => { if (x.status === 'rejected') errs.push(String(x.reason.message)); });
  }
  if (errs.length) { console.log('下载失败：', errs.slice(0, 5)); process.exit(1); }

  const head =
    '/* ============================================================\n' +
    '   思源黑体（Noto Sans SC / Source Han Sans SC）自托管分片\n' +
    '   ------------------------------------------------------------\n' +
    '   来源：Google Fonts 可变字重区间 400..700，按 unicode-range 切成 ' + out.length + ' 片，\n' +
    '   文件在 assets/fonts/noto-sans-sc/。浏览器只会下页面真正用到的那几片。\n' +
    '   重新生成：node .workbuddy/tmp/fetch-font.cjs\n' +
    '   只喂 style.css 的 --font 正文栈；标题的 --font-display 与等宽 --mono 不走这里，\n' +
    '   政务主题（gov.css 自带雅黑/黑体/宋体）也不引用这个文件。\n' +
    '   ============================================================ */\n\n';
  const body = out.map(o =>
    '@font-face{\n' +
    '  font-family:"Noto Sans SC";\n' +
    '  font-style:normal;\n' +
    '  font-weight:' + (o.fw || '400 700') + ';\n' +
    '  font-display:swap;\n' +
    '  src:url("../fonts/noto-sans-sc/' + o.file + '") format("woff2");\n' +
    '  unicode-range:' + o.ur + ';\n' +
    '}\n').join('\n');
  fs.writeFileSync(CSS, head + body, { encoding: 'utf8' });

  const files = fs.readdirSync(DIR);
  const bytes = files.reduce((s, f) => s + fs.statSync(path.join(DIR, f)).size, 0);
  console.log('分片 ' + files.length + ' 个 / ' + out.length + ' 条 @font-face，合计 ' +
    (bytes / 1048576).toFixed(2) + ' MB');
  console.log('fonts.css ' + (fs.statSync(CSS).size / 1024).toFixed(1) + ' KB');
})();
