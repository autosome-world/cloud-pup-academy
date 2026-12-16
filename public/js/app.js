// ============================================================================
// 雲朵小狗學園 — 主程式控制器 (app.js)
// ============================================================================

import { store } from './state.js';
import { WARDROBE_CATEGORIES, WARDROBE_ITEMS, REAL_PET_PROFILES, renderAvatarSVG } from './avatar.js';
import { BADGE_CATALOG, evaluateNewBadges, renderBadgeSVG } from './badges.js';
import {
  MATH_UNITS_4A,
  PREREQ_NODES,
  generateMathQuestion,
  generateRemediationQuestion,
  checkMathAnswer,
} from './curriculum-math.js';
import {
  CHINESE_LESSONS_4A,
  CHINESE_REMEDY_NODES,
  getAllChineseChars,
} from './curriculum-chinese.js';
import { SCIENCE_UNITS_4A } from './curriculum-science.js';
import { SOCIAL_UNITS_4A } from './curriculum-social.js';
import { HandwritingCanvas } from './canvas-engine.js';
import {
  DEFAULT_OPENROUTER_MODEL,
  FALLBACK_OPENROUTER_MODELS,
  fetchOpenRouterModels,
  checkServerProxyStatus,
  testOpenRouterConnection,
  requestAIFeedback,
  requestAITutorChat,
} from './ai-client.js';
import { gdrive } from './gdrive.js';

// Runtime UI state
let activeTab = 'home';
let activeMathUnit = 'M4A_U6';
let currentMathQ = null;
let mathScratchpad = null;

let activeChineseLessonId = 'C4A_L7';
let activeChineseMode = 'write'; // write | vocab | quiz | sentence
let activeCharObj = CHINESE_LESSONS_4A[0].chars[0];
let activeVocabObj = CHINESE_LESSONS_4A[0].vocabList[0];
let activeVocabQuizIndex = 0;
let activeQuizIndex = 0;
let chineseCanvas = null;

let activeScienceUnitId = 'S4A_U3';
let activeScienceQuizIdx = 0;
let activeSocialUnitId = 'SO4A_U3';
let activeSocialQuizIdx = 0;

let activeMathDiff = 'ALL';
let activeChVocabDiff = 'ALL';
let activeChQuizDiff = 'ALL';
let activeSciDiff = 'ALL';
let activeSocDiff = 'ALL';

const FONT_SCALES = [1, 1.15, 1.3, 1.45];

let openRouterModels = [...FALLBACK_OPENROUTER_MODELS];
let openRouterModelsSource = 'fallback';

let activeWardrobeCat = 'base';
let activeRemedyNode = null;
let activeRemedyQ = null;
let remedyStreak = 0;
let currentMathSolved = false;

function getCoinReward(difficulty = '中', { isMath = false, usedScratchpad = false } = {}) {
  const d = difficulty === '易' || difficulty === '中' || difficulty === '難' ? difficulty : '中';
  const base = d === '易' ? 2 : d === '難' ? 7 : 4;
  const xp = d === '易' ? 8 : d === '難' ? 20 : 12;
  const scratchBonus = isMath && usedScratchpad ? (d === '難' ? 2 : 1) : 0;
  return { coins: base + scratchBonus, xp, baseCoins: base, scratchBonus };
}

function computeUnitProgress(kind, unitObj, s = store.state) {
  const m = (s.mastery && unitObj && s.mastery[unitObj.id]) || null;
  const attempts = m?.attempts || 0;
  const correct = m?.correct || 0;
  const solvedCount = Array.isArray(m?.solvedIds) ? m.solvedIds.length : 0;

  let target = 12;
  let done = 0;

  if (kind === 'math') {
    target = 12;
    done = Math.min(target, solvedCount);
  } else if (kind === 'science' || kind === 'social') {
    target = Math.max(1, (unitObj?.quizzes || []).length);
    done = Math.min(target, solvedCount);
  } else if (kind === 'chinese') {
    const chars = unitObj?.chars || [];
    const charsDone = chars.filter((c) => (s.charProgress?.[c.char]?.count || 0) > 0).length;
    const quizTarget = (unitObj?.vocabQuizzes || []).length + (unitObj?.quizzes || []).length;
    target = Math.max(1, chars.length + quizTarget);
    done = Math.min(target, charsDone + Math.min(quizTarget, solvedCount));
  }

  const completionPct = target > 0 ? Math.min(100, Math.round((done / target) * 100)) : 0;
  const accuracyPct = attempts > 0 ? Math.round((correct / attempts) * 100) : null;
  const mastered = completionPct >= 75 && (kind === 'chinese' ? accuracyPct === null || accuracyPct >= 80 : accuracyPct !== null && accuracyPct >= 80);

  return {
    done,
    target,
    completionPct,
    attempts,
    correct,
    accuracyPct,
    mastered,
  };
}

function renderDifficultyBadge(diffElId, qTypeElId, diff = '中', qType = '', isMath = false) {
  const dEl = document.getElementById(diffElId);
  if (dEl) {
    const d = diff || '中';
    const cls = d === '易' ? 'diff-easy' : d === '難' ? 'diff-hard' : 'diff-med';
    const icon = d === '易' ? '🟢' : d === '難' ? '🔴' : '🟡';
    const reward = getCoinReward(d, { isMath });
    const rewardLabel = isMath
      ? `+${reward.coins}~${d === '難' ? reward.coins + 2 : reward.coins + 1}⭐`
      : `+${reward.coins}⭐`;
    dEl.className = `diff-badge ${cls}`;
    dEl.textContent = `${icon} ${d}（${rewardLabel}）`;
  }
  const tEl = document.getElementById(qTypeElId);
  if (tEl) {
    tEl.textContent = qType || '段考題型';
    tEl.style.display = qType ? 'inline-flex' : 'none';
  }
}

function filterByDifficulty(list, diff) {
  if (!Array.isArray(list) || list.length === 0) return [];
  if (!diff || diff === 'ALL') return list;
  const filtered = list.filter((q) => (q.difficulty || '中') === diff);
  return filtered.length > 0 ? filtered : list;
}

function applyFontScale(scale) {
  const num = Number(scale) || 1.15;
  document.documentElement.style.fontSize = `${Math.round(16 * num)}px`;
  const pct = Math.round(num * 100);
  const hudLabel = document.getElementById('hud-font-label');
  if (hudLabel) hudLabel.textContent = `${pct}%`;
  document.querySelectorAll('#parent-font-scale-group [data-scale]').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.scale) === num);
  });
}

// ----------------------------------------------------------------------------
// Toast & Badge Celebration
// ----------------------------------------------------------------------------
function showToast(message) {
  const box = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = 'toast-pop';
  el.textContent = message;
  box.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(10px)';
    el.style.transition = 'all 0.25s ease';
    setTimeout(() => el.remove(), 260);
  }, 3200);
}

function checkAndCelebrateBadges() {
  const unlocked = evaluateNewBadges(store.state);
  if (unlocked.length > 0) {
    store.save();
    for (const b of unlocked) {
      showToast(`🏅 解鎖新徽章：「${b.title}」＋6 星星幣！`);
      store.addCoins(6, 20);
    }
  }
}

// ----------------------------------------------------------------------------
// Tab Navigation
// ----------------------------------------------------------------------------
function switchTab(tabId) {
  activeTab = tabId;
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tabId);
  });
  document.querySelectorAll('.view-panel').forEach((panel) => {
    panel.classList.toggle('active', panel.id === `view-${tabId}`);
  });

  if (tabId === 'math') {
    setTimeout(() => mathScratchpad?.resize(), 30);
  } else if (tabId === 'chinese') {
    setTimeout(() => chineseCanvas?.resize(), 30);
  } else if (tabId === 'progress') {
    renderStudentProgress();
  } else if (tabId === 'remedy') {
    renderRemedyGrid();
  } else if (tabId === 'studio') {
    renderStudio();
  } else if (tabId === 'parent') {
    renderParentDashboard();
  } else if (tabId === 'home') {
    renderHome();
  }
}

// ----------------------------------------------------------------------------
// Top HUD & Avatar Sync
// ----------------------------------------------------------------------------
function renderHUD() {
  const s = store.state;
  const avatarSvg = renderAvatarSVG(s.profile.avatar, 'happy');
  document.getElementById('hud-avatar').innerHTML = avatarSvg;
  const fabAv = document.getElementById('ai-chat-fab-avatar');
  if (fabAv) fabAv.innerHTML = avatarSvg;
  const chatAv = document.getElementById('ai-chat-avatar');
  if (chatAv) chatAv.innerHTML = avatarSvg;
  document.getElementById('hud-child-name').textContent = s.profile.childName;
  document.getElementById('hud-coins').textContent = s.economy.coins;
  document.getElementById('hud-streak').textContent = s.economy.streakDays;

  const remedyCount = Object.keys(s.remediationQueue || {}).length;
  const badgeEl = document.getElementById('nav-remedy-count');
  badgeEl.textContent = remedyCount;
  badgeEl.style.display = remedyCount > 0 ? 'inline-block' : 'none';

  const syncBtn = document.getElementById('hud-sync-btn');
  const syncLabel = document.getElementById('hud-sync-label');
  if (gdrive.isSignedIn()) {
    syncBtn.classList.add('synced');
    syncLabel.textContent = '☁️ Google Drive 已連線';
  } else {
    syncBtn.classList.remove('synced');
    syncLabel.textContent = '☁️ 本機存檔（點我同步）';
  }
}

function setBuddyMood(elementId, mood = 'happy') {
  const el = document.getElementById(elementId);
  if (el) el.innerHTML = renderAvatarSVG(store.state.profile.avatar, mood);
}

// ----------------------------------------------------------------------------
// Home View
// ----------------------------------------------------------------------------
function renderHome() {
  const s = store.state;
  document.getElementById('home-avatar-stage').innerHTML = renderAvatarSVG(s.profile.avatar, 'cheering');
  document.getElementById('home-greeting').textContent = `嗨～${s.profile.childName}，四上期末考一起輕鬆拿高分吧！`;

  const pct = Math.min(100, Math.round((s.economy.dailySolved / s.economy.dailyGoal) * 100));
  document.getElementById('home-daily-badge').textContent = `${s.economy.dailySolved} / ${s.economy.dailyGoal} 題`;
  document.getElementById('home-daily-bar').style.width = `${pct}%`;
  document.getElementById('home-stat-math').textContent = `${s.stats.mathCorrect} 題`;
  document.getElementById('home-stat-chinese').textContent = `${s.stats.chineseCharsPracticed} 次`;

  // Remediation alert on home
  const remKeys = Object.keys(s.remediationQueue || {});
  const remBanner = document.getElementById('home-remedy-banner');
  if (remKeys.length > 0) {
    const firstNode = [...PREREQ_NODES, ...CHINESE_REMEDY_NODES].find((n) => n.id === remKeys[0]);
    remBanner.innerHTML = `
      <div class="unit-mini-item" id="home-jump-remedy" style="background:var(--butter-soft); border-color:#F3CA62;">
        <div>
          <div class="unit-mini-title">⚡ 建議先充個電：${firstNode ? firstNode.title : '基本功暖身'}</div>
          <div class="unit-mini-sub">花 2 分鐘做 3 題，立刻賺 8 星星幣！</div>
        </div>
        <span class="tag-chip warn">去充電 →</span>
      </div>
    `;
    document.getElementById('home-jump-remedy')?.addEventListener('click', () => switchTab('remedy'));
  } else {
    remBanner.innerHTML = `<div class="tag-chip good" style="width:100%; justify-content:center; padding:8px;">✨ 1～3 年級基本功目前電力滿滿！繼續挑戰四年級吧！</div>`;
  }

  // Math units quick list
  const mathList = document.getElementById('home-math-units');
  mathList.innerHTML = MATH_UNITS_4A.map((u) => {
    const p = computeUnitProgress('math', u, s);
    const chipClass = p.mastered ? 'good' : p.done > 0 || p.attempts > 0 ? 'warn' : '';
    const chipText = p.done === 0 && p.attempts === 0 ? '開始' : `完成 ${p.completionPct}%`;
    return `
      <div class="unit-mini-item" data-jump-math="${u.id}">
        <div>
          <div class="unit-mini-title">${u.title}</div>
          <div class="unit-mini-sub">${u.topics}</div>
        </div>
        <span class="tag-chip ${chipClass}">${chipText}</span>
      </div>
    `;
  }).join('');
  mathList.querySelectorAll('[data-jump-math]').forEach((el) => {
    el.addEventListener('click', () => {
      activeMathUnit = el.dataset.jumpMath;
      renderMathUnitBar();
      loadNewMathQuestion();
      switchTab('math');
    });
  });

  // Chinese lessons quick list
  const chList = document.getElementById('home-chinese-lessons');
  chList.innerHTML = CHINESE_LESSONS_4A.map((l) => {
    const p = computeUnitProgress('chinese', l, s);
    const doneChars = l.chars.filter((c) => (s.charProgress[c.char]?.count || 0) > 0).length;
    const chipClass = p.mastered ? 'good' : p.completionPct > 0 ? 'warn' : '';
    const chipText = p.completionPct > 0 ? `${doneChars}/${l.chars.length}字 · ${p.completionPct}%` : `${doneChars}/${l.chars.length}字`;
    return `
      <div class="unit-mini-item" data-jump-ch="${l.id}">
        <div>
          <div class="unit-mini-title">${l.title}</div>
          <div class="unit-mini-sub">生字：${l.chars.map((c) => c.char).join('、')}</div>
        </div>
        <span class="tag-chip ${chipClass}">${chipText}</span>
      </div>
    `;
  }).join('');
  chList.querySelectorAll('[data-jump-ch]').forEach((el) => {
    el.addEventListener('click', () => {
      activeChineseLessonId = el.dataset.jumpCh;
      selectChineseLesson(activeChineseLessonId);
      switchTab('chinese');
    });
  });

  // Science units quick list
  const sciList = document.getElementById('home-science-units');
  if (sciList) {
    sciList.innerHTML = SCIENCE_UNITS_4A.map((u) => {
      const p = computeUnitProgress('science', u, s);
      const chipClass = p.mastered ? 'good' : p.done > 0 || p.attempts > 0 ? 'warn' : '';
      const chipText = p.done === 0 && p.attempts === 0 ? '開始' : `完成 ${p.completionPct}%`;
      return `
        <div class="unit-mini-item" data-jump-sci="${u.id}">
          <div>
            <div class="unit-mini-title">${u.title}</div>
            <div class="unit-mini-sub">${u.topics}</div>
          </div>
          <span class="tag-chip ${chipClass}">${chipText}</span>
        </div>
      `;
    }).join('');
    sciList.querySelectorAll('[data-jump-sci]').forEach((el) => {
      el.addEventListener('click', () => {
        selectScienceUnit(el.dataset.jumpSci);
        switchTab('science');
      });
    });
  }

  // Social units quick list
  const socList = document.getElementById('home-social-units');
  if (socList) {
    socList.innerHTML = SOCIAL_UNITS_4A.map((u) => {
      const p = computeUnitProgress('social', u, s);
      const chipClass = p.mastered ? 'good' : p.done > 0 || p.attempts > 0 ? 'warn' : '';
      const chipText = p.done === 0 && p.attempts === 0 ? '開始' : `完成 ${p.completionPct}%`;
      return `
        <div class="unit-mini-item" data-jump-soc="${u.id}">
          <div>
            <div class="unit-mini-title">${u.title}</div>
            <div class="unit-mini-sub">${u.topics}</div>
          </div>
          <span class="tag-chip ${chipClass}">${chipText}</span>
        </div>
      `;
    }).join('');
    socList.querySelectorAll('[data-jump-soc]').forEach((el) => {
      el.addEventListener('click', () => {
        selectSocialUnit(el.dataset.jumpSoc);
        switchTab('social');
      });
    });
  }

  // Badges preview
  const badgePrev = document.getElementById('home-badges-preview');
  const shownBadges = BADGE_CATALOG.slice(0, 4);
  badgePrev.innerHTML = shownBadges.map((b) => {
    const ok = s.badges.includes(b.id);
    return `
      <div class="badge-charm ${ok ? '' : 'locked'}" style="padding:10px 8px;">
        ${renderBadgeSVG(b, ok)}
        <div class="badge-title" style="font-size:0.84rem;">${b.title}</div>
      </div>
    `;
  }).join('');
}

