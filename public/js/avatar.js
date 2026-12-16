// ============================================================================
// 雲朵小狗學園 — 寫真萌寵（貓／狗／兔／倉鼠／小羊）＋ 聖誕配件 ＋ 真實換臉表情包系統
// 1. 9 隻寫真萌寵（比熊、小白兔、垂耳兔、黃金倉鼠、雲朵小羊、布偶貓、柯基、橘貓、黃金獵犬）
// 2. 4 隻原創插畫角色（完整相容既有 iPad 紀錄）
// 3. 真實換臉表情包（moodpack）：直接改變每隻萌寵臉上的眼睛、眉毛、腮紅與嘴巴表情
//    （10 款正向／自然 ＋ 2 款逗趣生氣／委屈），非單純貼 Emoji 貼紙！
// 4. 商店售價已調整為 2× 區間，讓收集更有長期成就感。
// ============================================================================

export const WARDROBE_CATEGORIES = [
  { id: 'base', label: '🐾 萌寵夥伴' },
  { id: 'moodpack', label: '😊 換臉表情' },
  { id: 'headwear', label: '🎅 頭飾帽子' },
  { id: 'outfit', label: '🧣 圍巾服裝' },
  { id: 'face', label: '👓 臉部配件' },
  { id: 'prop', label: '🎁 聖誕與小物' },
  { id: 'frame', label: '✨ 相框特效' },
];

// 9 隻寫真萌寵的精準五官錨點（以 viewBox 220x220 實測校正，供帽子／眼鏡／圍巾與真實換臉對齊）
export const REAL_PET_PROFILES = {
  real_bichon: {
    src: '/assets/pets/bichon.jpg',
    headY: 50,
    eyeY: 99,
    noseY: 118,
    neckY: 160,
    headScale: 1.0,
    leftEye: [90, 99],
    rightEye: [130, 99],
    eyeR: 12,
    mouth: [110, 134],
    furEye: '#f3ede6',
    furMouth: '#ece6df',
  },
  real_white_bunny: {
    src: '/assets/pets/white-bunny.jpg',
    headY: 88,
    eyeY: 127,
    noseY: 148,
    neckY: 176,
    headScale: 0.84,
    leftEye: [88, 127],
    rightEye: [132, 127],
    eyeR: 11,
    mouth: [110, 160],
    furEye: '#f2f3f2',
    furMouth: '#eef0ef',
  },
  real_lop_bunny: {
    src: '/assets/pets/lop-bunny.jpg',
    headY: 64,
    eyeY: 100,
    noseY: 128,
    neckY: 166,
    headScale: 0.94,
    leftEye: [84, 100],
    rightEye: [136, 100],
    eyeR: 11,
    mouth: [110, 139],
    furEye: '#cfa785',
    furMouth: '#d5b293',
  },
  real_hamster: {
    src: '/assets/pets/hamster.jpg',
    headY: 58,
    eyeY: 89,
    noseY: 114,
    neckY: 162,
    headScale: 0.96,
    leftEye: [89, 89],
    rightEye: [130, 89],
    eyeR: 11,
    mouth: [110, 132],
    furEye: '#dfad7d',
    furMouth: '#e8d0b5',
  },
  real_lamb: {
    src: '/assets/pets/lamb.jpg',
    headY: 62,
    eyeY: 96,
    noseY: 127,
    neckY: 164,
    headScale: 0.92,
    leftEye: [84, 96],
    rightEye: [137, 96],
    eyeR: 11,
    mouth: [110, 141],
    furEye: '#f0e9e0',
    furMouth: '#e9dfd5',
  },
  real_ragdoll: {
    src: '/assets/pets/ragdoll.jpg',
    headY: 64,
    eyeY: 112,
    noseY: 129,
    neckY: 165,
    headScale: 0.95,
    leftEye: [90, 112],
    rightEye: [130, 112],
    eyeR: 13,
    mouth: [110, 142],
    furEye: '#dcd7d2',
    furMouth: '#e8e4e0',
  },
  real_corgi: {
    src: '/assets/pets/corgi.jpg',
    headY: 66,
    eyeY: 106,
    noseY: 125,
    neckY: 166,
    headScale: 0.94,
    leftEye: [92, 106],
    rightEye: [129, 106],
    eyeR: 12,
    mouth: [110, 145],
    furEye: '#d49a6a',
    furMouth: '#f3ede7',
  },
  real_orange_cat: {
    src: '/assets/pets/orange-cat.jpg',
    headY: 68,
    eyeY: 111,
    noseY: 128,
    neckY: 166,
    headScale: 0.95,
    leftEye: [91, 111],
    rightEye: [128, 111],
    eyeR: 13,
    mouth: [110, 140],
    furEye: '#d09c66',
    furMouth: '#e1bc94',
  },
  real_golden: {
    src: '/assets/pets/golden.jpg',
    headY: 58,
    eyeY: 96,
    noseY: 119,
    neckY: 158,
    headScale: 0.98,
    leftEye: [90, 96],
    rightEye: [129, 96],
    eyeR: 11,
    mouth: [110, 136],
    furEye: '#e2c59c',
    furMouth: '#e7cfa9',
  },
};

export const WARDROBE_ITEMS = [
  // ── 萌寵夥伴（新增寫真兔子、黃金倉鼠、雲朵小羊）──
  { id: 'real_bichon', cat: 'base', name: '雲朵比熊犬', icon: '🐶', price: 0, tag: '寫真' },
  { id: 'real_white_bunny', cat: 'base', name: '雪球小白兔', icon: '🐰', price: 320, tag: '寫真' },
  { id: 'real_lop_bunny', cat: 'base', name: '奶油垂耳兔', icon: '🐇', price: 380, tag: '寫真' },
  { id: 'real_hamster', cat: 'base', name: '黃金小倉鼠', icon: '🐹', price: 340, tag: '寫真' },
  { id: 'real_lamb', cat: 'base', name: '雲朵小綿羊', icon: '🐑', price: 400, tag: '寫真' },
  { id: 'real_ragdoll', cat: 'base', name: '棉花糖布偶貓', icon: '🐱', price: 360, tag: '寫真' },
  { id: 'real_corgi', cat: 'base', name: '焦糖小柯基', icon: '🐕', price: 440, tag: '寫真' },
  { id: 'real_orange_cat', cat: 'base', name: '橘子小奶貓', icon: '🐈', price: 480, tag: '寫真' },
  { id: 'real_golden', cat: 'base', name: '奶油黃金獵犬', icon: '🦮', price: 520, tag: '寫真' },
  { id: 'cloud_pup', cat: 'base', name: '雲寶大耳狗（插畫）', icon: '☁️', price: 0 },
  { id: 'berry_bunny', cat: 'base', name: '莓果垂耳兔（插畫）', icon: '🩷', price: 0 },
  { id: 'milk_kitty', cat: 'base', name: '奶昔小甜貓（插畫）', icon: '🐾', price: 360 },
  { id: 'pudding_bear', cat: 'base', name: '布丁雲小熊（插畫）', icon: '🐻', price: 440 },

  // ── 真實換臉表情包（直接改變每隻萌寵臉上的眼睛、眉毛、腮紅與嘴巴！10 正向/自然＋2 負向）──
  { id: 'expr_none', cat: 'moodpack', name: '自然原味臉', icon: '🙂', price: 0 },
  { id: 'expr_happy_laugh', cat: 'moodpack', name: '彎眼開心大笑', icon: '😆', price: 0, tag: '表情' },
  { id: 'expr_cheer_go', cat: 'moodpack', name: '元氣亮晶晶眼', icon: '😄', price: 220, tag: '表情' },
  { id: 'expr_shy_blush', cat: 'moodpack', name: '害羞瞇眼臉紅', icon: '🥰', price: 220, tag: '表情' },
  { id: 'expr_heart_eyes', cat: 'moodpack', name: '雙眼冒大愛心', icon: '😍', price: 240, tag: '表情' },
  { id: 'expr_starry_wow', cat: 'moodpack', name: '閃亮金星星眼', icon: '🤩', price: 260, tag: '表情' },
  { id: 'expr_genius', cat: 'moodpack', name: '挑眉靈機一動', icon: '🧐', price: 260, tag: '表情' },
  { id: 'expr_cool_star', cat: 'moodpack', name: '酷酷墨鏡歪笑', icon: '😎', price: 280, tag: '表情' },
  { id: 'expr_angel_kiss', cat: 'moodpack', name: '啾咪眨眼嘟嘴', icon: '😘', price: 300, tag: '表情' },
  { id: 'expr_celebrate', cat: 'moodpack', name: '滿分笑到瞇眼', icon: '🥳', price: 340, tag: '表情' },
  { id: 'expr_grumpy', cat: 'moodpack', name: '皺眉氣噗噗臉', icon: '😤', price: 240, tag: '表情' },
  { id: 'expr_teary', cat: 'moodpack', name: '淚眼汪汪委屈', icon: '🥺', price: 240, tag: '表情' },

  // ── 頭飾帽子（2× 售價，含聖誕限定）──
  { id: 'none_head', cat: 'headwear', name: '不戴頭飾', icon: '🫧', price: 0 },
  { id: 'sky_bow', cat: 'headwear', name: '天藍大蝴蝶結', icon: '🎀', price: 0 },
  { id: 'pink_bow', cat: 'headwear', name: '櫻花粉蝴蝶結', icon: '🌸', price: 180 },
  { id: 'xmas_bell_bow', cat: 'headwear', name: '聖誕金鈴蝴蝶結', icon: '🔔', price: 280, tag: '聖誕' },
  { id: 'beret_sky', cat: 'headwear', name: '畫家貝雷帽', icon: '🎨', price: 280 },
  { id: 'xmas_santa_hat', cat: 'headwear', name: '聖誕老公公帽', icon: '🎅', price: 320, tag: '聖誕' },
  { id: 'cloud_crown', cat: 'headwear', name: '小星星皇冠', icon: '👑', price: 320 },
  { id: 'xmas_antlers', cat: 'headwear', name: '麋鹿鹿角髮箍', icon: '🦌', price: 360, tag: '聖誕' },
  { id: 'angel_halo', cat: 'headwear', name: '軟雲天使環', icon: '😇', price: 400 },
  { id: 'xmas_tree_hat', cat: 'headwear', name: '迷你聖誕樹帽', icon: '🎄', price: 440, tag: '聖誕' },
  { id: 'wizard_hat', cat: 'headwear', name: '星空魔法帽', icon: '🧙', price: 480 },

  // ── 圍巾服裝（2× 售價，含聖誕限定）──
  { id: 'none_outfit', cat: 'outfit', name: '自然毛毛原貌', icon: '☁️', price: 0 },
  { id: 'sailor_sky', cat: 'outfit', name: '晴空水手領', icon: '⚓', price: 0 },
  { id: 'xmas_bowtie', cat: 'outfit', name: '聖誕格紋金鈴領結', icon: '🎀', price: 240, tag: '聖誕' },
  { id: 'cloud_dress', cat: 'outfit', name: '蕾絲雲洋裝', icon: '👗', price: 260 },
  { id: 'xmas_scarf', cat: 'outfit', name: '聖誕紅綠毛線圍巾', icon: '🧣', price: 300, tag: '聖誕' },
  { id: 'star_sweater', cat: 'outfit', name: '奶油星毛衣', icon: '🧶', price: 300 },
  { id: 'berry_apron', cat: 'outfit', name: '草莓甜點圍裙', icon: '🍓', price: 340 },
  { id: 'xmas_sweater', cat: 'outfit', name: '北歐雪花針織領', icon: '❄️', price: 400, tag: '聖誕' },
  { id: 'magic_cape', cat: 'outfit', name: '星夜魔法披風', icon: '✨', price: 440 },
  { id: 'xmas_cape', cat: 'outfit', name: '聖誕毛領紅披風', icon: '🎅', price: 480, tag: '聖誕' },

  // ── 臉部配件（2× 售價，含聖誕限定）──
  { id: 'none_face', cat: 'face', name: '自然原貌', icon: '🤍', price: 0 },
  { id: 'rosy_blush', cat: 'face', name: '蜜桃粉腮紅', icon: '🍑', price: 0 },
  { id: 'heart_cheek', cat: 'face', name: '雙愛心貼紙', icon: '💗', price: 200 },
  { id: 'xmas_rudolph', cat: 'face', name: '魯道夫亮紅鼻', icon: '🔴', price: 220, tag: '聖誕' },
  { id: 'round_glasses', cat: 'face', name: '學霸圓框眼鏡', icon: '🤓', price: 220 },
  { id: 'star_glasses', cat: 'face', name: '星星透明眼鏡', icon: '🌟', price: 240 },
  { id: 'xmas_snow_cheeks', cat: 'face', name: '冬日雪花腮紅', icon: '❄️', price: 260, tag: '聖誕' },
  { id: 'xmas_glasses', cat: 'face', name: '雪花聖誕金眼鏡', icon: '👓', price: 300, tag: '聖誕' },

  // ── 聖誕與身旁小物（2× 售價）──
  { id: 'none_prop', cat: 'prop', name: '不拿小物', icon: '👋', price: 0 },
  { id: 'pencil_wand', cat: 'prop', name: '雲朵魔法筆', icon: '✏️', price: 0 },
  { id: 'xmas_candy_cane', cat: 'prop', name: '聖誕拐杖糖', icon: '🍬', price: 240, tag: '聖誕' },
  { id: 'boba_tea', cat: 'prop', name: '黑糖珍珠奶茶', icon: '🧋', price: 240 },
  { id: 'xmas_gift', cat: 'prop', name: '聖誕驚喜禮盒', icon: '🎁', price: 280, tag: '聖誕' },
  { id: 'cloud_balloon', cat: 'prop', name: '天空氣球', icon: '🎈', price: 280 },
  { id: 'shortcake', cat: 'prop', name: '草莓小蛋糕', icon: '🍰', price: 320 },
  { id: 'xmas_gingerbread', cat: 'prop', name: '薑餅人好朋友', icon: '🍪', price: 360, tag: '聖誕' },
  { id: 'star_wand', cat: 'prop', name: '藍星許願棒', icon: '🪄', price: 360 },
  { id: 'xmas_snowglobe', cat: 'prop', name: '飄雪水晶球', icon: '🔮', price: 480, tag: '聖誕' },

  // ── 相框與背景特效（2× 售價，含聖誕相框）──
  { id: 'sky_clouds', cat: 'frame', name: '晴空軟雲', icon: '🌤️', price: 0 },
  { id: 'bubble_pink', cat: 'frame', name: '草莓泡泡', icon: '🫧', price: 0 },
  { id: 'mint_picnic', cat: 'frame', name: '薄荷野餐格', icon: '🍀', price: 260 },
  { id: 'starry_dream', cat: 'frame', name: '星光夢境', icon: '🌌', price: 300 },
  { id: 'xmas_snow_lights', cat: 'frame', name: '聖誕彩燈飄雪', icon: '🎄', price: 320, tag: '聖誕' },
  { id: 'rainbow_arch', cat: 'frame', name: '糖果彩虹', icon: '🌈', price: 380 },
  { id: 'xmas_wreath', cat: 'frame', name: '聖誕松枝花環', icon: '🌿', price: 440, tag: '聖誕' },
  { id: 'xmas_gold_sparkle', cat: 'frame', name: '星願金色聖誕框', icon: '✨', price: 520, tag: '聖誕' },
];

