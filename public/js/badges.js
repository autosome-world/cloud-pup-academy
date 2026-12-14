// ============================================================================
// 三麗鷗風「壓克力／琺瑯徽章牆」系統
// 把認真用計算紙、練好筆順、回溯 1~3 年級補基礎都變成超有成就感的收集勳章！
// ============================================================================

export const BADGE_CATALOG = [
  {
    id: 'first_step',
    title: '雲朵入學禮',
    desc: '開啟四年級上學期期末大冒險！',
    color: '#8FD0FF',
    emoji: '☁️',
    check: () => true,
  },
  {
    id: 'math_starter',
    title: '算術新星',
    desc: '答對 5 題南一四上數學題。',
    color: '#79C7FF',
    emoji: '⭐',
    check: (s) => s.stats.mathCorrect >= 5,
  },
  {
    id: 'scratchpad_detective',
    title: '計算紙神探',
    desc: '動手寫算式並請 AI 老師檢查 2 次以上。',
    color: '#A5E8CA',
    emoji: '✏️',
    check: (s) => s.stats.mathScratchpadChecks >= 2,
  },
  {
    id: 'math_streak_5',
    title: '五連勝魔法師',
    desc: '數學連續答對 5 題不中斷！',
    color: '#FFE082',
    emoji: '🪄',
    check: (s) => s.stats.mathStreak >= 5,
  },
  {
    id: 'remedy_hero',
    title: '基礎修復師',
    desc: '完成 1 項「1~3 年級基礎充電站」技能補強！',
    color: '#FFB5C8',
    emoji: '⚡',
    check: (s) => s.stats.remediationCompleted >= 1,
  },
  {
    id: 'calligraphy_rookie',
    title: '米字格小達人',
    desc: '在康軒國語生字簿練習 3 個生字。',
    color: '#9ED7FF',
    emoji: '🖌️',
    check: (s) => s.stats.chineseCharsPracticed >= 3,
  },
  {
    id: 'calligraphy_master',
    title: '整齊美字星',
    desc: '練字拿到 2 次 88 分以上高分評價！',
    color: '#FBD27A',
    emoji: '💮',
    check: (s) => s.stats.chineseStrokePerfects >= 2,
  },
  {
    id: 'chinese_quiz_5',
    title: '語文小偵探',
    desc: '答對 5 題康軒國語字音字形測驗。',
    color: '#C9BDFF',
    emoji: '📖',
    check: (s) => s.stats.chineseQuizCorrect >= 5,
  },
  {
    id: 'fashion_lover',
    title: '雲朵穿搭王',
    desc: '解鎖並收藏至少 14 件角色換裝單品。',
    color: '#FFA8C0',
    emoji: '🎀',
    check: (s) => s.profile.unlockedItems.length >= 14,
  },
  {
    id: 'daily_goal',
    title: '今日滿分達成',
    desc: '單日完成 10 題練習或練字目標！',
    color: '#88E3BE',
    emoji: '🌈',
    check: (s) => s.economy.dailySolved >= s.economy.dailyGoal,
  },
];

export function evaluateNewBadges(state) {
  const newlyUnlocked = [];
  for (const badge of BADGE_CATALOG) {
    if (!state.badges.includes(badge.id) && badge.check(state)) {
      state.badges.push(badge.id);
      newlyUnlocked.push(badge);
    }
  }
  return newlyUnlocked;
}

export function renderBadgeSVG(badge, unlocked) {
  const bg = unlocked ? badge.color : '#E2E8F0';
  return `
    <svg class="badge-emblem" viewBox="0 0 84 84" xmlns="http://www.w3.org/2000/svg">
      <!-- 壓克力吊飾頂部小圓環 -->
      <circle cx="42" cy="10" r="5" fill="#FFFDF9" stroke="#594134" stroke-width="2.6"/>
      <!-- 蕾絲波浪外框 -->
      <circle cx="42" cy="46" r="31" fill="${bg}" stroke="#594134" stroke-width="3"/>
      <circle cx="42" cy="46" r="25" fill="#FFFDF9" stroke="#594134" stroke-width="2" stroke-dasharray="4 3"/>
      <text x="42" y="55" text-anchor="middle" font-size="26">${badge.emoji}</text>
      ${unlocked ? '<path d="M64 20 L66 25 L71 27 L66 29 L64 34 L62 29 L57 27 L62 25 Z" fill="#FFE066" stroke="#594134" stroke-width="1.2"/>' : ''}
    </svg>
  `;
}
