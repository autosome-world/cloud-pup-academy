// ============================================================================
// 將 public/ (index.html + style.css + js/*.js) 打包為單檔 standalone-offline.html
// 用法：node scripts/build-standalone.mjs
// ============================================================================

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');

const JS_ORDER = [
  'state.js',
  'avatar.js',
  'badges.js',
  'curriculum-math.js',
  'curriculum-chinese.js',
  'curriculum-science.js',
  'curriculum-social.js',
  'canvas-engine.js',
  'ai-client.js',
  'gdrive.js',
  'app.js',
];

function stripModuleSyntax(code) {
  // Remove multi-line or single-line import statements
  let out = code.replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '');
  // Replace `export const/let/var/function/async function/class` with non-exported declaration
  out = out.replace(/^export\s+(?=(?:async\s+)?(?:function|const|let|var|class)\b)/gm, '');
  return out;
}

const html = fs.readFileSync(path.join(PUBLIC_DIR, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(PUBLIC_DIR, 'css', 'style.css'), 'utf8');

let bundledJs = JS_ORDER.map((file) => {
  const raw = fs.readFileSync(path.join(PUBLIC_DIR, 'js', file), 'utf8');
  return `// === ${file} ===\n${stripModuleSyntax(raw).trim()}`;
}).join('\n\n');

// 將寫真萌寵圖片內嵌為 base64 Data URI，讓單檔離線版也能完整顯示所有小貓小狗寫真
const petsDir = path.join(PUBLIC_DIR, 'assets', 'pets');
if (fs.existsSync(petsDir)) {
  for (const filename of fs.readdirSync(petsDir)) {
    if (!/\.(jpg|jpeg|png|webp)$/i.test(filename)) continue;
    const ext = path.extname(filename).slice(1).toLowerCase();
    const mime = ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : `image/${ext}`;
    const b64 = fs.readFileSync(path.join(petsDir, filename)).toString('base64');
    const dataUri = `data:${mime};base64,${b64}`;
    bundledJs = bundledJs.replaceAll(`/assets/pets/${filename}`, dataUri);
  }
}

const standalone = html
  .replace(/^\s*<link rel="manifest"[^>]*>\r?\n/m, '')
  .replace(/^\s*<link rel="icon"[^>]*>\r?\n/m, '')
  .replace(
    /<link rel="stylesheet" href="\/css\/style\.css" \/>/,
    `<style>\n${css}\n  </style>`
  )
  .replace(
    /<script type="module" src="\/js\/app\.js"><\/script>/,
    `<script>\n(function () {\n${bundledJs}\n})();\n  </script>`
  );

const outPath = path.join(ROOT, 'standalone-offline.html');
fs.writeFileSync(outPath, standalone, 'utf8');
console.log(`Built ${outPath} (${(standalone.length / 1024).toFixed(1)} KB)`);