export function getItemById(id) {
  return WARDROBE_ITEMS.find((x) => x.id === id);
}

// 繪製寫真萌寵（套用真實五官換臉＋對齊配件）或插畫角色 SVG
export function renderAvatarSVG(avatarCfg, mood = 'happy') {
  const cfg = {
    base: 'real_bichon',
    moodpack: 'expr_none',
    headwear: 'sky_bow',
    outfit: 'sailor_sky',
    face: 'rosy_blush',
    prop: 'pencil_wand',
    frame: 'sky_clouds',
    ...(avatarCfg || {}),
  };

  const realPet = REAL_PET_PROFILES[cfg.base];
  if (realPet) {
    return renderRealPetAvatarSVG(realPet, cfg, mood);
  }

  const bgLayer = renderIllustratedBg(cfg.frame);
  const bodyLayer = renderBaseBody(cfg.base);
  const outfitLayer = renderOutfit(cfg.outfit, false);
  const headLayer = renderBaseHead(cfg.base);
  const faceLayer = renderExpressionAndFace(mood, cfg.face, cfg.base, cfg.moodpack);
  const headwearLayer = renderHeadwear(cfg.headwear);
  const propLayer = renderProp(cfg.prop);
  const fgFrameLayer = renderPhotoOverlayFrame(cfg.frame, true);

  return `<svg viewBox="0 0 220 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="雲朵小夥伴頭像">
    ${bgLayer}
    ${bodyLayer}
    ${outfitLayer}
    ${headLayer}
    ${faceLayer}
    ${headwearLayer}
    ${propLayer}
    ${fgFrameLayer}
  </svg>`;
}

function renderRealPetAvatarSVG(pet, cfg, mood) {
  const uid = Math.random().toString(36).slice(2, 7);
  const clipId = `petClip_${cfg.base}_${uid}`;
  const shadowId = `accShadow_${uid}`;
  const eyePatchGrad = `eyePatch_${uid}`;
  const mouthPatchGrad = `mouthPatch_${uid}`;

  const headScale = pet.headScale || 1;
  const headTransform = `translate(110, ${pet.headY}) scale(${headScale}) translate(-110, ${-60})`;
  const eyeDy = pet.eyeY - 104;
  const noseDy = pet.noseY - 122;
  const neckDy = pet.neckY - 156;

  const outfitLayer = renderOutfit(cfg.outfit, true);
  const faceExprLayer = renderRealFaceExpression(pet, cfg.moodpack, eyePatchGrad, mouthPatchGrad);
  const faceAccLayer = renderRealFaceAcc(cfg.face, eyeDy, noseDy);
  const headwearLayer = renderHeadwear(cfg.headwear);
  const propLayer = renderProp(cfg.prop);
  const frameOverlay = renderPhotoOverlayFrame(cfg.frame, false);
  const moodOverlay = cfg.moodpack && cfg.moodpack !== 'expr_none' ? '' : renderRealMoodAccent(mood);

  return `<svg viewBox="0 0 220 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="寫真萌寵頭像">
    <defs>
      <clipPath id="${clipId}">
        <rect x="0" y="0" width="220" height="220" rx="34"/>
      </clipPath>
      <filter id="${shadowId}" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2.5" stdDeviation="2.5" flood-color="#2E1C14" flood-opacity="0.28"/>
      </filter>
      <radialGradient id="${eyePatchGrad}" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="${pet.furEye}" stop-opacity="0.98"/>
        <stop offset="68%" stop-color="${pet.furEye}" stop-opacity="0.94"/>
        <stop offset="100%" stop-color="${pet.furEye}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="${mouthPatchGrad}" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="${pet.furMouth}" stop-opacity="0.96"/>
        <stop offset="65%" stop-color="${pet.furMouth}" stop-opacity="0.88"/>
        <stop offset="100%" stop-color="${pet.furMouth}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <g clip-path="url(#${clipId})">
      <image href="${pet.src}" x="0" y="0" width="220" height="220" preserveAspectRatio="xMidYMid slice"/>
      <g transform="translate(0, ${neckDy})" filter="url(#${shadowId})">${outfitLayer}</g>
      ${faceExprLayer}
      <g filter="url(#${shadowId})">${faceAccLayer}</g>
      <g transform="${headTransform}" filter="url(#${shadowId})">${headwearLayer}</g>
      <g filter="url(#${shadowId})">${propLayer}</g>
      ${frameOverlay}
      ${moodOverlay}
    </g>
  </svg>`;
}