// ----------------------------------------------------------------------------
// Math Practice & Scratchpad View
// ----------------------------------------------------------------------------
function renderMathUnitBar() {
  const bar = document.getElementById('math-unit-bar');
  const items = [
    ...MATH_UNITS_4A.map((u) => ({ id: u.id, label: u.short })),
    { id: 'MIXED', label: '🎯 期末考綜合抽題' },
  ];
  bar.innerHTML = items.map((it) => `
    <button class="unit-pill ${activeMathUnit === it.id ? 'active' : ''}" data-unit="${it.id}" type="button">${it.label}</button>
  `).join('');
  bar.querySelectorAll('[data-unit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeMathUnit = btn.dataset.unit;
      renderMathUnitBar();
      loadNewMathQuestion();
    });
  });
}

function loadNewMathQuestion() {
  currentMathSolved = false;
  currentMathQ = generateMathQuestion(activeMathUnit, activeMathDiff);
  document.getElementById('math-unit-label').textContent = currentMathQ.unitTitle;
  document.getElementById('math-prompt').textContent = currentMathQ.prompt;
  document.getElementById('math-expr').innerHTML = currentMathQ.exprHtml;
  renderDifficultyBadge('math-diff-chip', 'math-qtype-chip', currentMathQ.difficulty || '中', currentMathQ.qType || '段考題型', true);

  const prereqNames = (currentMathQ.prereqIds || [])
    .map((id) => PREREQ_NODES.find((n) => n.id === id)?.title)
    .filter(Boolean);
  document.getElementById('math-prereq-chip').textContent =
    prereqNames.length > 0 ? `先備關聯：${prereqNames.join('、')}` : '基本功練習';

  const choicesWrap = document.getElementById('math-choices-wrap');
  const inputWrap = document.getElementById('math-input-wrap');
  const inputEl = document.getElementById('math-answer-input');
  const submitBtn = document.getElementById('math-submit-btn');
  if (submitBtn) submitBtn.disabled = false;
  if (inputEl) inputEl.disabled = false;

  if (currentMathQ.type === 'choice') {
    choicesWrap.style.display = 'grid';
    inputWrap.style.display = 'none';
    choicesWrap.innerHTML = currentMathQ.choices.map((c) => `
      <button class="choice-btn" data-choice="${c}" type="button">${c}</button>
    `).join('');
    choicesWrap.querySelectorAll('.choice-btn').forEach((btn) => {
      btn.addEventListener('click', () => handleMathSubmit(btn.dataset.choice, btn));
    });
  } else {
    choicesWrap.style.display = 'none';
    inputWrap.style.display = 'flex';
    inputEl.value = '';
    inputEl.placeholder = currentMathQ.placeholder || '輸入答案';
  }

  mathScratchpad?.clear();
  setMathFeedback('happy', '隨時待命', '右邊是你的數位計算紙！先試著寫下直式或計算步驟，算完再填答案；如果卡住了，隨時按「請 AI 老師看我的計算紙」喔！', '');
}

function setMathFeedback(mood, tag, text, boxClass = '') {
  const box = document.getElementById('math-feedback-box');
  box.className = `ai-feedback-box ${boxClass}`;
  setBuddyMood('math-buddy-avatar', mood);
  document.getElementById('math-ai-mode-tag').textContent = tag;
  document.getElementById('math-feedback-text').textContent = text;
}

function handleMathSubmit(overrideVal = null, clickedBtn = null) {
  if (!currentMathQ) return;
  if (currentMathSolved) {
    showToast('✨ 這題已經答對過關囉！點「下一題」挑戰新題目吧！');
    return;
  }
  const userAns = overrideVal !== null ? overrideVal : document.getElementById('math-answer-input').value;
  if (!String(userAns).trim()) {
    showToast('✏️ 請先寫上你的答案，或按「請 AI 老師看我的計算紙」喔！');
    return;
  }

  const isCorrect = checkMathAnswer(currentMathQ, userAns);
  if (clickedBtn) {
    clickedBtn.classList.add(isCorrect ? 'correct' : 'wrong');
    if (!isCorrect) clickedBtn.disabled = true;
  }

  const diff = currentMathQ.difficulty || '中';
  const questionKey = `${currentMathQ.nodeId}:${currentMathQ.qType || ''}:${currentMathQ.plainQuestion || currentMathQ.answer}`;
  const { alreadySolved } = store.recordAttempt({
    nodeId: currentMathQ.nodeId,
    correct: isCorrect,
    subject: 'math',
    prereqIds: currentMathQ.prereqIds || [],
    errorReason: currentMathQ.errorTip || '',
    questionKey,
    difficulty: diff,
  });

  if (isCorrect) {
    currentMathSolved = true;
    document.querySelectorAll('#math-choices-wrap .choice-btn').forEach((b) => {
      b.disabled = true;
      if (b.dataset.choice === currentMathQ.answer) b.classList.add('correct');
    });
    const inputEl = document.getElementById('math-answer-input');
    const submitBtn = document.getElementById('math-submit-btn');
    if (inputEl) inputEl.disabled = true;
    if (submitBtn) submitBtn.disabled = true;

    const usedScratchpad = Boolean(mathScratchpad?.hasInk());
    const reward = getCoinReward(diff, { isMath: true, usedScratchpad });
    const earnedCoins = alreadySolved ? Math.ceil(reward.coins / 2) : reward.coins;
    const earnedXp = alreadySolved ? Math.ceil(reward.xp / 2) : reward.xp;
    store.addCoins(earnedCoins, earnedXp);
    setMathFeedback(
      'cheering',
      `🎉 答對了 ＋${earnedCoins}⭐${alreadySolved ? '（複習）' : ''}`,
      `太棒了！【${diff}】題答案就是「${currentMathQ.answer}」！\n${usedScratchpad ? `而且你有乖乖在計算紙上算，特別加碼送你 ${reward.scratchBonus} 星星幣喔！\n` : ''}解題小整理：${currentMathQ.solution}`,
      'success'
    );
    showToast(
      alreadySolved
        ? `⭐ 數學複習答對囉！獲得 ${earnedCoins} 星星幣（複習獎勵）`
        : `⭐ 太厲害了！答對【${diff}】題獲得 ${earnedCoins} 星星幣！`
    );
    checkAndCelebrateBadges();
  } else {
    const prereqHint = currentMathQ.prereqIds?.length
      ? `\n\n⚡ 我已經幫你把相關的基本功加入「基礎充電站」，等一下可以去充充電喔！`
      : '';
    setMathFeedback(
      'encourage',
      '再試試看 💪',
      `差一點點就對囉！可以先看看小提示：\n💡 ${currentMathQ.hint}\n\n如果想知道自己算式哪一步算錯，把算式寫在右邊計算紙，再點「🤖 請 AI 老師看我的計算紙」！${prereqHint}`,
      'encourage'
    );
  }
  renderHUD();
}

async function handleMathAICheck() {
  if (!currentMathQ || !mathScratchpad) return;
  const btn = document.getElementById('math-ai-check-btn');
  btn.disabled = true;
  setMathFeedback('thinking', 'AI 老師看圖中…', '雲朵小老師正在仔細看你寫的計算紙步驟，請等我 2 秒鐘喔… ☁️✨');

  const hasInk = mathScratchpad.hasInk();
  const imgData = hasInk ? mathScratchpad.exportForAI(768) : null;
  const typedAns = document.getElementById('math-answer-input')?.value?.trim() || '（尚未填寫最後答案）';

  const promptText = `題目：${currentMathQ.plainQuestion}
參考正確答案（請勿直接告訴孩子，請用蘇格拉底引導）：${currentMathQ.answer}
標準解法：${currentMathQ.solution}
孩子目前填答：${typedAns}
孩子是否有在計算紙手寫算式：${hasInk ? '有，請仔細查看附圖中的手寫直式或計算步驟，找出對的部分與可能出錯的步驟！' : '目前計算紙是空白的，請溫柔鼓勵孩子先在計算紙寫第一步。'}`;

  const result = await requestAIFeedback({
    taskType: 'math_scratchpad',
    promptText,
    imageDataUrl: imgData,
    settings: store.state.settings,
    offlineFallback: {
      mood: hasInk ? 'happy' : 'thinking',
      feedback: hasInk
        ? `老師看到你很認真在計算紙動手算了！（目前為離線示範模式，於家長後台接上 OpenRouter API Key 後，AI 老師就能直接看懂你每一行手寫算式！）\n\n💡 步驟檢查提示：${currentMathQ.hint}`
        : `計算紙還空空的喔！可以先在右邊寫下第一步：\n💡 ${currentMathQ.hint}`,
      stepCheck: hasInk ? '已記錄手寫計算紙快照' : '尚未落筆',
      suggestedPrereq: null,
    },
  });

  store.state.stats.mathScratchpadChecks += 1;
  if (result.suggestedPrereq) {
    store.flagPrerequisite(result.suggestedPrereq, `AI 老師看計算紙時發現：${result.stepCheck || '這項基本功可以再補強一下喔！'}`);
  }
  if (imgData) {
    store.addHistoryEntry({
      type: 'math',
      title: `${currentMathQ.unitTitle}：${currentMathQ.plainQuestion}`,
      feedback: result.feedback,
      imageDataUrl: imgData,
    });
    if (gdrive.isSignedIn()) {
      gdrive.uploadSnapshotImage(imgData, 'math').catch(() => {});
    }
  }
  store.save();
  checkAndCelebrateBadges();

  const tag =
    result.mode === 'live_openrouter'
      ? `🤖 ${result.modelUsed || 'OpenRouter'}`
      : result.mode === 'error_fallback'
      ? `⚠️ ${result.stepCheck || 'OpenRouter 連線異常'}`
      : '☁️ 離線小幫手模式';
  const extraPrereq = result.suggestedPrereq
    ? `\n\n⚡ 老師已幫你把「${PREREQ_NODES.find((n) => n.id === result.suggestedPrereq)?.title || result.suggestedPrereq}」加入基礎充電站！`
    : '';
  setMathFeedback(result.mood || 'happy', tag, `${result.feedback}${extraPrereq}`);
  btn.disabled = false;
  renderHUD();
}

// ----------------------------------------------------------------------------
// Chinese Calligraphy, Quiz & Sentence View
// ----------------------------------------------------------------------------
function renderChineseLessonBar() {
  const bar = document.getElementById('chinese-lesson-bar');
  const allLessons = [
    ...CHINESE_LESSONS_4A.map((l) => ({ id: l.id, label: l.short })),
    ...(store.state.settings.customChineseChars.length > 0 ? [{ id: 'CUSTOM', label: '⭐ 家長自訂生字' }] : []),
  ];
  bar.innerHTML = allLessons.map((l) => `
    <button class="unit-pill ${activeChineseLessonId === l.id ? 'active' : ''}" data-lesson="${l.id}" type="button">${l.label}</button>
  `).join('');
  bar.querySelectorAll('[data-lesson]').forEach((btn) => {
    btn.addEventListener('click', () => selectChineseLesson(btn.dataset.lesson));
  });
}

function selectChineseLesson(lessonId) {
  activeChineseLessonId = lessonId;
  activeQuizIndex = 0;
  activeVocabQuizIndex = 0;
  renderChineseLessonBar();

  const lesson = CHINESE_LESSONS_4A.find((l) => l.id === lessonId);
  const chars = lesson
    ? lesson.chars
    : getAllChineseChars(store.state.settings.customChineseChars).filter((c) => c.lessonId === 'CUSTOM');

  document.getElementById('ch-lesson-heading').textContent = lesson ? lesson.title : '⭐ 家長自訂生字簿';
  document.getElementById('ch-lesson-theme').textContent = lesson ? lesson.theme : '考前加強聽寫';

  renderCharGrid(chars);
  if (chars.length > 0) {
    selectChar(chars[0]);
  }
  renderChineseVocab();
  renderChineseQuiz();
  renderSentencePrompt();
}

function renderCharGrid(chars) {
  const grid = document.getElementById('ch-char-grid');
  grid.innerHTML = chars.map((c) => {
    const prog = store.state.charProgress[c.char];
    const isMastered = prog && prog.bestScore >= 85;
    return `
      <button class="char-tile ${activeCharObj?.char === c.char ? 'active' : ''}" data-char="${c.char}" type="button">
        ${isMastered ? '<span class="mastered-dot" title="高分熟練">🌟</span>' : ''}
        <span class="glyph">${c.char}</span>
        <span class="zhuyin">${c.zhuyin}</span>
      </button>
    `;
  }).join('');

  grid.querySelectorAll('[data-char]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const found = chars.find((c) => c.char === btn.dataset.char);
      if (found) selectChar(found);
    });
  });
}

function selectChar(charObj) {
  activeCharObj = charObj;
  document.getElementById('ch-big-char').textContent = charObj.char;
  document.getElementById('ch-zhuyin').textContent = charObj.zhuyin;
  document.getElementById('ch-radical').textContent = charObj.radical;
  document.getElementById('ch-strokes').textContent = charObj.strokes;
  document.getElementById('ch-structure').textContent = charObj.structure;
  document.getElementById('ch-parts').textContent = charObj.parts;
  const meaningEl = document.getElementById('ch-meaning');
  if (meaningEl) meaningEl.textContent = charObj.meaning || '課文重點生字。';
  document.getElementById('ch-words').textContent = (charObj.words || []).join('、');
  document.getElementById('ch-stroke-tip').textContent = charObj.strokeTip;

  document.querySelectorAll('#ch-char-grid .char-tile').forEach((t) => {
    t.classList.toggle('active', t.dataset.char === charObj.char);
  });

  chineseCanvas?.setGuideChar(charObj.char);
  setBuddyMood('ch-buddy-avatar', 'happy');
  document.getElementById('ch-score-pill').textContent = `目標：${charObj.strokes} 畫`;
  document.getElementById('ch-feedback-text').textContent = `來練寫「${charObj.char}」（${charObj.zhuyin}）吧！${charObj.strokeTip}`;
}

