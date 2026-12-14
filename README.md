# ☁️ 雲朵小狗學園 (Cloud Pup Academy)

專為**新北市新店區北新國小四年級上學期期末考**打造的天藍三麗鷗風 AI 手寫互動學習平台（Phase 1：康軒國語第 7～12 課 ＋ 南一數學單元 6～10 ＋ 1～3 年級基礎充電站）。

## ✨ 核心特色
1. **南一四上數學期末考（單元 6～10）＋ 數位計算紙**
   - 程式化題目生成器（100% 數學解答精準、題目無限不重複）：分數、數量關係、整數四則、小數、長度。
   - **Galaxy Tab S6 Lite S-Pen ＆ 繪王繪圖板最佳化**：Pointer Events API 支援壓感、S-Pen 側鍵橡皮擦與**硬體防誤觸開關**（手掌靠螢幕不會誤畫）。
   - **AI 步驟批改與自動回溯**：按下「請 AI 老師看我的計算紙」會自動裁切高對比白底黑字送給 OpenRouter（預設 `deepseek/deepseek-v4.1-flash`），找出哪一步算錯並自動將 1～3 年級先備弱點加入「⚡ 基礎充電站」。
2. **康軒四上國語期末考（第 7～12 課）＋ 米字格練字**
   - 內建第 7～12 課 48 個重點生字（注音、部首、筆畫數、部件記憶、書寫撇步），支援家長後台自訂加練聽寫生字。
   - 描紅／淡影／默寫切換、壓感毛筆鋒、線上自動載入 `hanzi-writer-data` 逐筆筆順動畫 ＋ 本機即時筆畫與重心評分 ＋ AI 結構美觀點評。
   - 含各課字音字形改錯字測驗與造句 AI 潤飾批改。
3. **天藍三麗鷗風激勵系統**
   - 4 隻原創雲朵軟萌小夥伴 × 6 層分層 SVG 紙娃娃換裝（同時即為 Profile Pic 大頭貼與 AI 對話小夥伴表情）。
   - 10 枚壓克力風徽章牆（把「完成 1～3 年級回溯補救」包裝成「⚡ 基礎修復師」榮譽徽章！）。
4. **零月租費雲端架構（Vercel 免費託管 ＋ Google One 5TB 同步）**

---

## 🚀 快速部署到 Vercel（免費雲端）

1. 將此資料夾 `cloud-pup-academy` 上傳到您的 GitHub 儲存庫。
2. 前往 [Vercel](https://vercel.com/) 匯入該儲存庫（Framework Preset 選 **Other**，Output Directory 已在 `vercel.json` 設為 `public`）。
3. 在 Vercel 專案設定 **Settings → Environment Variables** 新增：
   - Key：`OPENROUTER_API_KEY`
   - Value：您的 OpenRouter API Key（`sk-or-v1-...`）
4. 點擊 **Deploy**，10 秒即上線！
5. 在 **Galaxy Tab S6 Lite** 用 Chrome 或 Samsung Internet 打開您的 Vercel 網址 → 點右上角選單 **「加到主畫面」**，即成為全螢幕 App！

---

## ☁️ 連接您的 Google One 5TB（Google Drive 跨裝置同步）

1. 前往 [Google Cloud Console](https://console.cloud.google.com/) 建立免費專案，啟用 **Google Drive API**。
2. 在 **APIs & Services → OAuth consent screen** 選 External，將您的 Google 帳號加入 Test Users。
3. 在 **Credentials → Create Credentials → OAuth client ID** 選 **Web application**：
   - Authorized JavaScript origins 填入您的 Vercel 網址（如 `https://your-app.vercel.app`）與本地測試 `http://localhost:3000`。
4. 複製產生的 `Client ID`，貼進網站內的 **「👨‍👩‍👧 家長後台 → Google OAuth Client ID」**，點擊連線同步，系統就會在您的 Google Drive 建立 `雲朵小狗學園_學習備份` 資料夾保存進度與手寫筆跡圖！

---

## 💻 本機測試啟動

```bash
# 不需 npm install，直接使用 Node.js 20+ 啟動！
OPENROUTER_API_KEY="sk-or-v1-你的金鑰" node server.mjs
```
打開 `http://localhost:3000` 即可使用（未設定金鑰時也可直接以離線示範模式體驗所有功能）。
