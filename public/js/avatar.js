// ============================================================================
// 原創天藍三麗鷗風「分層 SVG 紙娃娃換裝系統」（兼大頭貼 Profile Pic & AI 小夥伴）
// 4 隻軟萌角色 × 5 層換裝配件 × 5 種互動表情
// ============================================================================

export const WARDROBE_CATEGORIES = [
  { id: 'base', label: '🐾 小夥伴' },
  { id: 'headwear', label: '🎀 頭飾' },
  { id: 'outfit', label: '👗 服裝' },
  { id: 'face', label: '✨ 臉部妝飾' },
  { id: 'prop', label: '🪄 手持小物' },
  { id: 'frame', label: '☁️ 頭像背景' },
];

export const WARDROBE_ITEMS = [
  // 角色本體
  { id: 'cloud_pup', cat: 'base', name: '雲寶大耳狗', icon: '🐶', price: 0 },
  { id: 'berry_bunny', cat: 'base', name: '莓果垂耳兔', icon: '🐰', price: 0 },
  { id: 'milk_kitty', cat: 'base', name: '奶昔小甜貓', icon: '🐱', price: 90 },
  { id: 'pudding_bear', cat: 'base', name: '布丁雲小熊', icon: '🐻', price: 110 },

  // 頭飾
  { id: 'none_head', cat: 'headwear', name: '不戴頭飾', icon: '🫧', price: 0 },
  { id: 'sky_bow', cat: 'headwear', name: '天藍大蝴蝶結', icon: '🎀', price: 0 },
  { id: 'pink_bow', cat: 'headwear', name: '櫻花粉蝴蝶結', icon: '🌸', price: 45 },
  { id: 'cloud_crown', cat: 'headwear', name: '小星星皇冠', icon: '👑', price: 80 },
  { id: 'beret_sky', cat: 'headwear', name: '畫家貝雷帽', icon: '🎨', price: 70 },
  { id: 'wizard_hat', cat: 'headwear', name: '星空魔法帽', icon: '🧙', price: 120 },
  { id: 'angel_halo', cat: 'headwear', name: '軟雲天使環', icon: '😇', price: 100 },

  // 服裝
  { id: 'none_outfit', cat: 'outfit', name: '軟萌原貌', icon: '☁️', price: 0 },
  { id: 'sailor_sky', cat: 'outfit', name: '晴空水手服', icon: '⚓', price: 0 },
  { id: 'cloud_dress', cat: 'outfit', name: '蕾絲雲洋裝', icon: '👗', price: 65 },
  { id: 'star_sweater', cat: 'outfit', name: '奶油星毛衣', icon: '🧶', price: 75 },
  { id: 'magic_cape', cat: 'outfit', name: '星夜魔法披風', icon: '✨', price: 110 },
  { id: 'berry_apron', cat: 'outfit', name: '草莓甜點圍裙', icon: '🍓', price: 85 },

  // 臉部妝飾
  { id: 'none_face', cat: 'face', name: '自然素顏', icon: '🤍', price: 0 },
  { id: 'rosy_blush', cat: 'face', name: '蜜桃粉腮紅', icon: '🍑', price: 0 },
  { id: 'star_glasses', cat: 'face', name: '星星透明眼鏡', icon: '👓', price: 60 },
  { id: 'heart_cheek', cat: 'face', name: '雙愛心貼紙', icon: '💗', price: 50 },
  { id: 'round_glasses', cat: 'face', name: '學霸圓框眼鏡', icon: '🤓', price: 55 },

  // 手持道具
  { id: 'none_prop', cat: 'prop', name: '空手揮揮', icon: '👋', price: 0 },
  { id: 'pencil_wand', cat: 'prop', name: '雲朵魔法筆', icon: '✏️', price: 0 },
  { id: 'boba_tea', cat: 'prop', name: '黑糖珍珠奶茶', icon: '🧋', price: 60 },
  { id: 'star_wand', cat: 'prop', name: '藍星許願棒', icon: '🪄', price: 90 },
  { id: 'cloud_balloon', cat: 'prop', name: '天空氣球', icon: '🎈', price: 70 },
  { id: 'shortcake', cat: 'prop', name: '草莓小蛋糕', icon: '🍰', price: 80 },

  // 頭像背景框
  { id: 'sky_clouds', cat: 'frame', name: '晴空軟雲', icon: '🌤️', price: 0 },
  { id: 'bubble_pink', cat: 'frame', name: '草莓泡泡', icon: '🫧', price: 0 },
  { id: 'starry_dream', cat: 'frame', name: '星光夢境', icon: '🌌', price: 75 },
  { id: 'rainbow_arch', cat: 'frame', name: '糖果彩虹', icon: '🌈', price: 95 },
  { id: 'mint_picnic', cat: 'frame', name: '薄荷野餐格', icon: '🌿', price: 65 },
];