function switchChineseMode(mode) {
  activeChineseMode = mode;
  ['write', 'vocab', 'quiz', 'sentence'].forEach((m) => {
    const btn = document.getElementById(`ch-mode-${m}`);
    const panel = document.getElementById(`ch-panel-${m}`);
    if (btn) btn.className = `btn btn-sm ${m === mode ? 'btn-sky' : 'btn-soft'}`;
    if (panel) panel.style.display = m === mode ? (m === 'write' || m === 'vocab' ? 'grid' : 'block') : 'none';
  });
  if (mode === 'write') setTimeout(() => chineseCanvas?.resize(), 30);
}

function renderChineseVocab() {
  const lesson = CHINESE_LESSONS_4A.find((l) => l.id === activeChineseLessonId) || CHINESE_LESSONS_4A[0];
  const vocabList = lesson.vocabList || [];
  document.getElementById('ch-vocab-title').textContent = `${lesson.title}｜重點語詞與語義卡`;

  const listEl = document.getElementById('ch-vocab-list');
  listEl.innerHTML = vocabList.map((v, idx) => `
    <button class="vocab-chip ${idx === 0 ? 'active' : ''}" data-vocab-idx="${idx}" type="button">
      ${v.word}
    </button>
  `).join('');

  listEl.querySelectorAll('[data-vocab-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.vocabIdx);
      listEl.querySelectorAll('.vocab-chip').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      if (vocabList[idx]) selectVocab(vocabList[idx]);
    });
  });

  if (vocabList.length > 0) {
    selectVocab(vocabList[0]);
  }
  renderVocabQuiz();
}

function selectVocab(vocabObj) {
  activeVocabObj = vocabObj;
  document.getElementById('ch-vocab-word').textContent = vocabObj.word;
  document.getElementById('ch-vocab-zhuyin').textContent = vocabObj.zhuyin;
  document.getElementById('ch-vocab-meaning').textContent = vocabObj.meaning;
  document.getElementById('ch-vocab-syn').textContent = `近義詞：${vocabObj.synonym || '—'}`;
  document.getElementById('ch-vocab-ant').textContent = `反義詞：${vocabObj.antonym || '—'}`;
  document.getElementById('ch-vocab-example').textContent = vocabObj.example;
  document.getElementById('ch-vocab-ai-box').style.display = 'none';
}

async function handleVocabAIExplain() {
  if (!activeVocabObj) return;
  const lesson = CHINESE_LESSONS_4A.find((l) => l.id === activeChineseLessonId) || CHINESE_LESSONS_4A[0];
  const btn = document.getElementById('ch-vocab-ai-btn');
  const box = document.getElementById('ch-vocab-ai-box');
  btn.disabled = true;
  box.style.display = 'flex';
  setBuddyMood('ch-vocab-ai-buddy', 'thinking');
  document.getElementById('ch-vocab-ai-tag').textContent = 'AI 思考中…';
  document.getElementById('ch-vocab-ai-text').textContent = `語詞小老師正在為「${activeVocabObj.word}」想生活故事與例句… ✨`;

  const res = await requestAIFeedback({
    taskType: 'chinese_vocab',
    promptText: `康軒四上國語「${lesson.title}」語詞：「${activeVocabObj.word}」（注音：${activeVocabObj.zhuyin}，課本意思：${activeVocabObj.meaning}）。
請用國小四年級聽得懂的方式：
1. 拆解每個字的意思，幫助記憶這個語詞。
2. 舉 2 個貼近校園或家庭生活的造句。
3. 出 1 句「小挑戰」讓孩子試著接話使用這個語詞。`,
    imageDataUrl: null,
    settings: store.state.settings,
    offlineFallback: {
      mood: 'happy',
      feedback: `「${activeVocabObj.word}」的意思是：${activeVocabObj.meaning}\n\n💬 例句參考：${activeVocabObj.example}\n✨ 記法小撇步：可以搭配近義詞「${activeVocabObj.synonym || '相關詞'}」一起記，並試著用自己的生活經驗造一個句子喔！（於家長後台接上 OpenRouter API Key 後，AI 老師會為你量身舉更多延伸例句！）`,
      stepCheck: '離線語詞解析',
      suggestedPrereq: null,
    },
  });

  setBuddyMood('ch-vocab-ai-buddy', res.mood || 'happy');
  document.getElementById('ch-vocab-ai-tag').textContent =
    res.mode === 'live_openrouter'
      ? `🤖 ${res.modelUsed || 'OpenRouter'}`
      : res.mode === 'error_fallback'
      ? `⚠️ ${res.stepCheck || '連線異常'}`
      : '☁️ 離線小幫手';
  document.getElementById('ch-vocab-ai-text').textContent = res.feedback;
  btn.disabled = false;
}

function renderVocabQuiz() {
  const lesson = CHINESE_LESSONS_4A.find((l) => l.id === activeChineseLessonId) || CHINESE_LESSONS_4A[0];
  const allVocab = lesson.vocabQuizzes || [];
  const quizzes = filterByDifficulty(allVocab, activeChVocabDiff);
  if (quizzes.length === 0) return;

  const quiz = quizzes[activeVocabQuizIndex % quizzes.length];
  const origIdx = allVocab.indexOf(quiz);
  const questionKey = `${lesson.id}_vocab_${origIdx >= 0 ? origIdx : activeVocabQuizIndex % quizzes.length}`;
  const diff = quiz.difficulty || '中';

  renderDifficultyBadge('ch-vocab-diff-chip', 'ch-vocab-qtype-chip', diff, quiz.qType || '語義填空');
  document.getElementById('ch-vocab-quiz-prompt').textContent = quiz.q;
  document.getElementById('ch-vocab-quiz-feedback').style.display = 'none';

  const wrap = document.getElementById('ch-vocab-quiz-choices');
  wrap.innerHTML = quiz.choices.map((c) => `
    <button class="choice-btn" data-vans="${c}" type="button">${c}</button>
  `).join('');

  let answered = false;
  wrap.querySelectorAll('.choice-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (answered) return;
      answered = true;
      const ok = btn.dataset.vans === quiz.answer;
      wrap.querySelectorAll('.choice-btn').forEach((b) => {
        b.disabled = true;
        if (b.dataset.vans === quiz.answer) b.classList.add('correct');
      });
      if (!ok) btn.classList.add('wrong');

      const { alreadySolved } = store.recordAttempt({
        nodeId: lesson.id,
        correct: ok,
        subject: 'chinese_quiz',
        errorReason: quiz.explain,
        questionKey,
        difficulty: diff,
      });
      if (ok) {
        const reward = getCoinReward(diff);
        const earned = alreadySolved ? Math.ceil(reward.coins / 2) : reward.coins;
        const earnedXp = alreadySolved ? Math.ceil(reward.xp / 2) : reward.xp;
        store.addCoins(earned, earnedXp);
        showToast(
          alreadySolved
            ? `📚 語詞複習答對囉！獲得 ${earned} 星星幣（複習獎勵）`
            : `📚 語詞【${diff}】答對囉！獲得 ${earned} 星星幣！`
        );
        checkAndCelebrateBadges();
      }
      document.getElementById('ch-vocab-quiz-feedback').style.display = 'flex';
      setBuddyMood('ch-vocab-quiz-buddy', ok ? 'cheering' : 'encourage');
      document.getElementById('ch-vocab-quiz-feedback-text').textContent =
        `${ok ? '太棒了，語義完全掌握！' : `正確答案是「${quiz.answer}」喔！`}\n📖 解析：${quiz.explain}`;
      renderHUD();
    });
  });
}

function handleLocalCalligraphyGrade() {
  if (!chineseCanvas || !activeCharObj) return;
  const ev = chineseCanvas.evaluateCalligraphy(activeCharObj);
  if (ev.drawnCount === 0) {
    showToast('🖌️ 先在米字格寫完國字，再請老師評分喔！');
    return;
  }

  store.recordCharPractice(activeCharObj.char, ev.score);
  const coinsEarned = ev.score >= 85 ? 5 : 3;
  store.addCoins(coinsEarned, 12);
  checkAndCelebrateBadges();

  setBuddyMood('ch-buddy-avatar', ev.score >= 85 ? 'proud' : 'encourage');
  document.getElementById('ch-score-pill').textContent = `${ev.score} 分 ＋${coinsEarned}⭐`;
  document.getElementById('ch-feedback-text').textContent = `${ev.summary}\n\n${ev.tips.join('\n')}`;

  // Refresh tile mastery star
  const lesson = CHINESE_LESSONS_4A.find((l) => l.id === activeChineseLessonId);
  const chars = lesson ? lesson.chars : getAllChineseChars(store.state.settings.customChineseChars).filter((c) => c.lessonId === 'CUSTOM');
  renderCharGrid(chars);
  renderHUD();
}

async function handleAICalligraphyGrade() {
  if (!chineseCanvas || !activeCharObj) return;
  if (!chineseCanvas.hasInk()) {
    showToast('🖌️ 請先在米字格裡寫完這個字，再讓 AI 老師評字喔！');
    return;
  }

  const btn = document.getElementById('ch-ai-grade-btn');
  btn.disabled = true;
  setBuddyMood('ch-buddy-avatar', 'thinking');
  document.getElementById('ch-score-pill').textContent = 'AI 評字中…';
  document.getElementById('ch-feedback-text').textContent = '美字小老師正在戴上眼鏡欣賞你寫的國字結構與筆鋒… ✨';

  const localEv = chineseCanvas.evaluateCalligraphy(activeCharObj);
  const imgData = chineseCanvas.exportForAI(640);

  const promptText = `請點評台灣小四學童在米字格手寫的繁體中文字「${activeCharObj.char}」（注音：${activeCharObj.zhuyin}，部首：${activeCharObj.radical}，標準筆畫數：${activeCharObj.strokes} 畫，結構：${activeCharObj.structure}，書寫重點：${activeCharObj.strokeTip}）。
系統量測到孩子實際下筆共 ${localEv.drawnCount} 筆，本機重心與大小分數為 ${localEv.score} 分。
請根據附圖，溫柔讚美字體的優點，並給 1~2 個具體的結構比例或筆畫美觀建議！`;

  const res = await requestAIFeedback({
    taskType: 'chinese_calligraphy',
    promptText,
    imageDataUrl: imgData,
    settings: store.state.settings,
    offlineFallback: {
      mood: localEv.score >= 85 ? 'proud' : 'happy',
      feedback: `${localEv.summary}\n${localEv.tips.join('\n')}\n\n（目前為本機筆畫評分模式；至「家長後台」填入或設定 OpenRouter API Key 後，AI 老師會直接看你的手寫圖片點評結構美感喔！）`,
      stepCheck: `本地筆畫評分 ${localEv.score} 分`,
      suggestedPrereq: null,
    },
  });

  store.recordCharPractice(activeCharObj.char, localEv.score);
  store.addCoins(4, 12);
  store.addHistoryEntry({
    type: 'chinese',
    title: `國語練字「${activeCharObj.char}」（${activeCharObj.zhuyin}）`,
    feedback: res.feedback,
    imageDataUrl: imgData,
  });
  if (gdrive.isSignedIn()) {
    gdrive.uploadSnapshotImage(imgData, `char_${activeCharObj.char}`).catch(() => {});
  }
  checkAndCelebrateBadges();

  setBuddyMood('ch-buddy-avatar', res.mood || 'proud');
  document.getElementById('ch-score-pill').textContent =
    res.mode === 'live_openrouter'
      ? `🤖 ${res.modelUsed || 'AI 美字評語'}`
      : res.mode === 'error_fallback'
      ? `⚠️ ${res.stepCheck || '連線異常'}`
      : `本地 ${localEv.score} 分`;
  document.getElementById('ch-feedback-text').textContent = res.feedback;
  btn.disabled = false;
  renderHUD();
}

function renderChineseQuiz() {
  const lesson = CHINESE_LESSONS_4A.find((l) => l.id === activeChineseLessonId) || CHINESE_LESSONS_4A[0];
  const allQuizzes = lesson.quizzes || [];
  const quizzes = filterByDifficulty(allQuizzes, activeChQuizDiff);
  if (quizzes.length === 0) return;

  const quiz = quizzes[activeQuizIndex % quizzes.length];
  const origIdx = allQuizzes.indexOf(quiz);
  const questionKey = `${lesson.id}_quiz_${origIdx >= 0 ? origIdx : activeQuizIndex % quizzes.length}`;
  const diff = quiz.difficulty || '中';

  document.getElementById('ch-quiz-title').textContent = `${lesson.title}｜段考綜合題型`;
  renderDifficultyBadge('ch-quiz-diff-chip', 'ch-quiz-qtype-chip', diff, quiz.qType || '字音字形');
  document.getElementById('ch-quiz-prompt').textContent = quiz.q;
  document.getElementById('ch-quiz-feedback').style.display = 'none';

  const wrap = document.getElementById('ch-quiz-choices');
  wrap.innerHTML = quiz.choices.map((c) => `
    <button class="choice-btn" data-ans="${c}" type="button">${c}</button>
  `).join('');

  let answered = false;
  wrap.querySelectorAll('.choice-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (answered) return;
      answered = true;
      const ok = btn.dataset.ans === quiz.answer;
      wrap.querySelectorAll('.choice-btn').forEach((b) => {
        b.disabled = true;
        if (b.dataset.ans === quiz.answer) b.classList.add('correct');
      });
      if (!ok) btn.classList.add('wrong');

      const { alreadySolved } = store.recordAttempt({
        nodeId: lesson.id,
        correct: ok,
        subject: 'chinese_quiz',
        prereqIds: !ok && quiz.prereq ? [quiz.prereq] : [],
        errorReason: quiz.explain,
        questionKey,
        difficulty: diff,
      });
      if (ok) {
        const reward = getCoinReward(diff);
        const earned = alreadySolved ? Math.ceil(reward.coins / 2) : reward.coins;
        const earnedXp = alreadySolved ? Math.ceil(reward.xp / 2) : reward.xp;
        store.addCoins(earned, earnedXp);
        showToast(
          alreadySolved
            ? `🎉 國語複習答對囉！獲得 ${earned} 星星幣（複習獎勵）`
            : `🎉 國語【${diff}】答對囉！獲得 ${earned} 星星幣！`
        );
        checkAndCelebrateBadges();
      }
      document.getElementById('ch-quiz-feedback').style.display = 'flex';
      setBuddyMood('ch-quiz-buddy', ok ? 'cheering' : 'encourage');
      document.getElementById('ch-quiz-feedback-text').textContent = `${ok ? '太棒了，完全答對！' : `正確答案是「${quiz.answer}」喔！`}\n📖 解析：${quiz.explain}`;
      renderHUD();
    });
  });
}

function renderSentencePrompt() {
  const lesson = CHINESE_LESSONS_4A.find((l) => l.id === activeChineseLessonId) || CHINESE_LESSONS_4A[0];
  document.getElementById('ch-sent-title').textContent = `✍️ ${lesson.short}｜造句小作家`;
  document.getElementById('ch-sent-prompt').textContent = lesson.sentencePrompt;
  document.getElementById('ch-sent-feedback').style.display = 'none';
}

