// ============================================================================
// 前端 AI 老師連線客戶端
// 1. 支援直接從 OpenRouter /api/v1/models 動態抓取可用模型列表（不夾帶主觀備註）
// 2. 優先呼叫後端 /api/ai-feedback（保護 OpenRouter Key），
//    若家長於後台填入直連 Key 則直接呼叫 OpenRouter，
//    並完整回報真實錯誤或空回覆，不再出現「顯示已連線但 feedback 空白」的情況。
// ============================================================================

export const DEFAULT_OPENROUTER_MODEL = 'google/gemini-2.5-flash';

const MODELS_CACHE_KEY = 'cloud_pup_openrouter_models_v1';
const MODELS_CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours

// 僅作為無法連線 OpenRouter API 時的極簡備用清單（不含任何主觀評論或備註）
export const FALLBACK_OPENROUTER_MODELS = [
  { id: 'google/gemini-2.5-flash', name: 'google/gemini-2.5-flash', supportsVision: true },
  { id: 'google/gemini-2.5-pro', name: 'google/gemini-2.5-pro', supportsVision: true },
  { id: 'openai/gpt-4.1-mini', name: 'openai/gpt-4.1-mini', supportsVision: true },
  { id: 'openai/gpt-4o-mini', name: 'openai/gpt-4o-mini', supportsVision: true },
  { id: 'anthropic/claude-sonnet-4', name: 'anthropic/claude-sonnet-4', supportsVision: true },
];

function isVisionModel(m) {
  const modalities = m?.architecture?.input_modalities;
  if (Array.isArray(modalities)) {
    return modalities.includes('image');
  }
  const modStr = String(m?.architecture?.modality || '').toLowerCase();
  return modStr.includes('image');
}

/**
 * 直接從 OpenRouter 官方 API 取得目前可選的模型列表
 * @param {{ apiKey?: string, forceRefresh?: boolean }} opts
 */
export async function fetchOpenRouterModels({ apiKey = '', forceRefresh = false } = {}) {
  if (!forceRefresh) {
    try {
      const cachedRaw = localStorage.getItem(MODELS_CACHE_KEY);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw);
        if (
          Array.isArray(cached?.models) &&
          cached.models.length > 0 &&
          Date.now() - (cached.fetchedAt || 0) < MODELS_CACHE_TTL_MS
        ) {
          return { models: cached.models, source: 'cache', fetchedAt: cached.fetchedAt };
        }
      }
    } catch {
      // ignore cache parse errors
    }
  }

  const headers = { Accept: 'application/json' };
  const trimmedKey = (apiKey || '').trim();
  if (trimmedKey) {
    headers.Authorization = `Bearer ${trimmedKey}`;
  }

  const res = await fetch('https://openrouter.ai/api/v1/models', { method: 'GET', headers });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`無法讀取 OpenRouter 模型列表 (HTTP ${res.status}) ${errText.slice(0, 120)}`);
  }

  const json = await res.json();
  const rawList = Array.isArray(json?.data) ? json.data : [];
  const models = rawList
    .filter((m) => m && typeof m.id === 'string')
    .map((m) => ({
      id: m.id,
      name: m.name || m.id,
      supportsVision: isVisionModel(m),
    }))
    .sort((a, b) => a.id.localeCompare(b.id));

  const fetchedAt = Date.now();
  try {
    localStorage.setItem(MODELS_CACHE_KEY, JSON.stringify({ models, fetchedAt }));
  } catch {
    // ignore quota error
  }

  return { models, source: 'live', fetchedAt };
}

function extractMessageText(data) {
  const choice = data?.choices?.[0];
  if (!choice) return '';
  const msg = choice.message || {};

  if (typeof msg.content === 'string' && msg.content.trim()) {
    return msg.content.trim();
  }
  if (Array.isArray(msg.content)) {
    const joined = msg.content
      .map((part) => (typeof part === 'string' ? part : part?.text || ''))
      .join('\n')
      .trim();
    if (joined) return joined;
  }
  if (typeof choice.text === 'string' && choice.text.trim()) {
    return choice.text.trim();
  }
  return '';
}