export function getItemById(id) {
  return WARDROBE_ITEMS.find((x) => x.id === id);
}

// 繪製天藍三麗鷗風分層 SVG 角色（支援不同表情 mood: happy | cheering | thinking | proud | encourage）
export function renderAvatarSVG(avatarCfg, mood = 'happy') {
  const cfg = {
    base: 'cloud_pup',
    headwear: 'sky_bow',
    outfit: 'sailor_sky',
    face: 'rosy_blush',
    prop: 'pencil_wand',
    frame: 'sky_clouds',
    ...(avatarCfg || {}),
  };

  const bgLayer = renderFrame(cfg.frame);
  const bodyLayer = renderBaseBody(cfg.base);
  const outfitLayer = renderOutfit(cfg.outfit);
  const headLayer = renderBaseHead(cfg.base);
  const faceLayer = renderExpressionAndFace(mood, cfg.face, cfg.base);
  const headwearLayer = renderHeadwear(cfg.headwear);
  const propLayer = renderProp(cfg.prop);

  return `<svg viewBox="0 0 220 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="雲朵小夥伴頭像">
    ${bgLayer}
    ${bodyLayer}
    ${outfitLayer}
    ${headLayer}
    ${faceLayer}
    ${headwearLayer}
    ${propLayer}
  </svg>`;
}

function renderFrame(frame) {
  switch (frame) {
    case 'bubble_pink':
      return `
        <rect width="220" height="220" rx="34" fill="#FFEAF2"/>
        <circle cx="38" cy="44" r="18" fill="#FFFFFF" opacity="0.72"/>
        <circle cx="182" cy="54" r="14" fill="#FFD1E0" opacity="0.8"/>
        <circle cx="176" cy="176" r="22" fill="#FFFFFF" opacity="0.65"/>
        <circle cx="44" cy="174" r="12" fill="#FFD1E0" opacity="0.75"/>
      `;
    case 'starry_dream':
      return `
        <defs><linearGradient id="stBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#89B9FF"/><stop offset="100%" stop-color="#DCEBFF"/></linearGradient></defs>
        <rect width="220" height="220" rx="34" fill="url(#stBg)"/>
        <path d="M36 38 L39 45 L46 48 L39 51 L36 58 L33 51 L26 48 L33 45 Z" fill="#FFF7B2"/>
        <path d="M180 34 L182 40 L188 42 L182 44 L180 50 L178 44 L172 42 L178 40 Z" fill="#FFFFFF"/>
        <circle cx="52" cy="172" r="26" fill="#FFFFFF" opacity="0.5"/>
        <circle cx="172" cy="176" r="28" fill="#FFFFFF" opacity="0.5"/>
      `;
    case 'rainbow_arch':
      return `
        <rect width="220" height="220" rx="34" fill="#E9F7FF"/>
        <path d="M22 155 A88 88 0 0 1 198 155" fill="none" stroke="#FFB8CA" stroke-width="11"/>
        <path d="M33 155 A77 77 0 0 1 187 155" fill="none" stroke="#FFE394" stroke-width="11"/>
        <path d="M44 155 A66 66 0 0 1 176 155" fill="none" stroke="#9CE8C7" stroke-width="11"/>
        <path d="M55 155 A55 55 0 0 1 165 155" fill="none" stroke="#9DD5FF" stroke-width="11"/>
        <circle cx="38" cy="166" r="24" fill="#FFFFFF"/>
        <circle cx="182" cy="166" r="24" fill="#FFFFFF"/>
      `;
    case 'mint_picnic':
      return `
        <rect width="220" height="220" rx="34" fill="#E6FAF1"/>
        <rect x="0" y="36" width="220" height="22" fill="#FFFFFF" opacity="0.45"/>
        <rect x="0" y="96" width="220" height="22" fill="#FFFFFF" opacity="0.45"/>
        <rect x="0" y="156" width="220" height="22" fill="#FFFFFF" opacity="0.45"/>
        <rect x="44" y="0" width="22" height="220" fill="#FFFFFF" opacity="0.35"/>
        <rect x="150" y="0" width="22" height="220" fill="#FFFFFF" opacity="0.35"/>
      `;
    case 'sky_clouds':
    default:
      return `
        <defs><linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#AEE0FF"/><stop offset="100%" stop-color="#EEF8FF"/></linearGradient></defs>
        <rect width="220" height="220" rx="34" fill="url(#skyG)"/>
        <g fill="#FFFFFF" opacity="0.88">
          <circle cx="34" cy="168" r="26"/><circle cx="66" cy="176" r="24"/><circle cx="102" cy="182" r="22"/>
          <circle cx="186" cy="168" r="26"/><circle cx="152" cy="176" r="24"/>
          <circle cx="44" cy="46" r="14"/><circle cx="58" cy="46" r="12"/><circle cx="34" cy="50" r="10"/>
        </g>
        <path d="M174 34 L177 41 L184 44 L177 47 L174 54 L171 47 L164 44 L171 41 Z" fill="#FFF4A8"/>
      `;
  }
}