async function handleSentenceSubmit() {
  const txt = document.getElementById('ch-sent-input').value.trim();
  if (txt.length < 4) {
    showToast('✍️ 多寫幾個字組成完整句子，AI 老師才能幫你加油潤飾喔！');
    return;
  }
  const lesson = CHINESE_LESSONS_4A.find((l) => l.id === activeChineseLessonId) || CHINESE_LESSONS_4A[0];
  const btn = document.getElementById('ch-sent-submit-btn');
  btn.disabled = true;
  document.getElementById('ch-sent-feedback').style.display = 'flex';
  setBuddyMood('ch-sent-buddy', 'thinking');
  document.getElementById('ch-sent-feedback-text').textContent = '作文小老師正在仔細閱讀你的句子… ✨';

  const res = await requestAIFeedback({
    taskType: 'chinese_sentence',
    promptText: `康軒四上國語「${lesson.title}」造句題目：${lesson.sentencePrompt}\n四年級學童造的句子：「${txt}」\n請先稱讚優點，檢查標點符號和通順度，再提供一個「魔法升級版」例句！`,
    imageDataUrl: null,
    settings: store.state.settings,
    offlineFallback: {
      mood: 'proud',
      feedback: `寫得很棒喔！你用自己的想法完成了這個句子：「${txt}」👏\n\n🌟 小提醒：記得檢查句尾有沒有加上句號「。」或驚嘆號「！」，還可以多加一個形容詞（像顏色、味道或心情），畫面感會更生動喔！（接上 OpenRouter Key 後，AI 老師會幫你專屬客製升級句！）`,
      stepCheck: '',
      suggestedPrereq: null,
    },
  });

  store.addCoins(5, 15);
  checkAndCelebrateBadges();
  setBuddyMood('ch-sent-buddy', res.mood || 'proud');
  document.getElementById('ch-sent-feedback-text').textContent = res.feedback;
  btn.disabled = false;
  renderHUD();
}

// ----------------------------------------------------------------------------
// Remediation Station (1~3 年級基礎充電站)
// ----------------------------------------------------------------------------
function renderRemedyGrid() {
  const s = store.state;
  const grid = document.getElementById('remedy-cards-grid');
  const allNodes = [
    ...PREREQ_NODES.map((n) => ({ ...n, kind: 'math' })),
    ...CHINESE_REMEDY_NODES.map((n) => ({ ...n, kind: 'chinese' })),
  ];

  // 把系統建議優先補強的卡片排在最前面
  allNodes.sort((a, b) => {
    const qa = s.remediationQueue[a.id] ? 1 : 0;
    const qb = s.remediationQueue[b.id] ? 1 : 0;
    return qb - qa;
  });

  grid.innerHTML = allNodes.map((n) => {
    const flagged = s.remediationQueue[n.id];
    const m = s.mastery[n.id];
    const statusText = flagged
      ? `⚡ 建議充電（${flagged.reason}）`
      : m && m.correct >= 3
      ? '✨ 電力滿滿！隨時可再熱身'
      : `幫助：${n.helpsWith}`;

    return `
      <div class="remedy-card ${flagged ? 'recommended' : ''}">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span class="tag-chip ${flagged ? 'warn' : ''}">${n.gradeLabel}</span>
          <span style="font-size:1.5rem;">${n.icon}</span>
        </div>
        <div style="font-weight:900; font-size:1.04rem;">${n.title}</div>
        <div style="font-size:0.84rem; color:var(--cocoa-soft); line-height:1.45; flex:1;">${statusText}</div>
        <button class="btn ${flagged ? 'btn-butter' : 'btn-sky'} btn-sm" data-start-remedy="${n.id}" data-kind="${n.kind}" type="button">
          ${flagged ? '⚡ 立即充電 3 題' : '🫧 開始熱身練習'}
        </button>
      </div>
    `;
  }).join('');

  grid.querySelectorAll('[data-start-remedy]').forEach((btn) => {
    btn.addEventListener('click', () => startRemediation(btn.dataset.startRemedy, btn.dataset.kind));
  });
}

function startRemediation(nodeId, kind) {
  activeRemedyNode = { id: nodeId, kind };
  remedyStreak = 0;
  document.getElementById('remedy-arena').style.display = 'block';
  document.getElementById('remedy-arena').scrollIntoView({ behavior: 'smooth', block: 'start' });
  loadNextRemediationQ();
}

function loadNextRemediationQ() {
  document.getElementById('remedy-streak-pill').textContent = `充電進度：${remedyStreak} / 3 題`;
  document.getElementById('remedy-feedback').style.display = 'none';

  const choicesEl = document.getElementById('remedy-choices');
  const inputRow = document.getElementById('remedy-input-row');
  const exprEl = document.getElementById('remedy-expr');

  if (activeRemedyNode.kind === 'chinese') {
    const node = CHINESE_REMEDY_NODES.find((n) => n.id === activeRemedyNode.id);
    const q = node.questions[remedyStreak % node.questions.length];
    activeRemedyQ = { ...q, nodeId: node.id, type: 'choice' };
    document.getElementById('remedy-arena-title').textContent = `${node.icon} ${node.title}`;
    document.getElementById('remedy-prompt').textContent = q.q;
    exprEl.style.display = 'none';
    inputRow.style.display = 'none';
    choicesEl.style.display = 'grid';
    choicesEl.innerHTML = q.choices.map((c) => `<button class="choice-btn" data-rc="${c}" type="button">${c}</button>`).join('');
    choicesEl.querySelectorAll('.choice-btn').forEach((b) => {
      b.addEventListener('click', () => handleRemediationAnswer(b.dataset.rc, b));
    });
  } else {
    const q = generateRemediationQuestion(activeRemedyNode.id);
    activeRemedyQ = q;
    document.getElementById('remedy-arena-title').textContent = q.unitTitle;
    document.getElementById('remedy-prompt').textContent = q.prompt;
    exprEl.style.display = 'block';
    exprEl.innerHTML = q.exprHtml;
    choicesEl.style.display = 'none';
    inputRow.style.display = 'flex';
    const inp = document.getElementById('remedy-input');
    inp.value = '';
    inp.placeholder = q.placeholder || '輸入答案';
    inp.focus();
  }
}

function handleRemediationAnswer(val = null, clickedBtn = null) {
  if (!activeRemedyQ) return;
  const userAns = val !== null ? val : document.getElementById('remedy-input').value;
  if (!String(userAns).trim()) return;

  const isCorrect = activeRemedyQ.type === 'choice'
    ? userAns === activeRemedyQ.answer
    : checkMathAnswer(activeRemedyQ, userAns);

  if (clickedBtn) clickedBtn.classList.add(isCorrect ? 'correct' : 'wrong');

  store.recordAttempt({
    nodeId: activeRemedyNode.id,
    correct: isCorrect,
    subject: activeRemedyNode.kind === 'chinese' ? 'chinese_quiz' : 'math',
  });

  document.getElementById('remedy-feedback').style.display = 'flex';
  if (isCorrect) {
    remedyStreak += 1;
    setBuddyMood('remedy-buddy', 'cheering');
    if (remedyStreak >= 3) {
      delete store.state.remediationQueue[activeRemedyNode.id];
      store.state.stats.remediationCompleted += 1;
      store.addCoins(8, 30);
      checkAndCelebrateBadges();
      document.getElementById('remedy-streak-pill').textContent = '🎉 充電 100% 完成！';
      document.getElementById('remedy-feedback-text').textContent = `太神啦！連過 3 關，基本功電力全滿！獲得 8 星星幣獎勵，現在回到四年級一定超順手！✨`;
      showToast('⚡ 基本功充電完成！獲得 8 星星幣！');
      renderRemedyGrid();
    } else {
      document.getElementById('remedy-feedback-text').textContent = `答對了！（進度 ${remedyStreak}/3）${activeRemedyQ.solution || activeRemedyQ.explain || ''} 馬上來下一題～`;
      setTimeout(() => loadNextRemediationQ(), 900);
    }
  } else {
    setBuddyMood('remedy-buddy', 'encourage');
    document.getElementById('remedy-feedback-text').textContent = `沒關係，再試一次！💡 ${activeRemedyQ.hint || activeRemedyQ.explain || ''}`;
  }
  renderHUD();
}

// ----------------------------------------------------------------------------
// Dress-Up Studio & Badges Wall
// ----------------------------------------------------------------------------
function renderStudio() {
  const s = store.state;
  document.getElementById('studio-avatar-preview').innerHTML = renderAvatarSVG(s.profile.avatar, 'happy');
  document.getElementById('studio-name-input').value = s.profile.childName;
  document.getElementById('studio-coins').textContent = s.economy.coins;

  // Category tabs
  const catWrap = document.getElementById('wardrobe-cat-tabs');
  catWrap.innerHTML = WARDROBE_CATEGORIES.map((c) => `
    <button class="unit-pill ${activeWardrobeCat === c.id ? 'active' : ''}" data-cat="${c.id}" type="button">${c.label}</button>
  `).join('');
  catWrap.querySelectorAll('[data-cat]').forEach((b) => {
    b.addEventListener('click', () => {
      activeWardrobeCat = b.dataset.cat;
      renderStudio();
    });
  });

  // Items grid
  const items = WARDROBE_ITEMS.filter((i) => i.cat === activeWardrobeCat);
  const itemsWrap = document.getElementById('wardrobe-items-grid');
  itemsWrap.innerHTML = items.map((item) => {
    const owned = s.profile.unlockedItems.includes(item.id);
    const equipped = s.profile.avatar[item.cat] === item.id;
    const realPet = REAL_PET_PROFILES[item.id];
    const visual = realPet
      ? `<img class="wardrobe-thumb" src="${realPet.src}" alt="${item.name}" />`
      : `<div class="wardrobe-icon">${item.icon}</div>`;
    const tagCls = item.tag === '寫真' ? 'real' : item.tag === '表情' ? 'expr' : '';
    const tagLabel = item.tag === '聖誕' ? '🎄 聖誕' : item.tag === '寫真' ? '📷 寫真' : item.tag === '表情' ? '😊 表情' : '';
    const tagBadge = item.tag ? `<span class="wardrobe-tag ${tagCls}">${tagLabel}</span>` : '';
    return `
      <button class="wardrobe-item ${equipped ? 'equipped' : ''} ${owned ? '' : 'locked'}" data-item="${item.id}" type="button">
        ${tagBadge}
        ${visual}
        <div class="wardrobe-name">${item.name}</div>
        <div class="wardrobe-price ${owned ? 'owned' : ''}">
          ${equipped ? '✨ 穿戴中' : owned ? '點我換上' : `⭐ ${item.price}`}
        </div>
      </button>
    `;
  }).join('');

  itemsWrap.querySelectorAll('[data-item]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = WARDROBE_ITEMS.find((i) => i.id === btn.dataset.item);
      if (!item) return;
      const owned = s.profile.unlockedItems.includes(item.id);
      if (!owned) {
        if (s.economy.coins < item.price) {
          showToast(`⭐ 還差 ${item.price - s.economy.coins} 星星幣喔！去做幾題數學或練字就夠買啦！`);
          return;
        }
        s.economy.coins -= item.price;
        s.profile.unlockedItems.push(item.id);
        showToast(`🎀 成功買下「${item.name}」！已經幫你換上囉！`);
      }
      s.profile.avatar[item.cat] = item.id;
      store.save();
      checkAndCelebrateBadges();
      renderHUD();
      renderStudio();
    });
  });

  // Badges wall
  const unlockedCount = s.badges.length;
  document.getElementById('badges-progress-pill').textContent = `已收集 ${unlockedCount} / ${BADGE_CATALOG.length} 枚`;
  document.getElementById('badges-wall-grid').innerHTML = BADGE_CATALOG.map((b) => {
    const ok = s.badges.includes(b.id);
    return `
      <div class="badge-charm ${ok ? '' : 'locked'}">
        ${renderBadgeSVG(b, ok)}
        <div class="badge-title">${b.title}</div>
        <div class="badge-desc">${b.desc}</div>
      </div>
    `;
  }).join('');
}

// ----------------------------------------------------------------------------
// Science & Social Studies Views (自然 & 社會)
// ----------------------------------------------------------------------------
function renderScienceUnitBar() {
  const bar = document.getElementById('science-unit-bar');
  if (!bar) return;
  bar.innerHTML = SCIENCE_UNITS_4A.map((u) => `
    <button class="unit-pill ${activeScienceUnitId === u.id ? 'active' : ''}" data-sci-unit="${u.id}" type="button">${u.short}</button>
  `).join('');
  bar.querySelectorAll('[data-sci-unit]').forEach((btn) => {
    btn.addEventListener('click', () => selectScienceUnit(btn.dataset.sciUnit));
  });
}

function selectScienceUnit(unitId) {
  activeScienceUnitId = unitId;
  activeScienceQuizIdx = 0;
  renderScienceUnitBar();

  const unit = SCIENCE_UNITS_4A.find((u) => u.id === unitId) || SCIENCE_UNITS_4A[0];
  document.getElementById('sci-unit-title').textContent = unit.title;
  document.getElementById('sci-unit-topics').textContent = unit.topics;
  document.getElementById('sci-concepts-list').innerHTML = unit.concepts.map((c) => `
    <div class="concept-card">
      <div class="concept-card-title">🔬 ${c.title}</div>
      <div class="concept-card-body">${c.body}</div>
      <div class="concept-card-tip">💡 重點提醒：${c.tip}</div>
    </div>
  `).join('');

  renderScienceQuiz();
}

function renderScienceQuiz() {
  const unit = SCIENCE_UNITS_4A.find((u) => u.id === activeScienceUnitId) || SCIENCE_UNITS_4A[0];
  const allQuizzes = unit.quizzes || [];
  const quizzes = filterByDifficulty(allQuizzes, activeSciDiff);
  if (quizzes.length === 0) return;

  const quiz = quizzes[activeScienceQuizIdx % quizzes.length];
  const origIdx = allQuizzes.indexOf(quiz);
  const questionKey = `${unit.id}_q_${origIdx >= 0 ? origIdx : activeScienceQuizIdx % quizzes.length}`;
  const diff = quiz.difficulty || '中';

  renderDifficultyBadge('sci-diff-chip', 'sci-qtype-chip', diff, quiz.qType || '觀念選擇');
  document.getElementById('sci-quiz-prompt').textContent = quiz.q;
  document.getElementById('sci-feedback-box').style.display = 'none';

  const wrap = document.getElementById('sci-quiz-choices');
  wrap.innerHTML = quiz.choices.map((c) => `
    <button class="choice-btn" data-sci-ans="${c}" type="button">${c}</button>
  `).join('');

  let answered = false;
  wrap.querySelectorAll('.choice-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (answered) return;
      answered = true;
      const ok = btn.dataset.sciAns === quiz.answer;
      wrap.querySelectorAll('.choice-btn').forEach((b) => {
        b.disabled = true;
        if (b.dataset.sciAns === quiz.answer) b.classList.add('correct');
      });
      if (!ok) btn.classList.add('wrong');

      const { alreadySolved } = store.recordAttempt({
        nodeId: unit.id,
        correct: ok,
        subject: 'science',
        errorReason: quiz.explain,
        questionKey,
        difficulty: diff,
      });
      if (ok) {
        const reward = getCoinReward(diff);
        const earned = alreadySolved ? Math.ceil(reward.coins / 2) : reward.coins;
        const earnedXp = alreadySolved ? Math.ceil(reward.xp / 2) : reward.xp;
        store.addCoins(earned, earnedXp);
        showToast(
          alreadySolved
            ? `🔬 自然複習答對囉！獲得 ${earned} 星星幣（複習獎勵）`
            : `🔬 自然【${diff}】答對囉！獲得 ${earned} 星星幣！`
        );
        checkAndCelebrateBadges();
      }
      document.getElementById('sci-feedback-box').style.display = 'flex';
      setBuddyMood('sci-buddy-avatar', ok ? 'cheering' : 'encourage');
      document.getElementById('sci-ai-tag').textContent = ok ? '🎉 答對了！' : '💡 觀念解析';
      document.getElementById('sci-feedback-text').textContent =
        `${ok ? '太棒了，自然觀念好清楚！' : `正確答案是「${quiz.answer}」喔！`}\n📖 解析：${quiz.explain}`;
      renderHUD();
    });
  });
}

