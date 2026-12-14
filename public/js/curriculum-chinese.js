// ============================================================================
// 康軒版 四上國語期末考（第 7~12 課）
// 包含：生字練字卡（注音/部首/筆畫/部件/書寫撇步）、字音字形/語詞測驗、造句練習
// ============================================================================

export const CHINESE_LESSONS_4A = [
  {
    id: 'C4A_L7',
    lessonNum: 7,
    title: '第七課｜美味的一堂課',
    short: 'L7 美味的一堂課',
    theme: '多元飲食文化・說明與記敘',
    chars: [
      { char: '材', zhuyin: 'ㄘㄞˊ', radical: '木', strokes: 7, firstStroke: '橫', structure: '左右結構', parts: '木 ＋ 才', words: ['食材', '材料', '木材'], strokeTip: '左邊「木」的捺改為點，讓右邊「才」站得穩穩的！' },
      { char: '醬', zhuyin: 'ㄐㄧㄤˋ', radical: '酉', strokes: 18, firstStroke: '豎/撇', structure: '上下結構', parts: '將 ＋ 酉', words: ['醬油', '果醬', '番茄醬'], strokeTip: '上半「將」寫緊湊一點，下半「酉」裡面有一短橫千萬別漏掉！' },
      { char: '義', zhuyin: 'ㄧˋ', radical: '羊', strokes: 13, firstStroke: '點', structure: '上下結構', parts: '羊（無尾）＋ 我', words: ['義大利麵', '意義', '正義'], strokeTip: '上面是羊的變形（直豎不出頭），下面「我」的斜鉤要舒展。' },
      { char: '麵', zhuyin: 'ㄇㄧㄢˋ', radical: '麥', strokes: 20, firstStroke: '橫', structure: '左右結構', parts: '麥 ＋ 面', words: ['麵條', '麵包', '義大利麵'], strokeTip: '筆畫較多，左邊「麥」寫瘦長、最後捺畫托住右邊「面」。' },
      { char: '郁', zhuyin: 'ㄩˋ', radical: '邑', strokes: 9, firstStroke: '橫', structure: '左右結構', parts: '有 ＋ 阝（右耳）', words: ['濃郁', '芬芳馥郁'], strokeTip: '左邊是「有」，右邊是右耳旁「阝」，豎畫拉長最優雅。' },
      { char: '壽', zhuyin: 'ㄕㄡˋ', radical: '士', strokes: 14, firstStroke: '橫', structure: '上下結構', parts: '士 ＋ 工 ＋ 口 ＋ 寸', words: ['壽司', '長壽', '祝壽'], strokeTip: '上方三橫間距要平均，最下面「寸」的點別忘記！' },
      { char: '醋', zhuyin: 'ㄘㄨˋ', radical: '酉', strokes: 15, firstStroke: '橫', structure: '左右結構', parts: '酉 ＋ 昔', words: ['醋飯', '白醋', '吃醋'], strokeTip: '跟酒、醬一樣都是「酉」部，代表和發酵食物有關！' },
      { char: '未', zhuyin: 'ㄨㄟˋ', radical: '木', strokes: 5, firstStroke: '橫', structure: '獨體結構', parts: '上短橫、下長橫', words: ['未來', '未知', '未必'], strokeTip: '小心跟「末」區分：「未」是上短下長，「末」是上長下短！' },
    ],
    sentencePrompt: '試著用「濃郁」或「不僅……還……」造一個描寫你喜歡的食物的句子：',
    quizzes: [
      {
        q: '下列哪一個詞語的「未／末」用字完全正確？',
        choices: ['週末假期、未知世界', '週未假期、末知世界', '末來夢想、期末考試', '細枝未節、未來計畫'],
        answer: '週末假期、未知世界',
        explain: '「末」上長下短，表示尾端（週末、期末）；「未」上短下長，表示還沒有（未來、未知）。',
        prereq: 'CH_SIMILAR',
      },
      {
        q: '「這道咖哩的香氣非常濃『郁』。」請問「郁」的正確注音是？',
        choices: ['ㄩˋ', 'ㄧㄡˇ', 'ㄧˋ', 'ㄩㄝˋ'],
        answer: 'ㄩˋ',
        explain: '「郁」讀作 ㄩˋ（濃郁），形容香氣或色彩濃厚。',
      },
      {
        q: '觀察「醬」和「醋」這兩個字，它們都有哪一個共同的部首（和釀造食物有關）？',
        choices: ['酉部', '西部', '水部', '食部'],
        answer: '酉部',
        explain: '「酉」原本像裝酒的罈子，所以酒、醬、醋、酸、酵都是酉部！',
        prereq: 'CH_RADICALS',
      },
    ],
  },
  {
    id: 'C4A_L8',
    lessonNum: 8,
    title: '第八課｜建築界的長頸鹿',
    short: 'L8 建築界的長頸鹿',
    theme: '摩天大樓與科技建築・說明文',
    chars: [
      { char: '築', zhuyin: 'ㄓㄨˊ', radical: '竹', strokes: 16, firstStroke: '撇', structure: '上下結構', parts: '竹 ＋ 工 ＋ 凡 ＋ 木', words: ['建築', '構築', '築巢'], strokeTip: '上面「竹」寫扁平，中間「工、凡」緊湊，底下的「木」穩穩撐住。' },
      { char: '頸', zhuyin: 'ㄐㄧㄥˇ', radical: '頁', strokes: 16, firstStroke: '橫', structure: '左右結構', parts: '巠 ＋ 頁', words: ['長頸鹿', '頸部', '引頸期盼'], strokeTip: '部首是「頁」（和頭頸有關），注意讀音是三聲 ㄐㄧㄥˇ，不是 ㄐㄧㄣˇ！' },
      { char: '塔', zhuyin: 'ㄊㄚˇ', radical: '土', strokes: 13, firstStroke: '橫', structure: '左右結構', parts: '土 ＋ 荅', words: ['高塔', '鐵塔', '燈塔'], strokeTip: '左邊「土」提畫收短，右邊草字頭下是「合」，不要和「答、踏」搞混！' },
      { char: '踏', zhuyin: 'ㄊㄚˋ', radical: '足', strokes: 15, firstStroke: '豎', structure: '左右結構', parts: '足 ＋ 水 ＋ 日', words: ['踏實', '腳踏車', '踏青'], strokeTip: '足字旁代表和腳的動作有關，右邊是「水」加「日」。' },
      { char: '迅', zhuyin: 'ㄒㄩㄣˋ', radical: '辵', strokes: 6, firstStroke: '折', structure: '半包圍', parts: '卂 ＋ 辶', words: ['迅速', '迅雷不及掩耳'], strokeTip: '半包圍結構「辶」部，筆順是「先寫裡面，最後寫辶」！' },
      { char: '訊', zhuyin: 'ㄒㄩㄣˋ', radical: '言', strokes: 10, firstStroke: '點', structure: '左右結構', parts: '言 ＋ 卂', words: ['訊息', '通訊', '資訊'], strokeTip: '左邊言字旁代表消息、話語，和「迅（速度）」要分清楚。' },
      { char: '鋼', zhuyin: 'ㄍㄤ', radical: '金', strokes: 16, firstStroke: '撇', structure: '左右結構', parts: '金 ＋ 岡', words: ['鋼筋', '鋼鐵', '鋼琴'], strokeTip: '金字旁代表金屬，右邊「岡」框內寫正，不要寫成「剛」！' },
      { char: '穩', zhuyin: 'ㄨㄣˇ', radical: '禾', strokes: 19, firstStroke: '撇', structure: '左右結構', parts: '禾 ＋ 㥯', words: ['穩固', '安穩', '穩定'], strokeTip: '左邊「禾」窄長，右邊由上而下「爫、工、彐、心」要對齊中軸。' },
    ],
    sentencePrompt: '試著用「譬喻法」（像……一樣）或「迅速」造一個介紹高大建築物的句子：',
    quizzes: [
      {
        q: '下面哪一組「迅／訊」的用字完全正確？',
        choices: ['迅速到達、傳遞訊息', '訊息到達、傳遞迅速', '訓速到達、通迅軟體', '迅練身體、資迅科技'],
        answer: '迅速到達、傳遞訊息',
        explain: '「迅」有走之部（辶），跟速度快有關；「訊」有言部，跟消息通知有關。',
        prereq: 'CH_SIMILAR',
      },
      {
        q: '寫「迅」這個字時，正確的筆順原則是？',
        choices: ['先寫裡面的「卂」，最後寫「辶」', '先寫「辶」，再寫裡面的「卂」', '先寫最下面那一捺', '隨便哪裡開始都可以'],
        answer: '先寫裡面的「卂」，最後寫「辶」',
        explain: '凡是「辶（辵部）」和「廴」的半包圍字（如迅、這、遠、建），筆順都是先內後外！',
        prereq: 'CH_STROKE_RULES',
      },
      {
        q: '「建築界的長頸鹿」這課標題運用了哪一種修辭法，把摩天大樓比喻成長頸鹿？',
        choices: ['譬喻法', '排比法', '設問法', '倒反法'],
        answer: '譬喻法',
        explain: '把高聳修長的摩天大樓比作動物界最高的長頸鹿，這就是生動的譬喻法！',
      },
    ],
  },
  {
    id: 'C4A_L9',
    lessonNum: 9,
    title: '第九課｜請到我的家鄉來',
    short: 'L9 請到我的家鄉來',
    theme: '世界各國風情・散列式寫作',
    chars: [
      { char: '鄉', zhuyin: 'ㄒㄧㄤ', radical: '邑', strokes: 13, firstStroke: '折', structure: '左中右', parts: '幺 ＋ 艮 ＋ 阝', words: ['家鄉', '鄉村', '故鄉'], strokeTip: '左中右三等分要緊密靠在一起，才不會寫得散開喔！' },
      { char: '邀', zhuyin: 'ㄧㄠ', radical: '辵', strokes: 16, firstStroke: '撇', structure: '半包圍', parts: '敫 ＋ 辶', words: ['邀請', '邀約', '受邀'], strokeTip: '一樣是「辶」部，先寫完右上的「敫」，最後再寫走之底！' },
      { char: '港', zhuyin: 'ㄍㄤˇ', radical: '水', strokes: 12, firstStroke: '點', structure: '左右結構', parts: '氵 ＋ 巷', words: ['港口', '漁港', '海港'], strokeTip: '右邊「巷」下面的「巳」要封口，注意不要寫成「己」或「已」！' },
      { char: '灣', zhuyin: 'ㄨㄢ', radical: '水', strokes: 25, firstStroke: '點', structure: '左右結構', parts: '氵 ＋ 彎', words: ['臺灣', '海灣', '港灣'], strokeTip: '筆畫很多！先寫三點水，右上先寫中間「言」再寫兩邊「糸」，底下寫「弓」。' },
      { char: '漁', zhuyin: 'ㄩˊ', radical: '水', strokes: 14, firstStroke: '點', structure: '左右結構', parts: '氵 ＋ 魚', words: ['漁村', '漁夫', '漁港'], strokeTip: '加三點水的「漁」表示捕魚活動（漁夫、漁船）；沒水字旁的「魚」指動物本身。' },
      { char: '鮮', zhuyin: 'ㄒㄧㄢ', radical: '魚', strokes: 17, firstStroke: '撇', structure: '左右結構', parts: '魚 ＋ 羊', words: ['新鮮', '海鮮', '鮮豔'], strokeTip: '魚和羊合起來就是「鮮」，古人覺得魚肉和羊肉一起煮最鮮美！' },
      { char: '產', zhuyin: 'ㄔㄢˇ', radical: '生', strokes: 11, firstStroke: '點', structure: '半包圍', parts: '立（變形）＋ 厂 ＋ 生', words: ['特產', '農產', '生產'], strokeTip: '撇畫拉長包住裡面的「生」，最後一橫穩穩收尾。' },
      { char: '景', zhuyin: 'ㄐㄧㄥˇ', radical: '日', strokes: 12, firstStroke: '豎', structure: '上下結構', parts: '日 ＋ 京', words: ['風景', '景色', '景點'], strokeTip: '上面「日」寫扁一些，下面「京」的長橫要拉開撐住整個字。' },
    ],
    sentencePrompt: '仿照本課，寫一句熱情的句子邀請朋友到你的家鄉「新店」玩吧！',
    quizzes: [
      {
        q: '下列哪一句的「魚／漁」使用正確？',
        choices: ['漁夫在漁港賣新鮮的魚。', '魚夫在魚港賣新鮮的漁。', '媽媽買了一條大漁回家煮湯。', '海裡有好多彩色的熱帶漁。'],
        answer: '漁夫在漁港賣新鮮的魚。',
        explain: '「漁」指捕魚的人、船、地點（漁夫、漁港）；「魚」指水裡的生物。',
        prereq: 'CH_SIMILAR',
      },
      {
        q: '「臺灣」的「灣」右上角「亦/絲」結構（彎的上半部），正確的筆順規則是？',
        choices: ['先寫中間的「言」，再寫左右兩邊的「糸」', '從左邊的「糸」一路寫到右邊', '先寫最底下的「弓」', '隨意順序皆可'],
        answer: '先寫中間的「言」，再寫左右兩邊的「糸」',
        explain: '左右對稱且中間有主幹的字（如小、水、彎、樂），筆順通常是「先中間，後兩邊」！',
        prereq: 'CH_STROKE_RULES',
      },
    ],
  },
  {
    id: 'C4A_L10',
    lessonNum: 10,
    title: '第十課｜奇幻旋律',
    short: 'L10 奇幻旋律',
    theme: '魔法故事與音樂想像',
    chars: [
      { char: '旋', zhuyin: 'ㄒㄩㄢˊ', radical: '方', strokes: 11, firstStroke: '點', structure: '左右結構', parts: '方 ＋ 𠂉 ＋ 疋', words: ['旋律', '旋轉', '盤旋'], strokeTip: '左邊「方」寫窄，右邊「疋」最後一捺要大方舒展開來！' },
      { char: '律', zhuyin: 'ㄌㄩˋ', radical: '彳', strokes: 9, firstStroke: '撇', structure: '左右結構', parts: '彳 ＋ 聿', words: ['旋律', '規律', '紀律'], strokeTip: '雙人旁兩撇平行，右邊「聿」的五條橫畫間距要均勻，豎畫穿中到底！' },
      { char: '盜', zhuyin: 'ㄉㄠˋ', radical: '皿', strokes: 12, firstStroke: '點', structure: '上下結構', parts: '次 ＋ 皿', words: ['強盜', '海盜', '盜竊'], strokeTip: '左上角是三點水（不是兩點冰喔！），下面「皿」底橫拉長托住。' },
      { char: '邁', zhuyin: 'ㄇㄞˋ', radical: '辵', strokes: 16, firstStroke: '橫', structure: '半包圍', parts: '萬 ＋ 辶', words: ['邁步', '邁向', '年邁'], strokeTip: '先寫裡面的「萬」，最後再寫「辶」喔！' },
      { char: '困', zhuyin: 'ㄎㄨㄣˋ', radical: '囗', strokes: 7, firstStroke: '豎', structure: '全包圍', parts: '囗 ＋ 木', words: ['困難', '圍困', '困住'], strokeTip: '全包圍筆順口訣：「先外、後內、再封口」！最後才畫最下面那橫！' },
      { char: '龐', zhuyin: 'ㄆㄤˊ', radical: '龍', strokes: 19, firstStroke: '點', structure: '半包圍', parts: '广 ＋ 龍', words: ['龐大', '臉龐'], strokeTip: '「广」的撇畫包住裡面的「龍」，把「龍」寫在右下角重心最穩。' },
      { char: '榮', zhuyin: 'ㄖㄨㄥˊ', radical: '木', strokes: 14, firstStroke: '點', structure: '上下結構', parts: '炏 ＋ 冖 ＋ 木', words: ['光榮', '繁榮', '榮譽'], strokeTip: '上面是兩個「火」，中間禿寶蓋「冖」要夠寬才能蓋住底下的「木」。' },
      { char: '遍', zhuyin: 'ㄅㄧㄢˋ', radical: '辵', strokes: 12, firstStroke: '點', structure: '半包圍', parts: '扁 ＋ 辶', words: ['普遍', '一遍', '遍布'], strokeTip: '裡面是「扁」，注意不要寫成「偏（人部）」或「篇（竹部）」！' },
    ],
    sentencePrompt: '試著用「奇幻」或「只要……就……」造一個充滿想像力的魔法句子：',
    quizzes: [
      {
        q: '寫全包圍結構的「困」（或國、圓）時，最後一筆一定是？',
        choices: ['最下面封口的那一橫', '裡面的木字最後一捺', '左邊的第一豎', '上面那一橫'],
        answer: '最下面封口的那一橫',
        explain: '全包圍字（囗部）的黃金口訣：「先外、後內、再封口」！',
        prereq: 'CH_STROKE_RULES',
      },
      {
        q: '「這首曲子我已經練了三□□，連故事□□章都背熟了。」空格依序應填入？',
        choices: ['遍、篇', '篇、遍', '偏、遍', '遍、偏'],
        answer: '遍、篇',
        explain: '「遍」（辶部）表示次數（三遍）；「篇」（竹部）跟文章書籍有關（篇章）。',
        prereq: 'CH_SIMILAR',
      },
    ],
  },
  {
    id: 'C4A_L11',
    lessonNum: 11,
    title: '第十一課｜兔子先生等等我',
    short: 'L11 兔子先生等等我',
    theme: '經典童話・愛麗絲夢遊仙境',
    chars: [
      { char: '兔', zhuyin: 'ㄊㄨˋ', radical: '儿', strokes: 8, firstStroke: '撇', structure: '獨體結構', parts: '免 ＋ 點（小尾巴！）', words: ['兔子', '白兔', '玉兔'], strokeTip: '千萬別忘記最後那一「點」！沒有點就變成「免」，那是兔子可愛的短尾巴！' },
      { char: '懷', zhuyin: 'ㄏㄨㄞˊ', radical: '心', strokes: 19, firstStroke: '點', structure: '左右結構', parts: '忄 ＋ 褱', words: ['懷錶', '懷念', '關懷'], strokeTip: '豎心旁筆順：先左點、再右點、最後中間一豎！' },
      { char: '錶', zhuyin: 'ㄅㄧㄠˇ', radical: '金', strokes: 16, firstStroke: '撇', structure: '左右結構', parts: '金 ＋ 表', words: ['懷錶', '手錶', '電子錶'], strokeTip: '金字旁代表計時器（懷錶、手錶）；表達、表格則用不帶金字旁的「表」。' },
      { char: '慌', zhuyin: 'ㄏㄨㄤ', radical: '心', strokes: 13, firstStroke: '點', structure: '左右結構', parts: '忄 ＋ 荒', words: ['慌張', '驚慌', '不慌不忙'], strokeTip: '心裡著急所以是豎心旁「忄」，右邊「荒」中間是「亡」不是「充」喔！' },
      { char: '張', zhuyin: 'ㄓㄤ', radical: '弓', strokes: 11, firstStroke: '折', structure: '左右結構', parts: '弓 ＋ 長', words: ['慌張', '緊張', '張開'], strokeTip: '左邊「弓」寫瘦一點，右邊「長」的捺畫舒展。' },
      { char: '洞', zhuyin: 'ㄉㄨㄥˋ', radical: '水', strokes: 9, firstStroke: '點', structure: '左右結構', parts: '氵 ＋ 同', words: ['樹洞', '山洞', '洞穴'], strokeTip: '左窄右寬，「同」字的外框寫端正。' },
      { char: '奇', zhuyin: 'ㄑㄧˊ', radical: '大', strokes: 8, firstStroke: '橫', structure: '上下結構', parts: '大 ＋ 可', words: ['奇妙', '好奇', '奇怪'], strokeTip: '上面的「大」最後捺畫改為點，下面「可」的橫畫要拉長！' },
      { char: '夢', zhuyin: 'ㄇㄥˋ', radical: '夕', strokes: 14, firstStroke: '橫', structure: '上下結構', parts: '艹 ＋ 罒 ＋ 冖 ＋ 夕', words: ['夢想', '做夢', '夢幻'], strokeTip: '分四層寫扁平才不會超格，最下面是「夕」（和夜晚做夢有關！）。' },
    ],
    sentencePrompt: '如果你跟著兔子先生掉進奇幻樹洞，會看到什麼？用「忽然……原來……」造一個句子：',
    quizzes: [
      {
        q: '寫「懷」、「慌」左邊的豎心旁（忄）時，正確的筆順是？',
        choices: ['先左點、再右點、最後寫中間的豎', '先寫中間的豎、再點左右', '從上到下一筆畫完', '先右點再左點'],
        answer: '先左點、再右點、最後寫中間的豎',
        explain: '豎心旁（忄）口訣：「先兩點，後一豎」（左點 → 右點 → 中豎）！',
        prereq: 'CH_STROKE_RULES',
      },
      {
        q: '「兔子先生急忙從口袋裡掏出□□看時間。」空格應填入哪個詞？',
        choices: ['懷錶', '懷表', '壞錶', '壞表'],
        answer: '懷錶',
        explain: '「懷錶」是放在懷裡或口袋的計時器，計時器用金部的「錶」。',
        prereq: 'CH_SIMILAR',
      },
    ],
  },
  {
    id: 'C4A_L12',
    lessonNum: 12,
    title: '第十二課｜老鞋匠和小精靈',
    short: 'L12 老鞋匠和小精靈',
    theme: '感恩與助人・格林童話',
    chars: [
      { char: '鞋', zhuyin: 'ㄒㄧㄝˊ', radical: '革', strokes: 15, firstStroke: '橫', structure: '左右結構', parts: '革 ＋ 圭', words: ['皮鞋', '鞋匠', '球鞋'], strokeTip: '左邊「革」代表皮革，右邊是兩個「土」（圭）疊在一起。' },
      { char: '匠', zhuyin: 'ㄐㄧㄤˋ', radical: '匚', strokes: 6, firstStroke: '橫', structure: '半包圍', parts: '匚 ＋ 斤', words: ['鞋匠', '工匠', '木匠'], strokeTip: '「匚」部筆順特別注意：先寫上面那一橫 → 再寫裡面的「斤」 → 最後寫左豎折！' },
      { char: '精', zhuyin: 'ㄐㄧㄥ', radical: '米', strokes: 14, firstStroke: '點', structure: '左右結構', parts: '米 ＋ 青', words: ['精靈', '精緻', '精神'], strokeTip: '左邊「米」最後一捺改為點，右邊「青」下半是「月」。' },
      { char: '靈', zhuyin: 'ㄌㄧㄥˊ', radical: '雨', strokes: 24, firstStroke: '橫', structure: '上下結構', parts: '雨 ＋ 品（三口）＋ 巫', words: ['精靈', '靈巧', '心靈'], strokeTip: '雖然有 24 畫，但拆成「雨 ＋ 三個口 ＋ 巫」超好記！每層寫扁就不怕擠。' },
      { char: '縫', zhuyin: 'ㄈㄥˊ', radical: '糸', strokes: 17, firstStroke: '折', structure: '左右結構', parts: '糸 ＋ 逢', words: ['縫製', '縫補', '裁縫'], strokeTip: '絞絲旁代表針線，多音字注意：動詞讀 ㄈㄥˊ（縫衣服），名詞讀 ㄈㄥˋ（門縫）。' },
      { char: '製', zhuyin: 'ㄓˋ', radical: '衣', strokes: 14, firstStroke: '撇', structure: '上下結構', parts: '制 ＋ 衣', words: ['製作', '縫製', '手製'], strokeTip: '上面是「制」，下面是「衣」，和製造衣物器物有關！' },
      { char: '革', zhuyin: 'ㄍㄜˊ', radical: '革', strokes: 9, firstStroke: '橫', structure: '獨體結構', parts: '皮革部首本身', words: ['皮革', '改革', '革新'], strokeTip: '中間「口」寫扁，最後一豎從頭穿過中央直到底部，寫直就很好看！' },
      { char: '驚', zhuyin: 'ㄐㄧㄥ', radical: '馬', strokes: 22, firstStroke: '橫', structure: '上下結構', parts: '敬 ＋ 馬', words: ['驚喜', '驚訝', '吃驚'], strokeTip: '上「敬」下「馬」，底下馬的四點水要排整齊。' },
    ],
    sentencePrompt: '老鞋匠為了感謝小精靈，幫他們做新衣服。試著用「感激」或「為了……決定……」造一個溫暖的句子：',
    quizzes: [
      {
        q: '寫「匠」（匚部）時，最後一筆是哪一筆？',
        choices: ['左邊向下的「豎折」（└）', '裡面的「斤」最後一豎', '最上面的橫', '裡面第一撇'],
        answer: '左邊向下的「豎折」（└）',
        explain: '左三包圍「匚」部（如匠、區、醫）的標準筆順是：先頂橫 → 再寫裡面 → 最後一筆豎折收尾！',
        prereq: 'CH_STROKE_RULES',
      },
      {
        q: '「老鞋匠仔細『縫』好皮鞋，並把門『縫』關緊。」這兩個「縫」的讀音依序是？',
        choices: ['ㄈㄥˊ、ㄈㄥˋ', 'ㄈㄥˋ、ㄈㄥˊ', 'ㄈㄥˊ、ㄈㄥˊ', 'ㄈㄥˋ、ㄈㄥˋ'],
        answer: 'ㄈㄥˊ、ㄈㄥˋ',
        explain: '動作（縫補、縫製）讀二聲 ㄈㄥˊ；裂開的空隙（門縫、縫隙）讀四聲 ㄈㄥˋ！',
      },
    ],
  },
];

