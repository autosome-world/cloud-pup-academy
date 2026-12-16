// ============================================================================
// Vercel Serverless Function: /api/ai-feedback
// 安全代理呼叫 OpenRouter API（預設使用 deepseek/deepseek-v4.1-flash 多模態看圖）
// 請在 Vercel 專案後台設定環境變數：OPENROUTER_API_KEY
// ============================================================================

const ALLOWED_PREREQS = [
  'G1_ADD_SUB',
  'G2_BORROW_SUB',
  'G2_MUL_TABLE',
  'G2_CM_M',
  'G3_DIV_REM',
  'G3_MUL_2D',
  'G3_FRAC_UNIT',
  'G3_DEC_1D',
  'CH_STROKE_RULES',
  'CH_SIMILAR',
];

function buildSystemPrompt(taskType) {
  const base = `你是「雲朵小狗學園」的專屬 AI 溫柔小老師，陪伴台灣新北市小學四年級（9~10歲）的孩子複習四上期末考（南一數學、康軒國語）。
【重要規則】
1. 務必全程使用「台灣正體中文」與台灣 108 課綱國小用語（例如：直式、併式、公分、公尺、公里、假分數、帶分數、二位小數、商、餘數、注音、部首、筆順），絕對不可出現簡體字或大陸教材用語（如豎式、厘米、米、保留兩位小數）。
2. 語氣溫暖、可愛、充滿正向鼓勵（像親切的大姊姊或三麗鷗軟萌小夥伴），每次先肯定孩子做得好的地方，再溫柔指出可以改進的地方。
3. 回覆必須嚴格輸出為合法 JSON，不要加 Markdown 程式碼圍欄，欄位格式：
{
  "mood": "happy" | "cheering" | "thinking" | "proud" | "encourage",
  "feedback": "給小朋友看的溫暖具體回饋（60~140字，分點簡短好讀）",
  "stepCheck": "對算式步驟或字體結構的一句話觀察",
  "suggestedPrereq": "若發現明顯 1~3 年級基礎落差，從 [${ALLOWED_PREREQS.join(', ')}] 選一個最貼切的代碼，否則填 null"
}`;

  if (taskType === 'math_scratchpad') {
    return `${base}
【任務：批改數學手寫計算紙】
你會看到題目、正確答案（僅供你參考，若孩子還沒答對請採用「蘇格拉底式引導」，先提示哪一步有小狀況，不要直接爆雷最後答案！）、孩子填入的答案、以及他的手寫計算紙截圖。
請仔細看計算紙上的直式或算式過程：
- 若算式對了或接近完成，大大稱讚並鼓勵寫出最後答案。
- 若中間某一步算錯（例如退位減法借錯位、乘法進位忘了加、有餘數除法算錯、小數點沒對齊、忘記先乘除後加減），請精準指出「哪一步」，並填入對應的 suggestedPrereq 代碼。`;
  }

  if (taskType === 'chinese_calligraphy') {
    return `${base}
【任務：點評中文字體米字格手寫圖】
你會看到目標國字、注音、部首、書寫撇步，以及孩子在米字格裡寫好的圖片。
請從「整體美觀度、重心是否置中、左右/上下部件比例、筆畫工整與力度」給予具體的讚美（先挑出 1~2 處寫得漂亮的地方！）與 1 個具體可立刻改進的小建議。若字跡太草或明顯漏筆，溫柔鼓勵再寫一次。`;
  }

  if (taskType === 'chinese_vocab') {
    return `${base}
【任務：國語語詞與語義講解】
請用國小四年級孩子聽得懂的溫柔口吻，說明語詞的意思、拆字聯想，並舉出 2 個貼近校園或家庭生活的生動例句。`;
  }

  return `${base}
【任務：國語造句／學習引導】
請先稱讚孩子造句裡有創意或用對詞語的地方，再檢查句子是否通順、標點符號是否恰當，並示範一個「升級版更生動的小句子」當作參考！`;
}