// 繪製寫真萌寵「臉上真實五官表情」——精準定位在每隻萌寵的左右眼、眉毛、臉頰與嘴巴上！
function renderRealFaceExpression(pet, moodpack, eyePatchGrad, mouthPatchGrad) {
  if (!moodpack || moodpack === 'expr_none') return '';

  const [lx, ly] = pet.leftEye;
  const [rx, ry] = pet.rightEye;
  const [mx, my] = pet.mouth;
  const r = pet.eyeR || 11.5;

  const coverLeftEye = `<ellipse cx="${lx}" cy="${ly}" rx="${r + 4}" ry="${r + 3}" fill="url(#${eyePatchGrad})"/>`;
  const coverRightEye = `<ellipse cx="${rx}" cy="${ry}" rx="${r + 4}" ry="${r + 3}" fill="url(#${eyePatchGrad})"/>`;
  const coverBothEyes = `${coverLeftEye}${coverRightEye}`;
  const coverMouth = `<ellipse cx="${mx}" cy="${my}" rx="20" ry="12" fill="url(#${mouthPatchGrad})"/>`;

  const cheeks = (color = '#FF89A8', opacity = 0.56, hatch = false) => `
    <g opacity="${opacity}">
      <ellipse cx="${lx - 13}" cy="${ly + 16}" rx="12" ry="6.5" fill="${color}"/>
      <ellipse cx="${rx + 13}" cy="${ry + 16}" rx="12" ry="6.5" fill="${color}"/>
      ${hatch ? `
        <g stroke="#E11D48" stroke-width="1.6" stroke-linecap="round" opacity="0.72">
          <line x1="${lx - 18}" y1="${ly + 19}" x2="${lx - 14}" y2="${ly + 13}"/>
          <line x1="${lx - 13}" y1="${ly + 19}" x2="${lx - 9}" y2="${ly + 13}"/>
          <line x1="${lx - 8}" y1="${ly + 19}" x2="${lx - 4}" y2="${ly + 13}"/>
          <line x1="${rx + 8}" y1="${ry + 19}" x2="${rx + 12}" y2="${ry + 13}"/>
          <line x1="${rx + 13}" y1="${ry + 19}" x2="${rx + 17}" y2="${ry + 13}"/>
          <line x1="${rx + 18}" y1="${ry + 19}" x2="${rx + 22}" y2="${ry + 13}"/>
        </g>` : ''}
    </g>
  `;

  const heartAt = (cx, cy, s = 1) => `
    <g transform="translate(${cx},${cy}) scale(${s})">
      <path d="M0 9 C-13 0 -13 -11 -6 -11 C-2 -11 0 -7.5 0 -5.5 C0 -7.5 2 -11 6 -11 C13 -11 13 0 0 9 Z"
        fill="#F43F5E" stroke="#9F1239" stroke-width="1.5" stroke-linejoin="round"/>
      <ellipse cx="-4.2" cy="-5.5" rx="2.2" ry="1.4" transform="rotate(-24 -4.2 -5.5)" fill="#FFFFFF" opacity="0.82"/>
    </g>
  `;

  const starAt = (cx, cy, s = 1) => `
    <g transform="translate(${cx},${cy}) scale(${s})">
      <polygon points="0,-12 3.4,-3.8 12,-3.2 5.4,2.4 7.6,11 0,6.2 -7.6,11 -5.4,2.4 -12,-3.2 -3.4,-3.8"
        fill="#FACC15" stroke="#B45309" stroke-width="1.5" stroke-linejoin="round"/>
      <circle cx="0" cy="0" r="3.4" fill="#FFFBEB"/>
    </g>
  `;

  switch (moodpack) {
    case 'expr_happy_laugh':
      return `
        <g>
          ${coverBothEyes}
          ${cheeks('#FF86A6', 0.58)}
          <!-- 彎彎開心笑眼 -->
          <path d="M${lx - 10} ${ly + 3} Q${lx} ${ly - 10} ${lx + 10} ${ly + 3}" fill="none" stroke="#3B2314" stroke-width="4" stroke-linecap="round"/>
          <path d="M${rx - 10} ${ry + 3} Q${rx} ${ry - 10} ${rx + 10} ${ry + 3}" fill="none" stroke="#3B2314" stroke-width="4" stroke-linecap="round"/>
          <!-- 眉梢微揚 -->
          <path d="M${lx - 7} ${ly - 12} Q${lx} ${ly - 16} ${lx + 7} ${ly - 12}" fill="none" stroke="#6B442A" stroke-width="2.2" stroke-linecap="round" opacity="0.75"/>
          <path d="M${rx - 7} ${ry - 12} Q${rx} ${ry - 16} ${rx + 7} ${ry - 12}" fill="none" stroke="#6B442A" stroke-width="2.2" stroke-linecap="round" opacity="0.75"/>
          <!-- 開懷露舌大笑嘴 -->
          ${coverMouth}
          <path d="M${mx - 12} ${my - 4} Q${mx} ${my - 1} ${mx + 12} ${my - 4} Q${mx + 11} ${my + 12} ${mx} ${my + 12} Q${mx - 11} ${my + 12} ${mx - 12} ${my - 4} Z"
            fill="#881337" stroke="#3B2314" stroke-width="2.2" stroke-linejoin="round"/>
          <ellipse cx="${mx}" cy="${my + 7}" rx="7.2" ry="4.5" fill="#FB7185"/>
        </g>
      `;

    case 'expr_cheer_go':
      return `
        <g>
          ${cheeks('#FF8FA3', 0.52)}
          <!-- 亮晶晶動漫大眼神光 -->
          <circle cx="${lx - 3}" cy="${ly - 3}" r="3.4" fill="#FFFFFF"/>
          <circle cx="${lx + 3.5}" cy="${ly + 3}" r="1.8" fill="#FFF7B2"/>
          <circle cx="${rx - 3}" cy="${ry - 3}" r="3.4" fill="#FFFFFF"/>
          <circle cx="${rx + 3.5}" cy="${ry + 3}" r="1.8" fill="#FFF7B2"/>
          <!-- 元氣精神眉毛 -->
          <path d="M${lx - 10} ${ly - 12} Q${lx} ${ly - 19} ${lx + 10} ${ly - 13}" fill="none" stroke="#4A2E1B" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M${rx - 10} ${ry - 13} Q${rx} ${ry - 19} ${rx + 10} ${ry - 12}" fill="none" stroke="#4A2E1B" stroke-width="3.2" stroke-linecap="round"/>
          <!-- 自信陽光微笑 -->
          ${coverMouth}
          <path d="M${mx - 13} ${my - 3} Q${mx} ${my + 10} ${mx + 13} ${my - 3}" fill="#FDA4AF" stroke="#3B2314" stroke-width="2.6" stroke-linecap="round"/>
        </g>
      `;

    case 'expr_shy_blush':
      return `
        <g>
          ${coverBothEyes}
          ${cheeks('#FF7499', 0.68, true)}
          <!-- 害羞 > < 瞇眼 -->
          <path d="M${lx - 9} ${ly - 6} L${lx + 7} ${ly} L${lx - 9} ${ly + 6}" fill="none" stroke="#3B2314" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M${rx + 9} ${ry - 6} L${rx - 7} ${ry} L${rx + 9} ${ry + 6}" fill="none" stroke="#3B2314" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>
          <!-- 害羞小小 ω 微笑 -->
          ${coverMouth}
          <path d="M${mx - 9} ${my - 1} Q${mx - 4.5} ${my + 6} ${mx} ${my} Q${mx + 4.5} ${my + 6} ${mx + 9} ${my - 1}"
            fill="none" stroke="#3B2314" stroke-width="2.8" stroke-linecap="round"/>
        </g>
      `;

    case 'expr_heart_eyes':
      return `
        <g>
          ${coverBothEyes}
          ${cheeks('#FF7A9E', 0.6)}
          ${heartAt(lx, ly + 1, 1.08)}
          ${heartAt(rx, ry + 1, 1.08)}
          ${coverMouth}
          <path d="M${mx - 10} ${my - 2} Q${mx} ${my + 9} ${mx + 10} ${my - 2}" fill="#FDA4AF" stroke="#3B2314" stroke-width="2.5" stroke-linecap="round"/>
        </g>
      `;

    case 'expr_starry_wow':
      return `
        <g>
          ${coverBothEyes}
          ${cheeks('#FF9DB5', 0.48)}
          ${starAt(lx, ly, 1.05)}
          ${starAt(rx, ry, 1.05)}
          <!-- 驚喜挑眉 -->
          <path d="M${lx - 8} ${ly - 15} Q${lx} ${ly - 20} ${lx + 8} ${ly - 15}" fill="none" stroke="#4A2E1B" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M${rx - 8} ${ry - 15} Q${rx} ${ry - 20} ${rx + 8} ${ry - 15}" fill="none" stroke="#4A2E1B" stroke-width="2.6" stroke-linecap="round"/>
          <!-- 哇塞驚喜 O 型嘴 -->
          ${coverMouth}
          <ellipse cx="${mx}" cy="${my + 2}" rx="7" ry="8.5" fill="#9F1239" stroke="#3B2314" stroke-width="2.4"/>
          <ellipse cx="${mx}" cy="${my + 6}" rx="4" ry="2.6" fill="#FB7185"/>
        </g>
      `;

    case 'expr_genius':
      return `
        <g>
          <!-- 一高一低思考挑眉＋閃亮眼眸 -->
          <path d="M${lx - 10} ${ly - 13} Q${lx} ${ly - 14} ${lx + 10} ${ly - 11}" fill="none" stroke="#3B2314" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M${rx - 10} ${ry - 16} Q${rx} ${ry - 23} ${rx + 10} ${ry - 15}" fill="none" stroke="#3B2314" stroke-width="3.2" stroke-linecap="round"/>
          <circle cx="${lx - 2.5}" cy="${ly - 2.5}" r="3" fill="#FFFFFF"/>
          <circle cx="${rx - 2.5}" cy="${ry - 2.5}" r="3.4" fill="#FEF08A"/>
          <!-- 聰明自信微笑 -->
          ${coverMouth}
          <path d="M${mx - 11} ${my + 1} Q${mx + 2} ${my + 6} ${mx + 12} ${my - 4}" fill="none" stroke="#3B2314" stroke-width="3" stroke-linecap="round"/>
        </g>
      `;

    case 'expr_cool_star': {
      const midX = (lx + rx) / 2;
      const midY = (ly + ry) / 2;
      const dx = Math.max(18, (rx - lx) / 2);
      return `
        <g>
          <!-- 酷炫黑金墨鏡正對雙眼 -->
          <rect x="${lx - 17}" y="${ly - 11}" width="34" height="22" rx="7" fill="rgba(18,24,38,0.9)" stroke="#FACC15" stroke-width="2.6"/>
          <rect x="${rx - 17}" y="${ry - 11}" width="34" height="22" rx="7" fill="rgba(18,24,38,0.9)" stroke="#FACC15" stroke-width="2.6"/>
          <line x1="${lx + 17}" y1="${midY - 2}" x2="${rx - 17}" y2="${midY - 2}" stroke="#FACC15" stroke-width="3.2"/>
          <line x1="${lx - 11}" y1="${ly - 5}" x2="${lx - 1}" y2="${ly + 6}" stroke="rgba(255,255,255,0.72)" stroke-width="2.6" stroke-linecap="round"/>
          <line x1="${rx - 11}" y1="${ry - 5}" x2="${rx - 1}" y2="${ry + 6}" stroke="rgba(255,255,255,0.72)" stroke-width="2.6" stroke-linecap="round"/>
          <line x1="${midX - dx - 22}" y1="${midY - 4}" x2="${lx - 17}" y2="${ly - 2}" stroke="#FACC15" stroke-width="2.4"/>
          <line x1="${rx + 17}" y1="${ry - 2}" x2="${midX + dx + 22}" y2="${midY - 4}" stroke="#FACC15" stroke-width="2.4"/>
          <!-- 得意歪嘴帥氣笑 -->
          ${coverMouth}
          <path d="M${mx - 10} ${my + 2} Q${mx + 3} ${my + 5} ${mx + 14} ${my - 5}" fill="none" stroke="#3B2314" stroke-width="3.2" stroke-linecap="round"/>
        </g>
      `;
    }

    case 'expr_angel_kiss':
      return `
        <g>
          ${coverRightEye}
          ${cheeks('#FF7EA8', 0.6)}
          <!-- 左眼亮晶晶、右眼俏皮眨眼 -->
          <circle cx="${lx - 2.5}" cy="${ly - 2.5}" r="3.2" fill="#FFFFFF"/>
          <path d="M${lx - 9} ${ly - 9} Q${lx} ${ly - 14} ${lx + 8} ${ly - 10}" fill="none" stroke="#3B2314" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M${rx + 9} ${ry - 5} Q${rx - 5} ${ry} ${rx + 9} ${ry + 5}" fill="none" stroke="#3B2314" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>
          <!-- 可愛嘟嘟啾咪 3 字嘴＋嘴邊飛出小愛心 -->
          ${coverMouth}
          <path d="M${mx - 5} ${my - 5} Q${mx + 5} ${my - 3} ${mx} ${my + 1} Q${mx + 6} ${my + 5} ${mx - 5} ${my + 7}"
            fill="none" stroke="#BE123C" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
          ${heartAt(mx + 18, my - 2, 0.55)}
        </g>
      `;

    case 'expr_celebrate':
      return `
        <g>
          ${coverBothEyes}
          ${cheeks('#FF86A6', 0.62)}
          <!-- 笑到瞇成彎月眼＋眼角金星閃光 -->
          <path d="M${lx - 11} ${ly + 4} Q${lx} ${ly - 11} ${lx + 11} ${ly + 4}" fill="none" stroke="#3B2314" stroke-width="4.2" stroke-linecap="round"/>
          <path d="M${rx - 11} ${ry + 4} Q${rx} ${ry - 11} ${rx + 11} ${ry + 4}" fill="none" stroke="#3B2314" stroke-width="4.2" stroke-linecap="round"/>
          ${starAt(lx - 15, ly - 8, 0.45)}
          ${starAt(rx + 15, ry - 8, 0.45)}
          <!-- 滿分哈哈大張口笑 -->
          ${coverMouth}
          <path d="M${mx - 14} ${my - 5} Q${mx} ${my - 2} ${mx + 14} ${my - 5} Q${mx + 13} ${my + 13} ${mx} ${my + 13} Q${mx - 13} ${my + 13} ${mx - 14} ${my - 5} Z"
            fill="#881337" stroke="#3B2314" stroke-width="2.4" stroke-linejoin="round"/>
          <ellipse cx="${mx}" cy="${my + 8}" rx="8.5" ry="4.8" fill="#FB7185"/>
        </g>
      `;

    case 'expr_grumpy':
      return `
        <g>
          <!-- 氣噗噗臉頰漲紅＋壓眼粗眉＋生氣倒彎嘴 -->
          ${cheeks('#F87171', 0.62)}
          <!-- 蓋住眼睛上半呈現不爽半瞇眼 -->
          <path d="M${lx - 13} ${ly - 12} L${lx + 13} ${ly - 4} L${lx + 13} ${ly - 1} L${lx - 13} ${ly - 5} Z" fill="${pet.furEye}" opacity="0.92"/>
          <path d="M${rx + 13} ${ry - 12} L${rx - 13} ${ry - 4} L${rx - 13} ${ry - 1} L${rx + 13} ${ry - 5} Z" fill="${pet.furEye}" opacity="0.92"/>
          <line x1="${lx - 12}" y1="${ly - 12}" x2="${lx + 12}" y2="${ly - 3}" stroke="#3B1D14" stroke-width="4.4" stroke-linecap="round"/>
          <line x1="${rx + 12}" y1="${ry - 12}" x2="${rx - 12}" y2="${ry - 3}" stroke="#3B1D14" stroke-width="4.4" stroke-linecap="round"/>
          <!-- 鼓嘴生氣倒勾 -->
          ${coverMouth}
          <path d="M${mx - 12} ${my + 6} Q${mx} ${my - 7} ${mx + 12} ${my + 6}" fill="none" stroke="#3B1D14" stroke-width="3.6" stroke-linecap="round"/>
          <!-- 額角小漫畫生氣筋 -->
          <g stroke="#DC2626" stroke-width="2.4" stroke-linecap="round" fill="none" transform="translate(${rx + 18}, ${ry - 24})">
            <path d="M-5 -2 Q-1 -1 -2 -5"/>
            <path d="M5 -2 Q1 -1 2 -5"/>
            <path d="M-5 5 Q-1 4 -2 8"/>
            <path d="M5 5 Q1 4 2 8"/>
          </g>
        </g>
      `;

    case 'expr_teary':
      return `
        <g>
          <!-- 委屈八字眉＋水汪汪大淚光＋滑落眼淚＋發抖委屈嘴 -->
          <path d="M${lx - 12} ${ly - 7} Q${lx - 2} ${ly - 11} ${lx + 10} ${ly - 16}" fill="none" stroke="#3B2314" stroke-width="3.6" stroke-linecap="round"/>
          <path d="M${rx + 12} ${ry - 7} Q${rx + 2} ${ry - 11} ${rx - 10} ${ry - 16}" fill="none" stroke="#3B2314" stroke-width="3.6" stroke-linecap="round"/>
          <!-- 眼中水波光澤 -->
          <ellipse cx="${lx}" cy="${ly + 3.5}" rx="${r - 2}" ry="4.5" fill="rgba(147,197,253,0.75)"/>
          <ellipse cx="${rx}" cy="${ry + 3.5}" rx="${r - 2}" ry="4.5" fill="rgba(147,197,253,0.75)"/>
          <circle cx="${lx - 3}" cy="${ly - 3}" r="3.6" fill="#FFFFFF"/>
          <circle cx="${lx + 3}" cy="${ly + 3}" r="2.2" fill="#E0F2FE"/>
          <circle cx="${rx - 3}" cy="${ry - 3}" r="3.6" fill="#FFFFFF"/>
          <circle cx="${rx + 3}" cy="${ry + 3}" r="2.2" fill="#E0F2FE"/>
          <!-- 臉頰滑落晶瑩淚珠 -->
          <path d="M${lx - 6} ${ly + 11} Q${lx - 11} ${ly + 20} ${lx - 6} ${ly + 23} Q${lx - 1} ${ly + 20} ${lx - 6} ${ly + 11} Z"
            fill="#60A5FA" stroke="#FFFFFF" stroke-width="1.4"/>
          <path d="M${rx + 6} ${ry + 11} Q${rx + 11} ${ry + 20} ${rx + 6} ${ry + 23} Q${rx + 1} ${ry + 20} ${rx + 6} ${ry + 11} Z"
            fill="#60A5FA" stroke="#FFFFFF" stroke-width="1.4"/>
          <!-- 委屈顫抖小波浪嘴 -->
          ${coverMouth}
          <path d="M${mx - 11} ${my + 5} Q${mx - 5.5} ${my - 1} ${mx} ${my + 4} Q${mx + 5.5} ${my - 1} ${mx + 11} ${my + 5}"
            fill="none" stroke="#3B2314" stroke-width="3" stroke-linecap="round"/>
        </g>
      `;

    default:
      return '';
  }
}