// 國語 1~3 年級基礎充電站題庫
export const CHINESE_REMEDY_NODES = [
  {
    id: 'CH_STROKE_RULES',
    gradeLabel: '國語基本功',
    title: '黃金筆順七大規則',
    icon: '🖌️',
    helpsWith: '寫出漂亮又標準的國字筆順（辶/匚/囗/忄）',
    questions: [
      {
        q: '遇到「辶」部（例如：迅、邀、遍、遠），筆順口訣是什麼？',
        choices: ['先寫裡面，最後再寫「辶」', '先寫「辶」，再寫裡面', '先寫長捺，再寫點'],
        answer: '先寫裡面，最後再寫「辶」',
        explain: '走之底（辶）和建字底（廴）都是先寫右上裡面的部件，最後才把底部包起來！',
      },
      {
        q: '遇到全包圍「囗」部（例如：困、國、園），正確順序是？',
        choices: ['先外框、再寫裡面、最後底橫封口', '先畫完一個正方形，再填裡面', '先寫裡面再畫外框'],
        answer: '先外框、再寫裡面、最後底橫封口',
        explain: '就像蓋房子一樣，留門把家具放進去後，最後才關門封口！',
      },
      {
        q: '寫「十」、「土」、「干」這種橫豎相交的字，基本規則是？',
        choices: ['先橫後豎', '先豎後橫', '由下往上'],
        answer: '先橫後豎',
        explain: '基本筆順原則：「先橫後豎、先撇後捺、從上到下、從左到右」。',
      },
    ],
  },
  {
    id: 'CH_SIMILAR',
    gradeLabel: '國語基本功',
    title: '火眼金睛形近字',
    icon: '🔎',
    helpsWith: '考試改錯字不失分（未/末、魚/漁、遍/篇、表/錶）',
    questions: [
      {
        q: '「上短下長」的是哪一個字？',
        choices: ['未（未來）', '末（期末）'],
        answer: '未（未來）',
        explain: '記憶法：「未」來還會長大，所以上面還短短的；期「末」已經到頂了，所以上面長長的！',
      },
      {
        q: '「捕魚的船」應該寫作哪一個詞？',
        choices: ['漁船', '魚船'],
        answer: '漁船',
        explain: '跟捕魚活動相關的人、船、港都加三點水「漁」！',
      },
      {
        q: '「戴在手腕上看時間的東西」應該寫成？',
        choices: ['手錶', '手表'],
        answer: '手錶',
        explain: '計時器用金部的「錶」（手錶、懷錶）。',
      },
    ],
  },
];

export function getAllChineseChars(customChars = []) {
  const base = CHINESE_LESSONS_4A.flatMap((l) =>
    l.chars.map((c) => ({ ...c, lessonId: l.id, lessonShort: l.short }))
  );
  const custom = (customChars || []).map((ch) => ({
    char: ch,
    zhuyin: '自訂',
    radical: '自訂生字',
    strokes: 10,
    firstStroke: '',
    structure: '家長自訂練習字',
    parts: '老師額外指定練習',
    words: [ch],
    strokeTip: '對準米字格十字中心線，保持筆畫均勻工整！',
    lessonId: 'CUSTOM',
    lessonShort: '家長自訂',
  }));
  return [...base, ...custom];
}
