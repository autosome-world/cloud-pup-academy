// ============================================================================
// 雲朵小狗學園 — 狀態管理、知識熟練度追蹤、1~3年級回溯紀錄與本機/雲端持久化
// ============================================================================

const STORAGE_KEY = 'cloud_pup_academy_state_v1';

export function createDefaultState() {
  const today = new Date().toISOString().slice(0, 10);
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    profile: {
      childName: '小雲朵',
      school: '新店北新國小 四年級',
      avatar: {
        base: 'real_bichon',
        moodpack: 'expr_none',
        headwear: 'sky_bow',
        outfit: 'sailor_sky',
        face: 'rosy_blush',
        prop: 'pencil_wand',
        frame: 'sky_clouds',
      },
      unlockedItems: [
        'real_bichon', 'cloud_pup', 'berry_bunny',
        'expr_none', 'expr_happy_laugh',
        'sky_bow', 'none_head',
        'sailor_sky', 'none_outfit',
        'rosy_blush', 'none_face',
        'pencil_wand', 'none_prop',
        'sky_clouds', 'bubble_pink',
      ],
    },
    economy: {
      coins: 30,
      xp: 0,
      streakDays: 1,
      lastActiveDate: today,
      dailySolved: 0,
      dailyGoal: 10,
    },
    stats: {
      mathTotal: 0,
      mathCorrect: 0,
      mathScratchpadChecks: 0,
      mathStreak: 0,
      chineseCharsPracticed: 0,
      chineseStrokePerfects: 0,
      chineseQuizCorrect: 0,
      scienceCorrect: 0,
      socialCorrect: 0,
      remediationCompleted: 0,
      aiHintsUsed: 0,
      unitsMastered: [],
    },
    // 知識點熟練度（含四上國數自社與 1~3 年級先備節點）
    mastery: {},
    // 系統自動標記建議補強的 1~3 年級節點 { [nodeId]: { count, reason, lastTriggered } }
    remediationQueue: {
      G3_DIV_REM: {
        count: 1,
        reason: '四上第 6 單元「假分數換帶分數」必備基本功，先暖身更順手！',
        lastTriggered: new Date().toISOString(),
      },
    },
    // 已練習的生字紀錄 { [char]: { count, bestScore, lastPracticed } }
    charProgress: {},
    // 近期手寫算式／練字快照與 AI 回饋紀錄（供家長後台檢視與 Google Drive 備份）
    history: [],
    // AI 小老師對話紀錄與安全攔截紀錄（供家長後台安心檢視）
    tutorChatLog: [],
    // 已解鎖徽章 IDs
    badges: ['first_step'],
    // 家長與雲端設定
    settings: {
      openRouterModel: 'google/gemini-2.5-flash',
      // 選填：僅在本機預覽／未部署 Vercel 後端時直連 OpenRouter 用
      directApiKey: '',
      useBackendProxy: true,
      palmRejectionDefault: true,
      fontScale: 1.15,
      googleClientId: '',
      googleSyncEnabled: false,
      lastCloudSync: null,
      customChineseChars: [],
      examScopeMath: ['M4A_U6', 'M4A_U7', 'M4A_U8', 'M4A_U9', 'M4A_U10'],
      examScopeChinese: ['C4A_L7', 'C4A_L8', 'C4A_L9', 'C4A_L10', 'C4A_L11', 'C4A_L12'],
    },
  };
}

function normalizeMasteryEntry(entry) {
  const m = entry && typeof entry === 'object' ? entry : {};
  const attempts = Math.max(0, Number(m.attempts) || 0);
  const correct = Math.max(0, Number(m.correct) || 0);
  const streak = Math.max(0, Number(m.streak) || 0);
  const hasSolvedArr = Array.isArray(m.solvedIds);
  const solvedIds = hasSolvedArr
    ? Array.from(new Set(m.solvedIds.filter((id) => typeof id === 'string' && id.length > 0)))
    : Array.from({ length: Math.min(correct, 12) }, (_, i) => `legacy_${i}`);
  const rawDiff = m.solvedByDiff && typeof m.solvedByDiff === 'object' ? m.solvedByDiff : {};
  return {
    attempts,
    correct,
    streak,
    lastAt: m.lastAt || null,
    solvedIds,
    solvedByDiff: {
      '易': Number(rawDiff['易']) || 0,
      '中': Number(rawDiff['中']) || 0,
      '難': Number(rawDiff['難']) || 0,
    },
  };
}