function renderBaseBody(base) {
  const fill =
    base === 'pudding_bear' ? '#FDE4B2' :
    base === 'milk_kitty' ? '#FFF8E7' : '#FFFDF9';
  return `
    <g stroke="#594134" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round">
      <!-- 小身子與圓圓小手 -->
      <ellipse cx="110" cy="168" rx="38" ry="34" fill="${fill}"/>
      <ellipse cx="70" cy="160" rx="14" ry="11" transform="rotate(-24 70 160)" fill="${fill}"/>
      <ellipse cx="150" cy="160" rx="14" ry="11" transform="rotate(24 150 160)" fill="${fill}"/>
      <ellipse cx="90" cy="196" rx="14" ry="10" fill="${fill}"/>
      <ellipse cx="130" cy="196" rx="14" ry="10" fill="${fill}"/>
    </g>
  `;
}

function renderOutfit(outfit) {
  switch (outfit) {
    case 'sailor_sky':
      return `
        <g stroke="#594134" stroke-width="3.2" stroke-linejoin="round">
          <path d="M77 148 Q110 156 143 148 L148 186 Q110 198 72 186 Z" fill="#74C4FF"/>
          <path d="M84 146 L110 170 L136 146 L126 142 L110 156 L94 142 Z" fill="#FFFFFF"/>
          <path d="M110 168 L100 177 L110 183 L120 177 Z" fill="#FF98B4"/>
          <circle cx="110" cy="172" r="4" fill="#FFE082"/>
        </g>
      `;
    case 'cloud_dress':
      return `
        <g stroke="#594134" stroke-width="3.2" stroke-linejoin="round">
          <path d="M78 148 Q110 154 142 148 L153 190 Q135 198 124 191 Q110 200 96 191 Q85 198 67 190 Z" fill="#BCE4FF"/>
          <path d="M84 150 Q96 161 110 154 Q124 161 136 150" fill="none" stroke="#FFFFFF" stroke-width="4"/>
          <circle cx="110" cy="169" r="5" fill="#FFFDF9"/>
        </g>
      `;
    case 'star_sweater':
      return `
        <g stroke="#594134" stroke-width="3.2" stroke-linejoin="round">
          <path d="M76 148 Q110 154 144 148 L146 188 Q110 196 74 188 Z" fill="#FFF2BA"/>
          <path d="M110 160 L113 168 L121 169 L115 174 L117 182 L110 178 L103 182 L105 174 L99 169 L107 168 Z" fill="#68BCFF"/>
        </g>
      `;
    case 'magic_cape':
      return `
        <g stroke="#594134" stroke-width="3.2" stroke-linejoin="round">
          <path d="M74 146 Q110 156 146 146 L160 190 Q110 202 60 190 Z" fill="#9BB8FF"/>
          <path d="M90 150 L110 166 L130 150" fill="none" stroke="#FFE680" stroke-width="3.5"/>
          <circle cx="110" cy="163" r="6" fill="#FFE680"/>
        </g>
      `;
    case 'berry_apron':
      return `
        <g stroke="#594134" stroke-width="3.2" stroke-linejoin="round">
          <path d="M80 148 L140 148 L146 188 Q110 196 74 188 Z" fill="#FFB4C8"/>
          <rect x="94" y="160" width="32" height="22" rx="8" fill="#FFFDF9"/>
          <circle cx="110" cy="171" r="5" fill="#FF6E92"/>
        </g>
      `;
    default:
      return '';
  }
}