function renderRealMoodAccent(mood) {
  if (mood === 'cheering' || mood === 'proud') {
    return `
      <g opacity="0.95">
        <path d="M26 30 L29 37 L36 40 L29 43 L26 50 L23 43 L16 40 L23 37 Z" fill="#FFE066" stroke="#FFFFFF" stroke-width="1.2"/>
        <path d="M192 34 L194 40 L200 42 L194 44 L192 50 L190 44 L184 42 L190 40 Z" fill="#FF9DB5" stroke="#FFFFFF" stroke-width="1"/>
      </g>
    `;
  }
  if (mood === 'thinking') {
    return `
      <g opacity="0.9">
        <circle cx="182" cy="52" r="5" fill="#FFFFFF" stroke="#7CC4FA" stroke-width="1.8"/>
        <circle cx="192" cy="39" r="8" fill="#FFFFFF" stroke="#7CC4FA" stroke-width="1.8"/>
        <text x="192" y="43" text-anchor="middle" font-size="9" font-weight="900" fill="#2576BF">?</text>
      </g>
    `;
  }
  return '';
}

function renderRealFaceAcc(faceAcc, eyeDy, noseDy) {
  switch (faceAcc) {
    case 'xmas_rudolph':
      return `
        <g>
          <ellipse cx="68" cy="${115 + eyeDy}" rx="12" ry="6.5" fill="#FF8FA8" opacity="0.45"/>
          <ellipse cx="152" cy="${115 + eyeDy}" rx="12" ry="6.5" fill="#FF8FA8" opacity="0.45"/>
          <circle cx="110" cy="${122 + noseDy}" r="11" fill="#E62E3D" stroke="#9B1320" stroke-width="1.8"/>
          <ellipse cx="106" cy="${118 + noseDy}" rx="3.8" ry="2.4" fill="#FFFFFF" opacity="0.72"/>
        </g>
      `;
    case 'xmas_glasses':
      return `
        <g transform="translate(0, ${eyeDy})">
          <circle cx="90" cy="104" r="16" fill="rgba(255,255,255,0.18)" stroke="#D9A02E" stroke-width="3.2"/>
          <circle cx="130" cy="104" r="16" fill="rgba(255,255,255,0.18)" stroke="#D9A02E" stroke-width="3.2"/>
          <path d="M106 103 Q110 99 114 103" fill="none" stroke="#D9A02E" stroke-width="3.2"/>
          <line x1="65" y1="100" x2="74" y2="102" stroke="#D9A02E" stroke-width="2.6"/>
          <line x1="146" y1="102" x2="155" y2="100" stroke="#D9A02E" stroke-width="2.6"/>
          <ellipse cx="144" cy="91" rx="6" ry="3" transform="rotate(-25 144 91)" fill="#2F9E5B" stroke="#1B5E35" stroke-width="1"/>
          <ellipse cx="149" cy="96" rx="6" ry="3" transform="rotate(20 149 96)" fill="#2F9E5B" stroke="#1B5E35" stroke-width="1"/>
          <circle cx="143" cy="95" r="2.8" fill="#E62E3D"/>
        </g>
      `;
    case 'xmas_snow_cheeks':
      return `
        <g transform="translate(0, ${eyeDy})">
          <ellipse cx="69" cy="116" rx="13" ry="7" fill="#FF9AB4" opacity="0.52"/>
          <ellipse cx="151" cy="116" rx="13" ry="7" fill="#FF9AB4" opacity="0.52"/>
          <text x="69" y="120" text-anchor="middle" font-size="11" fill="#FFFFFF">❄</text>
          <text x="151" y="120" text-anchor="middle" font-size="11" fill="#FFFFFF">❄</text>
        </g>
      `;
    case 'rosy_blush':
      return `
        <g transform="translate(0, ${eyeDy})">
          <ellipse cx="70" cy="116" rx="13" ry="6.5" fill="#FF9AB4" opacity="0.48"/>
          <ellipse cx="150" cy="116" rx="13" ry="6.5" fill="#FF9AB4" opacity="0.48"/>
        </g>
      `;
    case 'heart_cheek':
      return `
        <g transform="translate(0, ${eyeDy})">
          <ellipse cx="70" cy="116" rx="12" ry="6.5" fill="#FF9AB4" opacity="0.48"/>
          <ellipse cx="150" cy="116" rx="12" ry="6.5" fill="#FF9AB4" opacity="0.48"/>
          <text x="70" y="120" text-anchor="middle" font-size="12" fill="#FF4F87">♥</text>
          <text x="150" y="120" text-anchor="middle" font-size="12" fill="#FF4F87">♥</text>
        </g>
      `;
    case 'round_glasses':
      return `
        <g transform="translate(0, ${eyeDy})" fill="rgba(255,255,255,0.16)" stroke="#3D2B22" stroke-width="3.2">
          <circle cx="90" cy="104" r="15.5"/>
          <circle cx="130" cy="104" r="15.5"/>
          <line x1="105.5" y1="104" x2="114.5" y2="104"/>
          <line x1="66" y1="101" x2="74.5" y2="103"/>
          <line x1="145.5" y1="103" x2="154" y2="101"/>
        </g>
      `;
    case 'star_glasses':
      return `
        <g transform="translate(0, ${eyeDy})" fill="rgba(167,220,255,0.28)" stroke="#2576BF" stroke-width="2.8">
          <polygon points="90,87 94,98 106,99 97,106 100,118 90,111 80,118 83,106 74,99 86,98"/>
          <polygon points="130,87 134,98 146,99 137,106 140,118 130,111 120,118 123,106 114,99 126,98"/>
          <line x1="103" y1="103" x2="117" y2="103"/>
        </g>
      `;
    default:
      return '';
  }
}