async function handleScienceAIExplain() {
  const unit = SCIENCE_UNITS_4A.find((u) => u.id === activeScienceUnitId) || SCIENCE_UNITS_4A[0];
  const quizzes = filterByDifficulty(unit.quizzes || [], activeSciDiff);
  const quiz = quizzes[activeScienceQuizIdx % quizzes.length] || unit.quizzes[0];
  const btn = document.getElementById('sci-ai-btn');
  const box = document.getElementById('sci-feedback-box');
  btn.disabled = true;
  box.style.display = 'flex';
  setBuddyMood('sci-buddy-avatar', 'thinking');
  document.getElementById('sci-ai-tag').textContent = 'AI 思考中…';
  document.getElementById('sci-feedback-text').textContent = '自然小老師正在找生活中的有趣實驗例子… 🔬✨';

  const res = await requestAIFeedback({
    taskType: 'chinese_vocab',
    promptText: `台灣康軒版國小四上自然科「${unit.title}」題目：${quiz.q}\n標準解析：${quiz.explain}\n請用四年級小朋友聽得懂的比喻和生活中的小實驗例子，溫柔講解背後的科學原理！`,
    imageDataUrl: null,
    settings: store.state.settings,
    offlineFallback: {
      mood: 'happy',
      feedback: `🔬 科學小整理：\n${quiz.explain}\n\n（於家長後台接上 OpenRouter API Key 後，AI 老師還能為你舉更多生活實驗例子喔！）`,
      stepCheck: '離線自然解析',
      suggestedPrereq: null,
    },
  });

  setBuddyMood('sci-buddy-avatar', res.mood || 'happy');
  document.getElementById('sci-ai-tag').textContent =
    res.mode === 'live_openrouter' ? `🤖 ${res.modelUsed || 'OpenRouter'}` : '☁️ 自然小幫手';
  document.getElementById('sci-feedback-text').textContent = res.feedback;
  btn.disabled = false;
}

function renderSocialUnitBar() {
  const bar = document.getElementById('social-unit-bar');
  if (!bar) return;
  bar.innerHTML = SOCIAL_UNITS_4A.map((u) => `
    <button class="unit-pill ${activeSocialUnitId === u.id ? 'active' : ''}" data-soc-unit="${u.id}" type="button">${u.short}</button>
  `).join('');
  bar.querySelectorAll('[data-soc-unit]').forEach((btn) => {
    btn.addEventListener('click', () => selectSocialUnit(btn.dataset.socUnit));
  });
}

function selectSocialUnit(unitId) {
  activeSocialUnitId = unitId;
  activeSocialQuizIdx = 0;
  renderSocialUnitBar();

  const unit = SOCIAL_UNITS_4A.find((u) => u.id === unitId) || SOCIAL_UNITS_4A[0];
  document.getElementById('soc-unit-title').textContent = unit.title;
  document.getElementById('soc-unit-topics').textContent = unit.topics;
  document.getElementById('soc-concepts-list').innerHTML = unit.concepts.map((c) => `
    <div class="concept-card">
      <div class="concept-card-title">🗺️ ${c.title}</div>
      <div class="concept-card-body">${c.body}</div>
      <div class="concept-card-tip">💡 重點提醒：${c.tip}</div>
    </div>
  `).join('');

  renderSocialQuiz();
}

function renderSocialQuiz() {
  const unit = SOCIAL_UNITS_4A.find((u) => u.id === activeSocialUnitId) || SOCIAL_UNITS_4A[0];
  const allQuizzes = unit.quizzes || [];
  const quizzes = filterByDifficulty(allQuizzes, activeSocDiff);
  if (quizzes.length === 0) return;

  const quiz = quizzes[activeSocialQuizIdx % quizzes.length];
  const origIdx = allQuizzes.indexOf(quiz);
  const questionKey = `${unit.id}_q_${origIdx >= 0 ? origIdx : activeSocialQuizIdx % quizzes.length}`;
  const diff = quiz.difficulty || '中';

  renderDifficultyBadge('soc-diff-chip', 'soc-qtype-chip', diff, quiz.qType || '情境選擇');
  document.getElementById('soc-quiz-prompt').textContent = quiz.q;
  document.getElementById('soc-feedback-box').style.display = 'none';

  const wrap = document.getElementById('soc-quiz-choices');
  wrap.innerHTML = quiz.choices.map((c) => `
    <button class="choice-btn" data-soc-ans="${c}" type="button">${c}</button>
  `).join('');

  let answered = false;
  wrap.querySelectorAll('.choice-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (answered) return;
      answered = true;
      const ok = btn.dataset.socAns === quiz.answer;
      wrap.querySelectorAll('.choice-btn').forEach((b) => {
        b.disabled = true;
        if (b.dataset.socAns === quiz.answer) b.classList.add('correct');
      });
      if (!ok) btn.classList.add('wrong');

      const { alreadySolved } = store.recordAttempt({
        nodeId: unit.id,
        correct: ok,
        subject: 'social',
        errorReason: quiz.explain,
        questionKey,
        difficulty: diff,
      });
      if (ok) {
        const reward = getCoinReward(diff);
        const earned = alreadySolved ? Math.ceil(reward.coins / 2) : reward.coins;
        const earnedXp = alreadySolved ? Math.ceil(reward.xp / 2) : reward.xp;
        store.addCoins(earned, earnedXp);
        showToast(
          alreadySolved
            ? `🗺️ 社會複習答對囉！獲得 ${earned} 星星幣（複習獎勵）`
            : `🗺️ 社會【${diff}】答對囉！獲得 ${earned} 星星幣！`
        );
        checkAndCelebrateBadges();
      }
      document.getElementById('soc-feedback-box').style.display = 'flex';
      setBuddyMood('soc-buddy-avatar', ok ? 'cheering' : 'encourage');
      document.getElementById('soc-ai-tag').textContent = ok ? '🎉 答對了！' : '💡 觀念解析';
      document.getElementById('soc-feedback-text').textContent =
        `${ok ? '太厲害了，家鄉小博士就是你！' : `正確答案是「${quiz.answer}」喔！`}\n📖 解析：${quiz.explain}`;
      renderHUD();
    });
  });
}

async function handleSocialAIExplain() {
  const unit = SOCIAL_UNITS_4A.find((u) => u.id === activeSocialUnitId) || SOCIAL_UNITS_4A[0];
  const quizzes = filterByDifficulty(unit.quizzes || [], activeSocDiff);
  const quiz = quizzes[activeSocialQuizIdx % quizzes.length] || unit.quizzes[0];
  const btn = document.getElementById('soc-ai-btn');
  const box = document.getElementById('soc-feedback-box');
  btn.disabled = true;
  box.style.display = 'flex';
  setBuddyMood('soc-buddy-avatar', 'thinking');
  document.getElementById('soc-ai-tag').textContent = 'AI 思考中…';
  document.getElementById('soc-feedback-text').textContent = '社會小老師正在翻閱台灣家鄉故事書… 🗺️✨';

  const res = await requestAIFeedback({
    taskType: 'chinese_vocab',
    promptText: `台灣南一版國小四上社會科「${unit.title}」題目：${quiz.q}\n標準解析：${quiz.explain}\n請用四年級小朋友聽得懂的方式，結合台灣或新北市新店在地的故事與生活經驗，講解這個社會觀念！`,
    imageDataUrl: null,
    settings: store.state.settings,
    offlineFallback: {
      mood: 'happy',
      feedback: `🗺️ 社會小整理：\n${quiz.explain}\n\n（於家長後台接上 OpenRouter API Key 後，AI 老師還能為你講更多台灣家鄉故事喔！）`,
      stepCheck: '離線社會解析',
      suggestedPrereq: null,
    },
  });

  setBuddyMood('soc-buddy-avatar', res.mood || 'happy');
  document.getElementById('soc-ai-tag').textContent =
    res.mode === 'live_openrouter' ? `🤖 ${res.modelUsed || 'OpenRouter'}` : '☁️ 社會小幫手';
  document.getElementById('soc-feedback-text').textContent = res.feedback;
  btn.disabled = false;
}

// ----------------------------------------------------------------------------
// Student Progress Dashboard (📊 我的學習進度)
// ----------------------------------------------------------------------------
function renderStudentProgress() {
  const s = store.state;

  const summarizeGroup = (kind, units) => {
    let mastered = 0;
    let totalDone = 0;
    let totalTarget = 0;
    let totalCorrect = 0;
    let totalAttempts = 0;
    for (const u of units) {
      const p = computeUnitProgress(kind, u, s);
      totalDone += p.done;
      totalTarget += p.target;
      totalCorrect += p.correct;
      totalAttempts += p.attempts;
      if (p.mastered) mastered += 1;
    }
    const completionPct = totalTarget > 0 ? Math.round((totalDone / totalTarget) * 100) : 0;
    const accuracyPct = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : null;
    return {
      mastered,
      totalUnits: units.length,
      totalDone,
      totalTarget,
      totalCorrect,
      totalAttempts,
      completionPct,
      accuracyPct,
    };
  };

  const mathG = summarizeGroup('math', MATH_UNITS_4A);
  const chG = summarizeGroup('chinese', CHINESE_LESSONS_4A);
  const sciG = summarizeGroup('science', SCIENCE_UNITS_4A);
  const socG = summarizeGroup('social', SOCIAL_UNITS_4A);
  const totalChChars = CHINESE_LESSONS_4A.reduce((acc, l) => acc + l.chars.length, 0);
  const practicedChChars = CHINESE_LESSONS_4A.reduce(
    (acc, l) => acc + l.chars.filter((c) => (s.charProgress[c.char]?.count || 0) > 0).length,
    0
  );

  const totalUnits = MATH_UNITS_4A.length + CHINESE_LESSONS_4A.length + SCIENCE_UNITS_4A.length + SOCIAL_UNITS_4A.length;
  const startedUnits = [
    ...MATH_UNITS_4A.map((u) => computeUnitProgress('math', u, s)),
    ...CHINESE_LESSONS_4A.map((l) => computeUnitProgress('chinese', l, s)),
    ...SCIENCE_UNITS_4A.map((u) => computeUnitProgress('science', u, s)),
    ...SOCIAL_UNITS_4A.map((u) => computeUnitProgress('social', u, s)),
  ].filter((p) => p.done > 0 || p.attempts > 0).length;

  const overallPill = document.getElementById('student-overall-pill');
  if (overallPill) {
    overallPill.textContent = `已展開 ${startedUnits} / ${totalUnits} 個單元挑戰 ✨`;
  }

  const cardsEl = document.getElementById('student-subject-cards');
  if (cardsEl) {
    const cards = [
      {
        tab: 'math',
        title: '📐 數學',
        pct: mathG.completionPct,
        hasStarted: mathG.totalDone > 0 || mathG.totalAttempts > 0,
        isGood: mathG.completionPct >= 75 && (mathG.accuracyPct === null || mathG.accuracyPct >= 80),
        badge: mathG.totalDone > 0 || mathG.totalAttempts > 0 ? `完成 ${mathG.completionPct}%` : '還沒開始',
        meta: `完成 ${mathG.totalDone}/${mathG.totalTarget} 題${mathG.accuracyPct !== null ? `｜正確率 ${mathG.accuracyPct}%` : ''}｜熟練 ${mathG.mastered}/${mathG.totalUnits} 單元`,
      },
      {
        tab: 'chinese',
        title: '🖌️ 國語',
        pct: chG.completionPct,
        hasStarted: chG.totalDone > 0 || chG.totalAttempts > 0,
        isGood: chG.completionPct >= 75 && (chG.accuracyPct === null || chG.accuracyPct >= 80),
        badge: chG.totalDone > 0 || chG.totalAttempts > 0 ? `完成 ${chG.completionPct}%` : '還沒開始',
        meta: `完成 ${chG.totalDone}/${chG.totalTarget} 項（生字 ${practicedChChars}/${totalChChars}）${chG.accuracyPct !== null ? `｜測驗正確率 ${chG.accuracyPct}%` : ''}`,
      },
      {
        tab: 'science',
        title: '🔬 自然',
        pct: sciG.completionPct,
        hasStarted: sciG.totalDone > 0 || sciG.totalAttempts > 0,
        isGood: sciG.completionPct >= 75 && (sciG.accuracyPct === null || sciG.accuracyPct >= 80),
        badge: sciG.totalDone > 0 || sciG.totalAttempts > 0 ? `完成 ${sciG.completionPct}%` : '還沒開始',
        meta: `完成 ${sciG.totalDone}/${sciG.totalTarget} 題${sciG.accuracyPct !== null ? `｜正確率 ${sciG.accuracyPct}%` : ''}｜熟練 ${sciG.mastered}/${sciG.totalUnits} 單元`,
      },
      {
        tab: 'social',
        title: '🗺️ 社會',
        pct: socG.completionPct,
        hasStarted: socG.totalDone > 0 || socG.totalAttempts > 0,
        isGood: socG.completionPct >= 75 && (socG.accuracyPct === null || socG.accuracyPct >= 80),
        badge: socG.totalDone > 0 || socG.totalAttempts > 0 ? `完成 ${socG.completionPct}%` : '還沒開始',
        meta: `完成 ${socG.totalDone}/${socG.totalTarget} 題${socG.accuracyPct !== null ? `｜正確率 ${socG.accuracyPct}%` : ''}｜熟練 ${socG.mastered}/${socG.totalUnits} 單元`,
      },
    ];
    cardsEl.innerHTML = cards
      .map(
        (c) => `
      <div class="subject-prog-card" data-prog-tab="${c.tab}">
        <div class="subject-prog-head">
          <span>${c.title}</span>
          <span class="tag-chip ${c.isGood ? 'good' : c.hasStarted ? 'warn' : ''}">${c.badge}</span>
        </div>
        <div class="progress-bar-track">
          <div class="progress-bar-fill mint" style="width:${Math.min(100, c.pct)}%;"></div>
        </div>
        <div class="subject-prog-meta">${c.meta}</div>
      </div>
    `
      )
      .join('');
    cardsEl.querySelectorAll('[data-prog-tab]').forEach((el) => {
      el.addEventListener('click', () => switchTab(el.dataset.progTab));
    });
  }

  const mapEl = document.getElementById('student-progress-map');
  if (mapEl) {
    const rows = [
      ...MATH_UNITS_4A.map((u) => ({ kind: 'math', unit: u, id: u.id, label: `📐 ${u.title}` })),
      ...CHINESE_LESSONS_4A.map((l) => ({
        kind: 'chinese',
        unit: l,
        id: l.id,
        label: `🖌️ ${l.title}`,
        extra: `生字已練 ${l.chars.filter((c) => (s.charProgress[c.char]?.count || 0) > 0).length}/${l.chars.length} 字`,
      })),
      ...SCIENCE_UNITS_4A.map((u) => ({ kind: 'science', unit: u, id: u.id, label: `🔬 ${u.title}` })),
      ...SOCIAL_UNITS_4A.map((u) => ({ kind: 'social', unit: u, id: u.id, label: `🗺️ ${u.title}` })),
    ];

    mapEl.innerHTML = rows
      .map((r) => {
        const prog = computeUnitProgress(r.kind, r.unit, s);
        let chipClass = '';
        let status = '還沒挑戰 →';
        if (prog.done > 0 || prog.attempts > 0) {
          chipClass = prog.mastered ? 'good' : 'warn';
          const accPart = prog.accuracyPct !== null ? `・正確率 ${prog.accuracyPct}%` : '';
          status = prog.mastered
            ? `⭐⭐⭐ 完成 ${prog.completionPct}%（${prog.done}/${prog.target}）${accPart}`
            : `⭐ 完成 ${prog.completionPct}%（${prog.done}/${prog.target}）${accPart}`;
        } else if (r.extra) {
          status = `${r.extra} →`;
        }
        return `
          <div class="student-map-row" data-map-kind="${r.kind}" data-map-id="${r.id}">
            <div>
              <div style="font-weight:800; font-size:0.92rem;">${r.label}</div>
              ${r.extra ? `<div style="font-size:0.8rem; color:var(--cocoa-soft);">${r.extra}</div>` : ''}
            </div>
            <span class="tag-chip ${chipClass}">${status}</span>
          </div>
        `;
      })
      .join('');

    mapEl.querySelectorAll('.student-map-row').forEach((row) => {
      row.addEventListener('click', () => {
        const { mapKind, mapId } = row.dataset;
        if (mapKind === 'math') {
          activeMathUnit = mapId;
          renderMathUnitBar();
          loadNewMathQuestion();
          switchTab('math');
        } else if (mapKind === 'chinese') {
          selectChineseLesson(mapId);
          switchTab('chinese');
        } else if (mapKind === 'science') {
          selectScienceUnit(mapId);
          switchTab('science');
        } else if (mapKind === 'social') {
          selectSocialUnit(mapId);
          switchTab('social');
        }
      });
    });
  }

  const worksCount = document.getElementById('student-works-count');
  const worksEl = document.getElementById('student-recent-works');
  if (worksCount) worksCount.textContent = `${s.history.length} 件`;
  if (worksEl) {
    if (s.history.length === 0) {
      worksEl.innerHTML = `<div style="font-size:0.88rem; color:var(--cocoa-soft); grid-column:1/-1;">你用計算紙算數學或米字格練字並請 AI 老師評分後，作品集就會收藏在這裡喔！</div>`;
    } else {
      worksEl.innerHTML = s.history
        .slice(0, 8)
        .map(
          (h) => `
        <div class="snapshot-card">
          ${h.imageDataUrl ? `<img src="${h.imageDataUrl}" alt="${h.title}" />` : ''}
          <div class="cap">
            <div style="font-weight:800; color:var(--cocoa); margin-bottom:2px;">${h.title}</div>
            <div style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;" title="${h.feedback}">${h.feedback}</div>
          </div>
        </div>
      `
        )
        .join('');
    }
  }
}