function renderBaseHead(base) {
  if (base === 'berry_bunny') {
    return `
      <g stroke="#594134" stroke-width="3.6" stroke-linejoin="round">
        <!-- 垂耳兔軟萌長耳 -->
        <ellipse cx="52" cy="108" rx="18" ry="38" transform="rotate(14 52 108)" fill="#FFFDF9"/>
        <ellipse cx="52" cy="112" rx="9" ry="24" transform="rotate(14 52 112)" fill="#FFC8D9" stroke="none"/>
        <ellipse cx="168" cy="108" rx="18" ry="38" transform="rotate(-14 168 108)" fill="#FFFDF9"/>
        <ellipse cx="168" cy="112" rx="9" ry="24" transform="rotate(-14 168 112)" fill="#FFC8D9" stroke="none"/>
        <ellipse cx="110" cy="106" rx="54" ry="45" fill="#FFFDF9"/>
      </g>
    `;
  }
  if (base === 'milk_kitty') {
    return `
      <g stroke="#594134" stroke-width="3.6" stroke-linejoin="round">
        <!-- 圓潤小貓耳 -->
        <path d="M68 80 L60 44 L96 64 Z" fill="#FFF8E7"/>
        <path d="M72 74 L67 53 L88 64 Z" fill="#FFC8D9" stroke="none"/>
        <path d="M152 80 L160 44 L124 64 Z" fill="#FFF8E7"/>
        <path d="M148 74 L153 53 L132 64 Z" fill="#FFC8D9" stroke="none"/>
        <ellipse cx="110" cy="106" rx="54" ry="44" fill="#FFF8E7"/>
        <!-- 可愛鬍鬚 -->
        <line x1="48" y1="104" x2="64" y2="107" stroke-width="2.6"/>
        <line x1="48" y1="115" x2="64" y2="114" stroke-width="2.6"/>
        <line x1="172" y1="104" x2="156" y2="107" stroke-width="2.6"/>
        <line x1="172" y1="115" x2="156" y2="114" stroke-width="2.6"/>
      </g>
    `;
  }
  if (base === 'pudding_bear') {
    return `
      <g stroke="#594134" stroke-width="3.6" stroke-linejoin="round">
        <!-- 圓滾滾小熊耳 -->
        <circle cx="66" cy="68" r="19" fill="#FDE4B2"/>
        <circle cx="66" cy="68" r="10" fill="#F7C78B" stroke="none"/>
        <circle cx="154" cy="68" r="19" fill="#FDE4B2"/>
        <circle cx="154" cy="68" r="10" fill="#F7C78B" stroke="none"/>
        <ellipse cx="110" cy="106" rx="54" ry="45" fill="#FDE4B2"/>
        <ellipse cx="110" cy="117" rx="20" ry="14" fill="#FFFDF9" stroke="none"/>
      </g>
    `;
  }
  // 預設：cloud_pup 雲寶大耳狗（超治癒大垂耳！）
  return `
    <g stroke="#594134" stroke-width="3.6" stroke-linejoin="round">
      <ellipse cx="44" cy="106" rx="34" ry="20" transform="rotate(-16 44 106)" fill="#FFFDF9"/>
      <ellipse cx="44" cy="108" rx="22" ry="10" transform="rotate(-16 44 108)" fill="#E3F3FF" stroke="none"/>
      <ellipse cx="176" cy="106" rx="34" ry="20" transform="rotate(16 176 106)" fill="#FFFDF9"/>
      <ellipse cx="176" cy="108" rx="22" ry="10" transform="rotate(16 176 108)" fill="#E3F3FF" stroke="none"/>
      <ellipse cx="110" cy="106" rx="54" ry="44" fill="#FFFDF9"/>
    </g>
  `;
}

