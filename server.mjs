// ============================================================================
// 零依賴 Node.js 本地開發伺服器（同時服務 public/ 與 /api/ai-feedback）
// 啟動方式：OPENROUTER_API_KEY=sk-or-... node server.mjs
// ============================================================================

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import aiHandler from './api/ai-feedback.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, 'public');
const PORT = Number(process.env.PORT || 3000);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
};

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url, `http://localhost:${PORT}`);

  // 掛載 /api/ai-feedback
  if (urlObj.pathname === '/api/ai-feedback') {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    req.body = Buffer.concat(chunks).toString('utf8');

    const mockRes = {
      statusCode: 200,
      headers: {},
      setHeader(k, v) { this.headers[k] = v; },
      status(code) { this.statusCode = code; return this; },
      json(obj) {
        res.writeHead(this.statusCode, { 'Content-Type': 'application/json; charset=utf-8', ...this.headers });
        res.end(JSON.stringify(obj));
      },
      end(body = '') {
        res.writeHead(this.statusCode, this.headers);
        res.end(body);
      },
    };
    await aiHandler(req, mockRes);
    return;
  }

  // 靜態檔案服務
  let filePath = path.join(PUBLIC_DIR, urlObj.pathname === '/' ? 'index.html' : urlObj.pathname);
  if (!filePath.startsWith(PUBLIC_DIR) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(PUBLIC_DIR, 'index.html');
  }

  const ext = path.extname(filePath);
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`☁️ 雲朵小狗學園已啟動：http://localhost:${PORT}`);
  console.log(`   OpenRouter API Key 狀態：${process.env.OPENROUTER_API_KEY ? '已載入（即時 AI 模式）' : '未設定（可於家長後台輸入或使用示範模式）'}`);
});
