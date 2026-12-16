// ============================================================================
// 南一版 四上數學期末考（單元 6~10）＋ 1~3 年級先備知識圖譜與程式化出題器
// 升級對標真實段考題型：新增「易 / 中 / 難」難度分級、比大小零位陷阱、
// 括號等價概念、反向位值、空格推理、圖形規律與多步驟生活素養應用題！
// ============================================================================

const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

export const MATH_UNITS_4A = [
  {
    id: 'M4A_U6',
    unitNum: 6,
    title: '單元 6｜分數',
    short: 'U6 分數',
    topics: '真/假/帶分數互換・比大小・分數數線・平分應用題',
    prereqs: ['G3_DIV_REM', 'G2_MUL_TABLE', 'G3_FRAC_UNIT'],
  },
  {
    id: 'M4A_U7',
    unitNum: 7,
    title: '單元 7｜數量關係',
    short: 'U7 數量關係',
    topics: '數列規律・圖形週期・奇偶數・圖形火柴棒規律',
    prereqs: ['G3_DIV_REM', 'G2_MUL_TABLE', 'G1_ADD_SUB'],
  },
  {
    id: 'M4A_U8',
    unitNum: 8,
    title: '單元 8｜整數四則',
    short: 'U8 整數四則',
    topics: '併式順序・括號等價判斷・多步驟素養應用題',
    prereqs: ['G2_BORROW_SUB', 'G3_MUL_2D', 'G2_MUL_TABLE'],
  },
  {
    id: 'M4A_U9',
    unitNum: 9,
    title: '單元 9｜小數',
    short: 'U9 小數',
    topics: '二位小數加減補零・反向位值・填空格比較・重疊長度',
    prereqs: ['G3_DEC_1D', 'G2_BORROW_SUB', 'G1_ADD_SUB'],
  },
  {
    id: 'M4A_U10',
    unitNum: 10,
    title: '單元 10｜長度',
    short: 'U10 長度',
    topics: '公里/公尺/公分換算・比大小陷阱・複合長度乘除與來回應用',
    prereqs: ['G2_CM_M', 'G2_BORROW_SUB', 'G1_ADD_SUB'],
  },
];

export const PREREQ_NODES = [
  {
    id: 'G1_ADD_SUB',
    gradeLabel: '一年級基本功',
    title: '20 以內進退位心算',
    icon: '🫧',
    helpsWith: '四則運算與小數加減的秒算速度',
    targetUnit: 'M4A_U8',
  },
  {
    id: 'G2_BORROW_SUB',
    gradeLabel: '二年級基本功',
    title: '三位數退位減法',
    icon: '☁️',
    helpsWith: '整數四則、小數減法、長度加減不借錯位',
    targetUnit: 'M4A_U8',
  },
  {
    id: 'G2_MUL_TABLE',
    gradeLabel: '二年級基本功',
    title: '九九乘法閃電站',
    icon: '⭐',
    helpsWith: '假分數與帶分數互換、四則運算速度',
    targetUnit: 'M4A_U6',
  },
  {
    id: 'G2_CM_M',
    gradeLabel: '二年級基本功',
    title: '公尺與公分換算',
    icon: '📏',
    helpsWith: '單元 10 公里、公尺、公分三段換算',
    targetUnit: 'M4A_U10',
  },
  {
    id: 'G3_DIV_REM',
    gradeLabel: '三年級基本功',
    title: '有餘數的除法',
    icon: '🎀',
    helpsWith: '單元 6 假分數換帶分數、單元 7 週期規律找餘數',
    targetUnit: 'M4A_U6',
  },
  {
    id: 'G3_MUL_2D',
    gradeLabel: '三年級基本功',
    title: '二位數 × 一位數直式',
    icon: '🧁',
    helpsWith: '單元 8 先乘除後加減的乘法進位',
    targetUnit: 'M4A_U8',
  },
  {
    id: 'G3_FRAC_UNIT',
    gradeLabel: '三年級基本功',
    title: '同分母分數概念',
    icon: '🍰',
    helpsWith: '理解 1 等於幾個單位分數（例如 1＝5/5）',
    targetUnit: 'M4A_U6',
  },
  {
    id: 'G3_DEC_1D',
    gradeLabel: '三年級基本功',
    title: '一位小數與小數點對齊',
    icon: '💧',
    helpsWith: '單元 9 二位小數直式加減不偏位',
    targetUnit: 'M4A_U9',
  },
];