async function refreshVercelProxyStatus() {
  const box = document.getElementById('parent-vercel-status');
  if (!box) return;
  box.className = 'vercel-status-box';
  box.textContent = '🔍 正在檢查 Vercel 伺服器環境變數狀態…';
  const info = await checkServerProxyStatus();
  if (info.status === 'server_ready') {
    box.className = 'vercel-status-box ok';
  } else if (info.status === 'server_404' || info.status === 'server_not_api' || info.status === 'server_error') {
    box.className = 'vercel-status-box err';
  } else {
    box.className = 'vercel-status-box warn';
  }
  box.textContent = info.message;
}

// ----------------------------------------------------------------------------
// Parent Dashboard
// ----------------------------------------------------------------------------
function renderParentDashboard() {
  const s = store.state;
  applyFontScale(s.settings.fontScale || 1.15);
  refreshVercelProxyStatus();

  // 1. Heatmap
  const allNodes = [
    ...MATH_UNITS_4A.map((u) => ({ id: u.id, kind: 'math', unit: u, label: `四上數學｜${u.title}` })),
    ...CHINESE_LESSONS_4A.map((l) => ({ id: l.id, kind: 'chinese', unit: l, label: `四上國語｜${l.title}` })),
    ...SCIENCE_UNITS_4A.map((u) => ({ id: u.id, kind: 'science', unit: u, label: `四上自然｜${u.title}` })),
    ...SOCIAL_UNITS_4A.map((u) => ({ id: u.id, kind: 'social', unit: u, label: `四上社會｜${u.title}` })),
    ...PREREQ_NODES.map((p) => ({ id: p.id, kind: 'remedy', unit: p, label: `${p.gradeLabel}｜${p.title}` })),
  ];

  document.getElementById('parent-heatmap').innerHTML = allNodes.map((n) => {
    const m = s.mastery[n.id];
    const flagged = Boolean(s.remediationQueue[n.id]);
    let dot = 'gray';
    let label = '尚未練習';
    if (n.kind === 'remedy') {
      if (flagged) {
        dot = 'red';
        label = '建議充電補強';
      } else if (m && m.attempts > 0) {
        const acc = Math.round((m.correct / m.attempts) * 100);
        dot = acc >= 80 ? 'green' : acc >= 55 ? 'yellow' : 'red';
        label = `正確率 ${acc}% (${m.correct}/${m.attempts})`;
      }
    } else {
      const prog = computeUnitProgress(n.kind, n.unit, s);
      if (flagged) {
        dot = 'red';
        label = prog.done > 0 ? `建議充電｜完成 ${prog.completionPct}%` : '建議充電補強';
      } else if (prog.done > 0 || prog.attempts > 0) {
        dot = prog.mastered
          ? 'green'
          : prog.completionPct > 0 && (prog.accuracyPct === null || prog.accuracyPct >= 60)
          ? 'yellow'
          : 'red';
        label = prog.accuracyPct !== null
          ? `完成 ${prog.completionPct}%（${prog.done}/${prog.target}）｜正確率 ${prog.accuracyPct}%`
          : `完成 ${prog.completionPct}%（${prog.done}/${prog.target}）`;
      }
    }
    return `
      <div class="heatmap-row">
        <div style="font-weight:700; font-size:0.86rem;"><span class="status-dot ${dot}"></span>${n.label}</div>
        <span class="tag-chip ${dot === 'green' ? 'good' : dot === 'red' ? 'pink' : dot === 'yellow' ? 'warn' : ''}">${label}</span>
      </div>
    `;
  }).join('');

  // 2. Snapshots history
  document.getElementById('parent-history-count').textContent = `${s.history.length} 筆`;
  const snapWrap = document.getElementById('parent-snapshots');
  if (s.history.length === 0) {
    snapWrap.innerHTML = `<div style="font-size:0.86rem; color:var(--cocoa-soft); grid-column:1/-1;">孩子使用數位計算紙或米字格練字並請 AI 老師檢查後，手寫快照與評語就會自動保存在這裡！</div>`;
  } else {
    snapWrap.innerHTML = s.history.slice(0, 8).map((h) => `
      <div class="snapshot-card">
        ${h.imageDataUrl ? `<img src="${h.imageDataUrl}" alt="${h.title}" />` : ''}
        <div class="cap">
          <div style="font-weight:800; color:var(--cocoa); margin-bottom:2px;">${h.title}</div>
          <div style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;" title="${h.feedback}">${h.feedback}</div>
        </div>
      </div>
    `).join('');
  }

  // 2.5 AI Tutor Chat Safety Audit Logs
  const tutorLogs = Array.isArray(s.tutorChatLog) ? s.tutorChatLog : [];
  const logCountEl = document.getElementById('parent-tutor-log-count');
  if (logCountEl) logCountEl.textContent = `${tutorLogs.length} 筆`;
  const logWrap = document.getElementById('parent-tutor-logs');
  if (logWrap) {
    if (tutorLogs.length === 0) {
      logWrap.innerHTML = `<div style="font-size:0.86rem; color:var(--cocoa-soft);">孩子還沒在「💬 AI 小老師追問對話窗」提問喔！之後的所有提問、追問與安全守護紀錄都會自動保存在這裡。</div>`;
    } else {
      logWrap.innerHTML = tutorLogs.slice(0, 15).map((item) => {
        const dt = item.timestamp ? new Date(item.timestamp) : null;
        const timeStr = dt && !Number.isNaN(dt.getTime())
          ? `${dt.getMonth() + 1}/${dt.getDate()} ${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`
          : '';
        return `
          <div class="tutor-log-item ${item.blocked ? 'flagged' : ''}">
            <div class="tutor-log-meta">
              <span class="tag-chip">${escapeHtml(item.contextLabel || '自由提問')}</span>
              <span style="display:flex; gap:6px; align-items:center;">
                ${item.blocked ? '<span class="tag-chip pink">🛡️ 安全紅線已攔截</span>' : ''}
                <span>${escapeHtml(timeStr)}</span>
              </span>
            </div>
            <div class="tutor-log-q">👦 提問：${escapeHtml(item.userText || '')}</div>
            <div class="tutor-log-a">🐶 回覆：${escapeHtml(item.assistantReply || '')}</div>
          </div>
        `;
      }).join('');
    }
  }

  // 3. Settings inputs
  document.getElementById('parent-api-key').value = s.settings.directApiKey || '';
  document.getElementById('parent-gdrive-client').value = s.settings.googleClientId || '';
  document.getElementById('parent-custom-chars-list').textContent =
    s.settings.customChineseChars.length > 0
      ? `目前自訂字：${s.settings.customChineseChars.join('、')}`
      : '目前自訂字：無';

  renderOpenRouterModelSelect();
  if (openRouterModelsSource === 'fallback') {
    loadOpenRouterModels({ forceRefresh: false });
  }
}

