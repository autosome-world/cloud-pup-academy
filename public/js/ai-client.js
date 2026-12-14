// ============================================================================
// 前端 AI 老師連線客戶端
// 優先呼叫後端 /api/ai-feedback（保護 OpenRouter Key），
// 若家長於後台填入測試用直連 Key 則直接呼叫 OpenRouter，
// 尚未填 Key 時自動提供「離線示範小老師」讓孩子與家長先體驗完整互動流程！
// ============================================================================

export const OPENROUTER_MODELS = [
  { id: 'deepseek/deepseek-v4.1-flash', label: 'DeepSeek V4.1 Flash（極省錢＋原生看圖，推薦！）' },
  { id: 'deepseek/deepseek-v4.1-flash-1017', label: 'DeepSeek V4.1 Flash 1017（最新版多模態）' },
  { id: 'google/gemini-2.5-flash', label: 'Google Gemini 2.5 Flash（繁中語氣極自然＋看圖準）' },
  { id: 'google/gemini-2.5-pro', label: 'Google Gemini 2.5 Pro（進階詳細講解）' },
  { id: 'openai/gpt-4.1-mini', label: 'OpenAI GPT-4.1 Mini（均衡多模態）' },
];

export async function requestAIFeedback({ taskType, promptText, imageDataUrl, settings, offlineFallback }) {
  const model = settings?.openRouterModel || 'deepseek/deepseek-v4.1-flash';
  const directKey = (settings?.directApiKey || '').trim();

  // 路徑 1：部署於 Vercel 或本機 server.mjs 時優先走後端安全代理
  if (settings?.useBackendProxy && !directKey && window.location.protocol.startsWith('http')) {
    try {
      const res = await fetch('/api/ai-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskType, model, promptText, imageDataUrl }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.error !== 'NO_API_KEY') {
          return data;
        }
      } else {
        const errData = await res.json().catch(() => ({}));
        if (errData.error !== 'NO_API_KEY') {
          return {
            mood: 'encourage',
            feedback: `雲朵連線小卡了一下（${errData.message || res.status}），先給你小提示：\n${offlineFallback.feedback}`,
            stepCheck: '改用離線小幫手輔助',
            suggestedPrereq: offlineFallback.suggestedPrereq || null,
            mode: 'offline_demo',
          };
        }
      }
    } catch {
      // Fall through to direct key or offline demo
    }
  }

  // 路徑 2：若家長在「家長後台」填入本機測試用 OpenRouter Key，直接從瀏覽器呼叫 OpenRouter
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
          'HTTP-Referer': window.location.href,
          'X-Title': 'Cloud Pup Academy',
        },
        body: JSON.stringify({
          model,
          temperature: 0.4,
          max_tokens: 450,
          messages: [
            {
              role: 'system',
              content:
                '你是台灣國小四年級的溫柔 AI 小老師，全程用台灣正體中文與 108 課綱術語（直式、公分、公里、假分數、帶分數、商、餘數、筆順）。請以蘇格拉底式鼓勵引導，不要直接爆雷答案。回傳純 JSON：{"mood":"happy|cheering|thinking|proud|encourage","feedback":"...","stepCheck":"...","suggestedPrereq":null}',
            },
            { role: 'user', content: userContent },
          ],
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const raw = data?.choices?.[0]?.message?.content || '';
        const cleaned = raw.trim().replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/, '');
        try {
          const parsed = JSON.parse(cleaned);
          return { ...parsed, modelUsed: model, mode: 'live_openrouter' };
        } catch {
          return { mood: 'happy', feedback: cleaned, stepCheck: '', suggestedPrereq: null, modelUsed: model, mode: 'live_openrouter' };
        }
      }
    } catch {
      // Fall through to offline demo
    }
  }

  // 路徑 3：未設定 API Key 時的離線示範回饋
  await new Promise((r) => setTimeout(r, 380));
  return {
    ...offlineFallback,
    mode: 'offline_demo',
  };
}