function renderPhotoOverlayFrame(frame, onlyChristmas = false) {
  if (frame === 'xmas_snow_lights') {
    return `
      <g>
        <path d="M-4 14 Q55 34 110 16 Q165 34 224 14" fill="none" stroke="#2D5A3D" stroke-width="2.6"/>
        <circle cx="24" cy="21" r="5" fill="#FF4D5E"/>
        <circle cx="62" cy="24" r="5" fill="#FFD447"/>
        <circle cx="110" cy="18" r="5" fill="#4ADE80"/>
        <circle cx="158" cy="24" r="5" fill="#60A5FA"/>
        <circle cx="196" cy="21" r="5" fill="#FF4D5E"/>
        <text x="18" y="68" font-size="14" fill="#FFFFFF" opacity="0.92">❄</text>
        <text x="192" y="76" font-size="12" fill="#FFFFFF" opacity="0.88">❄</text>
        <text x="24" y="150" font-size="11" fill="#FFFFFF" opacity="0.85">❄</text>
        <text x="188" y="138" font-size="14" fill="#FFFFFF" opacity="0.9">❄</text>
        <circle cx="42" cy="44" r="2.2" fill="#FFFFFF" opacity="0.85"/>
        <circle cx="176" cy="48" r="2.5" fill="#FFFFFF" opacity="0.85"/>
        <circle cx="16" cy="112" r="2" fill="#FFFFFF" opacity="0.8"/>
        <rect x="3" y="3" width="214" height="214" rx="31" fill="none" stroke="rgba(255,255,255,0.75)" stroke-width="4"/>
      </g>
    `;
  }
  if (frame === 'xmas_wreath') {
    return `
      <g>
        <rect x="4" y="4" width="212" height="212" rx="32" fill="none" stroke="#246B3E" stroke-width="8"/>
        <rect x="9" y="9" width="202" height="202" rx="28" fill="none" stroke="#39965A" stroke-width="4" stroke-dasharray="10 6"/>
        <circle cx="22" cy="22" r="4.5" fill="#E62E3D"/><circle cx="30" cy="18" r="3.8" fill="#E62E3D"/>
        <circle cx="198" cy="22" r="4.5" fill="#E62E3D"/><circle cx="190" cy="18" r="3.8" fill="#E62E3D"/>
        <circle cx="22" cy="198" r="4.5" fill="#E62E3D"/><circle cx="30" cy="202" r="3.8" fill="#FFD447"/>
        <circle cx="198" cy="198" r="4.5" fill="#E62E3D"/><circle cx="190" cy="202" r="3.8" fill="#FFD447"/>
        <text x="110" y="212" text-anchor="middle" font-size="13" font-weight="900" fill="#FFFDF9" stroke="#246B3E" stroke-width="3" paint-order="stroke">✦ MERRY CHRISTMAS ✦</text>
      </g>
    `;
  }
  if (frame === 'xmas_gold_sparkle') {
    return `
      <g>
        <rect x="4" y="4" width="212" height="212" rx="32" fill="none" stroke="#EAB308" stroke-width="6"/>
        <rect x="10" y="10" width="200" height="200" rx="27" fill="none" stroke="#DC2626" stroke-width="2.5" stroke-dasharray="8 6"/>
        <path d="M24 24 L27 31 L34 34 L27 37 L24 44 L21 37 L14 34 L21 31 Z" fill="#FDE047"/>
        <path d="M196 24 L199 31 L206 34 L199 37 L196 44 L193 37 L186 34 L193 31 Z" fill="#FDE047"/>
        <path d="M24 178 L26 184 L32 186 L26 188 L24 194 L22 188 L16 186 L22 184 Z" fill="#FFFDF9"/>
        <path d="M196 178 L198 184 L204 186 L198 188 L196 194 L194 188 L188 186 L194 184 Z" fill="#FFFDF9"/>
      </g>
    `;
  }
  if (onlyChristmas) return '';

  switch (frame) {
    case 'bubble_pink':
      return `
        <g>
          <rect x="4" y="4" width="212" height="212" rx="31" fill="none" stroke="#FFADC4" stroke-width="6"/>
          <circle cx="24" cy="28" r="7" fill="#FFFFFF" opacity="0.72"/>
          <circle cx="196" cy="36" r="5" fill="#FFD1E0" opacity="0.85"/>
          <circle cx="26" cy="192" r="6" fill="#FFD1E0" opacity="0.85"/>
        </g>
      `;
    case 'starry_dream':
      return `
        <g>
          <rect x="4" y="4" width="212" height="212" rx="31" fill="none" stroke="#78B4FF" stroke-width="6"/>
          <path d="M24 22 L27 29 L34 32 L27 35 L24 42 L21 35 L14 32 L21 29 Z" fill="#FFF4A8"/>
          <path d="M194 26 L196 31 L201 33 L196 35 L194 40 L192 35 L187 33 L192 31 Z" fill="#FFFFFF"/>
        </g>
      `;
    case 'rainbow_arch':
      return `
        <g>
          <rect x="3" y="3" width="214" height="214" rx="32" fill="none" stroke="#FF9EB8" stroke-width="5"/>
          <rect x="8" y="8" width="204" height="204" rx="28" fill="none" stroke="#FFE074" stroke-width="4"/>
          <rect x="12" y="12" width="196" height="196" rx="24" fill="none" stroke="#8AD0FF" stroke-width="3"/>
        </g>
      `;
    case 'mint_picnic':
      return `<rect x="4" y="4" width="212" height="212" rx="31" fill="none" stroke="#6ED6A9" stroke-width="6" stroke-dasharray="12 6"/>`;
    case 'sky_clouds':
    default:
      return `<rect x="4" y="4" width="212" height="212" rx="31" fill="none" stroke="#9DD5FF" stroke-width="5"/>`;
  }
}