function renderExpressionAndFace(mood, faceAcc, base) {
  let eyes = '';
  let mouth = '';

  if (mood === 'cheering' || mood === 'proud') {
    eyes = `
      <path d="M80 105 Q88 94 96 105" fill="none" stroke="#594134" stroke-width="4" stroke-linecap="round"/>
      <path d="M124 105 Q132 94 140 105" fill="none" stroke="#594134" stroke-width="4" stroke-linecap="round"/>
    `;
    mouth = `<path d="M101 114 Q110 125 119 114" fill="#FFB2C6" stroke="#594134" stroke-width="3.2" stroke-linecap="round"/>`;
  } else if (mood === 'thinking') {
    eyes = `
      <ellipse cx="88" cy="104" rx="5.5" ry="7" fill="#594134"/>
      <circle cx="86" cy="101" r="2.1" fill="#FFF"/>
      <ellipse cx="132" cy="104" rx="5.5" ry="7" fill="#594134"/>
      <circle cx="130" cy="101" r="2.1" fill="#FFF"/>
      <circle cx="152" cy="70" r="5" fill="#9ED6FF" opacity="0.85"/>
    `;
    mouth = `<circle cx="110" cy="116" r="4" fill="none" stroke="#594134" stroke-width="3.2"/>`;
  } else {
    // happy / encourage
    const eyeColor = base === 'cloud_pup' ? '#3B82C4' : '#594134';
    eyes = `
      <ellipse cx="88" cy="104" rx="6" ry="7.5" fill="${eyeColor}"/>
      <circle cx="86" cy="101" r="2.3" fill="#FFFFFF"/>
      <ellipse cx="132" cy="104" rx="6" ry="7.5" fill="${eyeColor}"/>
      <circle cx="130" cy="101" r="2.3" fill="#FFFFFF"/>
    `;
    mouth = `<path d="M101 113 Q106 119 110 113 Q114 119 119 113" fill="none" stroke="#594134" stroke-width="3.2" stroke-linecap="round"/>`;
  }

  let acc = '';
  if (faceAcc === 'rosy_blush' || faceAcc === 'heart_cheek') {
    acc += `
      <ellipse cx="72" cy="116" rx="10" ry="5.5" fill="#FFA6BE" opacity="0.72"/>
      <ellipse cx="148" cy="116" rx="10" ry="5.5" fill="#FFA6BE" opacity="0.72"/>
    `;
  }
  if (faceAcc === 'heart_cheek') {
    acc += `
      <text x="67" y="120" font-size="11" fill="#FF5D8F">♥</text>
      <text x="143" y="120" font-size="11" fill="#FF5D8F">♥</text>
    `;
  }
  if (faceAcc === 'round_glasses') {
    acc += `
      <g fill="rgba(255,255,255,0.28)" stroke="#594134" stroke-width="2.8">
        <circle cx="88" cy="104" r="14"/>
        <circle cx="132" cy="104" r="14"/>
        <line x1="102" y1="104" x2="118" y2="104"/>
      </g>
    `;
  }
  if (faceAcc === 'star_glasses') {
    acc += `
      <g fill="rgba(167, 220, 255, 0.35)" stroke="#3996E6" stroke-width="2.8">
        <polygon points="88,89 92,99 103,100 94,107 97,117 88,111 79,117 82,107 73,100 84,99"/>
        <polygon points="132,89 136,99 147,100 138,107 141,117 132,111 123,117 126,107 117,100 128,99"/>
        <line x1="101" y1="103" x2="119" y2="103"/>
      </g>
    `;
  }

  return `${acc}${eyes}${mouth}`;
}

function renderHeadwear(headwear) {
  switch (headwear) {
    case 'sky_bow':
      return `
        <g stroke="#594134" stroke-width="3.2" stroke-linejoin="round">
          <path d="M110 62 L85 45 Q80 61 95 68 Z" fill="#70C3FF"/>
          <path d="M110 62 L135 45 Q140 61 125 68 Z" fill="#70C3FF"/>
          <circle cx="110" cy="61" r="7.5" fill="#B6E1FF"/>
        </g>
      `;
    case 'pink_bow':
      return `
        <g stroke="#594134" stroke-width="3.2" stroke-linejoin="round">
          <path d="M110 62 L84 44 Q79 62 95 68 Z" fill="#FF9EB8"/>
          <path d="M110 62 L136 44 Q141 62 125 68 Z" fill="#FF9EB8"/>
          <circle cx="110" cy="61" r="7.5" fill="#FFD1DF"/>
        </g>
      `;
    case 'cloud_crown':
      return `
        <g stroke="#594134" stroke-width="3.2" stroke-linejoin="round">
          <path d="M84 64 L88 38 L102 52 L110 32 L118 52 L132 38 L136 64 Z" fill="#FFE074"/>
          <circle cx="110" cy="52" r="4.5" fill="#6AC2FF"/>
        </g>
      `;
    case 'beret_sky':
      return `
        <g stroke="#594134" stroke-width="3.2" stroke-linejoin="round">
          <ellipse cx="114" cy="54" rx="38" ry="18" transform="rotate(-8 114 54)" fill="#7EC8FF"/>
          <path d="M114 36 Q118 28 123 34" fill="none" stroke="#594134" stroke-width="3.4" stroke-linecap="round"/>
          <circle cx="96" cy="55" r="4" fill="#FFFDF9"/>
        </g>
      `;
    case 'wizard_hat':
      return `
        <g stroke="#594134" stroke-width="3.2" stroke-linejoin="round">
          <ellipse cx="110" cy="62" rx="46" ry="11" fill="#6DA8F7"/>
          <path d="M80 60 L114 16 L140 60 Z" fill="#7CB5FF"/>
          <path d="M108 38 L110 43 L115 44 L111 47 L112 52 L108 49 L104 52 L105 47 L101 44 L106 43 Z" fill="#FFE882" stroke="none"/>
        </g>
      `;
    case 'angel_halo':
      return `
        <ellipse cx="110" cy="34" rx="28" ry="9" fill="none" stroke="#FFD95A" stroke-width="6"/>
        <ellipse cx="110" cy="34" rx="28" ry="9" fill="none" stroke="#594134" stroke-width="1.8" stroke-dasharray="4 3"/>
      `;
    default:
      return '';
  }
}