function renderOpenRouterModelSelect() {
  const modelSel = document.getElementById('parent-model-select');
  const statusEl = document.getElementById('parent-model-status');
  if (!modelSel) return;

  const query = (document.getElementById('parent-model-search')?.value || '').trim().toLowerCase();
  const visionOnly = Boolean(document.getElementById('parent-model-vision-only')?.checked);
  const currentId = store.state.settings.openRouterModel || DEFAULT_OPENROUTER_MODEL;

  let filtered = openRouterModels.filter((m) => {
    if (visionOnly && !m.supportsVision) return false;
    if (query) {
      const hay = `${m.id} ${m.name || ''}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  // 確保目前已儲存的模型一定在選單中，方便辨識
  const hasCurrent = filtered.some((m) => m.id === currentId);
  if (!hasCurrent && currentId) {
    const fromFull = openRouterModels.find((m) => m.id === currentId);
    filtered = [fromFull || { id: currentId, name: currentId, supportsVision: true }, ...filtered];
  }

  modelSel.innerHTML = filtered
    .map((m) => {
      const label = m.name && m.name !== m.id ? `${m.id} (${m.name})` : m.id;
      return `<option value="${m.id}" ${m.id === currentId ? 'selected' : ''}>${label}</option>`;
    })
    .join('');

  if (statusEl) {
    const visionCount = openRouterModels.filter((m) => m.supportsVision).length;
    if (openRouterModelsSource === 'live' || openRouterModelsSource === 'cache') {
      statusEl.textContent = `已引用 OpenRouter 模型列表：共 ${openRouterModels.length} 個模型（支援看圖：${visionCount} 個；目前顯示 ${filtered.length} 個）。`;
    } else {
      statusEl.textContent = `目前顯示離線備用清單（${filtered.length} 個）；可按右上角「🔄 更新模型列表」從 OpenRouter 即時抓取。`;
    }
  }
}

async function loadOpenRouterModels({ forceRefresh = false } = {}) {
  const statusEl = document.getElementById('parent-model-status');
  const btn = document.getElementById('parent-refresh-models-btn');
  if (statusEl) statusEl.textContent = '正在從 OpenRouter 讀取可用模型列表…';
  if (btn) btn.disabled = true;

  try {
    const apiKey = document.getElementById('parent-api-key')?.value?.trim() || store.state.settings.directApiKey || '';
    const { models, source } = await fetchOpenRouterModels({ apiKey, forceRefresh });
    if (models.length > 0) {
      openRouterModels = models;
      openRouterModelsSource = source;
    }
    renderOpenRouterModelSelect();
    if (forceRefresh) {
      showToast(`🔄 已更新 OpenRouter 模型列表（共 ${openRouterModels.length} 個）`);
    }
  } catch (err) {
    if (statusEl) {
      statusEl.textContent = `無法即時讀取 OpenRouter 模型列表（${err?.message || '網路錯誤'}），暫用備用清單。`;
    }
    renderOpenRouterModelSelect();
  } finally {
    if (btn) btn.disabled = false;
  }
}

// ----------------------------------------------------------------------------
// Google Drive 5TB Sync Trigger
// ----------------------------------------------------------------------------
async function syncToGoogleDrive() {
  const clientId = document.getElementById('parent-gdrive-client')?.value?.trim() || store.state.settings.googleClientId;
  if (!clientId) {
    showToast('☁️ 請先至「家長後台」填入 Google OAuth Client ID，或使用 JSON 備份！');
    switchTab('parent');
    return;
  }
  store.state.settings.googleClientId = clientId;
  store.save();
  try {
    showToast('☁️ 正在連線您的 Google Drive 5TB…');
    if (!gdrive.isSignedIn()) {
      await gdrive.connect(clientId);
    }
    await gdrive.uploadProgress(store.state);
    store.state.settings.lastCloudSync = new Date().toISOString();
    store.save();
    renderHUD();
    showToast('✅ 學習進度已安全同步至您的 Google Drive！');
  } catch (err) {
    showToast(`⚠️ ${err.message}`);
  }
}

// ----------------------------------------------------------------------------
// Initialization
// ----------------------------------------------------------------------------
function initApp() {
  // Register PWA Service Worker & force update check
  if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('/sw.js').then((reg) => reg.update()).catch(() => {});
  }

  // Navigation listeners
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
  document.getElementById('hud-profile-btn').addEventListener('click', () => switchTab('studio'));
  document.getElementById('home-avatar-stage').addEventListener('click', () => switchTab('studio'));
  document.getElementById('quick-go-math').addEventListener('click', () => switchTab('math'));
  document.getElementById('quick-go-chinese').addEventListener('click', () => switchTab('chinese'));
  document.getElementById('quick-go-science')?.addEventListener('click', () => switchTab('science'));
  document.getElementById('quick-go-social')?.addEventListener('click', () => switchTab('social'));
  document.getElementById('quick-go-progress')?.addEventListener('click', () => switchTab('progress'));
  document.getElementById('quick-go-studio').addEventListener('click', () => switchTab('studio'));
  document.getElementById('home-view-all-badges').addEventListener('click', () => switchTab('studio'));
  document.getElementById('hud-sync-btn').addEventListener('click', syncToGoogleDrive);
  document.getElementById('hud-font-btn')?.addEventListener('click', () => {
    const cur = Number(store.state.settings.fontScale) || 1.15;
    const idx = FONT_SCALES.indexOf(cur);
    const next = FONT_SCALES[(idx + 1) % FONT_SCALES.length];
    store.state.settings.fontScale = next;
    store.save();
    applyFontScale(next);
    showToast(`🔤 字體大小已切換為 ${Math.round(next * 100)}%`);
  });

  // Init Math Scratchpad Canvas
  mathScratchpad = new HandwritingCanvas(document.getElementById('math-scratchpad'), {
    mode: 'scratchpad',
    palmRejection: false,
    paperStyle: 'grid',
    color: '#3D2B22',
    onStatusChange: (st) => {
      document.getElementById('sp-device-status').textContent =
        `輸入裝置：${st.pointerType}（壓感 ${st.pressure}%）${st.palmRejection ? '｜🛡️ 防誤觸已開啟' : ''}`;
      document.getElementById('sp-stroke-count').textContent = `已寫 ${st.strokeCount} 筆`;
    },
  });

  // Scratchpad toolbar
  document.getElementById('sp-tool-pen').addEventListener('click', (e) => {
    mathScratchpad.setTool('pen');
    e.currentTarget.classList.add('active');
    document.getElementById('sp-tool-eraser').classList.remove('active');
  });
  document.getElementById('sp-tool-eraser').addEventListener('click', (e) => {
    mathScratchpad.setTool('eraser');
    e.currentTarget.classList.add('active');
    document.getElementById('sp-tool-pen').classList.remove('active');
  });
  document.querySelectorAll('#view-math .color-dot').forEach((dot) => {
    dot.addEventListener('click', () => {
      document.querySelectorAll('#view-math .color-dot').forEach((d) => d.classList.remove('active'));
      dot.classList.add('active');
      mathScratchpad.setColor(dot.dataset.color);
      document.getElementById('sp-tool-pen').classList.add('active');
      document.getElementById('sp-tool-eraser').classList.remove('active');
    });
  });
  document.getElementById('sp-paper-style').addEventListener('change', (e) => mathScratchpad.setPaperStyle(e.target.value));
  document.getElementById('sp-palm-btn').addEventListener('click', (e) => {
    const next = !mathScratchpad.palmRejection;
    mathScratchpad.setPalmRejection(next);
    e.currentTarget.classList.toggle('palm-on', next);
    e.currentTarget.textContent = next ? '🛡️ 只限手寫筆' : '🖐️ 觸控+筆';
    showToast(next ? '🛡️ 防誤觸開啟！平板手掌壓螢幕不會誤畫，只感應 S-Pen！' : '🖐️ 已切換回觸控＋手寫筆模式');
  });
  document.getElementById('sp-undo-btn').addEventListener('click', () => mathScratchpad.undo());
  document.getElementById('sp-clear-btn').addEventListener('click', () => mathScratchpad.clear());

  // Math buttons
  document.getElementById('math-next-btn').addEventListener('click', loadNewMathQuestion);
  document.getElementById('math-submit-btn').addEventListener('click', () => handleMathSubmit());
  document.getElementById('math-answer-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleMathSubmit();
  });
  document.getElementById('math-ai-check-btn').addEventListener('click', handleMathAICheck);
  document.getElementById('math-hint-btn').addEventListener('click', () => {
    if (!currentMathQ) return;
    store.state.stats.aiHintsUsed += 1;
    store.save();
    setMathFeedback('thinking', '💡 蘇格拉底小提示', `${currentMathQ.hint}\n\n先在右邊計算紙試試看第一步吧！`);
  });

  // Init Chinese Calligraphy Canvas
  chineseCanvas = new HandwritingCanvas(document.getElementById('chinese-canvas'), {
    mode: 'calligraphy',
    palmRejection: false,
    color: '#2F221C',
    baseWidth: 11,
    guideChar: activeCharObj.char,
    guideOpacity: 0.26,
    onStatusChange: (st) => {
      document.getElementById('ch-stroke-counter').textContent = `目前筆數：${st.strokeCount} / ${activeCharObj.strokes} 畫`;
      document.getElementById('ch-device-status').textContent = `${st.pointerType}（壓感 ${st.pressure}%）`;
    },
  });

  ['ch-guide-trace', 'ch-guide-copy', 'ch-guide-blank'].forEach((id) => {
    document.getElementById(id).addEventListener('click', (e) => {
      ['ch-guide-trace', 'ch-guide-copy', 'ch-guide-blank'].forEach((x) => document.getElementById(x).classList.remove('active'));
      e.currentTarget.classList.add('active');
      chineseCanvas.setGuideOpacity(Number(e.currentTarget.dataset.guide));
    });
  });
  document.getElementById('ch-expand-btn')?.addEventListener('click', (e) => {
    const stage = document.querySelector('#ch-panel-write .calligraphy-stage');
    if (!stage) return;
    const isExpanded = stage.classList.toggle('expanded');
    e.currentTarget.classList.toggle('active', isExpanded);
    e.currentTarget.textContent = isExpanded ? '📐 並排顯示' : '🔲 放大寫字';
    requestAnimationFrame(() => chineseCanvas?.resize());
    setTimeout(() => chineseCanvas?.resize(), 60);
  });
  document.getElementById('ch-palm-btn').addEventListener('click', (e) => {
    const next = !chineseCanvas.palmRejection;
    chineseCanvas.setPalmRejection(next);
    e.currentTarget.classList.toggle('palm-on', next);
    e.currentTarget.textContent = next ? '🛡️ 只限手寫筆' : '🖐️ 觸控+筆';
  });
  document.getElementById('ch-anim-btn').addEventListener('click', () => chineseCanvas.playStrokeAnimation());
  document.getElementById('ch-undo-btn').addEventListener('click', () => chineseCanvas.undo());
  document.getElementById('ch-clear-btn').addEventListener('click', () => chineseCanvas.clear());
  document.getElementById('ch-local-grade-btn').addEventListener('click', handleLocalCalligraphyGrade);
  document.getElementById('ch-ai-grade-btn').addEventListener('click', handleAICalligraphyGrade);
  document.getElementById('ch-speak-btn').addEventListener('click', () => {
    if ('speechSynthesis' in window && activeCharObj) {
      const utter = new SpeechSynthesisUtterance(`${activeCharObj.char}，${(activeCharObj.words || [])[0] || ''}`);
      utter.lang = 'zh-TW';
      utter.rate = 0.85;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utter);
    }
  });

  // Chinese sub-modes
  document.getElementById('ch-mode-write').addEventListener('click', () => switchChineseMode('write'));
  document.getElementById('ch-mode-vocab').addEventListener('click', () => switchChineseMode('vocab'));
  document.getElementById('ch-mode-quiz').addEventListener('click', () => switchChineseMode('quiz'));
  document.getElementById('ch-mode-sentence').addEventListener('click', () => switchChineseMode('sentence'));
  document.getElementById('ch-vocab-speak-btn').addEventListener('click', () => {
    if ('speechSynthesis' in window && activeVocabObj) {
      const utter = new SpeechSynthesisUtterance(`${activeVocabObj.word}。${activeVocabObj.meaning}。例句：${activeVocabObj.example}`);
      utter.lang = 'zh-TW';
      utter.rate = 0.88;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utter);
    }
  });
  document.getElementById('ch-vocab-ai-btn').addEventListener('click', handleVocabAIExplain);
  document.getElementById('ch-vocab-quiz-next-btn').addEventListener('click', () => {
    activeVocabQuizIndex += 1;
    renderVocabQuiz();
  });
  document.getElementById('ch-quiz-next-btn').addEventListener('click', () => {
    activeQuizIndex += 1;
    renderChineseQuiz();
  });
  document.getElementById('ch-sent-submit-btn').addEventListener('click', handleSentenceSubmit);

  // Remediation controls
  document.getElementById('remedy-close-btn').addEventListener('click', () => {
    document.getElementById('remedy-arena').style.display = 'none';
    renderRemedyGrid();
  });
  document.getElementById('remedy-submit-btn').addEventListener('click', () => handleRemediationAnswer());
  document.getElementById('remedy-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleRemediationAnswer();
  });

  // Studio name save
  document.getElementById('studio-save-name-btn').addEventListener('click', () => {
    const v = document.getElementById('studio-name-input').value.trim();
    if (!v) return;
    store.state.profile.childName = v.slice(0, 12);
    store.save();
    renderHUD();
    showToast(`✨ 小朋友名字已更新為「${store.state.profile.childName}」！`);
  });

  // Parent dashboard controls
  document.getElementById('parent-clear-chatlog-btn')?.addEventListener('click', () => {
    if (confirm('確定要清除「AI 小老師對話紀錄與安全守護」清單嗎？')) {
      store.clearTutorChatLog();
      renderParentDashboard();
      showToast('🧹 已清除 AI 小老師對話紀錄。');
    }
  });
  document.getElementById('parent-refresh-models-btn').addEventListener('click', () => {
    loadOpenRouterModels({ forceRefresh: true });
  });
  document.getElementById('parent-model-search').addEventListener('input', renderOpenRouterModelSelect);
  document.getElementById('parent-model-vision-only').addEventListener('change', renderOpenRouterModelSelect);
  document.getElementById('parent-save-ai-btn').addEventListener('click', () => {
    store.state.settings.openRouterModel = document.getElementById('parent-model-select').value;
    store.state.settings.directApiKey = document.getElementById('parent-api-key').value.trim();
    store.save();
    showToast('✅ OpenRouter 模型與設定已儲存！');
  });
  document.getElementById('parent-clear-key-btn')?.addEventListener('click', () => {
    document.getElementById('parent-api-key').value = '';
    store.state.settings.directApiKey = '';
    store.save();
    refreshVercelProxyStatus();
    showToast('🧹 已清空瀏覽器本機 Key，接下來會改用 Vercel 伺服器環境變數！');
  });
  document.getElementById('parent-test-ai-btn').addEventListener('click', async () => {
    const model = document.getElementById('parent-model-select').value;
    const directApiKey = document.getElementById('parent-api-key').value.trim();
    store.state.settings.openRouterModel = model;
    store.state.settings.directApiKey = directApiKey;
    store.save();

    const btn = document.getElementById('parent-test-ai-btn');
    const box = document.getElementById('parent-ai-test-result');
    btn.disabled = true;
    box.style.display = 'block';
    box.className = 'ai-test-result';
    box.textContent = `🔌 正在測試連線至 OpenRouter（模型：${model}）…`;

    try {
      const res = await testOpenRouterConnection({
        model,
        directApiKey,
        useBackendProxy: store.state.settings.useBackendProxy,
      });
      if (res.ok) {
        box.className = 'ai-test-result ok';
        box.textContent = `✅ 連線成功！（${res.ms} ms｜通道：${res.via === 'backend_proxy' ? '後端代理' : '瀏覽器直連'}）\n模型：${res.modelUsed}\n實際回覆：「${res.preview}」`;
      } else {
        box.className = 'ai-test-result err';
        box.textContent = `❌ 連線失敗（${res.ms} ms）：\n${res.message}`;
      }
    } catch (err) {
      box.className = 'ai-test-result err';
      box.textContent = `❌ 測試時發生錯誤：${err?.message || err}`;
    } finally {
      btn.disabled = false;
    }
  });
  document.getElementById('parent-gdrive-connect-btn').addEventListener('click', syncToGoogleDrive);
  document.getElementById('parent-gdrive-pull-btn').addEventListener('click', async () => {
    const clientId = document.getElementById('parent-gdrive-client').value.trim() || store.state.settings.googleClientId;
    try {
      if (!gdrive.isSignedIn()) await gdrive.connect(clientId);
      const remote = await gdrive.downloadProgress();
      if (!remote) {
        showToast('☁️ Google Drive 裡還沒有雲端存檔喔，請先點「連線並上傳同步」。');
        return;
      }
      store.replaceState(remote);
      renderHUD();
      renderParentDashboard();
      showToast('✅ 已從 Google Drive 還原最新學習紀錄！');
    } catch (err) {
      showToast(`⚠️ ${err.message}`);
    }
  });
  document.getElementById('parent-export-json-btn').addEventListener('click', () => {
    const safe = JSON.parse(JSON.stringify(store.state));
    safe.settings.directApiKey = '';
    const blob = new Blob([JSON.stringify(safe, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `cloud-pup-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    showToast('📤 已匯出學習備份 JSON 檔案！');
  });
  document.getElementById('parent-import-json-input').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        store.replaceState(parsed);
        renderHUD();
        renderParentDashboard();
        showToast('📥 成功匯入學習紀錄！');
      } catch {
        showToast('⚠️ 檔案格式不正確，請選擇原本匯出的 JSON 備份檔。');
      }
    };
    reader.readAsText(file);
  });
  document.getElementById('parent-reset-btn').addEventListener('click', () => {
    if (confirm('確定要重設孩子的學習進度與星星幣嗎？（AI 與雲端設定會保留）')) {
      store.resetProgress();
      renderHUD();
      renderParentDashboard();
      showToast('🔄 已重設練習進度。');
    }
  });
  document.getElementById('parent-add-chars-btn').addEventListener('click', () => {
    const raw = document.getElementById('parent-custom-chars').value.trim();
    const chars = [...raw].filter((ch) => /[\u4e00-\u9fff]/.test(ch));
    if (chars.length === 0) {
      showToast('請輸入至少一個繁體中文字喔！');
      return;
    }
    const merged = Array.from(new Set([...store.state.settings.customChineseChars, ...chars]));
    store.state.settings.customChineseChars = merged;
    store.save();
    document.getElementById('parent-custom-chars').value = '';
    renderParentDashboard();
    renderChineseLessonBar();
    showToast(`➕ 已加入 ${chars.length} 個自訂生字到康軒國語生字簿！`);
  });

  // Science & Social listeners
  document.getElementById('sci-next-btn')?.addEventListener('click', () => {
    activeScienceQuizIdx += 1;
    renderScienceQuiz();
  });
  document.getElementById('sci-ai-btn')?.addEventListener('click', handleScienceAIExplain);
  document.getElementById('soc-next-btn')?.addEventListener('click', () => {
    activeSocialQuizIdx += 1;
    renderSocialQuiz();
  });
  document.getElementById('soc-ai-btn')?.addEventListener('click', handleSocialAIExplain);

  // Parent font scale buttons
  document.querySelectorAll('#parent-font-scale-group [data-scale]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = Number(btn.dataset.scale) || 1.15;
      store.state.settings.fontScale = next;
      store.save();
      applyFontScale(next);
      showToast(`🔤 全站字體已調整為 ${Math.round(next * 100)}%`);
    });
  });

  // Difficulty filter bars (易 / 中 / 難)
  const bindDiffBar = (barId, onPick) => {
    const bar = document.getElementById(barId);
    if (!bar) return;
    bar.querySelectorAll('[data-diff]').forEach((btn) => {
      btn.addEventListener('click', () => {
        bar.querySelectorAll('[data-diff]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        onPick(btn.dataset.diff);
      });
    });
  };
  bindDiffBar('math-diff-bar', (d) => {
    activeMathDiff = d;
    loadNewMathQuestion();
  });
  bindDiffBar('ch-vocab-diff-bar', (d) => {
    activeChVocabDiff = d;
    activeVocabQuizIndex = 0;
    renderVocabQuiz();
  });
  bindDiffBar('ch-quiz-diff-bar', (d) => {
    activeChQuizDiff = d;
    activeQuizIndex = 0;
    renderChineseQuiz();
  });
  bindDiffBar('sci-diff-bar', (d) => {
    activeSciDiff = d;
    activeScienceQuizIdx = 0;
    renderScienceQuiz();
  });
  bindDiffBar('soc-diff-bar', (d) => {
    activeSocDiff = d;
    activeSocialQuizIdx = 0;
    renderSocialQuiz();
  });

  // Initial renders
  applyFontScale(store.state.settings.fontScale || 1.15);
  initAITutorChat();
  renderHUD();
  renderHome();
  renderMathUnitBar();
  loadNewMathQuestion();
  selectChineseLesson('C4A_L7');
  selectScienceUnit('S4A_U3');
  selectSocialUnit('SO4A_U3');
}