function parseTutorResponse(rawText) {
  const cleaned = String(rawText || '')
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();

  if (!cleaned) {
    return null;
  }

  // 嘗試擷取 JSON 物件（有些模型會在前後多加說明文字）
  let jsonCandidate = cleaned;
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    jsonCandidate = cleaned.slice(firstBrace, lastBrace + 1);
  }

  try {
    const parsed = JSON.parse(jsonCandidate);
    const fb = typeof parsed.feedback === 'string' ? parsed.feedback.trim() : '';
    if (fb) {
      return {
        mood: parsed.mood || 'happy',
        feedback: fb,
        stepCheck: typeof parsed.stepCheck === 'string' ? parsed.stepCheck.trim() : '',
        suggestedPrereq: parsed.suggestedPrereq || null,
      };
    }
  } catch {
    // Fall through to plain text
  }

  return {
    mood: 'happy',
    feedback: cleaned,
    stepCheck: '',
    suggestedPrereq: null,
  };
}

function getSafeReferer() {
  if (typeof window !== 'undefined' && window.location?.protocol?.startsWith('http')) {
    return window.location.origin;
  }
  return 'https://cloud-pup-academy.vercel.app';
}

function buildDirectSystemPrompt(taskType) {
  const base =
    '你是台灣國小四年級的溫柔 AI 小老師，全程使用台灣正體中文與 108 課綱術語（直式、公分、公尺、公里、假分數、帶分數、商、餘數、注音、部首、筆順）。請語氣親切鼓勵，不要直接爆雷答案。請回傳純 JSON（不要加 markdown 程式碼圍欄）：{"mood":"happy|cheering|thinking|proud|encourage","feedback":"給小朋友看的溫暖具體回饋（60~160字）","stepCheck":"一句話重點觀察","suggestedPrereq":null}';
  if (taskType === 'chinese_vocab') {
    return `${base} 任務：協助小朋友理解國語語詞的意思、近反義詞與造句用法，舉出貼近國小生活的例子。`;
  }
  return base;
}

/**
 * 安全檢查伺服器端（Vercel / server.mjs）是否已啟用 /api/ai-feedback 且讀到 OPENROUTER_API_KEY
 */
export async function checkServerProxyStatus() {
  if (typeof window === 'undefined' || !window.location?.protocol?.startsWith('http')) {
    return { status: 'offline_file', message: '目前為單檔離線開啟，請在下方填入瀏覽器直連 API Key。' };
  }
  try {
    const res = await fetch('/api/ai-feedback', { method: 'GET', cache: 'no-store' });
    if (res.status === 404) {
      return {
        status: 'server_404',
        message: '找不到 /api/ai-feedback（HTTP 404）。請檢查 Vercel 專案 Settings → General → Root Directory 必須留空（不要設成 public），改完後按 Redeploy。',
      };
    }
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) {
      return {
        status: 'server_not_api',
        message: '目前伺服器沒有啟用 Serverless Function（/api/ai-feedback 未回傳 JSON），請確認 Vercel Root Directory 留空並已重新部署。',
      };
    }
    const data = await res.json();
    if (data?.hasServerKey) {
      return {
        status: 'server_ready',
        message: '🟢 Vercel 伺服器環境變數 OPENROUTER_API_KEY 已生效！下方瀏覽器直連 Key 留空即可讓所有平板安全使用。',
      };
    }
    return {
      status: 'server_missing_key',
      message: '🟡 已連上伺服器 API，但尚未讀到 OPENROUTER_API_KEY。請確認 Vercel 環境變數名稱拼寫完全為 OPENROUTER_API_KEY、已勾選 Production，且點過 Deployments → Redeploy。',
    };
  } catch (err) {
    return {
      status: 'server_error',
      message: `⚠️ 檢查伺服器 API 狀態時發生錯誤：${err?.message || '網路錯誤'}`,
    };
  }
}

/**
 * 測試目前設定的 OpenRouter API Key 與模型是否真的能連線並回傳內容
 */
