/**
 * AEBM Mohammédia — "J'Y SERAI" badge generator
 * Everything runs locally in the browser. No photo is uploaded to a server.
 */
(() => {
  'use strict';

  // -------------------- DOM --------------------
  const canvas = document.getElementById('badgeCanvas');
  const ctx = canvas.getContext('2d');
  const canvasWrap = document.getElementById('canvasWrap');
  const nameInput = document.getElementById('nameInput');
  const photoInput = document.getElementById('photoInput');
  const uploadZone = document.getElementById('uploadZone');
  const zoomInput = document.getElementById('zoomInput');
  const zoomValue = document.getElementById('zoomValue');
  const downloadBtn = document.getElementById('downloadBtn');
  const resetBtn = document.getElementById('resetBtn');
  const templateGrid = document.getElementById('templateGrid');
  const formatToggle = document.getElementById('formatToggle');
  const stickerPalette = document.getElementById('stickerPalette');
  const previewNote = document.getElementById('previewNote');
  const whatsappSharePage = document.getElementById('whatsappSharePage');
  const whatsappShareBadge = document.getElementById('whatsappShareBadge');

  // Confetti
  const confettiCanvas = document.getElementById('confettiCanvas');
  const cctx = confettiCanvas.getContext('2d');

  // -------------------- Constants --------------------
  const FORMATS = {
    square: { w: 1080, h: 1080, label: 'Format carré, prêt à partager' },
    story: { w: 1080, h: 1920, label: 'Format story 9:16, parfait pour Instagram / WhatsApp' }
  };

  const SITE_URL = 'https://dxp226.github.io/jy-serai-aebm/';
  const SHARE_TEXT =
    "Rejoins-nous pour le Dîner du Nouvel An 2027 de l'AEBM Mohammédia 🥂✨\n" +
    "📅 31 décembre • 21h\n📍 Le Manoir\n\n" +
    "Crée ton badge \"J'Y SERAI\" ici : " + SITE_URL + "\n" +
    "Inscription : https://docs.google.com/forms/d/e/1FAIpQLSc7w0LPdTPhue-KIiCXKTJ4eqLMMxYZrft2ZkadVU5JeMMFqg/viewform?usp=publish-editor";

  const TEMPLATES = {
    gold: {
      name: 'Or & Noir',
      bgTop: '#161311',
      bgBottom: '#080706',
      glow: 'rgba(214, 178, 106, 0.20)',
      accent: '#D6B26A',
      accentSoft: '#ECD9A6',
      accentPale: '#F6EBCF',
      text: '#F5F0E6',
      muted: '#CFC6B6',
      frame: 'rgba(214, 178, 106, 0.75)',
      frameInner: 'rgba(214, 178, 106, 0.28)',
      ring: '#D6B26A',
      pillBg: 'rgba(214, 178, 106, 0.10)',
      pillBorder: 'rgba(214, 178, 106, 0.45)',
      pattern: 'sparkles'
    },
    midnight: {
      name: 'Minuit étoilé',
      bgTop: '#121a33',
      bgBottom: '#060a16',
      glow: 'rgba(140, 170, 255, 0.22)',
      accent: '#B7C9FF',
      accentSoft: '#D7E3FF',
      accentPale: '#EDF2FF',
      text: '#F2F5FF',
      muted: '#C7D2EA',
      frame: 'rgba(160, 185, 255, 0.7)',
      frameInner: 'rgba(160, 185, 255, 0.25)',
      ring: '#C9D8FF',
      pillBg: 'rgba(150, 180, 255, 0.10)',
      pillBorder: 'rgba(150, 180, 255, 0.45)',
      pattern: 'stars'
    },
    confetti: {
      name: 'Confettis',
      bgTop: '#251a2a',
      bgBottom: '#100b14',
      glow: 'rgba(255, 180, 120, 0.18)',
      accent: '#FFD38A',
      accentSoft: '#FFE7B8',
      accentPale: '#FFF5DC',
      text: '#FFF8F0',
      muted: '#E6D8D2',
      frame: 'rgba(255, 211, 138, 0.72)',
      frameInner: 'rgba(255, 211, 138, 0.26)',
      ring: '#FFD38A',
      pillBg: 'rgba(255, 211, 138, 0.10)',
      pillBorder: 'rgba(255, 211, 138, 0.45)',
      pattern: 'confetti'
    },
    burkina: {
      name: 'Burkina',
      bgTop: '#181614',
      bgBottom: '#090807',
      glow: 'rgba(239, 192, 72, 0.18)',
      accent: '#EFC048',
      accentSoft: '#F7D97A',
      accentPale: '#FBF0C8',
      text: '#F8F4EA',
      muted: '#D8D2C4',
      frame: 'rgba(239, 192, 72, 0.75)',
      frameInner: 'rgba(239, 192, 72, 0.28)',
      ring: '#EFC048',
      pillBg: 'rgba(239, 192, 72, 0.10)',
      pillBorder: 'rgba(239, 192, 72, 0.45)',
      pattern: 'burkina'
    }
  };

  // -------------------- State --------------------
  const state = {
    template: 'gold',
    format: 'square',
    name: '',
    img: null,
    logoImg: null,
    zoom: 1,
    offsetX: 0,
    offsetY: 0,
    // drag photo
    draggingPhoto: false,
    dragStartX: 0,
    dragStartY: 0,
    dragOriginX: 0,
    dragOriginY: 0,
    // stickers
    stickers: [],
    activeStickerId: null,
    draggingSticker: false,
    stickerDragStartX: 0,
    stickerDragStartY: 0,
    stickerOriginX: 0,
    stickerOriginY: 0
  };

  // -------------------- Layout helpers --------------------
  function W() { return FORMATS[state.format].w; }
  function H() { return FORMATS[state.format].h; }
  function isStory() { return state.format === 'story'; }

  function photoLayout() {
    const w = W();
    if (isStory()) {
      return { cx: w / 2, cy: 760, r: 320 };
    }
    return { cx: w / 2, cy: 475, r: 235 };
  }

  function layout() {
    const w = W();
    const h = H();
    const p = photoLayout();
    if (isStory()) {
      return {
        photo: p,
        brandY: 140,
        presentY: 210,
        titleY: 1205,
        nameY: 1095,
        dividerY: 1285,
        subtitleY: 1350,
        detailsY: 1425,
        logoY: 1565,
        logoH: 150,
        footerY: 1760,
        footerSize: 20
      };
    }
    return {
      photo: p,
      brandY: 120,
      presentY: 188,
      titleY: 808,
      nameY: 728,
      dividerY: 874,
      subtitleY: 922,
      detailsY: 978,
      logoY: 1022,
      logoH: 72,
      footerY: null,
      footerSize: 0
    };
  }

  // -------------------- Utilities --------------------
  function setZoomFill() {
    const min = Number(zoomInput.min);
    const max = Number(zoomInput.max);
    const val = Number(zoomInput.value);
    const pct = ((val - min) / (max - min)) * 100;
    zoomInput.style.setProperty('--fill', pct + '%');
    zoomValue.textContent = val + '%';
  }

  function getCanvasPoint(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left) * (canvas.width / rect.width),
      y: (clientY - rect.top) * (canvas.height / rect.height)
    };
  }

  function isInPhotoCircle(pt) {
    const p = photoLayout();
    const dx = pt.x - p.cx;
    const dy = pt.y - p.cy;
    return dx * dx + dy * dy <= p.r * p.r;
  }

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Image load failed'));
      img.src = src;
    });
  }

  function clampOffsets() {
    if (!state.img) return;
    const p = photoLayout();
    const baseScale = Math.max((p.r * 2) / state.img.width, (p.r * 2) / state.img.height);
    const scale = baseScale * state.zoom;
    const drawW = state.img.width * scale;
    const drawH = state.img.height * scale;
    const maxX = Math.max(0, (drawW - p.r * 2) / 2);
    const maxY = Math.max(0, (drawH - p.r * 2) / 2);
    state.offsetX = Math.min(maxX, Math.max(-maxX, state.offsetX));
    state.offsetY = Math.min(maxY, Math.max(-maxY, state.offsetY));
  }

  function resetPhotoTransform() {
    state.zoom = 1;
    state.offsetX = 0;
    state.offsetY = 0;
    zoomInput.value = 100;
    setZoomFill();
  }

  function uid() {
    return 's_' + Math.random().toString(36).slice(2, 9);
  }

  // -------------------- Stickers --------------------
  function addSticker(raw) {
    const [kind, ...rest] = raw.split(':');
    const value = rest.join(':');
    const L = layout();
    const baseY = isStory() ? L.photo.cy + L.photo.r + 60 : L.photo.cy - L.photo.r - 30;
    const sticker = {
      id: uid(),
      type: kind === 'emoji' ? 'emoji' : 'text',
      value: value,
      x: W() / 2 + (Math.random() * 140 - 70),
      y: baseY + (Math.random() * 60 - 30),
      size: kind === 'emoji' ? 72 : 34,
      rotation: (Math.random() * 10 - 5) * Math.PI / 180
    };
    state.stickers.push(sticker);
    state.activeStickerId = sticker.id;
    render();
  }

  function getStickerBounds(s) {
    ctx.save();
    if (s.type === 'emoji') {
      ctx.font = `${s.size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
      const m = ctx.measureText(s.value);
      const w = Math.max(m.width, s.size) + 20;
      const h = s.size + 20;
      ctx.restore();
      return { x: s.x - w / 2, y: s.y - h / 2, w, h };
    } else {
      ctx.font = `800 ${s.size}px "Montserrat", sans-serif`;
      const m = ctx.measureText(s.value);
      const w = m.width + 44;
      const h = s.size + 30;
      ctx.restore();
      return { x: s.x - w / 2, y: s.y - h / 2, w, h };
    }
  }

  function hitSticker(pt) {
    for (let i = state.stickers.length - 1; i >= 0; i--) {
      const s = state.stickers[i];
      const b = getStickerBounds(s);
      if (pt.x >= b.x && pt.x <= b.x + b.w && pt.y >= b.y && pt.y <= b.y + b.h) {
        return s;
      }
    }
    return null;
  }

  function drawSticker(s, forExport) {
    const isActive = !forExport && state.activeStickerId === s.id;
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.rotation || 0);

    if (s.type === 'emoji') {
      ctx.font = `${s.size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(s.value, 0, 0);
      if (isActive) {
        const w = s.size + 24;
        const h = s.size + 24;
        ctx.strokeStyle = 'rgba(214,178,106,0.9)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.strokeRect(-w / 2, -h / 2, w, h);
        ctx.setLineDash([]);
      }
    } else {
      ctx.font = `800 ${s.size}px "Montserrat", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const metrics = ctx.measureText(s.value);
      const padX = 22;
      const padY = 14;
      const w = metrics.width + padX * 2;
      const h = s.size + padY * 2;
      // pill
      ctx.fillStyle = 'rgba(20, 18, 16, 0.72)';
      roundRect(-w / 2, -h / 2, w, h, h / 2);
      ctx.fill();
      ctx.strokeStyle = isActive ? 'rgba(214,178,106,0.95)' : 'rgba(214,178,106,0.65)';
      ctx.lineWidth = 2;
      if (isActive) ctx.setLineDash([6, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#F6EBCF';
      ctx.fillText(s.value, 0, 1);
    }
    ctx.restore();
  }

  // -------------------- Drawing: background & patterns --------------------
  function T() { return TEMPLATES[state.template]; }

  function drawBackground() {
    const t = T();
    const w = W();
    const h = H();
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, t.bgTop);
    g.addColorStop(1, t.bgBottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const p = photoLayout();
    const glow = ctx.createRadialGradient(p.cx, p.cy - 40, 40, p.cx, p.cy - 40, Math.max(w, h) * 0.45);
    glow.addColorStop(0, t.glow);
    glow.addColorStop(0.45, t.glow.replace(/[\d.]+\)$/, '0.06)'));
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // vignette
    const vignette = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.25, w / 2, h / 2, Math.max(w, h) * 0.72);
    vignette.addColorStop(0, 'rgba(0,0,0,0)');
    vignette.addColorStop(1, 'rgba(0,0,0,0.55)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, w, h);

    drawPattern(t);
  }

  function drawPattern(t) {
    const w = W();
    const h = H();
    ctx.save();
    if (t.pattern === 'stars') {
      const pts = [
        [90,120,2.2],[990,140,1.8],[120,h-140,1.6],[960,h-140,2.4],[180,260,1.2],[900,280,1.4],
        [540,90,1.5],[80,540,1.0],[1000,560,1.1],[860,h-220,1.0],[220,h-220,1.3],
        [540,h-90,1.6],[300,160,1.0],[780,160,1.0],[160,h/2,1.2],[920,h/2,1.2]
      ];
      for (const [x,y,r] of pts) {
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = '#D7E3FF';
        ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
        if (r > 1.6) {
          ctx.globalAlpha = 0.35;
          ctx.strokeStyle = '#D7E3FF';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x-8,y); ctx.lineTo(x+8,y);
          ctx.moveTo(x,y-8); ctx.lineTo(x,y+8);
          ctx.stroke();
        }
      }
      // a few bigger 4-point stars
      [[180, 980, 10], [900, 1020, 8], [140, 300, 7], [940, 340, 9]].forEach(([x,y,s]) => {
        if (y > h - 60) return;
        drawFourPointStar(x, y, s, 'rgba(215,227,255,0.35)');
      });
    } else if (t.pattern === 'confetti') {
      const colors = ['#FF7AA2','#FFD166','#7AE7C7','#8FB3FF','#F7A6FF','#FFB86B'];
      const pieces = [
        [90,130,18,8,0.4],[980,160,16,8,-0.3],[140,980,20,8,0.8],[930,960,18,8,-0.6],
        [200,280,14,7,0.2],[860,300,14,7,-0.5],[520,100,16,7,0.9],[70,560,12,6,0.3],
        [1010,600,12,6,-0.4],[260,860,14,7,1.1],[820,840,14,7,-1.0],[540,1000,16,7,0.5],
        [440,180,12,6,-0.8],[640,180,12,6,0.6],[160,700,10,6,0.2],[920,720,10,6,-0.2]
      ];
      pieces.forEach((p, i) => {
        const [x,y,w0,h0,rot] = p;
        if (y > h - 40) return;
        ctx.save();
        ctx.translate(x,y);
        ctx.rotate(rot);
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = colors[i % colors.length];
        ctx.fillRect(-w0/2, -h0/2, w0, h0);
        ctx.restore();
      });
    } else if (t.pattern === 'burkina') {
      // subtle diagonal bands at bottom corner
      ctx.globalAlpha = 0.08;
      ctx.fillStyle = '#2E9B57';
      ctx.fillRect(0, h - 18, w, 6);
      ctx.fillStyle = '#EFC048';
      ctx.fillRect(0, h - 12, w, 6);
      ctx.fillStyle = '#D95343';
      ctx.fillRect(0, h - 6, w, 6);
      // small star accent near top corners
      drawFivePointStar(120, h - 120, 10, 5, 'rgba(239,192,72,0.25)');
      drawFivePointStar(w - 120, h - 120, 10, 5, 'rgba(239,192,72,0.25)');
      // sparkles
      drawSimpleSparkles(t.accent, 0.35);
    } else {
      drawSimpleSparkles(t.accent, 0.35);
    }
    ctx.restore();
  }

  function drawSimpleSparkles(color, alpha) {
    const w = W();
    const h = H();
    const points = [
      [90,120,2.2],[w-90,140,1.8],[120,h-120,1.6],[w-120,h-140,2.4],
      [180,260,1.2],[w-180,280,1.4],[w/2,90,1.5],[80,540,1.0],
      [w-80,560,1.1],[w-220,h-220,1.0],[220,h-220,1.3]
    ];
    for (const [x,y,r] of points) {
      if (y > h - 30 || y < 30) continue;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
      if (r > 1.8) {
        ctx.globalAlpha = alpha * 0.7;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x-8,y); ctx.lineTo(x+8,y);
        ctx.moveTo(x,y-8); ctx.lineTo(x,y+8);
        ctx.stroke();
      }
    }
  }

  function drawFourPointStar(x, y, size, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - size);
    ctx.quadraticCurveTo(x, y, x + size, y);
    ctx.quadraticCurveTo(x, y, x, y + size);
    ctx.quadraticCurveTo(x, y, x - size, y);
    ctx.quadraticCurveTo(x, y, x, y - size);
    ctx.fill();
    ctx.restore();
  }

  function drawFivePointStar(cx, cy, outerR, innerR, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function trackText(text, centerX, y, tracking) {
    const chars = Array.from(text);
    let total = 0;
    const widths = chars.map((ch, i) => {
      const w = ctx.measureText(ch).width;
      total += w;
      if (i < chars.length - 1) total += tracking;
      return w;
    });
    let x = centerX - total / 2;
    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    chars.forEach((ch, i) => {
      ctx.fillText(ch, x, y);
      x += widths[i] + tracking;
    });
    ctx.restore();
  }

  // -------------------- Drawing: frame / header / photo / text --------------------
  function drawFrame() {
    const t = T();
    const w = W();
    const h = H();
    ctx.save();
    ctx.strokeStyle = t.frame;
    ctx.lineWidth = 2;
    ctx.strokeRect(44, 44, w - 88, h - 88);
    ctx.strokeStyle = t.frameInner;
    ctx.lineWidth = 1;
    ctx.strokeRect(62, 62, w - 124, h - 124);
    drawCorner(44, 44, 1, 1, t.accent);
    drawCorner(w - 44, 44, -1, 1, t.accent);
    drawCorner(44, h - 44, 1, -1, t.accent);
    drawCorner(w - 44, h - 44, -1, -1, t.accent);
    ctx.restore();
  }

  function drawCorner(x, y, sx, sy, color) {
    const len = 34;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x, y + sy * len);
    ctx.lineTo(x, y);
    ctx.lineTo(x + sx * len, y);
    ctx.stroke();
    ctx.restore();
  }

  function drawHeader() {
    const t = T();
    const L = layout();
    const w = W();
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Logo on badge (top)
    let logoBottom = 60;
    if (state.logoImg) {
      const logoH = isStory() ? 96 : 64;
      const ratio = state.logoImg.width / state.logoImg.height || 1;
      const logoW = logoH * ratio;
      const logoY = 58;
      ctx.globalAlpha = 0.95;
      ctx.drawImage(state.logoImg, w / 2 - logoW / 2, logoY, logoW, logoH);
      ctx.globalAlpha = 1;
      logoBottom = logoY + logoH;
    }

    const brandY = isStory() ? Math.max(196, logoBottom + 34) : Math.max(150, logoBottom + 24);
    const lineY = brandY + 30;
    const presentY = isStory() ? lineY + 34 : lineY + 32;

    ctx.fillStyle = t.accent;
    ctx.font = '600 24px "Montserrat", sans-serif';
    trackText('AEBM MOHAMMÉDIA', w / 2, brandY, 10);

    const lineW = 180;
    ctx.strokeStyle = t.frame;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(w / 2 - lineW, lineY);
    ctx.lineTo(w / 2 - 18, lineY);
    ctx.moveTo(w / 2 + 18, lineY);
    ctx.lineTo(w / 2 + lineW, lineY);
    ctx.stroke();
    ctx.save();
    ctx.translate(w / 2, lineY);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = t.accent;
    ctx.fillRect(-4, -4, 8, 8);
    ctx.restore();

    ctx.fillStyle = t.accentSoft;
    ctx.globalAlpha = 0.85;
    ctx.font = 'italic 400 24px "Playfair Display", Georgia, serif';
    ctx.fillText('présente', w / 2, presentY);
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function drawPhoto() {
    const t = T();
    const p = photoLayout();
    ctx.save();

    // Outer glow
    const ringGlow = ctx.createRadialGradient(p.cx, p.cy, p.r - 10, p.cx, p.cy, p.r + 40);
    ringGlow.addColorStop(0, t.glow);
    ringGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ringGlow;
    ctx.beginPath();
    ctx.arc(p.cx, p.cy, p.r + 40, 0, Math.PI * 2);
    ctx.fill();

    // ring
    ctx.beginPath();
    ctx.arc(p.cx, p.cy, p.r + 10, 0, Math.PI * 2);
    ctx.strokeStyle = t.ring;
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(p.cx, p.cy, p.r + 2, 0, Math.PI * 2);
    ctx.strokeStyle = t.frameInner;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // clip
    ctx.save();
    ctx.beginPath();
    ctx.arc(p.cx, p.cy, p.r, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    const ph = ctx.createLinearGradient(p.cx, p.cy - p.r, p.cx, p.cy + p.r);
    ph.addColorStop(0, '#2a2622');
    ph.addColorStop(1, '#171514');
    ctx.fillStyle = ph;
    ctx.fillRect(p.cx - p.r, p.cy - p.r, p.r * 2, p.r * 2);

    if (state.img) {
      clampOffsets();
      const baseScale = Math.max((p.r * 2) / state.img.width, (p.r * 2) / state.img.height);
      const scale = baseScale * state.zoom;
      const drawW = state.img.width * scale;
      const drawH = state.img.height * scale;
      const drawX = p.cx - drawW / 2 + state.offsetX;
      const drawY = p.cy - drawH / 2 + state.offsetY;
      ctx.drawImage(state.img, drawX, drawY, drawW, drawH);
    } else {
      drawPhotoPlaceholder(p, t);
    }
    ctx.restore();

    // inner shadow
    const innerShadow = ctx.createRadialGradient(p.cx, p.cy, p.r * 0.65, p.cx, p.cy, p.r);
    innerShadow.addColorStop(0, 'rgba(0,0,0,0)');
    innerShadow.addColorStop(1, 'rgba(0,0,0,0.35)');
    ctx.fillStyle = innerShadow;
    ctx.beginPath();
    ctx.arc(p.cx, p.cy, p.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawPhotoPlaceholder(p, t) {
    ctx.save();
    ctx.fillStyle = t.accent;
    ctx.globalAlpha = 0.16;
    ctx.beginPath();
    ctx.arc(p.cx, p.cy - 35, 70, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(p.cx, p.cy + 150, 140, 120, 0, Math.PI, 0, true);
    ctx.fill();
    ctx.globalAlpha = 0.6;
    ctx.fillStyle = t.accentSoft;
    ctx.font = '500 22px "Montserrat", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Ajoute ta photo', p.cx, p.cy + 170);
    ctx.restore();
  }

  function drawName() {
    const name = state.name.trim();
    if (!name) return;
    const t = T();
    const L = layout();
    const w = W();
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '600 24px "Montserrat", sans-serif';
    const text = name.toUpperCase();
    const metrics = ctx.measureText(text);
    const tracking = 4;
    const textW = metrics.width + tracking * Math.max(0, text.length - 1);
    const pillW = textW + 56;
    const pillH = 44;
    const pillX = w / 2 - pillW / 2;
    const pillY = L.nameY - pillH / 2;
    const r = pillH / 2;
    ctx.fillStyle = t.pillBg;
    ctx.strokeStyle = t.pillBorder;
    ctx.lineWidth = 1;
    roundRect(pillX, pillY, pillW, pillH, r);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = t.accentSoft;
    trackText(text, w / 2, L.nameY, tracking);
    ctx.restore();
  }

  function drawMainText() {
    const t = T();
    const L = layout();
    const w = W();
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // J'Y SERAI
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = t.accentPale;
    ctx.font = `800 ${isStory() ? 132 : 122}px "Playfair Display", Georgia, serif`;
    ctx.fillText("J'Y SERAI", w / 2, L.titleY);

    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    // divider
    const divY = L.dividerY;
    const divW = isStory() ? 260 : 220;
    ctx.strokeStyle = t.frame;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(w / 2 - divW, divY);
    ctx.lineTo(w / 2 - 16, divY);
    ctx.moveTo(w / 2 + 16, divY);
    ctx.lineTo(w / 2 + divW, divY);
    ctx.stroke();
    ctx.fillStyle = t.accent;
    ctx.save();
    ctx.translate(w / 2, divY);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-3.5, -3.5, 7, 7);
    ctx.restore();

    // subtitle
    ctx.fillStyle = t.accentSoft;
    ctx.font = `italic 400 ${isStory() ? 46 : 40}px "Playfair Display", Georgia, serif`;
    ctx.fillText('Dîner du Nouvel An 2027', w / 2, L.subtitleY);

    // details
    ctx.fillStyle = t.muted;
    ctx.font = `500 ${isStory() ? 24 : 22}px "Montserrat", sans-serif`;
    trackText('31 DÉCEMBRE  •  21H  •  LE MANOIR', w / 2, L.detailsY, 4);

    // logo bottom for story format / extra branding
    if (state.logoImg && isStory()) {
      const logoH = L.logoH;
      const ratio = state.logoImg.width / state.logoImg.height || 1;
      const logoW = logoH * ratio;
      ctx.globalAlpha = 0.92;
      ctx.drawImage(state.logoImg, w / 2 - logoW / 2, L.logoY, logoW, logoH);
      ctx.globalAlpha = 1;
    } else if (state.logoImg && !isStory()) {
      // small logo bottom-right-ish area
      const logoH = 56;
      const ratio = state.logoImg.width / state.logoImg.height || 1;
      const logoW = logoH * ratio;
      ctx.globalAlpha = 0.88;
      ctx.drawImage(state.logoImg, w - 70 - logoW, h - 70 - logoH, logoW, logoH);
      ctx.globalAlpha = 1;
    }

    // footer line for story
    if (isStory()) {
      ctx.fillStyle = t.accent;
      ctx.globalAlpha = 0.7;
      ctx.font = '600 18px "Montserrat", sans-serif';
      trackText('AEBM MOHAMMÉDIA', w / 2, L.footerY, 6);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  function drawStickers(forExport) {
    for (const s of state.stickers) {
      drawSticker(s, forExport);
    }
  }

  function render(forExport) {
    ctx.clearRect(0, 0, W(), H());
    drawBackground();
    drawFrame();
    drawHeader();
    drawPhoto();
    drawName();
    drawMainText();
    drawStickers(!!forExport);
  }

  // -------------------- Photo handling --------------------
  async function handlePhotoFile(file) {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const img = await loadImage(e.target.result);
        state.img = img;
        resetPhotoTransform();
        render();
      } catch (err) {
        console.error('Could not load image', err);
        alert("Impossible de charger cette image. Essaie avec une autre photo.");
      }
    };
    reader.readAsDataURL(file);
  }

  // -------------------- Events: inputs --------------------
  nameInput.addEventListener('input', (e) => {
    state.name = e.target.value;
    render();
  });

  photoInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    handlePhotoFile(file);
  });

  zoomInput.addEventListener('input', () => {
    state.zoom = Number(zoomInput.value) / 100;
    setZoomFill();
    render();
  });

  // -------------------- Events: drag & drop upload --------------------
  ['dragenter', 'dragover'].forEach((evt) => {
    uploadZone.addEventListener(evt, (e) => {
      e.preventDefault();
      uploadZone.classList.add('dragover');
    });
  });
  ['dragleave', 'drop'].forEach((evt) => {
    uploadZone.addEventListener(evt, (e) => {
      e.preventDefault();
      uploadZone.classList.remove('dragover');
    });
  });
  uploadZone.addEventListener('drop', (e) => {
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    handlePhotoFile(file);
  });
  uploadZone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      photoInput.click();
    }
  });

  // -------------------- Template / format --------------------
  templateGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-template]');
    if (!btn) return;
    const t = btn.getAttribute('data-template');
    if (!TEMPLATES[t]) return;
    state.template = t;
    templateGrid.querySelectorAll('[data-template]').forEach((b) => b.classList.toggle('is-active', b === btn));
    render();
  });

  formatToggle.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-format]');
    if (!btn) return;
    const f = btn.getAttribute('data-format');
    if (!FORMATS[f]) return;
    state.format = f;
    formatToggle.querySelectorAll('[data-format]').forEach((b) => b.classList.toggle('is-active', b === btn));
    canvas.width = FORMATS[f].w;
    canvas.height = FORMATS[f].h;
    canvasWrap.classList.toggle('story', f === 'story');
    previewNote.textContent = FORMATS[f].label;
    // Keep stickers roughly in view when switching formats
    clampStickersToCanvas();
    render();
  });

  function clampStickersToCanvas() {
    const w = W();
    const h = H();
    for (const s of state.stickers) {
      s.x = Math.min(w - 40, Math.max(40, s.x));
      s.y = Math.min(h - 40, Math.max(40, s.y));
    }
  }

  // -------------------- Stickers palette --------------------
  stickerPalette.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-sticker]');
    if (!btn) return;
    addSticker(btn.getAttribute('data-sticker'));
  });

  // -------------------- Canvas interactions (photo + stickers) --------------------
  function onPointerDown(e) {
    const pt = getCanvasPoint(e.clientX, e.clientY);
    // sticker hit first (topmost)
    const hit = hitSticker(pt);
    if (hit) {
      state.activeStickerId = hit.id;
      state.draggingSticker = true;
      state.stickerDragStartX = pt.x;
      state.stickerDragStartY = pt.y;
      state.stickerOriginX = hit.x;
      state.stickerOriginY = hit.y;
      canvas.classList.add('dragging');
      canvas.setPointerCapture(e.pointerId);
      // bring to front
      state.stickers = state.stickers.filter((s) => s.id !== hit.id).concat(hit);
      render();
      return;
    }

    // photo drag
    if (state.img && isInPhotoCircle(pt)) {
      state.activeStickerId = null;
      state.draggingPhoto = true;
      state.dragStartX = pt.x;
      state.dragStartY = pt.y;
      state.dragOriginX = state.offsetX;
      state.dragOriginY = state.offsetY;
      canvas.classList.add('dragging');
      canvas.setPointerCapture(e.pointerId);
      render();
      return;
    }

    // click outside: deselect sticker
    if (state.activeStickerId) {
      state.activeStickerId = null;
      render();
    }
  }

  function onPointerMove(e) {
    const pt = getCanvasPoint(e.clientX, e.clientY);
    if (state.draggingSticker) {
      const s = state.stickers.find((x) => x.id === state.activeStickerId);
      if (s) {
        s.x = state.stickerOriginX + (pt.x - state.stickerDragStartX);
        s.y = state.stickerOriginY + (pt.y - state.stickerDragStartY);
        render();
      }
      return;
    }
    if (state.draggingPhoto) {
      state.offsetX = state.dragOriginX + (pt.x - state.dragStartX);
      state.offsetY = state.dragOriginY + (pt.y - state.dragStartY);
      clampOffsets();
      render();
    }
  }

  function onPointerUp(e) {
    if (state.draggingSticker || state.draggingPhoto) {
      state.draggingSticker = false;
      state.draggingPhoto = false;
      canvas.classList.remove('dragging');
      try { canvas.releasePointerCapture(e.pointerId); } catch (_) { /* noop */ }
    }
  }

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  canvas.addEventListener('pointerleave', onPointerUp);

  // double click / double tap to delete sticker
  canvas.addEventListener('dblclick', (e) => {
    const pt = getCanvasPoint(e.clientX, e.clientY);
    const hit = hitSticker(pt);
    if (hit) {
      state.stickers = state.stickers.filter((s) => s.id !== hit.id);
      if (state.activeStickerId === hit.id) state.activeStickerId = null;
      render();
    }
  });

  // -------------------- Download --------------------
  downloadBtn.addEventListener('click', () => {
    const prevActive = state.activeStickerId;
    state.activeStickerId = null; // hide selection handles
    render(true);
    const name = state.name.trim();
    const safeName = name
      ? name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
      : 'badge';
    const suffix = state.format === 'story' ? 'story' : 'carre';
    const filename = `jy-serai-aebm-${safeName}-${suffix}.png`;

    const finish = () => {
      state.activeStickerId = prevActive;
      render(false);
      burstConfetti();
    };

    if (canvas.toBlob) {
      canvas.toBlob((blob) => {
        if (!blob) {
          const a = document.createElement('a');
          a.download = filename;
          a.href = canvas.toDataURL('image/png');
          a.click();
          finish();
          return;
        }
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        finish();
      }, 'image/png');
    } else {
      const a = document.createElement('a');
      a.download = filename;
      a.href = canvas.toDataURL('image/png');
      a.click();
      finish();
    }
  });

  // -------------------- WhatsApp share --------------------
  function setupWhatsApp() {
    const url = 'https://wa.me/?text=' + encodeURIComponent(SHARE_TEXT);
    whatsappSharePage.href = url;
    whatsappShareBadge.addEventListener('click', () => {
      window.open(url, '_blank', 'noopener');
    });
  }

  // -------------------- Reset --------------------
  resetBtn.addEventListener('click', () => {
    state.name = '';
    state.img = null;
    state.stickers = [];
    state.activeStickerId = null;
    nameInput.value = '';
    photoInput.value = '';
    resetPhotoTransform();
    render();
  });

  // -------------------- Countdown --------------------
  function setupCountdown() {
    const target = new Date('2026-12-31T21:00:00');
    const daysEl = document.getElementById('cdDays');
    const hoursEl = document.getElementById('cdHours');
    const minsEl = document.getElementById('cdMins');
    const secsEl = document.getElementById('cdSecs');
    const noteEl = document.getElementById('countdownNote');

    function pad(n) { return String(Math.max(0, n)).padStart(2, '0'); }

    function tick() {
      const now = new Date();
      let diff = target - now;
      if (diff <= 0) {
        daysEl.textContent = '00';
        hoursEl.textContent = '00';
        minsEl.textContent = '00';
        secsEl.textContent = '00';
        noteEl.textContent = "C'est le moment — bonne fête ! 🎉";
        return;
      }
      const totalSec = Math.floor(diff / 1000);
      const days = Math.floor(totalSec / 86400);
      const hours = Math.floor((totalSec % 86400) / 3600);
      const mins = Math.floor((totalSec % 3600) / 60);
      const secs = totalSec % 60;
      daysEl.textContent = pad(days);
      hoursEl.textContent = pad(hours);
      minsEl.textContent = pad(mins);
      secsEl.textContent = pad(secs);
    }
    tick();
    setInterval(tick, 1000);
  }

  // -------------------- Confetti --------------------
  let confettiParticles = [];
  let confettiAnimating = false;

  function resizeConfettiCanvas() {
    const dpr = window.devicePixelRatio || 1;
    confettiCanvas.width = Math.floor(window.innerWidth * dpr);
    confettiCanvas.height = Math.floor(window.innerHeight * dpr);
    confettiCanvas.style.width = window.innerWidth + 'px';
    confettiCanvas.style.height = window.innerHeight + 'px';
    cctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function burstConfetti() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    resizeConfettiCanvas();
    const colors = ['#D6B26A', '#F5E6A3', '#FF7AA2', '#7AE7C7', '#8FB3FF', '#FFD166', '#ffffff', '#EFC048'];
    const count = 140;
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight * 0.28;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 7;
      confettiParticles.push({
        x: cx + (Math.random() - 0.5) * 120,
        y: cy + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed * 0.8,
        vy: Math.sin(angle) * speed - (3 + Math.random() * 3),
        w: 6 + Math.random() * 8,
        h: 8 + Math.random() * 10,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.25,
        life: 1,
        decay: 0.004 + Math.random() * 0.006,
        shape: Math.random() > 0.5 ? 'rect' : 'circle'
      });
    }
    if (!confettiAnimating) {
      confettiAnimating = true;
      requestAnimationFrame(animateConfetti);
    }
  }

  function animateConfetti() {
    cctx.setTransform(1, 0, 0, 1, 0, 0);
    cctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    const dpr = window.devicePixelRatio || 1;
    cctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    confettiParticles = confettiParticles.filter((p) => p.life > 0 && p.y < window.innerHeight + 60);
    for (const p of confettiParticles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.12;
      p.vx *= 0.99;
      p.rot += p.vr;
      p.life -= p.decay;
      cctx.save();
      cctx.translate(p.x, p.y);
      cctx.rotate(p.rot);
      cctx.globalAlpha = Math.max(0, p.life);
      cctx.fillStyle = p.color;
      if (p.shape === 'circle') {
        cctx.beginPath();
        cctx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
        cctx.fill();
      } else {
        cctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      cctx.restore();
    }

    if (confettiParticles.length > 0) {
      requestAnimationFrame(animateConfetti);
    } else {
      confettiAnimating = false;
      cctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  window.addEventListener('resize', () => {
    if (confettiAnimating) resizeConfettiCanvas();
  });

  // -------------------- Logo loading --------------------
  async function loadLogo() {
    const sources = [];
    if (window.AEBM_LOGO_DATA) sources.push(window.AEBM_LOGO_DATA);
    sources.push('assets/logo-aebm.png');
    for (const src of sources) {
      try {
        const img = await loadImage(src);
        state.logoImg = img;
        return;
      } catch (_) { /* try next */ }
    }
  }

  // -------------------- Init --------------------
  async function init() {
    setZoomFill();
    setupWhatsApp();
    setupCountdown();
    render();
    // load logo then re-render
    await loadLogo();
    render();
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
      render();
    }
    // festive entrance
    setTimeout(() => burstConfetti(), 500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