// ----------------------------------------------------------------------------
// 答案標準化與比對工具
// ----------------------------------------------------------------------------
export function normalizeMathAnswer(raw) {
  return String(raw || '')
    .trim()
    .replace(/　/g, ' ')
    .replace(/，/g, ',')
    .replace(/．|。/g, '.')
    .replace(/／/g, '/')
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

export function checkMathAnswer(question, userRaw) {
  const norm = normalizeMathAnswer(userRaw);
  if (!norm) return false;
  if (question.type === 'choice') {
    return norm === normalizeMathAnswer(question.answer);
  }
  const accepted = [question.answer, ...(question.aliases || [])].map(normalizeMathAnswer);
  if (accepted.includes(norm)) return true;

  if (question.numericAnswer !== undefined) {
    const cleaned = norm.replace(/[^\d.\-]/g, '');
    if (cleaned !== '' && !Number.isNaN(Number(cleaned))) {
      return Math.abs(Number(cleaned) - question.numericAnswer) < 1e-6;
    }
  }
  return false;
}

function pickByDiff(difficulty, map) {
  if (difficulty && difficulty !== 'ALL' && map[difficulty]?.length) {
    return pick(map[difficulty]);
  }
  const all = [...(map['易'] || []), ...(map['中'] || []), ...(map['難'] || [])];
  return pick(all);
}

// ----------------------------------------------------------------------------
// 南一四上 單元 6~10 出題生成器（含 易 / 中 / 難 與真實段考陷阱題）
// ----------------------------------------------------------------------------
function genU6Fraction(difficulty = 'ALL') {
  const variant = pickByDiff(difficulty, {
    '易': ['classify', 'mixedToImproper'],
    '中': ['improperToMixed', 'compareMixedImproper', 'numberLine', 'wholeImproperAndUnitCount'],
    '難': ['missingNumTrap', 'sharingWordProblem', 'numberLineMove'],
  });

  if (variant === 'wholeImproperAndUnitCount') {
    if (Math.random() > 0.45) {
      const whole = randInt(2, 6);
      const den = pick([5, 6, 7, 8, 9, 10]);
      const num = randInt(1, den - 1);
      const ans = whole * den + num;
      return {
        nodeId: 'M4A_U6',
        unitTitle: '單元 6｜分數',
        difficulty: '中',
        qType: '單位分數逆向計數',
        prereqIds: ['G3_FRAC_UNIT', 'G2_MUL_TABLE'],
        type: 'input',
        prompt: `「${whole}又${num}/${den}」是由幾個「1/${den}」合起來的？（請輸入整數）`,
        exprHtml: `${whole}<span class="fraction-inline"><span class="num">${num}</span><span class="den">${den}</span></span> ＝（ ？）個 <span class="fraction-inline"><span class="num">1</span><span class="den">${den}</span></span>`,
        plainQuestion: `${whole}又${num}/${den} 是幾個 1/${den}？`,
        placeholder: '輸入幾個',
        answer: String(ans),
        aliases: [`${ans}個`],
        numericAnswer: ans,
        hint: `每 1 個完整的「1」有 ${den} 個「1/${den}」。先算整數 ${whole} ＝ ${whole} × ${den} ＝ ${whole * den} 個，再加上多出來的 ${num} 個！`,
        solution: `${whole}又${num}/${den} ＝ ${whole * den + num}/${den}，所以一共是 ${whole} × ${den} ＋ ${num} ＝ ${ans} 個 1/${den}。`,
        errorTip: '先把帶分數換成假分數，分子就是「幾個單位分數」的答案！',
      };
    }
    const k = randInt(3, 8);
    const d = pick([4, 5, 6, 7, 8, 9]);
    const exactNum = k * d;
    const correctChoice = `${exactNum}/${d}`;
    const choices = [
      correctChoice,
      `${exactNum + 1}/${d}`,
      `${exactNum - 1}/${d}`,
      `${d}/${exactNum}`,
    ].sort(() => Math.random() - 0.5);
    return {
      nodeId: 'M4A_U6',
      unitTitle: '單元 6｜分數',
      difficulty: '中',
      qType: '假分數與整數互換',
      prereqIds: ['G3_FRAC_UNIT', 'G2_MUL_TABLE'],
      type: 'choice',
      prompt: `段考高頻題：下面哪一個假分數剛好等於整數「${k}」？`,
      exprHtml: `？ ＝ 整數 ${k}`,
      plainQuestion: `下面哪一個假分數等於整數 ${k}？`,
      choices,
      answer: correctChoice,
      hint: `把「分子 ÷ 分母」，看看哪一個算出來商剛好是 ${k} 而且沒有餘數！`,
      solution: `${exactNum} ÷ ${d} ＝ ${k}，所以 ${correctChoice} ＝ ${k}！（其餘都有餘數或小於 1）。`,
      errorTip: `假分數能不能變成整數，只要檢查「分子能不能被分母整除」就好，如 45/9 ＝ 5！`,
    };
  }

  if (variant === 'numberLineMove') {
    const den = pick([4, 5, 6, 8, 10]);
    const startOffset = randInt(0, den - 1);
    const startTicks = den + startOffset;
    const startW = Math.floor(startTicks / den);
    const startR = startTicks % den;
    const startLabel = startR === 0 ? String(startW) : `${startW}又${startR}/${den}`;
    const rightSteps = randInt(4, 7);
    const leftSteps = randInt(1, rightSteps - 1);
    const endTicks = startTicks + rightSteps - leftSteps;
    const endW = Math.floor(endTicks / den);
    const endR = endTicks % den;
    const ansStr = endR === 0 ? String(endW) : `${endW}又${endR}/${den}`;
    const aliases = [`${endTicks}/${den}`];
    if (endR > 0) aliases.push(`${endW} ${endR}/${den}`);
    return {
      nodeId: 'M4A_U6',
      unitTitle: '單元 6｜分數',
      difficulty: '難',
      qType: '分數數線移動題',
      prereqIds: ['G3_FRAC_UNIT', 'G1_ADD_SUB'],
      type: 'input',
      prompt: `在一條「把每 1 大格平分成 ${den} 小格」的數線上（1 小格代表 1/${den}），小雲朵先從「${startLabel}」向右走 ${rightSteps} 小格，接著再向左退回 ${leftSteps} 小格。請問最後會停在哪一個分數？（用帶分數或假分數回答）`,
      exprHtml: `起點 ${startLabel} → 右移 ${rightSteps} 格 → 左退 ${leftSteps} 格 ＝ ？`,
      plainQuestion: `1小格是1/${den}，從${startLabel}右移${rightSteps}格再左退${leftSteps}格停在哪裡？`,
      placeholder: endR === 0 ? '輸入數字或分數' : `例：${endW}又${endR}/${den} 或 ${endTicks}/${den}`,
      answer: ansStr,
      aliases,
      hint: `先把起點「${startLabel}」想成在第 ${startTicks} 小格（${startTicks}/${den}），向右加 ${rightSteps} 格、向左減 ${leftSteps} 格！`,
      solution: `起點是第 ${startTicks} 格，${startTicks} ＋ ${rightSteps} － ${leftSteps} ＝ 第 ${endTicks} 格 ＝ ${endTicks}/${den}${endR === 0 ? ` ＝ ${endW}` : ` ＝ ${ansStr}`}。`,
      errorTip: '數線往右變大（＋格數）、往左變小（－格數），先通通換算成「幾小格」再移動最不會錯！',
    };
  }

  if (variant === 'classify') {
    const kind = pick(['真分數', '假分數', '帶分數']);
    const den = pick([4, 5, 6, 7, 8]);
    let exprHtml = '';
    let plain = '';
    if (kind === '真分數') {
      const n = randInt(1, den - 1);
      exprHtml = `<span class="fraction-inline"><span class="num">${n}</span><span class="den">${den}</span></span>`;
      plain = `${n}/${den}`;
    } else if (kind === '假分數') {
      // 刻意常出 n === den（如 6/6）考假分數定義陷阱！
      const n = Math.random() > 0.5 ? den : randInt(den + 1, den * 2 + 2);
      exprHtml = `<span class="fraction-inline"><span class="num">${n}</span><span class="den">${den}</span></span>`;
      plain = `${n}/${den}`;
    } else {
      const w = randInt(1, 4);
      const n = randInt(1, den - 1);
      exprHtml = `${w}<span class="fraction-inline"><span class="num">${n}</span><span class="den">${den}</span></span>`;
      plain = `${w}又${n}/${den}`;
    }
    return {
      nodeId: 'M4A_U6',
      unitTitle: '單元 6｜分數',
      difficulty: '易',
      qType: '概念判斷',
      prereqIds: ['G3_FRAC_UNIT'],
      type: 'choice',
      prompt: '觀察下面這個分數，請問它是哪一種分數呢？',
      exprHtml,
      plainQuestion: `判斷 ${plain} 是真分數、假分數還是帶分數`,
      choices: ['真分數', '假分數', '帶分數', '無法判斷'],
      answer: kind,
      hint: '分子小於分母是真分數；分子大於或「等於」分母都是假分數；整數加真分數是帶分數！',
      solution: `${plain} 屬於「${kind}」。注意：像 ${den}/${den} 這種分子等於分母的也是假分數喔！`,
      errorTip: '特別注意：分子「等於」分母也是假分數喔！',
    };
  }

  if (variant === 'mixedToImproper') {
    const den = pick([3, 4, 5, 6, 7, 8]);
    const whole = randInt(2, 5);
    const rem = randInt(1, den - 1);
    const num = whole * den + rem;
    return {
      nodeId: 'M4A_U6',
      unitTitle: '單元 6｜分數',
      difficulty: '易',
      qType: '基礎互換',
      prereqIds: ['G2_MUL_TABLE', 'G3_FRAC_UNIT'],
      type: 'input',
      prompt: '請把下面的「帶分數」化成「假分數」：',
      exprHtml: `${whole}<span class="fraction-inline"><span class="num">${rem}</span><span class="den">${den}</span></span> ＝ ？`,
      plainQuestion: `把帶分數 ${whole}又${rem}/${den} 化成假分數`,
      placeholder: '例：11/4',
      answer: `${num}/${den}`,
      aliases: [`${den}分之${num}`],
      hint: `整數 ${whole} 等於 ${whole} × ${den} 個 1/${den}，再加上原本的分子 ${rem}！`,
      solution: `(${whole} × ${den} ＋ ${rem}) / ${den} ＝ ${num}/${den}。`,
      errorTip: '帶分數換假分數要用「整數 × 分母 ＋ 分子」喔！',
    };
  }

  if (variant === 'improperToMixed') {
    const den = pick([3, 4, 5, 6, 7, 8, 9]);
    const whole = randInt(2, 7);
    const rem = randInt(1, den - 1);
    const num = whole * den + rem;
    return {
      nodeId: 'M4A_U6',
      unitTitle: '單元 6｜分數',
      difficulty: '中',
      qType: '直式互換',
      prereqIds: ['G3_DIV_REM', 'G2_MUL_TABLE'],
      type: 'input',
      prompt: '請把下面的「假分數」化成「帶分數」，可以先在右邊計算紙寫直式除法喔！',
      exprHtml: `<span class="fraction-inline"><span class="num">${num}</span><span class="den">${den}</span></span> ＝ ？`,
      plainQuestion: `把假分數 ${num}/${den} 化成帶分數`,
      placeholder: '例：3又2/5（或 3 2/5）',
      answer: `${whole}又${rem}/${den}`,
      aliases: [`${whole} ${rem}/${den}`, `${whole}又${rem}分之${den}`],
      hint: `用分子 ${num} 除以分母 ${den}：商是整數部分，餘數留在分子，分母還是 ${den}！`,
      solution: `${num} ÷ ${den} ＝ ${whole} … ${rem}，所以 ${num}/${den} ＝ ${whole}又${rem}/${den}。`,
      errorTip: '假分數換帶分數時需要用到「有餘數的除法」喔！',
    };
  }

  if (variant === 'compareMixedImproper') {
    const den = pick([4, 5, 6, 8]);
    const whole = randInt(2, 5);
    const rem = randInt(1, den - 1);
    const leftVal = whole * den + rem;
    const delta = pick([-2, -1, 0, 1, 2]);
    const rightNum = Math.max(den + 1, leftVal + delta);
    const ans = leftVal > rightNum ? '>' : leftVal < rightNum ? '<' : '=';
    return {
      nodeId: 'M4A_U6',
      unitTitle: '單元 6｜分數',
      difficulty: '中',
      qType: '比大小',
      prereqIds: ['G2_MUL_TABLE', 'G3_DIV_REM'],
      type: 'choice',
      prompt: '段考必考比大小！先通通換成假分數（或帶分數），再填入 ＞、＜ 或 ＝：',
      exprHtml: `${whole}<span class="fraction-inline"><span class="num">${rem}</span><span class="den">${den}</span></span> ○ <span class="fraction-inline"><span class="num">${rightNum}</span><span class="den">${den}</span></span>`,
      plainQuestion: `比較 ${whole}又${rem}/${den} 與 ${rightNum}/${den} 的大小`,
      choices: ['>', '<', '='],
      answer: ans,
      hint: `先把左邊 ${whole}又${rem}/${den} 換成假分數：${whole} × ${den} ＋ ${rem} ＝ ${leftVal}，再和右邊分子 ${rightNum} 比大小！`,
      solution: `${whole}又${rem}/${den} ＝ ${leftVal}/${den}，和 ${rightNum}/${den} 比較分子，答案是「${ans}」。`,
      errorTip: '比較帶分數和假分數時，統一換成同一種形式最不容易看錯！',
    };
  }

  if (variant === 'numberLine') {
    const den = pick([4, 5, 6]);
    const whole = randInt(1, 3);
    const rem = randInt(1, den - 1);
    const totalTicks = whole * den + rem;
    return {
      nodeId: 'M4A_U6',
      unitTitle: '單元 6｜分數',
      difficulty: '中',
      qType: '分數數線',
      prereqIds: ['G3_FRAC_UNIT', 'G3_DIV_REM'],
      type: 'input',
      prompt: `在分數數線上，每 1 個單位平分成 ${den} 等分。從 0 往右數第 ${totalTicks} 格的位置，用「帶分數」怎麼表示？`,
      exprHtml: `0 ── (每大格分 ${den} 小格) ──▶ 第 ${totalTicks} 小格 ＝ ？`,
      plainQuestion: `數線每1單位分${den}等分，第${totalTicks}格用帶分數表示`,
      placeholder: '例：2又1/4',
      answer: `${whole}又${rem}/${den}`,
      aliases: [`${whole} ${rem}/${den}`],
      hint: `每 ${den} 小格就是 1，想想看 ${totalTicks} 裡面有幾個 ${den}、剩下幾小格？`,
      solution: `${totalTicks} ÷ ${den} ＝ ${whole} … ${rem}，所以是 ${whole}又${rem}/${den}。`,
      errorTip: '數線每一大格代表 1，要先算經過了幾個完整的 1！',
    };
  }

  if (variant === 'missingNumTrap') {
    const den = pick([5, 6, 7, 8, 9]);
    const whole = randInt(2, 6);
    const rem = randInt(1, den - 1);
    const num = whole * den + rem;
    return {
      nodeId: 'M4A_U6',
      unitTitle: '單元 6｜分數',
      difficulty: '難',
      qType: '逆推空格題',
      prereqIds: ['G3_DIV_REM', 'G2_MUL_TABLE'],
      type: 'input',
      prompt: `動腦逆推！如果「${whole}又□/${den} ＝ ${num}/${den}」，請問 □ 裡應該填入什麼數字？`,
      exprHtml: `${whole}<span class="fraction-inline"><span class="num">□</span><span class="den">${den}</span></span> ＝ <span class="fraction-inline"><span class="num">${num}</span><span class="den">${den}</span></span>，□ ＝ ？`,
      plainQuestion: `${whole}又□/${den} = ${num}/${den}，求 □`,
      placeholder: '輸入數字',
      answer: String(rem),
      numericAnswer: rem,
      hint: `先算整數 ${whole} 等於 ${whole * den}/${den}，看看還差多少才到 ${num}/${den}！`,
      solution: `${whole} ＝ ${whole * den}/${den}，${num} － ${whole * den} ＝ ${rem}，所以 □ ＝ ${rem}。`,
      errorTip: '逆推空格題先把已知整數換成假分數再相減，就能秒解！',
    };
  }

  // sharingWordProblem (難)
  const den = pick([4, 6, 8]);
  const boxes = randInt(3, 5);
  const eaten = randInt(den + 1, boxes * den - 3);
  const leftTotal = boxes * den - eaten;
  const leftW = Math.floor(leftTotal / den);
  const leftR = leftTotal % den;
  const ansStr = leftR === 0 ? `${leftW}` : leftW === 0 ? `${leftR}/${den}` : `${leftW}又${leftR}/${den}`;
  const aliases = [`${leftTotal}/${den}`];
  if (leftW > 0 && leftR > 0) aliases.push(`${leftW} ${leftR}/${den}`);
  return {
    nodeId: 'M4A_U6',
    unitTitle: '單元 6｜分數',
    difficulty: '難',
    qType: '素養應用題',
    prereqIds: ['G3_FRAC_UNIT', 'G3_DIV_REM', 'G2_BORROW_SUB'],
    type: 'input',
    prompt: `同樂會買了 ${boxes} 盒大披薩，每盒平分成 ${den} 片。大家一共吃掉了 ${eaten} 片，請問還剩下「幾盒」披薩？（請用帶分數或假分數回答）`,
    exprHtml: `${boxes} 盒（每盒 ${den} 片）－ 吃掉 ${eaten} 片 ＝ 剩幾盒？`,
    plainQuestion: `${boxes}盒披薩每盒${den}片，吃掉${eaten}片，剩幾盒？`,
    placeholder: '例：2又3/8 或 19/8',
    answer: ansStr,
    aliases,
    hint: `先算出原本總共有 ${boxes} × ${den} ＝ ${boxes * den} 片，減掉吃掉的 ${eaten} 片，再除以每盒 ${den} 片！`,
    solution: `共 ${boxes * den} 片，剩 ${boxes * den} － ${eaten} ＝ ${leftTotal} 片 ＝ ${leftTotal}/${den} 盒 ＝ ${ansStr} 盒。`,
    errorTip: '兩步驟分數應用題：先統一換成「片數」相減，最後再換回「幾盒」！',
  };
}

function genU7Pattern(difficulty = 'ALL') {
  const variant = pickByDiff(difficulty, {
    '易': ['arithmetic', 'parity'],
    '中': ['cycle', 'increasingDiff', 'concreteParityTrap'],
    '難': ['matchstickSquares', 'cycleCountSpecific', 'tableSeatCalendarPattern'],
  });

  if (variant === 'concreteParityTrap') {
    const askOdd = Math.random() > 0.5;
    const odd = (min, max) => randInt(min, max) * 2 + 1;
    const even = (min, max) => randInt(min, max) * 2;
    let targetLabel;
    let correctExpr;
    let choices;
    let solutionText;
    if (askOdd) {
      targetLabel = '奇數';
      const o1 = odd(60, 145);
      const o2 = odd(55, 135);
      correctExpr = `${o1} × ${o2}`;
      const d1 = `${odd(210, 460)} － ${odd(60, 180)}`;
      const d2 = `${even(60, 145)} × ${odd(55, 135)}`;
      const d3 = `${even(110, 320)} ＋ ${even(110, 320)}`;
      choices = [correctExpr, d1, d2, d3].sort(() => Math.random() - 0.5);
      solutionText = `「奇數 × 奇數 ＝ 奇數」！只要看個位數 ${o1 % 10} × ${o2 % 10} 是奇數就知道結果是奇數；其餘「奇－奇＝偶」「偶×奇＝偶」「偶＋偶＝偶」全都是偶數。`;
    } else {
      targetLabel = '偶數';
      const ob = odd(220, 460);
      const os = odd(60, 175);
      correctExpr = `${ob} － ${os}`;
      const d1 = `${odd(60, 145)} × ${odd(55, 135)}`;
      const d2 = `${even(110, 320)} ＋ ${odd(60, 145)}`;
      const d3 = `${odd(210, 460)} － ${even(60, 175)}`;
      choices = [correctExpr, d1, d2, d3].sort(() => Math.random() - 0.5);
      solutionText = `「奇數 － 奇數 ＝ 偶數」！個位數 ${ob % 10} 與 ${os % 10} 都是奇數，相減一定是偶數；其餘「奇×奇」「偶＋奇」「奇－偶」答案都是奇數。`;
    }
    return {
      nodeId: 'M4A_U7',
      unitTitle: '單元 7｜數量關係',
      difficulty: '中',
      qType: '多位數奇偶推理',
      prereqIds: ['G1_ADD_SUB', 'G2_MUL_TABLE'],
      type: 'choice',
      prompt: `不用實際乘開或減完，觀察算式的奇偶性質：請問下面哪一個算式的答案是「${targetLabel}」？`,
      exprHtml: `找出答案是「${targetLabel}」的算式`,
      plainQuestion: `下列哪一個算式的答案是${targetLabel}？`,
      choices,
      answer: correctExpr,
      hint: '記住奇偶口訣：「奇＋奇＝偶、奇－奇＝偶」「奇＋偶＝奇」「偶乘任何整數都是偶、只有奇×奇＝奇」！',
      solution: solutionText,
      errorTip: '考卷出現大數字別硬算！直接用「個位數字奇偶規律」就能秒殺！',
    };
  }

  if (variant === 'tableSeatCalendarPattern') {
    if (Math.random() > 0.5) {
      const fullRows = randInt(5, 14);
      const rem = pick([1, 2]);
      const seat = fullRows * 3 + rem;
      const ansRow = fullRows + 1;
      return {
        nodeId: 'M4A_U7',
        unitTitle: '單元 7｜數量關係',
        difficulty: '難',
        qType: '座位排列與餘數陷阱',
        prereqIds: ['G3_DIV_REM'],
        type: 'input',
        prompt: `觀光小巴士的座位「每排有 3 個座位」（1～3 號第 1 排、4～6 號第 2 排、7～9 號第 3 排…依此類推）。請問「${seat} 號」是坐在第幾排？`,
        exprHtml: `每排 3 號 → 「${seat} 號」＝ 第（ ？）排`,
        plainQuestion: `每排3個座位，${seat}號坐在第幾排？`,
        placeholder: '輸入排數（如 9）',
        answer: String(ansRow),
        aliases: [`第${ansRow}排`],
        numericAnswer: ansRow,
        hint: `先用 ${seat} ÷ 3 ＝ ${fullRows} … 餘 ${rem}。前面已經坐滿了 ${fullRows} 排，多出來的 ${rem} 個位子要排到下一排，也就是第幾排呢？`,
        solution: `${seat} ÷ 3 ＝ ${fullRows} … ${rem}，坐滿 ${fullRows} 排後還多出 ${rem} 號，所以坐在第 ${fullRows} ＋ 1 ＝ ${ansRow} 排！`,
        errorTip: `有餘數時別直接寫商 ${fullRows} 排！剩下的號數已經進到第 ${ansRow} 排了！`,
      };
    }
    const topDay = randInt(2, 14);
    const d2 = topDay + 7;
    const d3 = topDay + 14;
    const sum = topDay + d2 + d3;
    return {
      nodeId: 'M4A_U7',
      unitTitle: '單元 7｜數量關係',
      difficulty: '難',
      qType: '月曆直行規律',
      prereqIds: ['G1_ADD_SUB', 'G2_MUL_TABLE'],
      type: 'input',
      prompt: `翻開月曆觀察同一個直行的星期六：因為每星期有 7 天，往下每多一排日期就會多 7。這個月前三個星期六當中，第一個星期六是 ${topDay} 號，請問這三個星期六的日期「總和」是多少？`,
      exprHtml: `${topDay} 號 ＋（第二個星期六）＋（第三個星期六）＝ ？`,
      plainQuestion: `第一個星期六是${topDay}號，同月連續三個星期六日期總和是多少？`,
      placeholder: '輸入三個日期的和',
      answer: String(sum),
      numericAnswer: sum,
      hint: `往下排每次加 7！第二個星期六是 ${topDay} ＋ 7 ＝ ${d2} 號，第三個星期六是 ${d2} ＋ 7 ＝ ${d3} 號，全部加起來（也可以想成中間那個 ${d2} × 3）！`,
      solution: `三個星期六依序是 ${topDay}、${d2}、${d3} 號；總和＝${topDay}＋${d2}＋${d3}＝${sum}。`,
      errorTip: '月曆正上下格差 7，先寫出三個日期再加總就不容易錯！',
    };
  }

  if (variant === 'arithmetic') {
    const start = randInt(4, 25);
    const step = randInt(3, 9);
    const isUp = Math.random() > 0.35;
    const seq = [0, 1, 2, 3, 4].map((i) => (isUp ? start + step * i : start + step * (5 - i)));
    const nextVal = isUp ? start + step * 5 : start;
    return {
      nodeId: 'M4A_U7',
      unitTitle: '單元 7｜數量關係',
      difficulty: '易',
      qType: '數列規律',
      prereqIds: ['G1_ADD_SUB', 'G2_BORROW_SUB'],
      type: 'input',
      prompt: '觀察數列的規律，算出下一個數字是多少？',
      exprHtml: `${seq.join(' , ')} , （ ？）`,
      plainQuestion: `找數列規律：${seq.join(', ')}, ?`,
      placeholder: '輸入數字',
      answer: String(nextVal),
      numericAnswer: nextVal,
      hint: `先算相鄰兩個數字相差多少（例如 ${seq[1]} 和 ${seq[0]} 差 ${step}）！`,
      solution: `這組數列每次都${isUp ? '加' : '減'} ${step}，所以 ${seq[4]} ${isUp ? '＋' : '－'} ${step} ＝ ${nextVal}。`,
      errorTip: '可以在計算紙上把相鄰兩數的差寫在上面喔！',
    };
  }

  if (variant === 'parity') {
    const aType = pick(['奇數', '偶數']);
    const bType = pick(['奇數', '偶數']);
    const op = pick(['＋', '×']);
    const ans = op === '＋' ? (aType === bType ? '偶數' : '奇數') : (aType === '奇數' && bType === '奇數' ? '奇數' : '偶數');
    const exA = aType === '奇數' ? 3 : 4;
    const exB = bType === '奇數' ? 5 : 2;
    return {
      nodeId: 'M4A_U7',
      unitTitle: '單元 7｜數量關係',
      difficulty: '易',
      qType: '奇偶規律',
      prereqIds: ['G1_ADD_SUB', 'G2_MUL_TABLE'],
      type: 'choice',
      prompt: `想一想奇偶數的規律：一個「${aType}」${op === '＋' ? '加上' : '乘以'}一個「${bType}」，結果一定是奇數還是偶數？`,
      exprHtml: `${aType} ${op} ${bType} ＝ ？`,
      plainQuestion: `${aType} ${op} ${bType} 是奇數還是偶數？`,
      choices: ['奇數', '偶數'],
      answer: ans,
      hint: `忘了規則沒關係！在計算紙上隨便代兩個小數字試試看，例如 ${exA} ${op} ${exB}！`,
      solution: `用例子檢查：${exA} ${op} ${exB} ＝ ${op === '＋' ? exA + exB : exA * exB}，是${ans}，所以結果一定是「${ans}」。`,
      errorTip: '遇到奇偶數題目，代 2（偶數）或 3（奇數）試算超準的！',
    };
  }

  if (variant === 'cycle') {
    const items = ['藍雲', '粉花', '黃星', '綠葉'];
    const period = pick([3, 4]);
    const pat = items.slice(0, period);
    // 刻意常出整除陷阱 (pos % period === 0)
    const pos = Math.random() > 0.5 ? period * randInt(6, 11) : randInt(19, 45);
    const rem = pos % period;
    const ans = pat[rem === 0 ? period - 1 : rem - 1];
    return {
      nodeId: 'M4A_U7',
      unitTitle: '單元 7｜數量關係',
      difficulty: '中',
      qType: '週期餘數',
      prereqIds: ['G3_DIV_REM', 'G2_MUL_TABLE'],
      type: 'choice',
      prompt: `校慶走廊掛彩旗，依照「${pat.join('、')}、${pat.join('、')}…」的順序重複排列，請問第 ${pos} 面是什麼圖案？`,
      exprHtml: `${pat.join(' → ')} （每 ${period} 個一循環）`,
      plainQuestion: `按 ${pat.join('、')} 重複排列，第 ${pos} 個是什麼？`,
      choices: pat,
      answer: ans,
      hint: `每 ${period} 個為一組，用 ${pos} ÷ ${period} 看餘數！陷阱提醒：如果餘數是 0（整除），就是每組的「最後一個」喔！`,
      solution: `${pos} ÷ ${period} ＝ ${Math.floor(pos / period)} … ${rem}，對應第 ${rem === 0 ? period : rem} 個圖案「${ans}」。`,
      errorTip: '週期規律要用到「有餘數的除法」，餘數 0 代表剛好排到每組最後一個！',
    };
  }

  if (variant === 'increasingDiff') {
    const start = randInt(2, 8);
    const seq = [start];
    for (let d = 2; d <= 5; d++) seq.push(seq[seq.length - 1] + d);
    const ans = seq[seq.length - 1] + 6;
    return {
      nodeId: 'M4A_U7',
      unitTitle: '單元 7｜數量關係',
      difficulty: '中',
      qType: '進階數列',
      prereqIds: ['G1_ADD_SUB'],
      type: 'input',
      prompt: '這組數列每次增加的數字「都不一樣」，請找出隱藏的規律並算出下一個數：',
      exprHtml: `${seq.join(' , ')} , （ ？）`,
      plainQuestion: `進階數列規律：${seq.join(', ')}, ?`,
      placeholder: '輸入數字',
      answer: String(ans),
      numericAnswer: ans,
      hint: '把相鄰兩數的差寫出來看看：+2、+3、+4、+5，下一個應該加多少呢？',
      solution: `每次增加量依序為 +2, +3, +4, +5，接下來要 +6，所以 ${seq[4]} ＋ 6 ＝ ${ans}。`,
      errorTip: '數列差值不是固定時，把差值寫成第二排就能看出規律！',
    };
  }

  if (variant === 'matchstickSquares') {
    const n = randInt(6, 12);
    const sticks = 1 + 3 * n;
    return {
      nodeId: 'M4A_U7',
      unitTitle: '單元 7｜數量關係',
      difficulty: '難',
      qType: '圖形規律應用',
      prereqIds: ['G2_MUL_TABLE', 'G1_ADD_SUB'],
      type: 'input',
      prompt: `用棉花棒排相連的正方形：排 1 個正方形要 4 根，排 2 個要 7 根，排 3 個要 10 根。照這樣規律排 ${n} 個相連的正方形，一共需要幾根棉花棒？`,
      exprHtml: `1個→4根，2個→7根，3個→10根 … ${n}個→（ ？）根`,
      plainQuestion: `排相連正方形：1個4根、2個7根、3個10根，排${n}個要幾根？`,
      placeholder: '輸入根數',
      answer: String(sticks),
      numericAnswer: sticks,
      hint: `每多排 1 個正方形只會多用 3 根（因為共用 1 條邊）！可以想成「第 1 根起點 ＋ ${n} × 3」或「4 ＋ (${n}－1) × 3」。`,
      solution: `每增加 1 個多 3 根：4 ＋ (${n} － 1) × 3 ＝ 4 ＋ ${(n - 1) * 3} ＝ ${sticks}（根）。`,
      errorTip: '圖形規律題一定要觀察「每多一個圖形，增加幾根」，不要直接乘以 4！',
    };
  }

  // cycleCountSpecific (難)：問 1~N 裡面某種顏色共有幾個
  const period = 4;
  const groups = randInt(5, 9);
  const extra = randInt(1, 3);
  const total = groups * period + extra;
  const targetIdx = randInt(1, 3); // 1=紅, 2=黃, 3=藍
  const colors = ['紅珠', '黃珠', '藍珠', '白珠'];
  const targetColor = colors[targetIdx - 1];
  const ans = groups + (extra >= targetIdx ? 1 : 0);
  return {
    nodeId: 'M4A_U7',
    unitTitle: '單元 7｜數量關係',
    difficulty: '難',
    qType: '週期計數題',
    prereqIds: ['G3_DIV_REM', 'G1_ADD_SUB'],
    type: 'input',
    prompt: `串珠手鍊依照「紅珠、黃珠、藍珠、白珠」的順序重複串，一共串了 ${total} 顆珠子。請問這條手鍊上總共有幾顆「${targetColor}」？`,
    exprHtml: `每 4 顆一組，共 ${total} 顆 → 「${targetColor}」有幾顆？`,
    plainQuestion: `紅黃藍白重複串共${total}顆，有幾顆${targetColor}？`,
    placeholder: '輸入顆數',
    answer: String(ans),
    numericAnswer: ans,
    hint: `先用 ${total} ÷ 4 ＝ ${groups} 組…餘 ${extra} 顆。每組有 1 顆${targetColor}，再看看剩下的 ${extra} 顆（依序是 ${colors.slice(0, extra).join('、')}）裡有沒有${targetColor}！`,
    solution: `${total} ÷ 4 ＝ ${groups} … ${extra}，餘下的 ${extra} 顆是「${colors.slice(0, extra).join('、')}」，${extra >= targetIdx ? '包含' : '不包含'}${targetColor}，所以共有 ${ans} 顆。`,
    errorTip: '記得檢查「餘數」那幾顆裡有沒有包含題目問的顏色喔！',
  };
}

function genU8FourOps(difficulty = 'ALL') {
  const variant = pickByDiff(difficulty, {
    '易': ['parens', 'mulFirst'],
    '中': ['divFirst', 'wordProblem', 'leftToRightAndSaveExpr'],
    '難': ['equivConcept', 'twoItemWordProblem', 'parenDropAndDivEquiv'],
  });

  if (variant === 'leftToRightAndSaveExpr') {
    if (Math.random() > 0.45) {
      if (Math.random() > 0.5) {
        const q = randInt(4, 12);
        const d = randInt(2, 6);
        const k = q * d;
        const m = randInt(2, 5);
        const ans = q * m;
        return {
          nodeId: 'M4A_U8',
          unitTitle: '單元 8｜整數四則',
          difficulty: '中',
          qType: '由左而右規則陷阱',
          prereqIds: ['G2_MUL_TABLE', 'G3_DIV_REM'],
          type: 'input',
          prompt: '當算式只有「乘法和除法」且沒有括號時，記得運算順序要由哪邊開始算？算出答案：',
          exprHtml: `${k} ÷ ${d} × ${m} ＝ ？`,
          plainQuestion: `${k} ÷ ${d} × ${m}`,
          placeholder: '輸入答案',
          answer: String(ans),
          numericAnswer: ans,
          hint: `「乘除同等級，由左而右算」！先算 ${k} ÷ ${d} ＝ ${q}，再乘以 ${m}！（千萬不能先算 ${d} × ${m} 喔！）`,
          solution: `${k} ÷ ${d} × ${m} ＝ ${q} × ${m} ＝ ${ans}。`,
          errorTip: '超常跳進去的陷阱！只有乘和除時必須由左而右算，不能隨便先算後面的乘法！',
        };
      }
      const a = randInt(125, 260);
      const b = randInt(28, 68);
      const c = randInt(19, 58);
      const ans = a - b + c;
      return {
        nodeId: 'M4A_U8',
        unitTitle: '單元 8｜整數四則',
        difficulty: '中',
        qType: '由左而右加減順序',
        prereqIds: ['G2_BORROW_SUB', 'G1_ADD_SUB'],
        type: 'input',
        prompt: '當算式只有「加法和減法」且沒有括號時，請依正確順序算出答案：',
        exprHtml: `${a} － ${b} ＋ ${c} ＝ ？`,
        plainQuestion: `${a} - ${b} + ${c}`,
        placeholder: '輸入答案',
        answer: String(ans),
        numericAnswer: ans,
        hint: `「加減同等級，由左而右算」！先算 ${a} － ${b} ＝ ${a - b}，再加上 ${c}！`,
        solution: `${a} － ${b} ＋ ${c} ＝ ${a - b} ＋ ${c} ＝ ${ans}。`,
        errorTip: '加減同級沒有括號時，不能先算後面的加法喔！',
      };
    }
    const p2 = randInt(18, 36);
    const saveEach = randInt(4, 12);
    const p1 = p2 + saveEach;
    const cnt = randInt(4, 9);
    const ans = saveEach * cnt;
    return {
      nodeId: 'M4A_U8',
      unitTitle: '單元 8｜整數四則',
      difficulty: '中',
      qType: '省錢併式應用題',
      prereqIds: ['G2_MUL_TABLE', 'G2_BORROW_SUB'],
      type: 'input',
      prompt: `筆記本原價每本 ${p1} 元，週年慶特價每本賣 ${p2} 元。小雲朵買了 ${cnt} 本，一共比原價省下多少元？`,
      exprHtml: `（${p1} － ${p2}）× ${cnt} ＝ ？元`,
      plainQuestion: `筆記本原價${p1}元特價${p2}元，買${cnt}本共省多少元？`,
      placeholder: '輸入省下的金額',
      answer: String(ans),
      numericAnswer: ans,
      hint: `方法一（先算一本省多少）：（${p1} － ${p2}）＝ ${saveEach} 元，再乘以 ${cnt} 本！`,
      solution: `(${p1} － ${p2}) × ${cnt} ＝ ${saveEach} × ${cnt} ＝ ${ans} 元。`,
      errorTip: '先算差價記得加括號，才會是總共省下的錢！',
    };
  }

  if (variant === 'parenDropAndDivEquiv') {
    if (Math.random() > 0.45) {
      const a = randInt(15, 42);
      const c = randInt(2, 6);
      const q = randInt(3, 9);
      const b = q * c;
      const a1 = c * randInt(2, 5);
      const x = randInt(2, 5) * 6;
      const y = randInt(60, 95);
      const u = randInt(12, 24);
      const v = randInt(8, 19);

      const correctChoice = `${a} ＋ (${b} ÷ ${c})`;
      const distractors = [
        `(${a1} ＋ ${b}) ÷ ${c}`,
        `${x} ÷ (2 × 3)`,
        `${y} － (${u} ＋ ${v})`,
      ];
      const choices = [correctChoice, ...distractors].sort(() => Math.random() - 0.5);
      return {
        nodeId: 'M4A_U8',
        unitTitle: '單元 8｜整數四則',
        difficulty: '難',
        qType: '括號省略觀念題',
        prereqIds: ['G3_DIV_REM', 'G1_ADD_SUB'],
        type: 'choice',
        prompt: '下面哪一個算式「把括號拿掉之後」，算出來的答案仍然和原來一模一樣？',
        exprHtml: '哪一個 ( ) 拿掉答案不變？',
        plainQuestion: '下列哪一個算式把括號拿掉後答案不變？',
        choices,
        answer: correctChoice,
        hint: '依據「先乘除後加減」，本來就要先算乘或除的地方，把括號拿掉順序還是一樣！',
        solution: `只有「${correctChoice}」拿掉括號後依先乘除後加減，依然先算 ${b} ÷ ${c} ＝ ${q}，再加 ${a}，答案不變！其他三個拿掉括號後運算順序都會改變。`,
        errorTip: '括號包住的如果是本來就要優先算的「乘或除」，拿掉括號不影響結果；但連減或除法後括號拿掉就會變錯喔！',
      };
    }
    const p1 = pick([2, 3, 4]);
    const p2 = pick([3, 5]);
    const n = randInt(3, 8);
    const total = n * p1 * p2;
    const correctChoice = `${total} ÷ (${p1} × ${p2})`;
    const choices = [
      correctChoice,
      `${total} ÷ (${p1} ÷ ${p2})`,
      `${total} × ${p1} ÷ ${p2}`,
      `(${total} － ${p1}) ÷ ${p2}`,
    ].sort(() => Math.random() - 0.5);
    return {
      nodeId: 'M4A_U8',
      unitTitle: '單元 8｜整數四則',
      difficulty: '難',
      qType: '連除等價性質',
      prereqIds: ['G3_DIV_REM', 'G2_MUL_TABLE'],
      type: 'choice',
      prompt: `請問「${total} ÷ ${p1} ÷ ${p2}」與下列哪一個算式的結果完全相同？`,
      exprHtml: `${total} ÷ ${p1} ÷ ${p2} ＝ ？`,
      plainQuestion: `與 ${total} ÷ ${p1} ÷ ${p2} 答案相同的算式是？`,
      choices,
      answer: correctChoice,
      hint: `先平分成 ${p1} 份，每份再平分成 ${p2} 小份，合起來等於一口氣平分成「${p1} × ${p2}」份喔！`,
      solution: `連除兩個數等於除以這兩個數的積：${total} ÷ ${p1} ÷ ${p2} ＝ ${total} ÷ (${p1} × ${p2}) ＝ ${n}。`,
      errorTip: '重要性質：「a ÷ b ÷ c ＝ a ÷ (b × c)」，括號裡是乘號不是除號！',
    };
  }

  if (variant === 'parens') {
    const a = randInt(120, 320);
    const b = randInt(25, 78);
    const c = randInt(18, 65);
    const ans = a - (b + c);
    return {
      nodeId: 'M4A_U8',
      unitTitle: '單元 8｜整數四則',
      difficulty: '易',
      qType: '括號優先',
      prereqIds: ['G2_BORROW_SUB', 'G1_ADD_SUB'],
      type: 'input',
      prompt: '請在計算紙寫出脫式（併式）計算過程，再填入最後答案：',
      exprHtml: `${a} － (${b} ＋ ${c}) ＝ ？`,
      plainQuestion: `計算 ${a} - (${b} + ${c})`,
      placeholder: '輸入答案',
      answer: String(ans),
      numericAnswer: ans,
      hint: `有括號要先算喔！先算出 ${b} ＋ ${c}，再用 ${a} 去減。`,
      solution: `先算括號內 ${b} ＋ ${c} ＝ ${b + c}，再算 ${a} － ${b + c} ＝ ${ans}。`,
      errorTip: '做減法時留意退位（借位），可以寫直式確認！',
    };
  }

  if (variant === 'mulFirst') {
    const a = randInt(40, 180);
    const b = randInt(12, 29);
    const c = randInt(3, 8);
    const isPlus = Math.random() > 0.45;
    const prod = b * c;
    const bigA = isPlus ? a : prod + randInt(25, 110);
    const ans = isPlus ? bigA + prod : bigA - prod;
    return {
      nodeId: 'M4A_U8',
      unitTitle: '單元 8｜整數四則',
      difficulty: '易',
      qType: '先乘後加減',
      prereqIds: ['G3_MUL_2D', 'G2_BORROW_SUB'],
      type: 'input',
      prompt: '記得「先乘除、後加減」的規則！請在計算紙算完再填答：',
      exprHtml: `${bigA} ${isPlus ? '＋' : '－'} ${b} × ${c} ＝ ？`,
      plainQuestion: `計算 ${bigA} ${isPlus ? '+' : '-'} ${b} × ${c}`,
      placeholder: '輸入答案',
      answer: String(ans),
      numericAnswer: ans,
      hint: `要先算乘法 ${b} × ${c}，千萬不要先算 ${bigA} ${isPlus ? '＋' : '－'} ${b} 喔！`,
      solution: `先算 ${b} × ${c} ＝ ${prod}，再算 ${bigA} ${isPlus ? '＋' : '－'} ${prod} ＝ ${ans}。`,
      errorTip: '先乘除後加減，二位數乘以一位數可以在計算紙列直式！',
    };
  }

  if (variant === 'divFirst') {
    const divisor = randInt(3, 9);
    const quot = randInt(6, 18);
    const dividend = divisor * quot;
    const a = randInt(50, 160);
    const isMinus = Math.random() > 0.5;
    const ans = isMinus ? a - quot : a + quot;
    return {
      nodeId: 'M4A_U8',
      unitTitle: '單元 8｜整數四則',
      difficulty: '中',
      qType: '先除後加減',
      prereqIds: ['G2_MUL_TABLE', 'G2_BORROW_SUB'],
      type: 'input',
      prompt: '請按照正確運算順序計算（可在右邊計算紙列脫式）：',
      exprHtml: `${a} ${isMinus ? '－' : '＋'} ${dividend} ÷ ${divisor} ＝ ？`,
      plainQuestion: `計算 ${a} ${isMinus ? '-' : '+'} ${dividend} ÷ ${divisor}`,
      placeholder: '輸入答案',
      answer: String(ans),
      numericAnswer: ans,
      hint: `先算後面的除法 ${dividend} ÷ ${divisor}，再和 ${a} 做${isMinus ? '減法' : '加法'}！`,
      solution: `先算 ${dividend} ÷ ${divisor} ＝ ${quot}，再算 ${a} ${isMinus ? '－' : '＋'} ${quot} ＝ ${ans}。`,
      errorTip: '遇到加減和乘除在一起，乘除永遠優先喔！',
    };
  }

  if (variant === 'wordProblem') {
    const price = randInt(18, 48);
    const qty = randInt(3, 8);
    const paid = Math.ceil((price * qty + 45) / 100) * 100;
    const change = paid - price * qty;
    return {
      nodeId: 'M4A_U8',
      unitTitle: '單元 8｜整數四則',
      difficulty: '中',
      qType: '併式應用題',
      prereqIds: ['G3_MUL_2D', 'G2_BORROW_SUB'],
      type: 'input',
      prompt: `小雲朵到文具店買了 ${qty} 本筆記本，每本 ${price} 元，拿 ${paid} 元付錢，請問要找回多少元？（不提示算式，試著自己列出一個併式！）`,
      exprHtml: `買 ${qty} 本 × ${price} 元，付 ${paid} 元 → 找回 ？ 元`,
      plainQuestion: `買${qty}本每本${price}元，付${paid}元找回幾元？`,
      placeholder: '輸入金額（數字）',
      answer: String(change),
      numericAnswer: change,
      hint: `先算 ${qty} 本共花 ${price} × ${qty} 元，再用 ${paid} 元減掉花掉的錢！`,
      solution: `${paid} － ${price} × ${qty} ＝ ${paid} － ${price * qty} ＝ ${change}（元）。`,
      errorTip: '這題考驗兩步驟併式與連續退位減法！',
    };
  }

  if (variant === 'equivConcept') {
    const a = randInt(200, 500);
    const b = randInt(40, 95);
    const c = randInt(20, 65);
    const correctExpr = `${a} － ${b} － ${c}`;
    const choices = [
      correctExpr,
      `${a} － ${b} ＋ ${c}`,
      `${a} ＋ ${b} － ${c}`,
      `(${a} － ${b}) ＋ ${c}`,
    ];
    return {
      nodeId: 'M4A_U8',
      unitTitle: '單元 8｜整數四則',
      difficulty: '難',
      qType: '括號陷阱題',
      prereqIds: ['G2_BORROW_SUB'],
      type: 'choice',
      prompt: `段考高頻陷阱題！下面哪一個算式的答案和「${a} － (${b} ＋ ${c})」完全一樣？`,
      exprHtml: `${a} － (${b} ＋ ${c}) ＝ ？`,
      plainQuestion: `哪一個算式與 ${a} - (${b} + ${c}) 相等？`,
      choices,
      answer: correctExpr,
      hint: `想成帶 ${a} 元去買 ${b} 元的筆和 ${c} 元的尺：把兩樣加起來一起減，跟先減 ${b} 再減 ${c} 是一樣的喔！`,
      solution: `連減兩數等於減掉兩數之和：${a} － (${b} ＋ ${c}) ＝ ${a} － ${b} － ${c} ＝ ${a - b - c}。`,
      errorTip: '去括號時如果前面是減號，括號裡面的加號要變減號！',
    };
  }

  // twoItemWordProblem (難)：多步驟素養應用題（買禮盒＋平分）
  const perBox = randInt(6, 9);
  const boxes = randInt(4, 6);
  const extra = randInt(2, 5);
  const people = pick([2, 3, 4]);
  // 保證可整除
  const rawTotal = perBox * boxes + extra;
  const remainder = rawTotal % people;
  const fixedExtra = extra + (remainder === 0 ? 0 : people - remainder);
  const totalCookies = perBox * boxes + fixedExtra;
  const eachGets = totalCookies / people;
  return {
    nodeId: 'M4A_U8',
    unitTitle: '單元 8｜整數四則',
    difficulty: '難',
    qType: '多步驟素養題',
    prereqIds: ['G2_MUL_TABLE', 'G3_DIV_REM'],
    type: 'input',
    prompt: `餅乾店每盒餅乾有 ${perBox} 片。媽媽買了 ${boxes} 盒，老闆又多送了 ${fixedExtra} 片。回家後平分給 ${people} 位小朋友，每人可以分到幾片餅乾？`,
    exprHtml: `(${perBox} × ${boxes} ＋ ${fixedExtra}) ÷ ${people} ＝ ？片`,
    plainQuestion: `每盒${perBox}片買${boxes}盒再送${fixedExtra}片，平分給${people}人每人幾片？`,
    placeholder: '輸入片數',
    answer: String(eachGets),
    numericAnswer: eachGets,
    hint: `這題需要先算出總片數（${perBox} × ${boxes} ＋ ${fixedExtra}），記得加括號再除以 ${people} 人！`,
    solution: `總片數：${perBox} × ${boxes} ＋ ${fixedExtra} ＝ ${totalCookies} 片；${totalCookies} ÷ ${people} ＝ ${eachGets} 片。`,
    errorTip: '要先加總再平分時，併式一定要加上括號喔！',
  };
}

function genU9Decimal(difficulty = 'ALL') {
  const variant = pickByDiff(difficulty, {
    '易': ['add', 'compare'],
    '中': ['sub', 'placeValue', 'unevenAddAndMetricWord'],
    '難': ['reversePlaceTrap', 'digitSlotCompare', 'overlapWordProblem', 'carryAndFracToDec'],
  });

  if (variant === 'unevenAddAndMetricWord') {
    if (Math.random() > 0.45) {
      const d1Tail = randInt(1, 9);
      const aInt = randInt(11, 58) * 10 + d1Tail;
      const aStr = (aInt / 100).toFixed(2);
      if (Math.random() > 0.5) {
        const bInt = randInt(12, 48) * 10 + (10 - d1Tail);
        const bStr = (bInt / 100).toFixed(2);
        const sumInt = aInt + bInt;
        const sumNum = sumInt / 100;
        const ansStr = sumNum.toFixed(2).replace(/0$/, '').replace(/\.$/, '');
        return {
          nodeId: 'M4A_U9',
          unitTitle: '單元 9｜小數',
          difficulty: '中',
          qType: '小數消零直式',
          prereqIds: ['G3_DEC_1D'],
          type: 'input',
          prompt: '算算看（如果小數點最後出現 0，記得把末尾的 0 劃掉最漂亮喔）：',
          exprHtml: `${aStr} ＋ ${bStr} ＝ ？`,
          plainQuestion: `${aStr} + ${bStr}`,
          placeholder: '例：6.5 或 9',
          answer: ansStr,
          aliases: [sumNum.toFixed(2)],
          numericAnswer: sumNum,
          hint: '小數點對齊，從百分位開始加！滿 10 進 1，最後小數部分末尾如果是 0 可以省略不寫。',
          solution: `${aStr} ＋ ${bStr} ＝ ${sumNum.toFixed(2)} ＝ ${ansStr}。`,
          errorTip: '小數末尾的 0 要記得劃掉，才會是課本標準答案格式喔！',
        };
      }
      const bInt = randInt(12, 59) * 10;
      const bStr = (bInt / 100).toFixed(1);
      const sumInt = aInt + bInt;
      const sumNum = sumInt / 100;
      const ansStr = sumNum.toFixed(2).replace(/0$/, '');
      return {
        nodeId: 'M4A_U9',
        unitTitle: '單元 9｜小數',
        difficulty: '中',
        qType: '一位與二位小數對齊',
        prereqIds: ['G3_DEC_1D'],
        type: 'input',
        prompt: '小心！「一位小數」和「二位小數」相加時，要把小數點對齊再計算：',
        exprHtml: `${aStr} ＋ ${bStr} ＝ ？`,
        plainQuestion: `${aStr} + ${bStr}`,
        placeholder: '例：6.26',
        answer: ansStr,
        aliases: [sumNum.toFixed(2)],
        numericAnswer: sumNum,
        hint: `把 ${bStr} 想成 ${bStr}0（百分位補 0 對齊），千萬不要把小數的尾巴直接對齊在一起！`,
        solution: `${aStr} ＋ ${bStr}0 ＝ ${ansStr}。`,
        errorTip: '記得「小數點對齊」，不是向右對齊喔！',
      };
    }
    const m1 = randInt(2, 6);
    const cm1 = randInt(2, 9);
    const lenB = randInt(13, 39);
    const lenBStr = (lenB / 10).toFixed(1);
    const totalInt = m1 * 100 + cm1 + lenB * 10;
    const totalNum = totalInt / 100;
    const totalStr = totalNum.toFixed(2).replace(/0$/, '').replace(/\.$/, '');
    const m1DecStr = `${m1}.${String(cm1).padStart(2, '0')}`;
    return {
      nodeId: 'M4A_U9',
      unitTitle: '單元 9｜小數',
      difficulty: '中',
      qType: '公分換公尺小數應用',
      prereqIds: ['G3_DEC_1D', 'G2_CM_M'],
      type: 'input',
      prompt: `紅彩帶長 ${m1} 公尺 ${cm1} 公分，藍彩帶長 ${lenBStr} 公尺。把兩條彩帶接在一起（不重疊），一共長幾公尺？（用小數回答）`,
      exprHtml: `${m1} 公尺 ${cm1} 公分 ＋ ${lenBStr} 公尺 ＝ ？公尺`,
      plainQuestion: `${m1}公尺${cm1}公分加${lenBStr}公尺等於幾公尺？`,
      placeholder: '例：5.98',
      answer: totalStr,
      aliases: [totalNum.toFixed(2), `${totalStr}公尺`],
      numericAnswer: totalNum,
      hint: `先將 ${cm1} 公分換成小數：1 公分 ＝ 0.01 公尺，所以 ${m1} 公尺 ${cm1} 公分 ＝ ${m1DecStr} 公尺（注意十分位是 0，不是 ${m1}.${cm1}！），再和小數點對齊加上 ${lenBStr}。`,
      solution: `${m1} 公尺 ${cm1} 公分 ＝ ${m1DecStr} 公尺；${m1DecStr} ＋ ${lenBStr} ＝ ${totalStr} 公尺。`,
      errorTip: '大陷阱！未滿 10 公分換公尺時要補 0 在十分位（例：3 公尺 8 公分＝3.08 公尺）！',
    };
  }

  if (variant === 'carryAndFracToDec') {
    if (Math.random() > 0.45) {
      const n1 = randInt(12, 26);
      const n01 = randInt(12, 28);
      const n001 = pick([2, 4, 5, 7, 9, 13, 16, 18]);
      const totalInt = n1 * 100 + n01 * 10 + n001;
      const ansNum = totalInt / 100;
      const ansStr = ansNum.toFixed(2).replace(/0$/, '').replace(/\.$/, '');
      return {
        nodeId: 'M4A_U9',
        unitTitle: '單元 9｜小數',
        difficulty: '難',
        qType: '進位位值組合陷阱',
        prereqIds: ['G3_DEC_1D'],
        type: 'input',
        prompt: `想一想進位規則：由 ${n1} 個 1、${n01} 個 0.1 和 ${n001} 個 0.01 合起來的小數是多少？`,
        exprHtml: `${n1}×1 ＋ ${n01}×0.1 ＋ ${n001}×0.01 ＝ ？`,
        plainQuestion: `${n1}個1、${n01}個0.1、${n001}個0.01合起來是多少？`,
        placeholder: '例：22.07',
        answer: ansStr,
        aliases: [ansNum.toFixed(2)],
        numericAnswer: ansNum,
        hint: `每 10 個 0.01 換成 1 個 0.1；每 10 個 0.1 換成 1！所以 ${n01} 個 0.1 ＝ ${(n01 / 10).toFixed(1)}，${n001} 個 0.01 ＝ ${(n001 / 100).toFixed(2)}，把它們全部加起來！`,
        solution: `${n1} ＋ ${(n01 / 10).toFixed(1)} ＋ ${(n001 / 100).toFixed(2)} ＝ ${ansStr}。`,
        errorTip: '不要直接把數字連寫起來！超過 10 個 0.1 或 0.01 要記得往前一位進位！',
      };
    }
    const w = randInt(1, 5);
    const p = randInt(1, 9);
    const useImproper = Math.random() > 0.5;
    const fracLabel = useImproper ? `${w * 100 + p}/100` : `${w}又${p}/100`;
    const ansNum = (w * 100 + p) / 100;
    const ansStr = ansNum.toFixed(2);
    return {
      nodeId: 'M4A_U9',
      unitTitle: '單元 9｜小數',
      difficulty: '難',
      qType: '百分位分數換小數',
      prereqIds: ['G3_DEC_1D', 'G3_FRAC_UNIT'],
      type: 'input',
      prompt: `段考常見陷阱！請把分數「${fracLabel}」改寫成小數是多少？`,
      exprHtml: `${fracLabel} ＝（ ？）`,
      plainQuestion: `${fracLabel} 寫成小數是多少？`,
      placeholder: '例：1.07',
      answer: ansStr,
      numericAnswer: ansNum,
      hint: `分母是 100 代表百分位：${p}/100 ＝ 0.0${p}（不是 0.${p}！）。再和整數 ${w} 合起來！`,
      solution: `${fracLabel} ＝ ${w} ＋ 0.0${p} ＝ ${ansStr}。`,
      errorTip: `記得 ${p}/100 要寫成兩位小數 0.0${p}，千萬不要漏掉十分位的 0！`,
    };
  }

  if (variant === 'add') {
    const aInt = randInt(125, 895);
    const bInt = randInt(108, 685);
    const a = (aInt / 100).toFixed(2);
    const b = (bInt / 100).toFixed(2);
    const exactNum = (aInt + bInt) / 100;
    const sum = exactNum.toFixed(2).replace(/\.?0+$/, (m) => (m.startsWith('.') ? '' : m));
    return {
      nodeId: 'M4A_U9',
      unitTitle: '單元 9｜小數',
      difficulty: '易',
      qType: '小數加法',
      prereqIds: ['G3_DEC_1D', 'G1_ADD_SUB'],
      type: 'input',
      prompt: '請在右邊計算紙列直式計算（記得小數點要對齊！）：',
      exprHtml: `${a} ＋ ${b} ＝ ？`,
      plainQuestion: `計算二位小數加法 ${a} + ${b}`,
      placeholder: '例：6.42',
      answer: sum,
      aliases: [exactNum.toFixed(2)],
      numericAnswer: exactNum,
      hint: '列直式時「小數點對齊小數點」，從最右邊的百分位開始相加並記得進位！',
      solution: `${a} ＋ ${b} ＝ ${exactNum.toFixed(2)}（可簡記為 ${sum}）。`,
      errorTip: '小數直式加減最重要的就是「小數點上下對齊」！',
    };
  }

  if (variant === 'compare') {
    const base = randInt(2, 9);
    const c1 = Number(`${base}.${randInt(1, 8)}`);
    const c2 = Number(`${base}.${randInt(10, 89)}`);
    const ans = c1 > c2 ? '>' : c1 < c2 ? '<' : '=';
    return {
      nodeId: 'M4A_U9',
      unitTitle: '單元 9｜小數',
      difficulty: '易',
      qType: '比大小',
      prereqIds: ['G3_DEC_1D'],
      type: 'choice',
      prompt: '比一比這兩個小數的大小，圈圈裡應該填入什麼符號？（小心不要只看數字長短喔！）',
      exprHtml: `${c1} ○ ${c2}`,
      plainQuestion: `比較 ${c1} 和 ${c2} 的大小`,
      choices: ['>', '<', '='],
      answer: ans,
      hint: `先比整數部分，再比十分位（小數點後第一位）！可以把 ${c1} 想成 ${c1.toFixed(2)} 再比。`,
      solution: `${c1} ＝ ${c1.toFixed(2)}，比較十分位與百分位後，${c1} ${ans} ${c2}。`,
      errorTip: '比較小數時從左邊高位開始一位一位比，不要以為位數長就比較大！',
    };
  }

  if (variant === 'sub') {
    const bInt = randInt(125, 580);
    const diffInt = randInt(105, 490);
    const aInt = bInt + diffInt;
    // 刻意常出「整數或一位小數減二位小數」考末尾補 0 退位！
    const mode = pick(['int', 'oneDec', 'twoDec']);
    let aStr;
    if (mode === 'int') {
      aStr = String(Math.ceil(aInt / 100));
    } else if (mode === 'oneDec') {
      aStr = (Math.ceil(aInt / 10) / 10).toFixed(1);
    } else {
      aStr = (aInt / 100).toFixed(2);
    }
    const realA = Math.round(Number(aStr) * 100);
    const realDiff = realA - bInt;
    const bStr = (bInt / 100).toFixed(2);
    const ansNum = realDiff / 100;
    const ansStr = ansNum.toFixed(2).replace(/0$/, '').replace(/\.$/, '');
    return {
      nodeId: 'M4A_U9',
      unitTitle: '單元 9｜小數',
      difficulty: '中',
      qType: '補零減法',
      prereqIds: ['G3_DEC_1D', 'G2_BORROW_SUB'],
      type: 'input',
      prompt: '段考必考補零減法！請在計算紙列直式相減（位數不夠記得在末尾補 0）：',
      exprHtml: `${aStr} － ${bStr} ＝ ？`,
      plainQuestion: `計算二位小數減法 ${aStr} - ${bStr}`,
      placeholder: '例：2.35',
      answer: ansStr,
      aliases: [ansNum.toFixed(2)],
      numericAnswer: ansNum,
      hint: `把 ${aStr} 寫成 ${(realA / 100).toFixed(2)} 對齊小數點，從百分位開始減，不夠減就跟前一位借 1！`,
      solution: `${(realA / 100).toFixed(2)} － ${bStr} ＝ ${ansNum.toFixed(2)}。`,
      errorTip: '整數或一位小數減二位小數，最常忘記補 0 與連續退位！',
    };
  }

  if (variant === 'placeValue') {
    const ones = randInt(1, 7);
    const tenths = randInt(0, 9);
    const hundredths = randInt(1, 9);
    const total001 = ones * 100 + tenths * 10 + hundredths;
    const valStr = `${ones}.${tenths}${hundredths}`;
    return {
      nodeId: 'M4A_U9',
      unitTitle: '單元 9｜小數',
      difficulty: '中',
      qType: '位值換算',
      prereqIds: ['G3_DEC_1D'],
      type: 'input',
      prompt: `${total001} 個 0.01 合起來是多少？（請用小數表示）`,
      exprHtml: `${total001} 個 0.01 ＝ ？`,
      plainQuestion: `${total001} 個 0.01 是多少？`,
      placeholder: '例：3.45',
      answer: valStr,
      numericAnswer: Number(valStr),
      hint: '100 個 0.01 是 1，10 個 0.01 是 0.1！',
      solution: `${total001} 個 0.01 ＝ ${ones} 個 1、${tenths} 個 0.1 和 ${hundredths} 個 0.01，合起來是 ${valStr}。`,
      errorTip: '記得 100 個 0.01 才會進位變成 1 喔！',
    };
  }

  if (variant === 'reversePlaceTrap') {
    const ones = randInt(2, 8);
    const tenths = randInt(1, 9);
    const ans = ones * 100 + tenths * 10;
    return {
      nodeId: 'M4A_U9',
      unitTitle: '單元 9｜小數',
      difficulty: '難',
      qType: '反向位值陷阱',
      prereqIds: ['G3_DEC_1D'],
      type: 'input',
      prompt: `陷阱題！請問「${ones}.${tenths}」等於「幾個 0.01」合起來？`,
      exprHtml: `${ones}.${tenths} ＝ （ ？）個 0.01`,
      plainQuestion: `${ones}.${tenths} 等於幾個 0.01？`,
      placeholder: '輸入整數',
      answer: String(ans),
      numericAnswer: ans,
      hint: `先把 ${ones}.${tenths} 寫成二位小數「${ones}.${tenths}0」，看清楚百分位補 0 後一共有幾個 0.01！`,
      solution: `${ones}.${tenths} ＝ ${ones}.${tenths}0 ＝ ${ans} 個 0.01（小心不要答成 ${ones * 10 + tenths}，那是 0.1 的個數喔！）。`,
      errorTip: '問「幾個 0.01」時，要先把一位小數補 0 變成二位小數再讀！',
    };
  }

  if (variant === 'digitSlotCompare') {
    const ones = randInt(3, 8);
    const d = randInt(2, 7);
    const minDigit = d + 1; // 因為 4.□3 > 4.d8 → 百分位 3 < 8，所以十分位 □ 必須嚴格大於 d，最小是 d+1！
    return {
      nodeId: 'M4A_U9',
      unitTitle: '單元 9｜小數',
      difficulty: '難',
      qType: '推理空格題',
      prereqIds: ['G3_DEC_1D'],
      type: 'input',
      prompt: `推理挑戰！如果「${ones}.□3 ＞ ${ones}.${d}8」，請問 □ 裡「最小」可以填入哪一個 0～9 的數字？`,
      exprHtml: `${ones}.□3 ＞ ${ones}.${d}8，□ 最小 ＝ ？`,
      plainQuestion: `${ones}.□3 > ${ones}.${d}8，□最小填幾？`,
      placeholder: '輸入一位數字',
      answer: String(minDigit),
      numericAnswer: minDigit,
      hint: `先試試看如果 □ 填 ${d}：${ones}.${d}3 和 ${ones}.${d}8 誰大？因為 3 ＜ 8，填 ${d} 會太小喔！`,
      solution: `若填 ${d}，${ones}.${d}3 ＜ ${ones}.${d}8 不合；因此 □ 必須比 ${d} 大，最小可以填 ${minDigit}（${ones}.${minDigit}3 ＞ ${ones}.${d}8）。`,
      errorTip: '小數比大小填空格時，一定要把「剛好相等的那個數字」代入檢驗百分位！',
    };
  }

  // overlapWordProblem (難)：重疊黏貼長度應用題
  const lenA = randInt(235, 420); // cm -> m (2.35 ~ 4.20)
  const lenB = randInt(185, 360);
  const overlap = randInt(25, 68);
  const totalInt = lenA + lenB - overlap;
  const totalNum = totalInt / 100;
  const totalStr = totalNum.toFixed(2).replace(/0$/, '').replace(/\.$/, '');
  return {
    nodeId: 'M4A_U9',
    unitTitle: '單元 9｜小數',
    difficulty: '難',
    qType: '多步驟素養題',
    prereqIds: ['G3_DEC_1D', 'G2_BORROW_SUB'],
    type: 'input',
    prompt: `美勞課把兩條彩帶黏接在一起：藍色彩帶長 ${(lenA / 100).toFixed(2)} 公尺，粉色彩帶長 ${(lenB / 100).toFixed(2)} 公尺，中間重疊黏貼的部分長 ${(overlap / 100).toFixed(2)} 公尺。黏好後整條彩帶長幾公尺？`,
    exprHtml: `${(lenA / 100).toFixed(2)} ＋ ${(lenB / 100).toFixed(2)} － 重疊 ${(overlap / 100).toFixed(2)} ＝ ？公尺`,
    plainQuestion: `彩帶${(lenA / 100).toFixed(2)}m與${(lenB / 100).toFixed(2)}m黏接重疊${(overlap / 100).toFixed(2)}m，總長幾公尺？`,
    placeholder: '例：4.85',
    answer: totalStr,
    aliases: [totalNum.toFixed(2)],
    numericAnswer: totalNum,
    hint: `重疊的部分被重複算了一次，所以要「兩條長度相加，再減掉重疊的 ${(overlap / 100).toFixed(2)} 公尺」！`,
    solution: `${(lenA / 100).toFixed(2)} ＋ ${(lenB / 100).toFixed(2)} ＝ ${((lenA + lenB) / 100).toFixed(2)}；再減重疊 ${(overlap / 100).toFixed(2)} ＝ ${totalNum.toFixed(2)} 公尺。`,
    errorTip: '黏接重疊問題口訣：「兩段相加，減掉重疊」！',
  };
}

function genU10Length(difficulty = 'ALL') {
  const variant = pickByDiff(difficulty, {
    '易': ['kmToM', 'mToKm'],
    '中': ['zeroTrapCompare', 'wordAddSub', 'kmToCm'],
    '難': ['trackLapsWord', 'roundTripRemain', 'compoundKmMDivAndMul', 'routeNetworkCompare'],
  });

  if (variant === 'compoundKmMDivAndMul') {
    if (Math.random() > 0.45) {
      const others = pick([3, 4, 5, 7]);
      const people = 1 + others;
      const perM = randInt(320, 680);
      let totalM = perM * people;
      if (totalM % 1000 === 0) totalM += people;
      const actualPerM = Math.round(totalM / people);
      const exactTotalM = actualPerM * people;
      const km = Math.floor(exactTotalM / 1000);
      const m = exactTotalM % 1000;
      return {
        nodeId: 'M4A_U10',
        unitTitle: '單元 10｜長度',
        difficulty: '難',
        qType: '複名數除法接力陷阱',
        prereqIds: ['G3_DIV_REM', 'G2_CM_M'],
        type: 'input',
        prompt: `小雲朵「和 ${others} 位好朋友」一起參加校慶大隊接力練習，一共跑了 ${km} 公里 ${m} 公尺。如果大家跑的距離都一樣，請問「平均每人」跑了幾公尺？`,
        exprHtml: `${km} 公里 ${m} 公尺 ÷（1 ＋ ${others}）人 ＝ ？公尺`,
        plainQuestion: `小雲朵和${others}位同學共跑${km}公里${m}公尺，平均每人跑幾公尺？`,
        placeholder: '輸入公尺數（如 450）',
        answer: String(actualPerM),
        aliases: [`${actualPerM}公尺`],
        numericAnswer: actualPerM,
        hint: `陷阱注意：「小雲朵和 ${others} 位好朋友」一共是 ${people} 個人！先把 ${km} 公里 ${m} 公尺換成 ${exactTotalM} 公尺（記得不足百公尺要補 0），再除以 ${people}！`,
        solution: `總人數 1 ＋ ${others} ＝ ${people} 人；${km} 公里 ${m} 公尺 ＝ ${exactTotalM} 公尺；${exactTotalM} ÷ ${people} ＝ ${actualPerM} 公尺。`,
        errorTip: '雙重陷阱：「自己＋同學」才算總人數，且複名數換公尺要注意補 0！',
      };
    }
    const oneKm = randInt(1, 2);
    const oneM = pick([45, 80, 125, 260, 408]);
    const days = pick([3, 4, 5, 6]);
    const oneWayM = oneKm * 1000 + oneM;
    const totalM = oneWayM * 2 * days;
    const ansKm = Math.floor(totalM / 1000);
    const ansM = totalM % 1000;
    return {
      nodeId: 'M4A_U10',
      unitTitle: '單元 10｜長度',
      difficulty: '難',
      qType: '多日來回複名數',
      prereqIds: ['G3_MUL_2D', 'G2_CM_M'],
      type: 'input',
      prompt: `小雲朵每天從家裡走到學校的距離是 ${oneKm} 公里 ${oneM} 公尺。連續 ${days} 天她每天都走到學校、放學再原路走回家（每天來回 1 趟），請問這 ${days} 天一共走了幾公尺？`,
      exprHtml: `${oneKm} 公里 ${oneM} 公尺 × 2 趟 × ${days} 天 ＝ ？公尺`,
      plainQuestion: `單趟${oneKm}公里${oneM}公尺，每天來回走1趟共走${days}天，總共幾公尺？`,
      placeholder: '輸入總公尺數',
      answer: String(totalM),
      aliases: [`${totalM}公尺`, `${ansKm}公里${ansM}公尺`],
      numericAnswer: totalM,
      hint: `先將 ${oneKm} 公里 ${oneM} 公尺換成 ${oneWayM} 公尺；每天來回是 × 2，${days} 天總共乘以 ${2 * days}！`,
      solution: `單趟 ${oneWayM} 公尺，每天來回 ${oneWayM * 2} 公尺，${days} 天共 ${totalM} 公尺（${ansKm} 公里 ${ansM} 公尺）。`,
      errorTip: '來回要記得 × 2，再乘上天數喔！',
    };
  }

  if (variant === 'routeNetworkCompare') {
    const segA1 = randInt(1, 2) * 1000 + pick([65, 180, 340, 520]);
    const segA2 = randInt(1, 2) * 1000 + pick([45, 290, 410, 750]);
    let segB1 = randInt(1, 2) * 1000 + pick([95, 230, 460, 680]);
    const segB2 = randInt(1, 2) * 1000 + pick([55, 175, 390, 820]);
    const routeA = segA1 + segA2;
    let routeB = segB1 + segB2;
    if (Math.abs(routeA - routeB) < 120) {
      segB1 += 350;
      routeB = segB1 + segB2;
    }
    const diff = Math.abs(routeA - routeB);
    const fmt = (m) => `${Math.floor(m / 1000)} 公里 ${m % 1000} 公尺`;
    const ansKm = Math.floor(diff / 1000);
    const ansRem = diff % 1000;
    const aliases = [`${diff}公尺`];
    if (ansKm > 0) aliases.push(`${ansKm}公里${ansRem}公尺`);
    return {
      nodeId: 'M4A_U10',
      unitTitle: '單元 10｜長度',
      difficulty: '難',
      qType: '多線段路線比較',
      prereqIds: ['G2_BORROW_SUB', 'G2_CM_M'],
      type: 'input',
      prompt: `從家裡到學校有兩條路線：甲路線「家→公園(${fmt(segA1)})→學校(${fmt(segA2)})」；乙路線「家→圖書館(${fmt(segB1)})→學校(${fmt(segB2)})」。請問甲、乙兩條路線單趟「相差」多少公尺？`,
      exprHtml: `甲路線(${fmt(segA1)} ＋ ${fmt(segA2)}) vs 乙路線(${fmt(segB1)} ＋ ${fmt(segB2)}) 相差 ？ 公尺`,
      plainQuestion: `甲路線${fmt(segA1)}+${fmt(segA2)}與乙路線${fmt(segB1)}+${fmt(segB2)}相差幾公尺？`,
      placeholder: '輸入相差公尺數',
      answer: String(diff),
      aliases,
      numericAnswer: diff,
      hint: `先把每段的公里換成公尺（1 公里 ＝ 1000 公尺），分別算出甲＝${routeA} 公尺、乙＝${routeB} 公尺，再用大的減小的！`,
      solution: `甲＝${segA1}＋${segA2}＝${routeA} 公尺；乙＝${segB1}＋${segB2}＝${routeB} 公尺；相差 ${diff} 公尺。`,
      errorTip: '注意公制換算時不滿百公尺（如 65 公尺）要寫成 065，才不會加減算錯位！',
    };
  }

  if (variant === 'kmToM') {
    const km = randInt(2, 9);
    const m = pick([5, 38, 60, 205, 450, 809]);
    const totalM = km * 1000 + m;
    return {
      nodeId: 'M4A_U10',
      unitTitle: '單元 10｜長度',
      difficulty: '易',
      qType: '單位換算',
      prereqIds: ['G2_CM_M', 'G1_ADD_SUB'],
      type: 'input',
      prompt: '請做長度單位換算（提醒：1 公里 ＝ 1000 公尺，中間缺位要補 0 喔！）：',
      exprHtml: `${km} 公里 ${m} 公尺 ＝（ ？）公尺`,
      plainQuestion: `${km}公里${m}公尺等於幾公尺？`,
      placeholder: '輸入公尺數',
      answer: String(totalM),
      numericAnswer: totalM,
      hint: `${km} 公里是 ${km * 1000} 公尺，再加上 ${m} 公尺！`,
      solution: `${km} × 1000 ＋ ${m} ＝ ${totalM} 公尺。`,
      errorTip: '特別留意像「3公里5公尺」是 3005 公尺，不是 305 公尺喔！',
    };
  }

  if (variant === 'mToKm') {
    const km = randInt(1, 8);
    const m = pick([20, 75, 300, 640, 85]);
    const totalM = km * 1000 + m;
    return {
      nodeId: 'M4A_U10',
      unitTitle: '單元 10｜長度',
      difficulty: '易',
      qType: '單位換算',
      prereqIds: ['G2_CM_M'],
      type: 'input',
      prompt: '把公尺換成「幾公里幾公尺」：',
      exprHtml: `${totalM} 公尺 ＝（ ？公里？公尺 ）`,
      plainQuestion: `${totalM}公尺等於幾公里幾公尺？`,
      placeholder: '例：3公里40公尺',
      answer: `${km}公里${m}公尺`,
      aliases: [`${km}km${m}m`, `${km} 公里 ${m} 公尺`],
      hint: `每 1000 公尺就是 1 公里，看千位數字是 ${km}！`,
      solution: `${totalM} 公尺 ＝ ${km * 1000} 公尺 ＋ ${m} 公尺 ＝ ${km}公里${m}公尺。`,
      errorTip: '把千位以上的數字拆出來就是公里數！',
    };
  }

  if (variant === 'zeroTrapCompare') {
    const km = randInt(2, 8);
    const smallM = randInt(2, 9);
    const leftM = km * 1000 + smallM;
    const rightM = pick([km * 1000 + smallM * 10, km * 1000 + smallM * 100, leftM]);
    const ans = leftM > rightM ? '>' : leftM < rightM ? '<' : '=';
    return {
      nodeId: 'M4A_U10',
      unitTitle: '單元 10｜長度',
      difficulty: '中',
      qType: '比大小陷阱',
      prereqIds: ['G2_CM_M'],
      type: 'choice',
      prompt: '南一段考經典零位陷阱！請比較兩邊長度並填入 ＞、＜ 或 ＝：',
      exprHtml: `${km} 公里 ${smallM} 公尺 ○ ${rightM} 公尺`,
      plainQuestion: `比較 ${km}公里${smallM}公尺 與 ${rightM}公尺 的大小`,
      choices: ['>', '<', '='],
      answer: ans,
      hint: `先把左邊換成公尺：${km} 公里 ${smallM} 公尺 ＝ ${leftM} 公尺（千位和個位中間有兩個 0！）。`,
      solution: `${km} 公里 ${smallM} 公尺 ＝ ${leftM} 公尺，與 ${rightM} 公尺比較得「${ans}」。`,
      errorTip: '像 4公里3公尺 ＝ 4003 公尺，千萬不要看成 4030 或 4300！',
    };
  }

  if (variant === 'kmToCm') {
    const km = randInt(1, 5);
    const cm = km * 100000;
    return {
      nodeId: 'M4A_U10',
      unitTitle: '單元 10｜長度',
      difficulty: '中',
      qType: '跨單位換算',
      prereqIds: ['G2_CM_M'],
      type: 'choice',
      prompt: `已知 1 公里 ＝ 1000 公尺，1 公尺 ＝ 100 公分。請問 ${km} 公里等於幾公分？`,
      exprHtml: `${km} 公里 ＝ ？ 公分`,
      plainQuestion: `${km}公里等於幾公分？`,
      choices: [
        `${km * 1000} 公分`,
        `${km * 10000} 公分`,
        `${cm} 公分`,
        `${km * 1000000} 公分`,
      ],
      answer: `${cm} 公分`,
      hint: `先換成公尺（多 3 個 0），再換成公分（再多 2 個 0），一共要補幾個 0 呢？`,
      solution: `${km} 公里 ＝ ${km * 1000} 公尺 ＝ ${cm} 公分（共補 5 個 0）。`,
      errorTip: '公里→公尺（×1000），公尺→公分（×100），合起來是 ×100000！',
    };
  }

  if (variant === 'wordAddSub') {
    const km1 = randInt(3, 6);
    const m1 = randInt(120, 450);
    const km2 = randInt(1, 2);
    const m2 = randInt(550, 880);
    const diffTotal = (km1 * 1000 + m1) - (km2 * 1000 + m2);
    const ansKm = Math.floor(diffTotal / 1000);
    const ansM = diffTotal % 1000;
    return {
      nodeId: 'M4A_U10',
      unitTitle: '單元 10｜長度',
      difficulty: '中',
      qType: '借位減法應用',
      prereqIds: ['G2_BORROW_SUB', 'G2_CM_M'],
      type: 'input',
      prompt: `碧潭河濱步道全長 ${km1} 公里 ${m1} 公尺，小雲朵已經騎腳踏車走了 ${km2} 公里 ${m2} 公尺，請問還剩下多遠？`,
      exprHtml: `${km1}公里${m1}公尺 － ${km2}公里${m2}公尺 ＝ ？`,
      plainQuestion: `${km1}公里${m1}公尺 減 ${km2}公里${m2}公尺`,
      placeholder: '例：1公里500公尺 或 1500公尺',
      answer: `${ansKm}公里${ansM}公尺`,
      aliases: [`${diffTotal}`, `${diffTotal}公尺`, `${ansKm} 公里 ${ansM} 公尺`],
      hint: `${m1} 公尺不夠減 ${m2} 公尺時，可以跟公里借 1 公里變成 1000 公尺，合起來變 ${1000 + m1} 公尺再減！`,
      solution: `借 1 公里成 1000 公尺：${km1 - 1}公里${1000 + m1}公尺 － ${km2}公里${m2}公尺 ＝ ${ansKm}公里${ansM}公尺（${diffTotal}公尺）。`,
      errorTip: '公尺不夠減時要向公里借 1 公里（＝1000 公尺）喔！',
    };
  }

  if (variant === 'trackLapsWord') {
    const lapM = pick([200, 250, 400]);
    const laps = randInt(6, 12);
    const totalM = lapM * laps;
    const km = Math.floor(totalM / 1000);
    const remM = totalM % 1000;
    const ans = remM === 0 ? `${km}公里` : `${km}公里${remM}公尺`;
    const aliases = [String(totalM), `${totalM}公尺`, `${km} 公里 ${remM} 公尺`];
    if (remM === 0) aliases.push(`${km}公里0公尺`, `${km}`);
    return {
      nodeId: 'M4A_U10',
      unitTitle: '單元 10｜長度',
      difficulty: '難',
      qType: '長度乘法應用',
      prereqIds: ['G3_MUL_2D', 'G2_CM_M'],
      type: 'input',
      prompt: `北新國小操場跑道一圈長 ${lapM} 公尺，小雲朵連續跑了 ${laps} 圈，請問一共跑了「幾公里幾公尺」？`,
      exprHtml: `${lapM} 公尺 × ${laps} 圈 ＝ ？公里？公尺`,
      plainQuestion: `操場一圈${lapM}公尺，跑${laps}圈是幾公里幾公尺？`,
      placeholder: '例：2公里400公尺',
      answer: ans,
      aliases,
      hint: `先算出總共跑了 ${lapM} × ${laps} ＝ ${totalM} 公尺，再把每 1000 公尺換成 1 公里！`,
      solution: `${lapM} × ${laps} ＝ ${totalM} 公尺 ＝ ${ans}。`,
      errorTip: '算完總公尺數後，記得依題目要求換算成「幾公里幾公尺」喔！',
    };
  }

  // roundTripRemain (難)：來回兩趟＋與目標比較
  const oneWayKm = randInt(1, 2);
  const oneWayM = randInt(350, 750);
  const oneWayTotal = oneWayKm * 1000 + oneWayM;
  const roundTotal = oneWayTotal * 2;
  const targetKm = Math.ceil(roundTotal / 1000) + 1;
  const diffM = targetKm * 1000 - roundTotal;
  const ansKm = Math.floor(diffM / 1000);
  const ansM = diffM % 1000;
  const ans = ansKm > 0 ? `${ansKm}公里${ansM}公尺` : `${ansM}公尺`;
  return {
    nodeId: 'M4A_U10',
    unitTitle: '單元 10｜長度',
    difficulty: '難',
    qType: '來回多步驟素養題',
    prereqIds: ['G2_BORROW_SUB', 'G2_CM_M'],
    type: 'input',
    prompt: `小雲朵從家裡走到圖書館的距離是 ${oneWayKm} 公里 ${oneWayM} 公尺。今天她從家裡走到圖書館，再原路走回家（來回一趟），距離她「健走 ${targetKm} 公里」的目標還差多少公尺？`,
    exprHtml: `單趟 ${oneWayKm}公里${oneWayM}公尺（來回 × 2），離 ${targetKm} 公里還差 ？ 公尺`,
    plainQuestion: `單趟${oneWayKm}公里${oneWayM}公尺來回一趟，離${targetKm}公里還差幾公尺？`,
    placeholder: '輸入公尺數（如 1200）',
    answer: String(diffM),
    aliases: [`${diffM}公尺`, ans],
    numericAnswer: diffM,
    hint: `「來回」代表走了 2 趟！先算 ${oneWayTotal} × 2 ＝ ${roundTotal} 公尺，再用 ${targetKm * 1000} 公尺去減！`,
    solution: `來回共 ${oneWayTotal} × 2 ＝ ${roundTotal} 公尺；目標 ${targetKm * 1000} － ${roundTotal} ＝ ${diffM} 公尺（${ans}）。`,
    errorTip: '看到題目出現「來回」兩個字，一定要記得乘以 2！',
  };
}

// ----------------------------------------------------------------------------
// 1~3 年級基礎充電站出題生成器
// ----------------------------------------------------------------------------
export function generateRemediationQuestion(nodeId) {
  switch (nodeId) {
    case 'G1_ADD_SUB': {
      const isAdd = Math.random() > 0.5;
      if (isAdd) {
        const a = randInt(6, 9);
        const b = randInt(5, 9);
        return {
          nodeId, unitTitle: '🫧 一年級充電｜20以內進位加法', difficulty: '易', prereqIds: [],
          type: 'input', prompt: '快算熱身！試著用「湊十法」秒殺這題：',
          exprHtml: `${a} ＋ ${b} ＝ ？`, plainQuestion: `${a} + ${b}`,
          placeholder: '輸入數字', answer: String(a + b), numericAnswer: a + b,
          hint: `把 ${b} 分成 ${10 - a} 和 ${b - (10 - a)}，先湊成 10 再加！`,
          solution: `${a} ＋ ${b} ＝ ${a + b}。`,
        };
      }
      const a = randInt(11, 18);
      const b = randInt(a - 9, 9);
      return {
        nodeId, unitTitle: '🫧 一年級充電｜20以內退位減法', difficulty: '易', prereqIds: [],
        type: 'input', prompt: '快算熱身！用破十法算出答案：',
        exprHtml: `${a} － ${b} ＝ ？`, plainQuestion: `${a} - ${b}`,
        placeholder: '輸入數字', answer: String(a - b), numericAnswer: a - b,
        hint: `先用 10 － ${b} ＝ ${10 - b}，再加上個位的 ${a - 10}！`,
        solution: `${a} － ${b} ＝ ${a - b}。`,
      };
    }
    case 'G2_BORROW_SUB': {
      const a = randInt(202, 605);
      const b = randInt(68, 189);
      return {
        nodeId, unitTitle: '☁️ 二年級充電｜三位數退位減法', difficulty: '易', prereqIds: [],
        type: 'input', prompt: '在計算紙寫出直式，小心借位再填答案：',
        exprHtml: `${a} － ${b} ＝ ？`, plainQuestion: `${a} - ${b}`,
        placeholder: '輸入數字', answer: String(a - b), numericAnswer: a - b,
        hint: '從個位開始減，不夠減就向十位借 1（如果十位是 0，就先向百位借 1 變 10 個十）！',
        solution: `${a} － ${b} ＝ ${a - b}。`,
      };
    }
    case 'G2_MUL_TABLE': {
      const a = randInt(4, 9);
      const b = randInt(4, 9);
      return {
        nodeId, unitTitle: '⭐ 二年級充電｜九九乘法閃電站', difficulty: '易', prereqIds: [],
        type: 'input', prompt: '九九乘法閃電挑戰！',
        exprHtml: `${a} × ${b} ＝ ？`, plainQuestion: `${a} × ${b}`,
        placeholder: '輸入數字', answer: String(a * b), numericAnswer: a * b,
        hint: `想一想 ${a} 的乘法口訣，${a} 個 ${b} 加起來是多少？`,
        solution: `${a} × ${b} ＝ ${a * b}。`,
      };
    }
    case 'G2_CM_M': {
      const m = randInt(2, 7);
      const cm = pick([5, 18, 40, 75]);
      const ans = m * 100 + cm;
      return {
        nodeId, unitTitle: '📏 二年級充電｜公尺與公分換算', difficulty: '易', prereqIds: [],
        type: 'input', prompt: '1 公尺 ＝ 100 公分，算算看下面等於幾公分：',
        exprHtml: `${m} 公尺 ${cm} 公分 ＝（ ？）公分`, plainQuestion: `${m}公尺${cm}公分等於幾公分`,
        placeholder: '輸入公分數', answer: String(ans), numericAnswer: ans,
        hint: `${m} 公尺是 ${m * 100} 公分，再加上 ${cm} 公分！`,
        solution: `${m} × 100 ＋ ${cm} ＝ ${ans} 公分。`,
      };
    }
    case 'G3_DIV_REM': {
      const d = randInt(3, 9);
      const q = randInt(3, 8);
      const r = randInt(1, d - 1);
      const n = d * q + r;
      return {
        nodeId, unitTitle: '🎀 三年級充電｜有餘數的除法', difficulty: '中', prereqIds: [],
        type: 'input', prompt: '這是假分數換帶分數的超重要基本功！請算出「商」和「餘數」：',
        exprHtml: `${n} ÷ ${d} ＝（ ？…？ ）`, plainQuestion: `${n} ÷ ${d} 的商和餘數`,
        placeholder: '例：4...2（或 4餘2）',
        answer: `${q}...${r}`,
        aliases: [`${q}…${r}`, `${q}餘${r}`, `${q} 餘 ${r}`, `${q} ... ${r}`],
        hint: `想一想 ${d} 乘以幾最接近 ${n} 又不會超過 ${n}？記得餘數一定要比除數 ${d} 小！`,
        solution: `${d} × ${q} ＝ ${d * q}，${n} － ${d * q} ＝ ${r}，所以商是 ${q}、餘數是 ${r}（${q}...${r}）。`,
      };
    }
    case 'G3_MUL_2D': {
      const a = randInt(14, 48);
      const b = randInt(3, 8);
      return {
        nodeId, unitTitle: '🧁 三年級充電｜二位數 × 一位數', difficulty: '中', prereqIds: [],
        type: 'input', prompt: '請在計算紙寫出直式乘法，注意進位喔：',
        exprHtml: `${a} × ${b} ＝ ？`, plainQuestion: `${a} × ${b}`,
        placeholder: '輸入數字', answer: String(a * b), numericAnswer: a * b,
        hint: `先算個位 ${a % 10} × ${b}，進位記在十位上，再算十位 ${Math.floor(a / 10)} × ${b} 加上進位！`,
        solution: `${a} × ${b} ＝ ${a * b}。`,
      };
    }
    case 'G3_FRAC_UNIT': {
      const den = pick([4, 5, 6, 8]);
      const whole = randInt(2, 4);
      const ans = den * whole;
      return {
        nodeId, unitTitle: '🍰 三年級充電｜分數與整數 1 的關係', difficulty: '易', prereqIds: [],
        type: 'input', prompt: `1 個披薩平分成 ${den} 片，1 片是 1/${den} 個披薩。請問 ${whole} 個完整的披薩，一共有幾片（也就是幾個 1/${den}）？`,
        exprHtml: `${whole} ＝ （ ？） / ${den}`, plainQuestion: `${whole} 等於多少個 1/${den}？`,
        placeholder: '輸入分子數字', answer: String(ans), numericAnswer: ans,
        hint: `1 個披薩有 ${den} 片，那 ${whole} 個披薩就是 ${den} × ${whole} 片！`,
        solution: `${whole} ＝ ${ans}/${den}，所以是 ${ans} 個 1/${den}。`,
      };
    }
    case 'G3_DEC_1D':
    default: {
      const a = randInt(14, 78);
      const b = randInt(6, 35);
      const ans = ((a + b) / 10).toFixed(1).replace(/\.0$/, '');
      return {
        nodeId: 'G3_DEC_1D', unitTitle: '💧 三年級充電｜一位小數加減', difficulty: '易', prereqIds: [],
        type: 'input', prompt: '練習把小數點對齊，算算看這題一位小數加法：',
        exprHtml: `${(a / 10).toFixed(1)} ＋ ${(b / 10).toFixed(1)} ＝ ？`,
        plainQuestion: `${(a / 10).toFixed(1)} + ${(b / 10).toFixed(1)}`,
        placeholder: '例：5.4', answer: ans, aliases: [((a + b) / 10).toFixed(1)],
        numericAnswer: (a + b) / 10,
        hint: '把小數點上下對齊，十分位滿 10 要進 1 到個位喔！',
        solution: `${(a / 10).toFixed(1)} ＋ ${(b / 10).toFixed(1)} ＝ ${((a + b) / 10).toFixed(1)}。`,
      };
    }
  }
}

export function generateMathQuestion(unitId, difficulty = 'ALL') {
  if (unitId === 'MIXED') {
    unitId = pick(MATH_UNITS_4A).id;
  }
  switch (unitId) {
    case 'M4A_U6': return genU6Fraction(difficulty);
    case 'M4A_U7': return genU7Pattern(difficulty);
    case 'M4A_U8': return genU8FourOps(difficulty);
    case 'M4A_U9': return genU9Decimal(difficulty);
    case 'M4A_U10': return genU10Length(difficulty);
    default: return generateRemediationQuestion(unitId);
  }
}