export async function testOpenRouterConnection({ model, directApiKey, useBackendProxy = true }) {
  const targetModel = (model || DEFAULT_OPENROUTER_MODEL).trim();
  const key = (directApiKey || '').trim();
  const start = Date.now();

  // 若未填直連 Key 且在 http 環境，嘗試走後端代理測試
  if (!key && useBackendProxy && typeof window !== 'undefined' && window.location?.protocol?.startsWith('http')) {
    const res = await fetch('/api/ai-feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        taskType: 'chinese_sentence',
        model: targetModel,
        promptText: '連線測試：請用繁體中文回覆一句簡短打招呼（20字內）。',
        imageDataUrl: null,
      }),
    });
    const data = await res.json().catch(() => ({}));
    const ms = Date.now() - start;
    if (!res.ok || data.error) {
      return {
        ok: false,
        ms,
        message: data.message || `後端代理錯誤 (HTTP ${res.status})`,
      };
    }
    if (!data.feedback || !String(data.feedback).trim()) {
      return {
        ok: false,
        ms,
        message: '後端有回應，但模型回傳內容為空白，請更換其他模型再試。',
      };
    }
    return {
      ok: true,
      ms,
      modelUsed: data.modelUsed || targetModel,
      preview: String(data.feedback).slice(0, 80),
      via: 'backend_proxy',
    };
  }

  if (!key) {
    return {
      ok: false,
      ms: 0,
      message: '尚未填入 OpenRouter API Key（sk-or-v1-...），請先貼上金鑰後再測試。',
    };
  }

  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': getSafeReferer(),
      'X-Title': 'Cloud Pup Academy',
    },
    body: JSON.stringify({
      model: targetModel,
      temperature: 0.3,
      max_tokens: 256,
      messages: [
        { role: 'user', content: '請用繁體中文簡短回覆「雲朵小老師連線成功！」' },
      ],
    }),
  });

  const data = await res.json().catch(() => ({}));
  const ms = Date.now() - start;

  if (!res.ok || data?.error) {
    const errMsg = data?.error?.message || data?.message || `HTTP ${res.status}`;
    return {
      ok: false,
      ms,
      message: `OpenRouter 回覆錯誤 (${res.status})：${errMsg}`,
    };
  }

  const text = extractMessageText(data);
  if (!text) {
    const finishReason = data?.choices?.[0]?.finish_reason || 'unknown';
    return {
      ok: false,
      ms,
      message: `已連上 OpenRouter，但模型「${targetModel}」回傳空白內容（finish_reason: ${finishReason}）。建議換一個模型再試。`,
    };
  }

  return {
    ok: true,
    ms,
    modelUsed: data?.model || targetModel,
    preview: text.slice(0, 80),
    via: 'direct_browser',
  };
}