function renderIllustratedBg(frame) {
  switch (frame) {
    case 'xmas_snow_lights':
    case 'xmas_wreath':
    case 'xmas_gold_sparkle':
      return `
        <defs><linearGradient id="xmBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1E3A5F"/><stop offset="100%" stop-color="#4A7BB8"/></linearGradient></defs>
        <rect width="220" height="220" rx="34" fill="url(#xmBg)"/>
      `;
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
      <ellipse cx="110" cy="168" rx="38" ry="34" fill="${fill}"/>
      <ellipse cx="70" cy="160" rx="14" ry="11" transform="rotate(-24 70 160)" fill="${fill}"/>
      <ellipse cx="150" cy="160" rx="14" ry="11" transform="rotate(24 150 160)" fill="${fill}"/>
      <ellipse cx="90" cy="196" rx="14" ry="10" fill="${fill}"/>
      <ellipse cx="130" cy="196" rx="14" ry="10" fill="${fill}"/>
    </g>
  `;
}

function renderOutfit(outfit, isRealPet) {
  const strokeW = isRealPet ? '2.4' : '3.2';
  switch (outfit) {
    case 'xmas_scarf':
      return `
        <g stroke="#6B1D1D" stroke-width="${strokeW}" stroke-linejoin="round">
          <path d="M62 150 Q110 172 158 150 Q162 166 154 176 Q110 194 66 176 Q58 166 62 150 Z" fill="#D92638"/>
          <path d="M74 158 Q110 176 146 158" fill="none" stroke="#228B4E" stroke-width="6"/>
          <path d="M76 169 Q110 185 144 169" fill="none" stroke="#FFF8DC" stroke-width="3" stroke-dasharray="6 5"/>
          <path d="M124 168 L146 168 L152 210 L128 210 Z" fill="#D92638"/>
          <line x1="126" y1="186" x2="149" y2="186" stroke="#228B4E" stroke-width="5"/>
          <line x1="127" y1="198" x2="150" y2="198" stroke="#FFD86B" stroke-width="3"/>
          <line x1="132" y1="210" x2="132" y2="218" stroke="#FFFDF9" stroke-width="2.5"/>
          <line x1="140" y1="210" x2="140" y2="218" stroke="#FFFDF9" stroke-width="2.5"/>
          <line x1="148" y1="210" x2="148" y2="218" stroke="#FFFDF9" stroke-width="2.5"/>
        </g>
      `;
    case 'xmas_bowtie':
      return `
        <g stroke="#592218" stroke-width="${strokeW}" stroke-linejoin="round">
          <path d="M68 152 Q110 170 152 152 Q153 160 148 164 Q110 180 72 164 Q67 160 68 152 Z" fill="#217A46"/>
          <path d="M110 166 L80 151 Q74 168 85 182 Z" fill="#DC2626"/>
          <path d="M110 166 L140 151 Q146 168 135 182 Z" fill="#DC2626"/>
          <path d="M88 159 L98 171 M132 159 L122 171" stroke="#228B4E" stroke-width="2.5"/>
          <circle cx="110" cy="166" r="8" fill="#B91C1C"/>
          <circle cx="110" cy="179" r="7" fill="#FACC15"/>
          <line x1="106" y1="181" x2="114" y2="181" stroke="#854D0E" stroke-width="2"/>
        </g>
      `;
    case 'xmas_sweater':
      return `
        <g stroke="#592218" stroke-width="${strokeW}" stroke-linejoin="round">
          <path d="M58 156 Q110 176 162 156 L174 220 L46 220 Z" fill="#C81E32"/>
          <path d="M62 154 Q110 175 158 154 Q156 166 110 184 Q64 166 62 154 Z" fill="#FFFDF9"/>
          <text x="82" y="198" text-anchor="middle" font-size="14" fill="#FFFDF9" stroke="none">❄</text>
          <text x="110" y="204" text-anchor="middle" font-size="16" fill="#FFE074" stroke="none">★</text>
          <text x="138" y="198" text-anchor="middle" font-size="14" fill="#FFFDF9" stroke="none">❄</text>
        </g>
      `;
    case 'xmas_cape':
      return `
        <g stroke="#6B1D1D" stroke-width="${strokeW}" stroke-linejoin="round">
          <path d="M58 152 Q110 172 162 152 L182 220 L38 220 Z" fill="#D92638"/>
          <path d="M56 150 Q70 142 82 154 Q96 146 110 160 Q124 146 138 154 Q150 142 164 150 Q162 168 144 170 Q128 178 110 174 Q92 178 76 170 Q58 168 56 150 Z" fill="#FFFDF9"/>
          <circle cx="101" cy="176" r="5" fill="#FDE047"/>
          <circle cx="119" cy="176" r="5" fill="#FDE047"/>
          <path d="M101 176 Q110 168 119 176" fill="none" stroke="#FACC15" stroke-width="3"/>
        </g>
      `;
    case 'sailor_sky':
      return `
        <g stroke="#594134" stroke-width="${strokeW}" stroke-linejoin="round">
          <path d="M70 150 Q110 160 150 150 L158 198 Q110 210 62 198 Z" fill="#74C4FF"/>
          <path d="M78 148 L110 176 L142 148 L130 144 L110 160 L90 144 Z" fill="#FFFFFF"/>
          <path d="M110 172 L98 182 L110 189 L122 182 Z" fill="#FF98B4"/>
          <circle cx="110" cy="177" r="4.5" fill="#FFE082"/>
        </g>
      `;
    case 'cloud_dress':
      return `
        <g stroke="#594134" stroke-width="${strokeW}" stroke-linejoin="round">
          <path d="M72 150 Q110 158 148 150 L160 198 Q138 206 126 198 Q110 208 94 198 Q82 206 60 198 Z" fill="#BCE4FF"/>
          <path d="M80 153 Q95 165 110 157 Q125 165 140 153" fill="none" stroke="#FFFFFF" stroke-width="4.5"/>
          <circle cx="110" cy="174" r="5.5" fill="#FFFDF9"/>
        </g>
      `;
    case 'star_sweater':
      return `
        <g stroke="#594134" stroke-width="${strokeW}" stroke-linejoin="round">
          <path d="M70 150 Q110 158 150 150 L156 198 Q110 206 64 198 Z" fill="#FFF2BA"/>
          <path d="M110 164 L113 172 L121 173 L115 178 L117 186 L110 182 L103 186 L105 178 L99 173 L107 172 Z" fill="#68BCFF"/>
        </g>
      `;
    case 'magic_cape':
      return `
        <g stroke="#594134" stroke-width="${strokeW}" stroke-linejoin="round">
          <path d="M68 148 Q110 160 152 148 L168 198 Q110 212 52 198 Z" fill="#9BB8FF"/>
          <path d="M88 153 L110 170 L132 153" fill="none" stroke="#FFE680" stroke-width="3.5"/>
          <circle cx="110" cy="167" r="6" fill="#FFE680"/>
        </g>
      `;
    case 'berry_apron':
      return `
        <g stroke="#594134" stroke-width="${strokeW}" stroke-linejoin="round">
          <path d="M74 150 L146 150 L154 198 Q110 206 66 198 Z" fill="#FFB4C8"/>
          <rect x="92" y="164" width="36" height="24" rx="8" fill="#FFFDF9"/>
          <circle cx="110" cy="176" r="5.5" fill="#FF6E92"/>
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
        <path d="M68 80 L60 44 L96 64 Z" fill="#FFF8E7"/>
        <path d="M72 74 L67 53 L88 64 Z" fill="#FFC8D9" stroke="none"/>
        <path d="M152 80 L160 44 L124 64 Z" fill="#FFF8E7"/>
        <path d="M148 74 L153 53 L132 64 Z" fill="#FFC8D9" stroke="none"/>
        <ellipse cx="110" cy="106" rx="54" ry="44" fill="#FFF8E7"/>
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
        <circle cx="66" cy="68" r="19" fill="#FDE4B2"/>
        <circle cx="66" cy="68" r="10" fill="#F7C78B" stroke="none"/>
        <circle cx="154" cy="68" r="19" fill="#FDE4B2"/>
        <circle cx="154" cy="68" r="10" fill="#F7C78B" stroke="none"/>
        <ellipse cx="110" cy="106" rx="54" ry="45" fill="#FDE4B2"/>
        <ellipse cx="110" cy="117" rx="20" ry="14" fill="#FFFDF9" stroke="none"/>
      </g>
    `;
  }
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

function renderExpressionAndFace(mood, faceAcc, base, moodpack = 'expr_none') {
  const eyeColor = base === 'cloud_pup' ? '#3B82C4' : '#594134';
  const acc = renderRealFaceAcc(faceAcc, 0, -10);

  if (moodpack && moodpack !== 'expr_none') {
    const heart = (cx, cy, s = 1) => `
      <g transform="translate(${cx},${cy}) scale(${s})">
        <path d="M0 9 C-12 0 -12 -10 -5.5 -10 C-2 -10 0 -7 0 -5 C0 -7 2 -10 5.5 -10 C12 -10 12 0 0 9 Z" fill="#F43F5E" stroke="#9F1239" stroke-width="1.4"/>
        <ellipse cx="-3.6" cy="-5" rx="2" ry="1.2" transform="rotate(-24 -3.6 -5)" fill="#FFFFFF" opacity="0.85"/>
      </g>
    `;
    const star = (cx, cy, s = 1) => `
      <g transform="translate(${cx},${cy}) scale(${s})">
        <polygon points="0,-11 3.2,-3.5 11,-3 5,2.2 7,10 0,5.6 -7,10 -5,2.2 -11,-3 -3.2,-3.5" fill="#FACC15" stroke="#B45309" stroke-width="1.4"/>
        <circle cx="0" cy="0" r="3" fill="#FFFBEB"/>
      </g>
    `;
    let faceSvg = '';
    switch (moodpack) {
      case 'expr_happy_laugh':
        faceSvg = `
          <ellipse cx="72" cy="115" rx="11" ry="6" fill="#FF86A6" opacity="0.58"/>
          <ellipse cx="148" cy="115" rx="11" ry="6" fill="#FF86A6" opacity="0.58"/>
          <path d="M78 106 Q88 94 98 106" fill="none" stroke="#594134" stroke-width="4.2" stroke-linecap="round"/>
          <path d="M122 106 Q132 94 142 106" fill="none" stroke="#594134" stroke-width="4.2" stroke-linecap="round"/>
          <path d="M98 113 Q110 116 122 113 Q121 129 110 129 Q99 129 98 113 Z" fill="#881337" stroke="#594134" stroke-width="2.6"/>
          <ellipse cx="110" cy="124" rx="7" ry="4" fill="#FB7185"/>
        `;
        break;
      case 'expr_cheer_go':
        faceSvg = `
          <ellipse cx="72" cy="115" rx="10" ry="5.5" fill="#FF94B0" opacity="0.52"/>
          <ellipse cx="148" cy="115" rx="10" ry="5.5" fill="#FF94B0" opacity="0.52"/>
          <path d="M78 92 Q88 85 98 91" fill="none" stroke="#594134" stroke-width="3" stroke-linecap="round"/>
          <path d="M122 91 Q132 85 142 92" fill="none" stroke="#594134" stroke-width="3" stroke-linecap="round"/>
          <ellipse cx="88" cy="104" rx="7" ry="8.5" fill="${eyeColor}"/>
          <circle cx="85.5" cy="100.5" r="3" fill="#FFFFFF"/>
          <circle cx="91" cy="107.5" r="1.6" fill="#FFF7B2"/>
          <ellipse cx="132" cy="104" rx="7" ry="8.5" fill="${eyeColor}"/>
          <circle cx="129.5" cy="100.5" r="3" fill="#FFFFFF"/>
          <circle cx="135" cy="107.5" r="1.6" fill="#FFF7B2"/>
          <path d="M98 114 Q110 126 122 114" fill="#FDA4AF" stroke="#594134" stroke-width="3" stroke-linecap="round"/>
        `;
        break;
      case 'expr_shy_blush':
        faceSvg = `
          <ellipse cx="71" cy="115" rx="13" ry="7" fill="#FF7499" opacity="0.65"/>
          <ellipse cx="149" cy="115" rx="13" ry="7" fill="#FF7499" opacity="0.65"/>
          <g stroke="#E11D48" stroke-width="1.6" stroke-linecap="round" opacity="0.72">
            <line x1="65" y1="118" x2="69" y2="112"/><line x1="71" y1="118" x2="75" y2="112"/>
            <line x1="145" y1="118" x2="149" y2="112"/><line x1="151" y1="118" x2="155" y2="112"/>
          </g>
          <path d="M79 99 L95 104 L79 109" fill="none" stroke="#594134" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M141 99 L125 104 L141 109" fill="none" stroke="#594134" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M101 115 Q105.5 121 110 115 Q114.5 121 119 115" fill="none" stroke="#594134" stroke-width="3" stroke-linecap="round"/>
        `;
        break;
      case 'expr_heart_eyes':
        faceSvg = `
          <ellipse cx="72" cy="116" rx="11" ry="6" fill="#FF7A9E" opacity="0.58"/>
          <ellipse cx="148" cy="116" rx="11" ry="6" fill="#FF7A9E" opacity="0.58"/>
          ${heart(88, 104, 1.05)}
          ${heart(132, 104, 1.05)}
          <path d="M100 114 Q110 125 120 114" fill="#FDA4AF" stroke="#594134" stroke-width="3" stroke-linecap="round"/>
        `;
        break;
      case 'expr_starry_wow':
        faceSvg = `
          <path d="M80 90 Q88 85 96 90" fill="none" stroke="#594134" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M124 90 Q132 85 140 90" fill="none" stroke="#594134" stroke-width="2.6" stroke-linecap="round"/>
          ${star(88, 104, 1.0)}
          ${star(132, 104, 1.0)}
          <ellipse cx="110" cy="119" rx="6.5" ry="8" fill="#9F1239" stroke="#594134" stroke-width="2.6"/>
          <ellipse cx="110" cy="123" rx="3.8" ry="2.4" fill="#FB7185"/>
        `;
        break;
      case 'expr_genius':
        faceSvg = `
          <path d="M78 93 Q88 92 98 95" fill="none" stroke="#594134" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M122 90 Q132 82 142 91" fill="none" stroke="#594134" stroke-width="3.2" stroke-linecap="round"/>
          <ellipse cx="88" cy="104" rx="6" ry="7.5" fill="${eyeColor}"/>
          <circle cx="86" cy="101" r="2.6" fill="#FFFFFF"/>
          <ellipse cx="132" cy="104" rx="6.5" ry="8" fill="${eyeColor}"/>
          <circle cx="130" cy="101" r="3" fill="#FEF08A"/>
          <path d="M100 118 Q112 122 122 113" fill="none" stroke="#594134" stroke-width="3.2" stroke-linecap="round"/>
        `;
        break;
      case 'expr_cool_star':
        faceSvg = `
          <rect x="70" y="93" width="35" height="21" rx="7" fill="#1E293B" stroke="#FACC15" stroke-width="2.6"/>
          <rect x="115" y="93" width="35" height="21" rx="7" fill="#1E293B" stroke="#FACC15" stroke-width="2.6"/>
          <line x1="105" y1="102" x2="115" y2="102" stroke="#FACC15" stroke-width="3"/>
          <line x1="76" y1="98" x2="86" y2="109" stroke="rgba(255,255,255,0.72)" stroke-width="2.6" stroke-linecap="round"/>
          <line x1="121" y1="98" x2="131" y2="109" stroke="rgba(255,255,255,0.72)" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M100 119 Q113 122 123 113" fill="none" stroke="#594134" stroke-width="3.2" stroke-linecap="round"/>
        `;
        break;
      case 'expr_angel_kiss':
        faceSvg = `
          <ellipse cx="72" cy="116" rx="11" ry="6" fill="#FF7EA8" opacity="0.58"/>
          <ellipse cx="148" cy="116" rx="11" ry="6" fill="#FF7EA8" opacity="0.58"/>
          <ellipse cx="88" cy="104" rx="6.5" ry="7.8" fill="${eyeColor}"/>
          <circle cx="85.8" cy="100.8" r="2.6" fill="#FFFFFF"/>
          <path d="M141 99 Q126 104 141 109" fill="none" stroke="#594134" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M106 112 Q115 114 110 118 Q116 122 106 124" fill="none" stroke="#BE123C" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
          ${heart(128, 117, 0.52)}
        `;
        break;
      case 'expr_celebrate':
        faceSvg = `
          <ellipse cx="72" cy="116" rx="11" ry="6" fill="#FF86A6" opacity="0.62"/>
          <ellipse cx="148" cy="116" rx="11" ry="6" fill="#FF86A6" opacity="0.62"/>
          <path d="M77 107 Q88 92 99 107" fill="none" stroke="#594134" stroke-width="4.2" stroke-linecap="round"/>
          <path d="M121 107 Q132 92 143 107" fill="none" stroke="#594134" stroke-width="4.2" stroke-linecap="round"/>
          ${star(73, 95, 0.45)}
          ${star(147, 95, 0.45)}
          <path d="M96 113 Q110 116 124 113 Q123 130 110 130 Q97 130 96 113 Z" fill="#881337" stroke="#594134" stroke-width="2.6"/>
          <ellipse cx="110" cy="125" rx="8" ry="4.5" fill="#FB7185"/>
        `;
        break;
      case 'expr_grumpy':
        faceSvg = `
          <ellipse cx="72" cy="116" rx="12" ry="6.5" fill="#F87171" opacity="0.58"/>
          <ellipse cx="148" cy="116" rx="12" ry="6.5" fill="#F87171" opacity="0.58"/>
          <ellipse cx="88" cy="106" rx="6" ry="6.5" fill="${eyeColor}"/>
          <circle cx="86.5" cy="104.5" r="2" fill="#FFFFFF"/>
          <ellipse cx="132" cy="106" rx="6" ry="6.5" fill="${eyeColor}"/>
          <circle cx="130.5" cy="104.5" r="2" fill="#FFFFFF"/>
          <line x1="77" y1="93" x2="99" y2="101" stroke="#3B1D14" stroke-width="4.4" stroke-linecap="round"/>
          <line x1="143" y1="93" x2="121" y2="101" stroke="#3B1D14" stroke-width="4.4" stroke-linecap="round"/>
          <path d="M99 122 Q110 111 121 122" fill="none" stroke="#3B1D14" stroke-width="3.6" stroke-linecap="round"/>
          <g stroke="#DC2626" stroke-width="2.2" stroke-linecap="round" fill="none" transform="translate(150, 78)">
            <path d="M-4 -2 Q-1 -1 -2 -4"/><path d="M4 -2 Q1 -1 2 -4"/>
            <path d="M-4 4 Q-1 3 -2 6"/><path d="M4 4 Q1 3 2 6"/>
          </g>
        `;
        break;
      case 'expr_teary':
        faceSvg = `
          <path d="M77 96 Q86 93 97 88" fill="none" stroke="#594134" stroke-width="3.4" stroke-linecap="round"/>
          <path d="M143 96 Q134 93 123 88" fill="none" stroke="#594134" stroke-width="3.4" stroke-linecap="round"/>
          <ellipse cx="88" cy="105" rx="7.2" ry="8.4" fill="${eyeColor}"/>
          <ellipse cx="88" cy="109" rx="5.6" ry="3.4" fill="#93C5FD" opacity="0.88"/>
          <circle cx="85" cy="101" r="3" fill="#FFFFFF"/>
          <ellipse cx="132" cy="105" rx="7.2" ry="8.4" fill="${eyeColor}"/>
          <ellipse cx="132" cy="109" rx="5.6" ry="3.4" fill="#93C5FD" opacity="0.88"/>
          <circle cx="129" cy="101" r="3" fill="#FFFFFF"/>
          <path d="M81 114 Q76 122 81 125 Q86 122 81 114 Z" fill="#60A5FA" stroke="#FFFFFF" stroke-width="1.3"/>
          <path d="M139 114 Q144 122 139 125 Q134 122 139 114 Z" fill="#60A5FA" stroke="#FFFFFF" stroke-width="1.3"/>
          <path d="M99 121 Q104.5 115 110 120 Q115.5 115 121 121" fill="none" stroke="#594134" stroke-width="3" stroke-linecap="round"/>
        `;
        break;
      default:
        break;
    }
    return `${acc}${faceSvg}`;
  }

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
    eyes = `
      <ellipse cx="88" cy="104" rx="6" ry="7.5" fill="${eyeColor}"/>
      <circle cx="86" cy="101" r="2.3" fill="#FFFFFF"/>
      <ellipse cx="132" cy="104" rx="6" ry="7.5" fill="${eyeColor}"/>
      <circle cx="130" cy="101" r="2.3" fill="#FFFFFF"/>
    `;
    mouth = `<path d="M101 113 Q106 119 110 113 Q114 119 119 113" fill="none" stroke="#594134" stroke-width="3.2" stroke-linecap="round"/>`;
  }

  return `${acc}${eyes}${mouth}`;
}

function renderHeadwear(headwear) {
  switch (headwear) {
    case 'xmas_santa_hat':
      return `
        <g stroke="#7A1C1C" stroke-width="2.6" stroke-linejoin="round">
          <path d="M68 62 Q82 14 128 18 Q154 22 158 46 Q142 36 132 42 Q144 50 150 62 Z" fill="#DC2626"/>
          <path d="M62 62 Q76 50 92 56 Q110 48 128 56 Q144 50 158 62 Q156 72 138 70 Q110 74 82 70 Q64 72 62 62 Z" fill="#FFFDF9"/>
          <circle cx="158" cy="48" r="10.5" fill="#FFFDF9"/>
        </g>
      `;
    case 'xmas_antlers':
      return `
        <g stroke="#4E2A16" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
          <path d="M74 64 Q110 44 146 64" fill="none" stroke="#DC2626" stroke-width="6"/>
          <path d="M84 52 C74 36 62 32 56 18 M72 34 L82 22 M66 28 L54 30" fill="none" stroke="#8B5A2B" stroke-width="7"/>
          <path d="M84 52 C74 36 62 32 56 18 M72 34 L82 22 M66 28 L54 30" fill="none" stroke="#B67B43" stroke-width="3"/>
          <path d="M136 52 C146 36 158 32 164 18 M148 34 L138 22 M154 28 L166 30" fill="none" stroke="#8B5A2B" stroke-width="7"/>
          <path d="M136 52 C146 36 158 32 164 18 M148 34 L138 22 M154 28 L166 30" fill="none" stroke="#B67B43" stroke-width="3"/>
          <ellipse cx="101" cy="52" rx="9" ry="4.5" transform="rotate(-18 101 52)" fill="#228B4E" stroke="#14532D" stroke-width="1.6"/>
          <ellipse cx="119" cy="52" rx="9" ry="4.5" transform="rotate(18 119 52)" fill="#228B4E" stroke="#14532D" stroke-width="1.6"/>
          <circle cx="110" cy="53" r="4.5" fill="#EF4444" stroke="#991B1B" stroke-width="1.4"/>
        </g>
      `;
    case 'xmas_bell_bow':
      return `
        <g stroke="#6B1D1D" stroke-width="2.6" stroke-linejoin="round">
          <path d="M110 58 L78 38 Q72 58 92 66 Z" fill="#DC2626"/>
          <path d="M110 58 L142 38 Q148 58 128 66 Z" fill="#DC2626"/>
          <ellipse cx="96" cy="46" rx="7" ry="3.5" transform="rotate(-24 96 46)" fill="#228B4E" stroke="#14532D" stroke-width="1.5"/>
          <ellipse cx="124" cy="46" rx="7" ry="3.5" transform="rotate(24 124 46)" fill="#228B4E" stroke="#14532D" stroke-width="1.5"/>
          <circle cx="104" cy="60" r="6.5" fill="#FACC15"/>
          <circle cx="116" cy="60" r="6.5" fill="#FDE047"/>
        </g>
      `;
    case 'xmas_tree_hat':
      return `
        <g stroke="#14532D" stroke-width="2.6" stroke-linejoin="round">
          <polygon points="110,10 86,36 134,36" fill="#228B4E"/>
          <polygon points="110,24 78,52 142,52" fill="#1E7E45"/>
          <polygon points="110,38 70,66 150,66" fill="#166534"/>
          <path d="M110 3 L113 10 L120 11 L115 15 L116 22 L110 18 L104 22 L105 15 L100 11 L107 10 Z" fill="#FACC15" stroke="#854D0E" stroke-width="1.5"/>
          <circle cx="102" cy="42" r="3.5" fill="#EF4444" stroke="none"/>
          <circle cx="120" cy="46" r="3.5" fill="#FDE047" stroke="none"/>
          <circle cx="94" cy="58" r="3.5" fill="#60A5FA" stroke="none"/>
          <circle cx="114" cy="59" r="3.5" fill="#FF9DB5" stroke="none"/>
          <circle cx="130" cy="57" r="3.5" fill="#EF4444" stroke="none"/>
        </g>
      `;
    case 'sky_bow':
      return `
        <g stroke="#594134" stroke-width="2.8" stroke-linejoin="round">
          <path d="M110 60 L82 42 Q76 60 94 67 Z" fill="#70C3FF"/>
          <path d="M110 60 L138 42 Q144 60 126 67 Z" fill="#70C3FF"/>
          <circle cx="110" cy="59" r="7.5" fill="#B6E1FF"/>
        </g>
      `;
    case 'pink_bow':
      return `
        <g stroke="#594134" stroke-width="2.8" stroke-linejoin="round">
          <path d="M110 60 L82 42 Q76 60 94 67 Z" fill="#FF9EB8"/>
          <path d="M110 60 L138 42 Q144 60 126 67 Z" fill="#FF9EB8"/>
          <circle cx="110" cy="59" r="7.5" fill="#FFD1DF"/>
        </g>
      `;
    case 'cloud_crown':
      return `
        <g stroke="#594134" stroke-width="2.8" stroke-linejoin="round">
          <path d="M82 64 L86 36 L102 51 L110 29 L118 51 L134 36 L138 64 Z" fill="#FFE074"/>
          <circle cx="110" cy="52" r="4.8" fill="#6AC2FF"/>
        </g>
      `;
    case 'beret_sky':
      return `
        <g stroke="#594134" stroke-width="2.8" stroke-linejoin="round">
          <ellipse cx="114" cy="52" rx="40" ry="18" transform="rotate(-8 114 52)" fill="#7EC8FF"/>
          <path d="M114 34 Q118 25 124 31" fill="none" stroke="#594134" stroke-width="3.4" stroke-linecap="round"/>
          <circle cx="95" cy="53" r="4" fill="#FFFDF9"/>
        </g>
      `;
    case 'wizard_hat':
      return `
        <g stroke="#594134" stroke-width="2.8" stroke-linejoin="round">
          <ellipse cx="110" cy="60" rx="48" ry="11" fill="#6DA8F7"/>
          <path d="M78 58 L114 12 L142 58 Z" fill="#7CB5FF"/>
          <path d="M108 36 L110 41 L115 42 L111 45 L112 50 L108 47 L104 50 L105 45 L101 42 L106 41 Z" fill="#FFE882" stroke="none"/>
        </g>
      `;
    case 'angel_halo':
      return `
        <ellipse cx="110" cy="30" rx="30" ry="9" fill="none" stroke="#FFD95A" stroke-width="6"/>
        <ellipse cx="110" cy="30" rx="30" ry="9" fill="none" stroke="#FFFDF9" stroke-width="2" stroke-dasharray="5 4"/>
      `;
    default:
      return '';
  }
}

function renderProp(prop) {
  switch (prop) {
    case 'xmas_candy_cane':
      return `
        <g transform="translate(160,136) rotate(14)" stroke="#7A1C1C" stroke-width="2.4" stroke-linecap="round">
          <path d="M12 58 L12 18 A10 10 0 1 1 32 18" fill="none" stroke="#FFFDF9" stroke-width="10"/>
          <path d="M12 58 L12 18 A10 10 0 1 1 32 18" fill="none" stroke="#DC2626" stroke-width="10" stroke-dasharray="6 7"/>
          <path d="M12 58 L12 18 A10 10 0 1 1 32 18" fill="none" stroke="#7A1C1C" stroke-width="1.4"/>
        </g>
      `;
    case 'xmas_gift':
      return `
        <g transform="translate(154,154)" stroke="#6B1D1D" stroke-width="2.4" stroke-linejoin="round">
          <rect x="4" y="14" width="38" height="32" rx="5" fill="#DC2626"/>
          <rect x="1" y="8" width="44" height="10" rx="4" fill="#EF4444"/>
          <rect x="19" y="8" width="8" height="38" fill="#FACC15" stroke="none"/>
          <path d="M23 8 Q14 -2 10 6 Q16 10 23 8 Z" fill="#FDE047"/>
          <path d="M23 8 Q32 -2 36 6 Q30 10 23 8 Z" fill="#FDE047"/>
        </g>
      `;
    case 'xmas_gingerbread':
      return `
        <g transform="translate(154,142)" stroke="#5C3216" stroke-width="2.2" stroke-linejoin="round">
          <circle cx="22" cy="14" r="11" fill="#C67B3E"/>
          <rect x="12" y="24" width="20" height="22" rx="7" fill="#C67B3E"/>
          <ellipse cx="8" cy="30" rx="6" ry="4" transform="rotate(-20 8 30)" fill="#C67B3E"/>
          <ellipse cx="36" cy="30" rx="6" ry="4" transform="rotate(20 36 30)" fill="#C67B3E"/>
          <circle cx="18" cy="12" r="1.8" fill="#FFFDF9" stroke="none"/>
          <circle cx="26" cy="12" r="1.8" fill="#FFFDF9" stroke="none"/>
          <path d="M18 18 Q22 21 26 18" fill="none" stroke="#FFFDF9" stroke-width="1.8"/>
          <circle cx="22" cy="31" r="2.2" fill="#EF4444" stroke="none"/>
          <circle cx="22" cy="38" r="2.2" fill="#22C55E" stroke="none"/>
        </g>
      `;
    case 'xmas_snowglobe':
      return `
        <g transform="translate(152,146)" stroke="#3B5B78" stroke-width="2.2" stroke-linejoin="round">
          <circle cx="24" cy="24" r="20" fill="rgba(219,240,255,0.88)"/>
          <polygon points="24,11 15,27 33,27" fill="#228B4E" stroke="#14532D" stroke-width="1.5"/>
          <circle cx="16" cy="16" r="1.8" fill="#FFFFFF" stroke="none"/>
          <circle cx="31" cy="18" r="2" fill="#FFFFFF" stroke="none"/>
          <circle cx="24" cy="10" r="2.4" fill="#FACC15" stroke="none"/>
          <path d="M10 39 L38 39 L42 49 L6 49 Z" fill="#B91C1C" stroke="#6B1D1D"/>
        </g>
      `;
    case 'pencil_wand':
      return `
        <g transform="translate(156,132) rotate(22)" stroke="#594134" stroke-width="2.6" stroke-linejoin="round">
          <rect x="6" y="14" width="12" height="36" rx="4" fill="#FFE07D"/>
          <polygon points="6,50 18,50 12,62" fill="#FFF2D6"/>
          <polygon points="10,58 14,58 12,62" fill="#594134"/>
          <path d="M12 0 L15 8 L24 9 L17 14 L19 22 L12 18 L5 22 L7 14 L0 9 L9 8 Z" fill="#70C3FF"/>
        </g>
      `;
    case 'boba_tea':
      return `
        <g transform="translate(156,144)" stroke="#594134" stroke-width="2.4" stroke-linejoin="round">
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
        <g transform="translate(154,128) rotate(18)" stroke="#594134" stroke-width="2.4" stroke-linejoin="round">
          <line x1="14" y1="18" x2="14" y2="56" stroke="#FF9DB5" stroke-width="5" stroke-linecap="round"/>
          <path d="M14 0 L18 10 L28 11 L20 18 L22 28 L14 22 L6 28 L8 18 L0 11 L10 10 Z" fill="#FFE67A"/>
        </g>
      `;
    case 'cloud_balloon':
      return `
        <g transform="translate(158,116)" stroke="#594134" stroke-width="2.4" stroke-linejoin="round">
          <path d="M18 34 Q14 54 10 66" fill="none" stroke-width="2.2"/>
          <circle cx="18" cy="18" r="16" fill="#8ED2FF"/>
          <ellipse cx="13" cy="13" rx="4" ry="2.5" fill="#FFFFFF" stroke="none" opacity="0.8"/>
        </g>
      `;
    case 'shortcake':
      return `
        <g transform="translate(154,150)" stroke="#594134" stroke-width="2.4" stroke-linejoin="round">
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