function normalizeMasteryMap(rawMastery) {
  if (!rawMastery || typeof rawMastery !== 'object') return {};
  const out = {};
  for (const [k, v] of Object.entries(rawMastery)) {
    out[k] = normalizeMasteryEntry(v);
  }
  return out;
}

class AppStore {
  constructor() {
    this.state = this.load();
    this.listeners = new Set();
    this.checkDailyRollover();
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const def = createDefaultState();
      const mergedUnlocked = Array.from(
        new Set([
          ...(Array.isArray(parsed.profile?.unlockedItems) ? parsed.profile.unlockedItems : def.profile.unlockedItems),
          'real_bichon',
          'expr_none',
          'expr_happy_laugh',
        ])
      );
      return {
        ...def,
        ...parsed,
        profile: {
          ...def.profile,
          ...(parsed.profile || {}),
          avatar: { ...def.profile.avatar, ...(parsed.profile?.avatar || {}) },
          unlockedItems: mergedUnlocked,
        },
        economy: { ...def.economy, ...(parsed.economy || {}) },
        stats: { ...def.stats, ...(parsed.stats || {}) },
        settings: { ...def.settings, ...(parsed.settings || {}) },
        mastery: normalizeMasteryMap(parsed.mastery || {}),
        remediationQueue: parsed.remediationQueue || def.remediationQueue,
        charProgress: parsed.charProgress || {},
        history: Array.isArray(parsed.history) ? parsed.history.slice(0, 40) : [],
        tutorChatLog: Array.isArray(parsed.tutorChatLog) ? parsed.tutorChatLog.slice(0, 30) : [],
        badges: Array.isArray(parsed.badges) ? parsed.badges : def.badges,
      };
    } catch {
      return createDefaultState();
    }
  }

  save() {
    this.state.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (e) {
      // If storage is near quota because of snapshots, trim oldest snapshots
      if (this.state.history.length > 12) {
        this.state.history = this.state.history.slice(0, 12);
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state)); } catch {}
      }
    }
    this.emit();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit() {
    for (const fn of this.listeners) fn(this.state);
  }

  checkDailyRollover() {
    const today = new Date().toISOString().slice(0, 10);
    if (this.state.economy.lastActiveDate !== today) {
      const prev = new Date(this.state.economy.lastActiveDate);
      const cur = new Date(today);
      const diffDays = Math.round((cur - prev) / 86400000);
      this.state.economy.streakDays = diffDays === 1 ? this.state.economy.streakDays + 1 : 1;
      this.state.economy.lastActiveDate = today;
      this.state.economy.dailySolved = 0;
      this.save();
    }
  }

  addCoins(amount, xpGain = 10) {
    this.state.economy.coins += amount;
    this.state.economy.xp += xpGain;
    this.save();
  }

  recordAttempt({ nodeId, correct, subject, prereqIds = [], errorReason = '', questionKey = null, difficulty = '中' }) {
    if (!this.state.mastery[nodeId]) {
      this.state.mastery[nodeId] = {
        attempts: 0,
        correct: 0,
        streak: 0,
        lastAt: null,
        solvedIds: [],
        solvedByDiff: { 易: 0, 中: 0, 難: 0 },
      };
    }
    const m = this.state.mastery[nodeId];
    if (!Array.isArray(m.solvedIds)) m.solvedIds = [];
    if (!m.solvedByDiff || typeof m.solvedByDiff !== 'object') {
      m.solvedByDiff = { 易: 0, 中: 0, 難: 0 };
    }
    const alreadySolved = Boolean(questionKey && m.solvedIds.includes(questionKey));
    m.attempts += 1;
    if (correct) {
      m.correct += 1;
      m.streak += 1;
      if (questionKey && !alreadySolved) {
        m.solvedIds.push(questionKey);
        const d = difficulty === '易' || difficulty === '中' || difficulty === '難' ? difficulty : '中';
        m.solvedByDiff[d] = (m.solvedByDiff[d] || 0) + 1;
      }
    } else {
      m.streak = 0;
    }
    m.lastAt = new Date().toISOString();

    if (subject === 'math') {
      this.state.stats.mathTotal += 1;
      if (correct) {
        this.state.stats.mathCorrect += 1;
        this.state.stats.mathStreak += 1;
        this.state.economy.dailySolved += 1;
      } else {
        this.state.stats.mathStreak = 0;
      }
    } else if (subject === 'chinese_quiz') {
      if (correct) {
        this.state.stats.chineseQuizCorrect += 1;
        this.state.economy.dailySolved += 1;
      }
    } else if (subject === 'science') {
      if (correct) {
        this.state.stats.scienceCorrect = (this.state.stats.scienceCorrect || 0) + 1;
        this.state.economy.dailySolved += 1;
      }
    } else if (subject === 'social') {
      if (correct) {
        this.state.stats.socialCorrect = (this.state.stats.socialCorrect || 0) + 1;
        this.state.economy.dailySolved += 1;
      }
    }

    // 答錯時自動標記 1~3 年級先備節點進入「基礎充電站」
    if (!correct && prereqIds.length > 0) {
      for (const pid of prereqIds) {
        const cur = this.state.remediationQueue[pid] || { count: 0, reason: '', lastTriggered: null };
        cur.count += 1;
        cur.reason = errorReason || '剛才在四年級題目裡遇到小關卡，來充電 3 題就會變超順喔！';
        cur.lastTriggered = new Date().toISOString();
        this.state.remediationQueue[pid] = cur;
      }
    }

    // 如果是在充電站把 1~3 年級先備節點連對 3 題，解除警示並獎勵
    if (correct && this.state.remediationQueue[nodeId] && m.streak >= 3) {
      delete this.state.remediationQueue[nodeId];
      this.state.stats.remediationCompleted += 1;
    }

    this.save();
    return { alreadySolved };
  }

  flagPrerequisite(prereqId, reason) {
    if (!prereqId) return;
    const cur = this.state.remediationQueue[prereqId] || { count: 0, reason: '', lastTriggered: null };
    cur.count += 1;
    cur.reason = reason || cur.reason || 'AI 老師建議先幫這項基本功充充電！';
    cur.lastTriggered = new Date().toISOString();
    this.state.remediationQueue[prereqId] = cur;
    this.save();
  }

  recordCharPractice(char, score) {
    const cur = this.state.charProgress[char] || { count: 0, bestScore: 0, lastPracticed: null };
    cur.count += 1;
    cur.bestScore = Math.max(cur.bestScore, score);
    cur.lastPracticed = new Date().toISOString();
    this.state.charProgress[char] = cur;
    this.state.stats.chineseCharsPracticed += 1;
    if (score >= 88) {
      this.state.stats.chineseStrokePerfects += 1;
    }
    this.state.economy.dailySolved += 1;
    this.save();
  }

  addHistoryEntry(entry) {
    this.state.history.unshift({
      id: `h_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      ...entry,
    });
    if (this.state.history.length > 30) {
      this.state.history = this.state.history.slice(0, 30);
    }
    this.save();
  }

  addTutorChatLog(entry) {
    if (!Array.isArray(this.state.tutorChatLog)) {
      this.state.tutorChatLog = [];
    }
    this.state.tutorChatLog.unshift({
      id: `tc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      ...entry,
    });
    if (this.state.tutorChatLog.length > 30) {
      this.state.tutorChatLog = this.state.tutorChatLog.slice(0, 30);
    }
    this.save();
  }

  clearTutorChatLog() {
    this.state.tutorChatLog = [];
    this.save();
  }

  replaceState(newState) {
    const def = createDefaultState();
    this.state = {
      ...def,
      ...newState,
      profile: { ...def.profile, ...(newState.profile || {}), avatar: { ...def.profile.avatar, ...(newState.profile?.avatar || {}) } },
      economy: { ...def.economy, ...(newState.economy || {}) },
      stats: { ...def.stats, ...(newState.stats || {}) },
      settings: { ...def.settings, ...(newState.settings || {}) },
      mastery: normalizeMasteryMap(newState.mastery || {}),
      remediationQueue: newState.remediationQueue || def.remediationQueue,
      charProgress: newState.charProgress || {},
      history: Array.isArray(newState.history) ? newState.history.slice(0, 40) : [],
      tutorChatLog: Array.isArray(newState.tutorChatLog) ? newState.tutorChatLog.slice(0, 30) : [],
      badges: Array.isArray(newState.badges) ? newState.badges : def.badges,
    };
    this.save();
  }

  resetProgress() {
    const keepSettings = { ...this.state.settings };
    this.state = createDefaultState();
    this.state.settings = keepSettings;
    this.save();
  }
}

export const store = new AppStore();