function renderProp(prop) {
  switch (prop) {
    case 'pencil_wand':
      return `
        <g transform="translate(154,128) rotate(22)" stroke="#594134" stroke-width="2.8" stroke-linejoin="round">
          <rect x="6" y="14" width="12" height="36" rx="4" fill="#FFE07D"/>
          <polygon points="6,50 18,50 12,62" fill="#FFF2D6"/>
          <polygon points="10,58 14,58 12,62" fill="#594134"/>
          <path d="M12 0 L15 8 L24 9 L17 14 L19 22 L12 18 L5 22 L7 14 L0 9 L9 8 Z" fill="#70C3FF"/>
        </g>
      `;
    case 'boba_tea':
      return `
        <g transform="translate(154,142)" stroke="#594134" stroke-width="2.6" stroke-linejoin="round">
          <line x1="15" y1="-6" x2="18" y2="10" stroke="#70C3FF" stroke-width="4.5" stroke-linecap="round"/>
          <path d="M4 10 L26 10 L23 40 Q15 44 7 40 Z" fill="#F5D9B5"/>
          <ellipse cx="15" cy="10" rx="12" ry="4" fill="#FFFDF9"/>
          <circle cx="11" cy="34" r="2.6" fill="#594134" stroke="none"/>
          <circle cx="17" cy="36" r="2.6" fill="#594134" stroke="none"/>
          <circle cx="20" cy="31" r="2.6" fill="#594134" stroke="none"/>
        </g>
      `;
    case 'star_wand':
      return `
        <g transform="translate(152,126) rotate(18)" stroke="#594134" stroke-width="2.6" stroke-linejoin="round">
          <line x1="14" y1="18" x2="14" y2="56" stroke="#FF9DB5" stroke-width="5" stroke-linecap="round"/>
          <path d="M14 0 L18 10 L28 11 L20 18 L22 28 L14 22 L6 28 L8 18 L0 11 L10 10 Z" fill="#FFE67A"/>
        </g>
      `;
    case 'cloud_balloon':
      return `
        <g transform="translate(156,112)" stroke="#594134" stroke-width="2.6" stroke-linejoin="round">
          <path d="M18 34 Q14 54 10 66" fill="none" stroke-width="2.2"/>
          <circle cx="18" cy="18" r="16" fill="#8ED2FF"/>
          <ellipse cx="13" cy="13" rx="4" ry="2.5" fill="#FFFFFF" stroke="none" opacity="0.8"/>
        </g>
      `;
    case 'shortcake':
      return `
        <g transform="translate(152,148)" stroke="#594134" stroke-width="2.6" stroke-linejoin="round">
          <polygon points="4,22 32,22 26,6 6,12" fill="#FFFDF9"/>
          <rect x="4" y="22" width="28" height="14" rx="3" fill="#FFF3C7"/>
          <line x1="4" y1="29" x2="32" y2="29" stroke="#FF9DB5" stroke-width="3.5"/>
          <circle cx="16" cy="9" r="5" fill="#FF6E8E"/>
        </g>
      `;
    default:
      return '';
  }
}