export async function requestAIFeedback({ taskType, promptText, imageDataUrl, settings, offlineFallback }) {
  const model = (settings?.openRouterModel || DEFAULT_OPENROUTER_MODEL).trim();
  const directKey = (settings?.directApiKey || '').trim();

  // 路徑 1：部署於 Vercel 或本機 server.mjs 且未填直連 Key 時，優先走後端安全代理
  if (settings?.useBackendProxy && !directKey && window.location.protocol.startsWith('http')) {
    try {
      const res = await fetch('/api/ai-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskType, model, promptText, imageDataUrl }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && !data.error) {
        if (data.feedback && String(data.feedback).trim()) {
          return data;
        }
        return {
          mood: 'encourage',
          feedback: `⚠️ 模型（${model}）回傳了空白內容，請至「家長後台」更換其他模型或按「測試連線」檢查。\n\n${offlineFallback.feedback}`,
          stepCheck: '模型回傳空白',
          suggestedPrereq: offlineFallback.suggestedPrereq || null,
          mode: 'error_fallback',
          errorDetail: 'EMPTY_RESPONSE',
        };
      }
      if (data.error && data.error !== 'NO_API_KEY') {
        return {
          mood: 'encourage',
          feedback: `⚠️ AI 連線發生錯誤：${data.message || `HTTP ${res.status}`}\n\n先給你離線小提示：\n${offlineFallback.feedback}`,
          stepCheck: '連線錯誤',
          suggestedPrereq: offlineFallback.suggestedPrereq || null,
          mode: 'error_fallback',
          errorDetail: data.message || `HTTP ${res.status}`,
        };
      }
    } catch (err) {
      // Fall through to direct key or offline demo
      if (!directKey) {
        return {
          mood: 'encourage',
          feedback: `⚠️ 無法連到後端 /api/ai-feedback（${err?.message || '網路錯誤'}）。\n\n${offlineFallback.feedback}`,
          stepCheck: '網路錯誤',
          suggestedPrereq: offlineFallback.suggestedPrereq || null,
          mode: 'error_fallback',
        };
      }
    }
  }

  // 路徑 2：若家長在「家長後台」填入 OpenRouter Key，直接從瀏覽器呼叫 OpenRouter
  if (directKey) {
    try {
      const userContent = [{ type: 'text', text: promptText }];
      if (imageDataUrl && imageDataUrl.startsWith('data:image/')) {
        userContent.push({ type: 'image_url', image_url: { url: imageDataUrl } });
      }
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${directKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': getSafeReferer(),
          'X-Title': 'Cloud Pup Academy',
        },
        body: JSON.stringify({
          model,
          temperature: 0.4,
          max_tokens: 1200,
          messages: [
            { role: 'system', content: buildDirectSystemPrompt(taskType) },
            { role: 'user', content: userContent },
          ],
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || data?.error) {
        const errMsg = data?.error?.message || data?.message || `HTTP ${res.status}`;
        return {
          mood: 'encourage',
          feedback: `⚠️ OpenRouter 回應錯誤（${res.status}）：${errMsg}\n\n建議檢查「家長後台」的模型是否支援看圖或 API Key 是否有效。\n\n💡 離線小提示：\n${offlineFallback.feedback}`,
          stepCheck: `OpenRouter 錯誤 (${res.status})`,
          suggestedPrereq: offlineFallback.suggestedPrereq || null,
          mode: 'error_fallback',
          errorDetail: errMsg,
        };
      }

      const raw = extractMessageText(data);
      const parsed = parseTutorResponse(raw);
      if (parsed && parsed.feedback) {
        return {
          ...parsed,
          modelUsed: data?.model || model,
          mode: 'live_openrouter',
        };
      }

      const finishReason = data?.choices?.[0]?.finish_reason || 'unknown';
      return {
        mood: 'encourage',
        feedback: `⚠️ OpenRouter 有回應（模型：${data?.model || model}），但回傳的文字內容是空白（finish_reason: ${finishReason}）。部分推理型模型可能會把額度用在思考過程而沒有輸出文字，建議至「家長後台」換一個模型並按「測試連線」確認。\n\n💡 離線小提示：\n${offlineFallback.feedback}`,
        stepCheck: `模型回傳空白 (${finishReason})`,
        suggestedPrereq: offlineFallback.suggestedPrereq || null,
        mode: 'error_fallback',
        errorDetail: `EMPTY_CONTENT_${finishReason}`,
      };
    } catch (err) {
      return {
        mood: 'encourage',
        feedback: `⚠️ 瀏覽器直連 OpenRouter 失敗：${err?.message || '網路連線中斷或被封鎖'}\n\n💡 離線小提示：\n${offlineFallback.feedback}`,
        stepCheck: '連線失敗',
        suggestedPrereq: offlineFallback.suggestedPrereq || null,
        mode: 'error_fallback',
        errorDetail: err?.message || 'NETWORK_ERROR',
      };
    }
  }

  // 路徑 3：未設定 API Key 時的離線示範回饋
  await new Promise((r) => setTimeout(r, 320));
  return {
    ...offlineFallback,
    mode: 'offline_demo',
  };
}

function buildTutorChatDirectSystemPrompt(contextText = '') {
  const ctx = String(contextText || '').trim();
  return `你是「雲朵小狗學園」的專屬 AI 溫柔小老師，陪伴台灣國小四年級（9~10歲）的孩子複習數學、國語、自然、社會。
請全程使用「台灣正體中文」與台灣 108 課綱國小用語（直式、併式、公分、公尺、公里、假分數、帶分數、商、餘數、注音、部首、筆順）。
孩子正在針對不懂的地方持續追問，請用親切溫柔的語氣、生活例子與簡短分點耐心講解（60~220字），最後溫柔確認孩子是否聽懂或想再問哪一步。直接回覆純文字，不要加 JSON 格式。${ctx ? `\n\n【孩子目前正在看的題目／學習脈絡】\n${ctx}` : ''}`;
}

/**
 * AI 小老師多輪追問對話（支援 Vercel 後端代理 ＋ 瀏覽器直連 Key ＋ 離線提示）
 */
export async function requestAITutorChat({ contextText = '', messages = [], settings }) {
  const model = (settings?.openRouterModel || DEFAULT_OPENROUTER_MODEL).trim();
  const directKey = (settings?.directApiKey || '').trim();
  const safeHistory = (Array.isArray(messages) ? messages : [])
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-12)
    .map((m) => ({ role: m.role, content: m.content.trim() }));

  // 路徑 1：後端代理（Vercel / server.mjs）
  if (settings?.useBackendProxy && !directKey && typeof window !== 'undefined' && window.location?.protocol?.startsWith('http')) {
    try {
      const res = await fetch('/api/ai-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskType: 'tutor_chat',
          model,
          contextText,
          messages: safeHistory,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && !data.error) {
        const reply = String(data.reply || data.feedback || '').trim();
        if (reply) {
          return { ok: true, reply, modelUsed: data.modelUsed || model, mode: 'live_openrouter' };
        }
        return {
          ok: false,
          reply: `⚠️ 模型（${model}）沒有回傳文字，請到「家長後台」更換其他模型試試看喔！`,
          mode: 'error_fallback',
        };
      }
      if (data.error && data.error !== 'NO_API_KEY') {
        return {
          ok: false,
          reply: `⚠️ AI 小老師連線遇到一點狀況：${data.message || `HTTP ${res.status}`}`,
          mode: 'error_fallback',
        };
      }
    } catch (err) {
      if (!directKey) {
        return {
          ok: false,
          reply: `⚠️ 暫時連不到伺服器（${err?.message || '網路錯誤'}），請檢查網路或至「家長後台」確認設定。`,
          mode: 'error_fallback',
        };
      }
    }
  }

  // 路徑 2：瀏覽器直連 OpenRouter API Key
  if (directKey) {
    try {
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${directKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': getSafeReferer(),
          'X-Title': 'Cloud Pup Academy',
        },
        body: JSON.stringify({
          model,
          temperature: 0.5,
          max_tokens: 1000,
          messages: [
            { role: 'system', content: buildTutorChatDirectSystemPrompt(contextText) },
            ...safeHistory,
          ],
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data?.error) {
        const errMsg = data?.error?.message || data?.message || `HTTP ${res.status}`;
        return {
          ok: false,
          reply: `⚠️ OpenRouter 回應錯誤（${res.status}）：${errMsg}`,
          mode: 'error_fallback',
        };
      }
      const reply = extractMessageText(data);
      if (reply) {
        return { ok: true, reply, modelUsed: data?.model || model, mode: 'live_openrouter' };
      }
      return {
        ok: false,
        reply: `⚠️ 模型（${data?.model || model}）回傳空白內容，建議到「家長後台」換一個模型再試。`,
        mode: 'error_fallback',
      };
    } catch (err) {
      return {
        ok: false,
        reply: `⚠️ 瀏覽器直連 OpenRouter 失敗：${err?.message || '網路中斷'}`,
        mode: 'error_fallback',
      };
    }
  }

  // 路徑 3：未設定 API Key 的溫馨提示
  await new Promise((r) => setTimeout(r, 260));
  return {
    ok: false,
    reply: '💡 目前尚未連線到 OpenRouter AI（還沒設定 API Key 喔）。請爸爸媽媽到「👨‍👩‍👧 家長後台」確認 Vercel 環境變數或貼上 OpenRouter API Key，連線後我就能一對一回答你的每一個追問！',
    mode: 'offline_demo',
  };
}