function buildTutorChatSystemPrompt(contextText = '') {
  const ctx = String(contextText || '').trim();
  return `你是「雲朵小狗學園」的專屬 AI 溫柔小老師，陪伴台灣國小四年級（9~10歲）的孩子複習數學、國語、自然、社會。
【重要規則】
1. 務必全程使用「台灣正體中文」與台灣 108 課綱國小用語（例如：直式、併式、公分、公尺、公里、假分數、帶分數、二位小數、商、餘數、注音、部首、筆順），絕對不可出現簡體字或大陸用語。
2. 孩子正在針對不懂的地方持續追問，請耐心、溫柔、用國小生聽得懂的生活比喻與步驟分點講解（每次回覆約 60~220 字，段落清楚易讀），不要一次塞太多字。
3. 最後可以用一句輕鬆的話問孩子「這樣有比較清楚嗎？還有哪一步想再聽一次？」鼓勵互動；若孩子要求出一題類似小練習，直接出一題並等他回答。
4. 請直接回傳自然親切的對話純文字（不要包成 JSON）。${ctx ? `\n\n【孩子目前正在看的題目／學習脈絡】\n${ctx}` : ''}`;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const rawKey = process.env.OPENROUTER_API_KEY || process.env.OPENROUTER_KEY || '';
  const apiKey = rawKey.trim().replace(/^["']|["']$/g, '');

  // 供「家長後台」安全檢查伺服器是否已讀到環境變數（絕不回傳金鑰內容）
  if (req.method === 'GET') {
    return res.status(200).json({
      ok: true,
      hasServerKey: Boolean(apiKey),
      envName: 'OPENROUTER_API_KEY',
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  if (!apiKey) {
    return res.status(200).json({
      mode: 'no_api_key',
      error: 'NO_API_KEY',
      message: '伺服器尚未讀到 OPENROUTER_API_KEY 環境變數。請確認 Vercel Settings → Environment Variables 變數名完全為 OPENROUTER_API_KEY、已勾選 Production，且已執行 Deployments → Redeploy。',
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const {
      taskType = 'math_scratchpad',
      model = 'google/gemini-2.5-flash',
      promptText = '',
      imageDataUrl = null,
      contextText = '',
      messages = null,
    } = body;

    let outboundMessages;
    if (taskType === 'tutor_chat' && Array.isArray(messages) && messages.length > 0) {
      const safeHistory = messages
        .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
        .slice(-12)
        .map((m) => ({ role: m.role, content: m.content.trim().slice(0, 1500) }));
      outboundMessages = [
        { role: 'system', content: buildTutorChatSystemPrompt(contextText) },
        ...safeHistory,
      ];
    } else {
      const userContent = [{ type: 'text', text: promptText }];
      if (imageDataUrl && typeof imageDataUrl === 'string' && imageDataUrl.startsWith('data:image/')) {
        userContent.push({
          type: 'image_url',
          image_url: { url: imageDataUrl },
        });
      }
      outboundMessages = [
        { role: 'system', content: buildSystemPrompt(taskType) },
        { role: 'user', content: userContent },
      ];
    }

    const upstream = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': req.headers.origin || 'https://cloud-pup-academy.vercel.app',
        'X-Title': 'Cloud Pup Academy (Taiwan Grade 4)',
      },
      body: JSON.stringify({
        model,
        temperature: taskType === 'tutor_chat' ? 0.5 : 0.4,
        max_tokens: 1200,
        messages: outboundMessages,
      }),
    });

    const data = await upstream.json().catch(() => ({}));

    if (!upstream.ok || data?.error) {
      const errMsg = data?.error?.message || data?.message || `HTTP ${upstream.status}`;
      return res.status(upstream.ok ? 502 : upstream.status).json({
        error: 'UPSTREAM_ERROR',
        message: `OpenRouter 回應錯誤 (${upstream.status})：${String(errMsg).slice(0, 240)}`,
      });
    }

    const msg = data?.choices?.[0]?.message || {};
    let rawText = '';
    if (typeof msg.content === 'string') {
      rawText = msg.content;
    } else if (Array.isArray(msg.content)) {
      rawText = msg.content.map((p) => (typeof p === 'string' ? p : p?.text || '')).join('\n');
    }

    if (!rawText.trim()) {
      const finishReason = data?.choices?.[0]?.finish_reason || 'unknown';
      return res.status(502).json({
        error: 'EMPTY_RESPONSE',
        message: `模型（${data?.model || model}）回傳空白內容（finish_reason: ${finishReason}），請更換模型再試。`,
      });
    }

    if (taskType === 'tutor_chat') {
      return res.status(200).json({
        reply: rawText.trim(),
        feedback: rawText.trim(),
        mood: 'happy',
        modelUsed: data?.model || model,
        mode: 'live_openrouter',
      });
    }

    const parsed = parseTutorJSON(rawText);

    return res.status(200).json({
      ...parsed,
      modelUsed: data?.model || model,
      mode: 'live_openrouter',
    });
  } catch (err) {
    return res.status(500).json({
      error: 'SERVER_ERROR',
      message: err?.message || 'AI 老師暫時斷線了，請稍後再試一次！',
    });
  }
}

function parseTutorJSON(rawText) {
  const cleaned = String(rawText || '')
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();

  let jsonCandidate = cleaned;
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    jsonCandidate = cleaned.slice(firstBrace, lastBrace + 1);
  }

  try {
    const obj = JSON.parse(jsonCandidate);
    const prereq = ALLOWED_PREREQS.includes(obj.suggestedPrereq) ? obj.suggestedPrereq : null;
    const fb = typeof obj.feedback === 'string' ? obj.feedback.trim() : '';
    return {
      mood: obj.mood || 'happy',
      feedback: fb || cleaned,
      stepCheck: obj.stepCheck || '',
      suggestedPrereq: prereq,
    };
  } catch {
    return {
      mood: 'happy',
      feedback: cleaned,
      stepCheck: '',
      suggestedPrereq: null,
    };
  }
}
