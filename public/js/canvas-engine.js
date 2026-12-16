// ============================================================================
// 統一手寫畫布引擎（支援 Galaxy Tab S6 Lite S-Pen & 繪王繪圖板）
// 1. Pointer Events API：支援壓感（pressure）、S-Pen 側鍵橡皮擦、硬體防誤觸
// 2. 數位計算紙模式（格線/點陣/橫線/空白、自動裁切高對比白底黑字送 AI 看圖）
// 3. 中文米字格練字模式（楷書描紅、線上 hanzi-writer-data 筆順動畫＋離線軌跡評分）
// ============================================================================

export class HandwritingCanvas {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { willReadFrequently: true });
    this.mode = options.mode || 'scratchpad'; // 'scratchpad' | 'calligraphy'
    this.palmRejection = options.palmRejection ?? false;
    this.paperStyle = options.paperStyle || 'grid'; // 'grid' | 'dots' | 'lined' | 'blank'
    this.tool = 'pen'; // 'pen' | 'eraser'
    this.color = options.color || '#3D2B22';
    this.baseWidth = options.baseWidth || (this.mode === 'calligraphy' ? 11 : 3.4);

    // Calligraphy specific options
    this.guideChar = options.guideChar || '';
    this.guideOpacity = options.guideOpacity ?? 0.24; // 0 = 默寫, 0.14 = 臨摹, 0.26 = 描紅
    this.showStrokeNumbers = true;
    this.hanziData = null; // Loaded from hanzi-writer-data CDN when online
    this.isAnimating = false;

    this.strokes = []; // Array of { tool, color, baseWidth, points: [{x,y,p,t}] }
    this.redoStack = [];
    this.activeStroke = null;
    this.activePointerId = null;
    this.lastPointerType = '尚待落筆';
    this.lastPressure = 0;

    this.onStrokeEnd = options.onStrokeEnd || null;
    this.onStatusChange = options.onStatusChange || null;

    this.resize();
    this.bindEvents();
    if (typeof ResizeObserver !== 'undefined' && this.canvas.parentElement) {
      this._resizeObserver = new ResizeObserver(() => this.resize());
      this._resizeObserver.observe(this.canvas.parentElement);
    }
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const w = Math.max(Math.round(rect.width), 280);
    const h = Math.max(Math.round(rect.height), 280);
    if (this.canvas.width !== Math.round(w * dpr) || this.canvas.height !== Math.round(h * dpr)) {
      const prevW = this.logicalWidth;
      const prevH = this.logicalHeight;
      if (prevW > 0 && prevH > 0 && (prevW !== w || prevH !== h) && this.strokes.length > 0) {
        const sx = w / prevW;
        const sy = h / prevH;
        const sAvg = (sx + sy) / 2;
        for (const st of this.strokes) {
          st.baseWidth = Math.max(1.5, st.baseWidth * sAvg);
          for (const pt of st.points) {
            pt.x *= sx;
            pt.y *= sy;
          }
        }
      }
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.logicalWidth = w;
      this.logicalHeight = h;
      this.redraw();
    }
  }

  setPalmRejection(enabled) {
    this.palmRejection = enabled;
    this.notifyStatus();
  }

  setPaperStyle(style) {
    this.paperStyle = style;
    this.redraw();
  }

  setTool(tool) {
    this.tool = tool;
  }

  setColor(color) {
    this.color = color;
    this.tool = 'pen';
  }

  setGuideChar(char, opacity = this.guideOpacity) {
    this.guideChar = char;
    this.guideOpacity = opacity;
    this.hanziData = null;
    this.clear();
    if (this.mode === 'calligraphy' && char) {
      this.tryLoadHanziWriterData(char);
    }
  }

  setGuideOpacity(opacity) {
    this.guideOpacity = opacity;
    this.redraw();
  }

  async tryLoadHanziWriterData(char) {
    try {
      const url = `https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0/${encodeURIComponent(char)}.json`;
      const res = await fetch(url, { mode: 'cors' });
      if (!res.ok) return;
      const data = await res.json();
      if (this.guideChar === char && Array.isArray(data.strokes)) {
        this.hanziData = data;
        this.redraw();
      }
    } catch {
      // Offline or CSP-restricted preview: gracefully keep KaiTi guide + local stroke analyzer
    }
  }

  bindEvents() {
    const getPos = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        p: e.pointerType === 'pen' && e.pressure > 0 ? e.pressure : 0.52,
        t: performance.now(),
      };
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      // 防誤觸模式：只接受手寫筆（S-Pen / 繪王）或滑鼠，忽略手掌觸控 touch
      if (this.palmRejection && e.pointerType === 'touch') {
        return;
      }
      if (this.activePointerId !== null && this.activePointerId !== e.pointerId) return;

      e.preventDefault();
      this.canvas.setPointerCapture(e.pointerId);
      this.activePointerId = e.pointerId;
      this.lastPointerType =
        e.pointerType === 'pen' ? '手寫筆（S-Pen / 繪圖板）' :
        e.pointerType === 'touch' ? '觸控手指' : '滑鼠';

      // S-Pen 側鍵或橡皮擦端自動切換橡皮擦
      const isPenEraser = e.pointerType === 'eraser' || (e.pointerType === 'pen' && (e.buttons === 32 || e.button === 5));
      const strokeTool = isPenEraser ? 'eraser' : this.tool;

      const pt = getPos(e);
      this.lastPressure = pt.p;
      const penWidth = this.mode === 'calligraphy'
        ? Math.max(11, Math.round((this.logicalWidth || 340) * 0.032))
        : this.baseWidth;
      this.activeStroke = {
        tool: strokeTool,
        color: this.color,
        baseWidth: strokeTool === 'eraser' ? Math.max(22, Math.round((this.logicalWidth || 340) * 0.06)) : penWidth,
        points: [pt],
      };
      this.strokes.push(this.activeStroke);
      this.redoStack = [];
      this.redraw();
      this.notifyStatus();
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (this.activePointerId !== e.pointerId || !this.activeStroke) return;
      e.preventDefault();
      const events = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [e];
      for (const ev of events) {
        const pt = getPos(ev);
        const prev = this.activeStroke.points[this.activeStroke.points.length - 1];
        const dist = Math.hypot(pt.x - prev.x, pt.y - prev.y);
        if (dist >= 1.5) {
          this.activeStroke.points.push(pt);
          this.lastPressure = pt.p;
        }
      }
      this.redraw();
    });

    const finishStroke = (e) => {
      if (this.activePointerId !== e.pointerId) return;
      this.activePointerId = null;
      const finished = this.activeStroke;
      this.activeStroke = null;
      this.notifyStatus();
      if (finished && this.onStrokeEnd) {
        this.onStrokeEnd(this.strokes, finished);
      }
    };

    this.canvas.addEventListener('pointerup', finishStroke);
    this.canvas.addEventListener('pointercancel', finishStroke);

    window.addEventListener('resize', () => this.resize());
  }

  notifyStatus() {
    if (this.onStatusChange) {
      this.onStatusChange({
        pointerType: this.lastPointerType,
        pressure: Math.round(this.lastPressure * 100),
        strokeCount: this.strokes.filter((s) => s.tool === 'pen').length,
        palmRejection: this.palmRejection,
      });
    }
  }

  undo() {
    if (this.strokes.length === 0) return;
    this.redoStack.push(this.strokes.pop());
    this.redraw();
    this.notifyStatus();
    if (this.onStrokeEnd) this.onStrokeEnd(this.strokes, null);
  }

  redo() {
    if (this.redoStack.length === 0) return;
    this.strokes.push(this.redoStack.pop());
    this.redraw();
    this.notifyStatus();
    if (this.onStrokeEnd) this.onStrokeEnd(this.strokes, null);
  }

  clear() {
    this.strokes = [];
    this.redoStack = [];
    this.redraw();
    this.notifyStatus();
    if (this.onStrokeEnd) this.onStrokeEnd(this.strokes, null);
  }

  hasInk() {
    return this.strokes.some((s) => s.tool === 'pen' && s.points.length > 0);
  }

  drawBackground(ctx, w, h) {
    ctx.fillStyle = this.mode === 'calligraphy' ? '#FFFDF9' : '#FFFFFF';
    ctx.fillRect(0, 0, w, h);

    if (this.mode === 'calligraphy') {
      // 傳統標準米字格（天藍外框＋柔和粉紅虛線米字輔助線）
      const pad = 16;
      const gx = pad;
      const gy = pad;
      const gw = w - pad * 2;
      const gh = h - pad * 2;

      ctx.save();
      ctx.strokeStyle = '#9ED2FA';
      ctx.lineWidth = 2;
      ctx.strokeRect(gx, gy, gw, gh);

      ctx.strokeStyle = '#F7B7C8';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      // 十字中線
      ctx.moveTo(gx + gw / 2, gy);
      ctx.lineTo(gx + gw / 2, gy + gh);
      ctx.moveTo(gx, gy + gh / 2);
      ctx.lineTo(gx + gw, gy + gh / 2);
      // 對角線
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + gw, gy + gh);
      ctx.moveTo(gx + gw, gy);
      ctx.lineTo(gx, gy + gh);
      ctx.stroke();
      ctx.restore();

      // 描紅／臨摹底字
      if (this.guideChar && this.guideOpacity > 0) {
        ctx.save();
        if (this.hanziData && this.hanziData.strokes) {
          // 若線上載入 hanzi-writer-data，以精準向量字形繪製底字
          const scale = (gw * 0.84) / 1024;
          const ox = gx + gw * 0.08;
          const oy = gy + gh * 0.08;
          ctx.translate(ox, oy);
          ctx.scale(scale, -scale);
          ctx.translate(0, -900);
          ctx.fillStyle = `rgba(94, 165, 224, ${this.guideOpacity})`;
          for (const d of this.hanziData.strokes) {
            ctx.fill(new Path2D(d));
          }
        } else {
          ctx.fillStyle = `rgba(94, 165, 224, ${this.guideOpacity})`;
          ctx.font = `${Math.round(gw * 0.78)}px "DFKai-SB", "BiauKai", "TW-Kai", "Kaiti TC", "Noto Serif TC", serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(this.guideChar, w / 2, h / 2 + gw * 0.03);
        }
        ctx.restore();
      }
      return;
    }

    // 數位計算紙背景（格線/點陣/橫線/空白）
    ctx.save();
    if (this.paperStyle === 'grid') {
      ctx.strokeStyle = '#E6F3FF';
      ctx.lineWidth = 1;
      const step = 28;
      ctx.beginPath();
      for (let x = step; x < w; x += step) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let y = step; y < h; y += step) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();
    } else if (this.paperStyle === 'dots') {
      ctx.fillStyle = '#C7E2FA';
      const step = 26;
      for (let x = step; x < w; x += step) {
        for (let y = step; y < h; y += step) {
          ctx.beginPath();
          ctx.arc(x, y, 1.35, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (this.paperStyle === 'lined') {
      ctx.strokeStyle = '#E1F0FF';
      ctx.lineWidth = 1.2;
      const step = 34;
      ctx.beginPath();
      for (let y = step; y < h; y += step) {
        ctx.moveTo(14, y);
        ctx.lineTo(w - 14, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  drawStroke(ctx, stroke) {
    const pts = stroke.points;
    if (!pts.length) return;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const strokeColor = stroke.tool === 'eraser' ? (this.mode === 'calligraphy' ? '#FFFDF9' : '#FFFFFF') : stroke.color;

    if (pts.length === 1) {
      const r = Math.max(1.5, stroke.baseWidth * (0.45 + pts[0].p * 0.75) * 0.5);
      ctx.fillStyle = strokeColor;
      ctx.beginPath();
      ctx.arc(pts[0].x, pts[0].y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    // 支援壓感變粗細的流暢筆觸（S-Pen / 繪王寫中文字有筆鋒感！）
    ctx.strokeStyle = strokeColor;
    for (let i = 1; i < pts.length; i++) {
      const p0 = pts[i - 1];
      const p1 = pts[i];
      const pressureFactor = this.mode === 'calligraphy'
        ? 0.42 + p1.p * 0.98
        : 0.65 + p1.p * 0.65;
      ctx.lineWidth = Math.max(1.5, stroke.baseWidth * pressureFactor);
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  redraw() {
    const w = this.logicalWidth || this.canvas.clientWidth;
    const h = this.logicalHeight || this.canvas.clientHeight;
    if (!w || !h) return;
    this.drawBackground(this.ctx, w, h);
    for (const s of this.strokes) {
      this.drawStroke(this.ctx, s);
    }
  }

  // 播放筆順示範動畫（有 hanzi-writer-data 時逐筆描繪；離線時高亮起筆順序提示）
  async playStrokeAnimation() {
    if (this.mode !== 'calligraphy' || this.isAnimating) return;
    this.isAnimating = true;
    const w = this.logicalWidth;
    const h = this.logicalHeight;
    const pad = 16;
    const gw = w - pad * 2;
    const gh = h - pad * 2;

    if (this.hanziData && this.hanziData.strokes) {
      const scale = (gw * 0.84) / 1024;
      const ox = pad + gw * 0.08;
      const oy = pad + gh * 0.08;
      for (let idx = 0; idx < this.hanziData.strokes.length; idx++) {
        this.drawBackground(this.ctx, w, h);
        this.ctx.save();
        this.ctx.translate(ox, oy);
        this.ctx.scale(scale, -scale);
        this.ctx.translate(0, -900);
        for (let j = 0; j <= idx; j++) {
          this.ctx.fillStyle = j === idx ? '#3996E6' : '#594134';
          this.ctx.fill(new Path2D(this.hanziData.strokes[j]));
        }
        this.ctx.restore();
        await new Promise((r) => setTimeout(r, 340));
      }
      await new Promise((r) => setTimeout(r, 450));
      this.redraw();
    } else {
      // 離線示範：以清晰柔和漸顯動畫展示標準楷書結構比例
      const origOpacity = this.guideOpacity;
      for (const op of [0.15, 0.45, 0.85, 0.45]) {
        this.guideOpacity = op;
        this.redraw();
        await new Promise((r) => setTimeout(r, 240));
      }
      this.guideOpacity = origOpacity;
      this.redraw();
    }
    this.isAnimating = false;
  }

  // --------------------------------------------------------------------------
  // 自動裁切高對比白底黑字 PNG（省 OpenRouter Token 又大幅提升 AI 辨識率！）
  // --------------------------------------------------------------------------
  exportForAI(maxSize = 768) {
    const penStrokes = this.strokes.filter((s) => s.tool === 'pen' && s.points.length > 0);
    const w = this.logicalWidth || 400;
    const h = this.logicalHeight || 400;

    let minX = w, minY = h, maxX = 0, maxY = 0;
    if (this.mode === 'calligraphy') {
      // 練字保留整個米字格比例，讓 AI 能判斷重心與大小比例
      minX = 0; minY = 0; maxX = w; maxY = h;
    } else if (penStrokes.length > 0) {
      for (const s of penStrokes) {
        for (const p of s.points) {
          if (p.x < minX) minX = p.x;
          if (p.y < minY) minY = p.y;
          if (p.x > maxX) maxX = p.x;
          if (p.y > maxY) maxY = p.y;
        }
      }
      const pad = 28;
      minX = Math.max(0, minX - pad);
      minY = Math.max(0, minY - pad);
      maxX = Math.min(w, maxX + pad);
      maxY = Math.min(h, maxY + pad);
    } else {
      minX = 0; minY = 0; maxX = w; maxY = h;
    }

    const cropW = Math.max(120, maxX - minX);
    const cropH = Math.max(120, maxY - minY);
    const scale = Math.min(1, maxSize / Math.max(cropW, cropH));

    const out = document.createElement('canvas');
    out.width = Math.round(cropW * scale);
    out.height = Math.round(cropH * scale);
    const octx = out.getContext('2d');
    octx.fillStyle = '#FFFFFF';
    octx.fillRect(0, 0, out.width, out.height);

    // 若為練字模式，畫淡灰米字格幫助 AI 判斷字的重心位置
    if (this.mode === 'calligraphy') {
      octx.save();
      octx.strokeStyle = '#E2E8F0';
      octx.setLineDash([5, 5]);
      octx.lineWidth = 1;
      octx.strokeRect(8, 8, out.width - 16, out.height - 16);
      octx.beginPath();
      octx.moveTo(out.width / 2, 8); octx.lineTo(out.width / 2, out.height - 8);
      octx.moveTo(8, out.height / 2); octx.lineTo(out.width - 8, out.height / 2);
      octx.stroke();
      octx.restore();
    }

    octx.save();
    octx.scale(scale, scale);
    octx.translate(-minX, -minY);
    for (const s of this.strokes) {
      this.drawStroke(octx, {
        ...s,
        color: s.tool === 'eraser' ? '#FFFFFF' : '#111111',
      });
    }
    octx.restore();

    return out.toDataURL('image/png');
  }

  // --------------------------------------------------------------------------
  // 本地即時筆順與結構評分（0 延遲、0 成本：檢查筆數、重心置中、大小比例、首筆方向）
  // --------------------------------------------------------------------------
  evaluateCalligraphy(targetMeta) {
    const penStrokes = this.strokes.filter((s) => s.tool === 'pen' && s.points.length > 0);
    const drawnCount = penStrokes.length;
    if (drawnCount === 0) {
      return {
        score: 0,
        drawnCount: 0,
        targetCount: targetMeta.strokes,
        summary: '還沒落筆喔！拿 S-Pen 或繪圖筆在米字格裡寫寫看吧！',
        tips: [],
      };
    }

    const w = this.logicalWidth;
    const h = this.logicalHeight;
    let minX = w, minY = h, maxX = 0, maxY = 0;
    for (const s of penStrokes) {
      for (const p of s.points) {
        if (p.x < minX) minX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.x > maxX) maxX = p.x;
        if (p.y > maxY) maxY = p.y;
      }
    }

    const boxW = maxX - minX;
    const boxH = maxY - minY;
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const centerErr = Math.hypot((cx - w / 2) / w, (cy - h / 2) / h);
    const sizeRatio = Math.max(boxW / w, boxH / h);

    // 1. 筆畫數準確度 (45分)
    const diff = Math.abs(drawnCount - targetMeta.strokes);
    const strokeScore = Math.max(10, 45 - diff * 8);

    // 2. 米字格重心置中度 (30分)
    const centerScore = Math.round(Math.max(8, 30 * (1 - Math.min(1, centerErr * 2.8))));

    // 3. 大小飽滿比例 (25分，理想佔格 52%~86%)
    let sizeScore = 25;
    if (sizeRatio < 0.42) sizeScore = 13;
    else if (sizeRatio < 0.52) sizeScore = 20;
    else if (sizeRatio > 0.90) sizeScore = 17;

    // 偵測第一筆方向（例如先橫/先豎/先撇/先點）
    const first = penStrokes[0].points;
    const dx = first[first.length - 1].x - first[0].x;
    const dy = first[first.length - 1].y - first[0].y;
    const detectedFirst = classifyStrokeDir(dx, dy);

    const tips = [];
    if (diff === 0) {
      tips.push(`✅ 筆畫數完全正確（${drawnCount} 畫）！`);
    } else if (drawnCount < targetMeta.strokes) {
      tips.push(`✏️ 目前寫了 ${drawnCount} 畫，這個字標準是 ${targetMeta.strokes} 畫（少了 ${targetMeta.strokes - drawnCount} 畫，檢查有沒有連筆或漏筆喔）。`);
    } else {
      tips.push(`✏️ 目前寫了 ${drawnCount} 畫，標準是 ${targetMeta.strokes} 畫（多出 ${drawnCount - targetMeta.strokes} 畫，注意折筆不要拆開寫喔）。`);
    }

    if (centerErr < 0.08) {
      tips.push('🎯 字體穩穩落在米字格正中央，重心很棒！');
    } else {
      const horiz = cx < w * 0.45 ? '偏左' : cx > w * 0.55 ? '偏右' : '';
      const vert = cy < h * 0.45 ? '偏上' : cy > h * 0.55 ? '偏下' : '';
      tips.push(`🧭 重心稍微${horiz}${vert}一點點，下次對準中心十字線會更端正！`);
    }

    if (sizeRatio < 0.46) {
      tips.push('🔍 字可以寫得再大方飽滿一點，大約佔滿米字格的七到八成最漂亮！');
    } else if (sizeRatio > 0.89) {
      tips.push('📐 字寫得稍微快碰到外框囉，留一點點白邊會更有呼吸感！');
    } else {
      tips.push('✨ 字體大小佔格剛剛好，非常有精神！');
    }

    if (targetMeta.firstStroke && detectedFirst) {
      const okFirst = targetMeta.firstStroke.includes(detectedFirst);
      if (okFirst) {
        tips.push(`🌟 起筆方向正確（第一筆：${targetMeta.firstStroke}）！`);
      } else {
        tips.push(`💡 小提醒：第一筆應該是「${targetMeta.firstStroke}」（偵測到像是「${detectedFirst}」）。`);
      }
    }

    const totalScore = Math.min(100, Math.max(35, strokeScore + centerScore + sizeScore));
    const praise =
      totalScore >= 90 ? '太工整啦！根本是小小書法家！' :
      totalScore >= 78 ? '寫得很用心喔，再微調一下就滿分了！' :
      '有認真寫完真棒！看看下面的小提示再練一次吧！';

    return {
      score: totalScore,
      drawnCount,
      targetCount: targetMeta.strokes,
      summary: praise,
      tips,
    };
  }
}

function classifyStrokeDir(dx, dy) {
  const len = Math.hypot(dx, dy);
  if (len < 16) return '點';
  const deg = (Math.atan2(dy, dx) * 180) / Math.PI;
  if (deg >= -25 && deg <= 25) return '橫';
  if (deg >= 65 && deg <= 115) return '豎';
  if (deg > 115 && deg <= 170) return '撇';
  if (deg > 25 && deg < 65) return '捺';
  if (deg < -25 && deg > -80) return '提';
  return '折';
}