// ============================================================================
// 💬 AI 小老師一對一多輪追問對話窗（支援所有科目脈絡同步＋一鍵追問）
// ============================================================================
let aiChatMessages = []; // [{ role: 'assistant' | 'user' | 'system-note', content: string }]
let aiChatContext = { label: '自由提問模式（數學・國語・自然・社會都可以問！）', detail: '' };
let aiChatSending = false;

function getCurrentStudyContext() {
  const grabText = (id) => (document.getElementById(id)?.textContent || '').trim();

  if (activeTab === 'math' && currentMathQ) {
    const unit = MATH_UNITS_4A.find((u) => u.id === activeMathUnit);
    const fb = grabText('math-feedback-text');
    return {
      label: `數學｜${unit?.title || activeMathUnit}（${currentMathQ.difficulty || '中'}｜${currentMathQ.qType || '計算'}）`,
      detail: [
        `科目：南一四上數學 ${unit?.title || ''}`,
        `難度：${currentMathQ.difficulty || '中'}（${currentMathQ.qType || ''}）`,
        `題目：${currentMathQ.prompt}${currentMathQ.expr ? `（算式：${currentMathQ.expr}）` : ''}`,
        `參考答案：${currentMathQ.answer}`,
        currentMathQ.hint ? `基本提示：${currentMathQ.hint}` : '',
        fb ? `剛剛 AI 老師給過的回饋：${fb}` : '',
      ].filter(Boolean).join('\n'),
    };
  }

  if (activeTab === 'chinese') {
    const lesson = CHINESE_LESSONS_4A.find((l) => l.id === activeChineseLessonId) || CHINESE_LESSONS_4A[0];
    if (activeChineseMode === 'write' && activeCharObj) {
      const fb = grabText('ch-feedback-text');
      return {
        label: `國語練字｜${lesson.title}「${activeCharObj.char}」`,
        detail: [
          `科目：康軒四上國語 ${lesson.title}`,
          `目前練習生字：「${activeCharObj.char}」（注音：${activeCharObj.zhuyin}，部首：${activeCharObj.radical}，筆畫：${activeCharObj.strokes}畫）`,
          `造詞：${(activeCharObj.words || []).join('、')}`,
          activeCharObj.tip ? `書寫撇步：${activeCharObj.tip}` : '',
          fb ? `剛剛 AI 老師的點評：${fb}` : '',
        ].filter(Boolean).join('\n'),
      };
    }
    if (activeChineseMode === 'vocab') {
      const pool = filterByDifficulty(lesson.vocabQuizzes || [], activeChVocabDiff);
      const q = pool[activeVocabQuizIndex % Math.max(1, pool.length)];
      const fb = grabText('ch-vocab-quiz-feedback-text') || grabText('ch-vocab-ai-text');
      return {
        label: `國語語詞｜${lesson.title}${activeVocabObj ? `「${activeVocabObj.word}」` : ''}`,
        detail: [
          `科目：康軒四上國語 ${lesson.title} 語詞與語義`,
          activeVocabObj ? `語詞卡：「${activeVocabObj.word}」— ${activeVocabObj.meaning}` : '',
          q ? `目前測驗題（${q.difficulty || '中'}）：${q.prompt}\n選項：${(q.choices || []).join(' / ')}\n正確答案：${q.answer}\n解析：${q.explain || ''}` : '',
          fb ? `剛剛的回饋：${fb}` : '',
        ].filter(Boolean).join('\n'),
      };
    }
    if (activeChineseMode === 'quiz') {
      const pool = filterByDifficulty(lesson.quizzes || [], activeChQuizDiff);
      const q = pool[activeQuizIndex % Math.max(1, pool.length)];
      const fb = grabText('ch-quiz-feedback-text');
      return {
        label: `國語段考題｜${lesson.title}（${q?.difficulty || '中'}）`,
        detail: q
          ? [
              `科目：康軒四上國語 ${lesson.title}`,
              `題型：${q.qType || '段考題'}（難度：${q.difficulty || '中'}）`,
              `題目：${q.prompt}`,
              `選項：${(q.choices || []).join(' / ')}`,
              `正確答案：${q.answer}`,
              q.explain ? `解析：${q.explain}` : '',
              fb ? `剛剛的回饋：${fb}` : '',
            ].filter(Boolean).join('\n')
          : `科目：康軒四上國語 ${lesson.title}`,
      };
    }
    const fb = grabText('ch-sent-feedback-text');
    const sentPrompt = grabText('ch-sent-prompt');
    return {
      label: `國語造句｜${lesson.title}`,
      detail: [
        `科目：康軒四上國語 ${lesson.title} 造句練習`,
        sentPrompt ? `題目：${sentPrompt}` : '',
        fb ? `剛剛 AI 老師回饋：${fb}` : '',
      ].filter(Boolean).join('\n'),
    };
  }

  if (activeTab === 'science') {
    const unit = SCIENCE_UNITS_4A.find((u) => u.id === activeScienceUnitId) || SCIENCE_UNITS_4A[0];
    const pool = filterByDifficulty(unit.quizzes || [], activeSciDiff);
    const q = pool[activeScienceQuizIdx % Math.max(1, pool.length)];
    const fb = grabText('sci-feedback-text');
    return {
      label: `自然｜${unit.title}（${q?.difficulty || '中'}）`,
      detail: q
        ? [
            `科目：四上自然 ${unit.title}`,
            `題型：${q.qType || '實驗概念'}（難度：${q.difficulty || '中'}）`,
            `題目：${q.prompt}`,
            `選項：${(q.choices || []).join(' / ')}`,
            `正確答案：${q.answer}`,
            q.explain ? `解析：${q.explain}` : '',
            fb ? `剛剛的回饋：${fb}` : '',
          ].filter(Boolean).join('\n')
        : `科目：四上自然 ${unit.title}`,
    };
  }

  if (activeTab === 'social') {
    const unit = SOCIAL_UNITS_4A.find((u) => u.id === activeSocialUnitId) || SOCIAL_UNITS_4A[0];
    const pool = filterByDifficulty(unit.quizzes || [], activeSocDiff);
    const q = pool[activeSocialQuizIdx % Math.max(1, pool.length)];
    const fb = grabText('soc-feedback-text');
    return {
      label: `社會｜${unit.title}（${q?.difficulty || '中'}）`,
      detail: q
        ? [
            `科目：四上社會 ${unit.title}`,
            `題型：${q.qType || '情境概念'}（難度：${q.difficulty || '中'}）`,
            `題目：${q.prompt}`,
            `選項：${(q.choices || []).join(' / ')}`,
            `正確答案：${q.answer}`,
            q.explain ? `解析：${q.explain}` : '',
            fb ? `剛剛的回饋：${fb}` : '',
          ].filter(Boolean).join('\n')
        : `科目：四上社會 ${unit.title}`,
    };
  }

  if (activeTab === 'remedy' && activeRemedyQ) {
    const fb = grabText('remedy-feedback-text');
    return {
      label: `基礎充電站｜${activeRemedyNode?.title || '先備技能'}`,
      detail: [
        `科目：1~3 年級基礎充電站（${activeRemedyNode?.title || ''}）`,
        `題目：${activeRemedyQ.prompt}${activeRemedyQ.expr ? `（${activeRemedyQ.expr}）` : ''}`,
        `參考答案：${activeRemedyQ.answer}`,
        fb ? `剛剛的回饋：${fb}` : '',
      ].filter(Boolean).join('\n'),
    };
  }

  return {
    label: '自由提問模式（數學・國語・自然・社會都可以問！）',
    detail: '孩子目前在首頁或其他分頁，可以自由詢問四年級數學、國語、自然、社會的任何問題。',
  };
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderAIChatMessages() {
  const wrap = document.getElementById('ai-chat-messages');
  if (!wrap) return;
  const miniAv = renderAvatarSVG(store.state.profile.avatar, 'happy');

  wrap.innerHTML = aiChatMessages.map((m) => {
    if (m.role === 'system-note') {
      return `<div class="ai-msg-row system-note"><div class="ai-msg-bubble">${escapeHtml(m.content)}</div></div>`;
    }
    if (m.role === 'user') {
      return `<div class="ai-msg-row user"><div class="ai-msg-bubble">${escapeHtml(m.content)}</div></div>`;
    }
    return `
      <div class="ai-msg-row assistant">
        <div class="ai-msg-mini-av">${miniAv}</div>
        <div class="ai-msg-bubble">${escapeHtml(m.content)}</div>
      </div>
    `;
  }).join('');

  wrap.scrollTop = wrap.scrollHeight;
}

function syncAIChatContext({ announce = false } = {}) {
  const nextCtx = getCurrentStudyContext();
  const changed = nextCtx.detail !== aiChatContext.detail;
  aiChatContext = nextCtx;
  const pill = document.getElementById('ai-chat-context-pill');
  if (pill) pill.textContent = aiChatContext.label;

  if (announce && changed && aiChatMessages.length > 0) {
    aiChatMessages.push({
      role: 'system-note',
      content: `📌 已切換成目前題目：${aiChatContext.label}`,
    });
    renderAIChatMessages();
  }
}

function openAITutorChat({ seedPrompt = '' } = {}) {
  syncAIChatContext({ announce: true });

  if (aiChatMessages.length === 0) {
    aiChatMessages.push({
      role: 'assistant',
      content: `嗨～${store.state.profile.childName}！我是你的 AI 小老師 🐶✨\n我已經看到你現在正在看的內容囉！哪一步不太懂、想聽生活例子，或想多做一題類似練習，都可以直接點下方按鈕或打字問我喔！`,
    });
  }

  renderAIChatMessages();
  const drawer = document.getElementById('ai-chat-drawer');
  const backdrop = document.getElementById('ai-chat-backdrop');
  drawer?.classList.add('open');
  drawer?.setAttribute('aria-hidden', 'false');
  backdrop?.classList.add('open');
  backdrop?.setAttribute('aria-hidden', 'false');

  if (seedPrompt) {
    sendAIChatMessage(seedPrompt);
  } else {
    setTimeout(() => document.getElementById('ai-chat-input')?.focus(), 220);
  }
}

function closeAITutorChat() {
  const drawer = document.getElementById('ai-chat-drawer');
  const backdrop = document.getElementById('ai-chat-backdrop');
  drawer?.classList.remove('open');
  drawer?.setAttribute('aria-hidden', 'true');
  backdrop?.classList.remove('open');
  backdrop?.setAttribute('aria-hidden', 'true');
}

async function sendAIChatMessage(text) {
  const clean = String(text || '').trim();
  if (!clean || aiChatSending) return;

  syncAIChatContext({ announce: false });
  aiChatSending = true;

  const inputEl = document.getElementById('ai-chat-input');
  const sendBtn = document.getElementById('ai-chat-send-btn');
  if (inputEl) inputEl.value = '';
  if (sendBtn) sendBtn.disabled = true;

  aiChatMessages.push({ role: 'user', content: clean });
  aiChatMessages.push({ role: 'assistant', content: '🤔 AI 小老師正在想一個最好懂的講解方式…' });
  renderAIChatMessages();

  const historyForAPI = aiChatMessages
    .slice(0, -1)
    .filter((m) => m.role === 'user' || m.role === 'assistant');

  try {
    const res = await requestAITutorChat({
      contextText: aiChatContext.detail,
      messages: historyForAPI,
      settings: store.state.settings,
    });
    const finalReply = res.reply || '抱歉，我剛剛走神了一下，可以再問我一次嗎？';
    aiChatMessages[aiChatMessages.length - 1] = {
      role: 'assistant',
      content: finalReply,
    };
    store.addTutorChatLog({
      contextLabel: aiChatContext.label,
      userText: clean,
      assistantReply: finalReply,
      blocked: Boolean(res.blocked),
      safetyCategory: res.safetyCategory || null,
    });
    if (activeTab === 'parent') {
      renderParentDashboard();
    }
  } catch (err) {
    aiChatMessages[aiChatMessages.length - 1] = {
      role: 'assistant',
      content: `⚠️ 連線發生小狀況：${err?.message || '請稍後再試一次'}`,
    };
  } finally {
    aiChatSending = false;
    if (sendBtn) sendBtn.disabled = false;
    renderAIChatMessages();
    inputEl?.focus();
  }
}

function injectFollowUpButtons() {
  document.querySelectorAll('.ai-feedback-box .ai-feedback-content').forEach((box) => {
    if (box.querySelector('.ai-followup-row')) return;
    const row = document.createElement('div');
    row.className = 'ai-followup-row';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ai-followup-btn';
    btn.textContent = '💬 還有不懂？點我繼續追問 AI 小老師';
    btn.addEventListener('click', () => openAITutorChat());
    row.appendChild(btn);
    box.appendChild(row);
  });
}

function initAITutorChat() {
  injectFollowUpButtons();

  document.getElementById('ai-chat-fab')?.addEventListener('click', () => openAITutorChat());
  document.getElementById('ai-chat-close-btn')?.addEventListener('click', closeAITutorChat);
  document.getElementById('ai-chat-backdrop')?.addEventListener('click', closeAITutorChat);

  document.getElementById('ai-chat-sync-btn')?.addEventListener('click', () => {
    syncAIChatContext({ announce: true });
    showToast('🔄 已同步目前畫面上的題目給 AI 小老師！');
  });

  document.getElementById('ai-chat-clear-btn')?.addEventListener('click', () => {
    aiChatMessages = [];
    syncAIChatContext({ announce: false });
    aiChatMessages.push({
      role: 'assistant',
      content: `已開啟新對話！✨\n目前討論：${aiChatContext.label}\n有哪裡卡關都可以直接問我喔！`,
    });
    renderAIChatMessages();
  });

  document.querySelectorAll('#ai-chat-quick-chips .ai-chip-btn').forEach((chip) => {
    chip.addEventListener('click', () => {
      const q = chip.dataset.q;
      if (q) sendAIChatMessage(q);
    });
  });

  document.getElementById('ai-chat-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = document.getElementById('ai-chat-input')?.value || '';
    sendAIChatMessage(val);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.getElementById('ai-chat-drawer')?.classList.contains('open')) {
      closeAITutorChat();
    }
  });
}

document.addEventListener('DOMContentLoaded', initApp);
