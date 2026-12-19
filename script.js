/**
 * AEBM Mohammédia — "J'Y SERAI" badge generator (Story format)
 * Everything runs locally in the browser. No photo is uploaded to a server.
 */
(() => {
  'use strict';

  // -------------------- DOM --------------------
  const canvas = document.getElementById('badgeCanvas');
  const ctx = canvas.getContext('2d');
  const nameInput = document.getElementById('nameInput');
  const photoInput = document.getElementById('photoInput');
  const uploadZone = document.getElementById('uploadZone');
  const zoomInput = document.getElementById('zoomInput');
  const zoomValue = document.getElementById('zoomValue');
  const downloadBtn = document.getElementById('downloadBtn');
  const resetBtn = document.getElementById('resetBtn');
  const whatsappSharePage = document.getElementById('whatsappSharePage');
  const whatsappShareBadge = document.getElementById('whatsappShareBadge');

  // Confetti overlay
  const confettiCanvas = document.getElementById('confettiCanvas');
  const cctx = confettiCanvas.getContext('2d');

  // -------------------- Constants --------------------
  const W = 1080;
  const H = 1920;
  const PHOTO = { cx: W / 2, cy: 760, r: 300 };

  const SITE_URL = 'https://dxp226.github.io/jy-serai-aebm/';
  const SHARE_TEXT =
    "Rejoins-nous pour le Dîner du Nouvel An 2027 de l'AEBM Mohammédia 🥂✨\n" +
    "📅 31 décembre • 21h\n📍 Le Manoir\n\n" +
    "Crée ton badge \"J'Y SERAI\" ici : " + SITE_URL + "\n" +
    "Inscription : https://docs.google.com/forms/d/e/1FAIpQLSc7w0LPdTPhue-KIiCXKTJ4eqLMMxYZrft2ZkadVU5JeMMFqg/viewform?usp=publish-editor";

  const THEME = {
    accent: '#E7C36A',
    accentSoft: '#F3DFA8',
    accentPale: '#FBF2D2',
    text: '#F8F3EA',
    muted: '#E6DDD0',
    dark: '#120F0D'
  };

  // -------------------- State --------------------
  const state = {
    name: '',
    img: null,
    logoImg: null,
    posterImg: null,
    zoom: 1,
    offsetX: 0,
    offsetY: 0,
    dragging: false,
    dragStartX: 0,
    dragStartY: 0,
    dragOriginX: 0,
    dragOriginY: 0
  };

  // -------------------- Helpers --------------------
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
    const dx = pt.x - PHOTO.cx;
    const dy = pt.y - PHOTO.cy;
    return dx * dx + dy * dy <= PHOTO.r * PHOTO.r;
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
    const baseScale = Math.max((PHOTO.r * 2) / state.img.width, (PHOTO.r * 2) / state.img.height);
    const scale = baseScale * state.zoom;
    const drawW = state.img.width * scale;
    const drawH = state.img.height * scale;
    const maxX = Math.max(0, (drawW - PHOTO.r * 2) / 2);
    const maxY = Math.max(0, (drawH - PHOTO.r * 2) / 2);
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

  // -------------------- Drawing --------------------
  function drawBackground() {
    // Poster as background (cover)
    if (state.posterImg) {
      const img = state.posterImg;
      const scale = Math.max(W / img.width, H / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      const dx = (W - dw) / 2;
      const dy = (H - dh) / 2;
      ctx.drawImage(img, dx, dy, dw, dh);
    } else {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#1a1410');
      g.addColorStop(1, '#090707');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }

    // Dark overlay for readability
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.fillRect(0, 0, W, H);

    // top/bottom gradient for text areas
    const topG = ctx.createLinearGradient(0, 0, 0, 520);
    topG.addColorStop(0, 'rgba(0,0,0,0.55)');
    topG.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = topG;
    ctx.fillRect(0, 0, W, 520);

    const botG = ctx.createLinearGradient(0, H - 900, 0, H);
    botG.addColorStop(0, 'rgba(0,0,0,0)');
    botG.addColorStop(0.35, 'rgba(0,0,0,0.35)');
    botG.addColorStop(1, 'rgba(0,0,0,0.72)');
    ctx.fillStyle = botG;
    ctx.fillRect(0, H - 900, W, 900);

    // golden glow behind photo
    const glow = ctx.createRadialGradient(PHOTO.cx, PHOTO.cy, 60, PHOTO.cx, PHOTO.cy, 520);
    glow.addColorStop(0, 'rgba(231, 195, 106, 0.28)');
    glow.addColorStop(0.5, 'rgba(231, 195, 106, 0.10)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  function drawFixedStickers() {
    ctx.save();

    // Soft sparkles
    const sparkles = [
      [100, 170, 2.2], [980, 180, 2.0], [120, 1600, 1.8], [960, 1580, 2.2],
      [80, 560, 1.4], [1000, 620, 1.4], [180, 1200, 1.2], [900, 1220, 1.2],
      [540, 120, 1.6], [300, 1700, 1.4], [780, 1710, 1.4]
    ];
    for (const [x, y, r] of sparkles) {
      ctx.globalAlpha = 0.65;
      ctx.fillStyle = '#F6E3A3';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      if (r >= 1.8) {
        ctx.globalAlpha = 0.45;
        ctx.strokeStyle = '#F6E3A3';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x - 10, y); ctx.lineTo(x + 10, y);
        ctx.moveTo(x, y - 10); ctx.lineTo(x, y + 10);
        ctx.stroke();
      }
    }

    // Gold confetti pieces (fixed)
    const pieces = [
      [120, 420, 18, 8, 0.4, '#E7C36A'],
      [950, 430, 16, 8, -0.5, '#F3DFA8'],
      [160, 1120, 16, 7, 0.7, '#E7C36A'],
      [920, 1140, 18, 8, -0.6, '#F3DFA8'],
      [90, 1450, 14, 7, 0.2, '#EFC048'],
      [990, 1460, 14, 7, -0.3, '#EFC048'],
      [240, 1760, 16, 7, 0.9, '#E7C36A'],
      [840, 1760, 16, 7, -0.9, '#E7C36A']
    ];
    pieces.forEach(([x, y, pw, ph, rot, color]) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = 0.7;
      ctx.fillStyle = color;
      ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
      ctx.restore();
    });

    // Emoji stickers (fixed, festive)
    ctx.globalAlpha = 0.95;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.font = '58px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    ctx.fillText('✨', 110, 520);
    ctx.fillText('✨', 970, 540);

    ctx.font = '64px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    ctx.fillText('🥂', 120, 1180);
    ctx.fillText('🎆', 960, 1190);

    ctx.font = '52px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    ctx.fillText('⭐', 140, 1700);
    ctx.fillText('🎉', 940, 1705);

    // "2027" badge fixed
    ctx.save();
    ctx.translate(930, 360);
    ctx.rotate(0.12);
    ctx.font = '800 40px "Montserrat", sans-serif';
    const txt = '2027';
    const m = ctx.measureText(txt).width;
    const bw = m + 46;
    const bh = 64;
    ctx.fillStyle = 'rgba(20,16,12,0.55)';
    roundRect(-bw / 2, -bh / 2, bw, bh, 32);
    ctx.fill();
    ctx.strokeStyle = 'rgba(231,195,106,0.85)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#F6E3A3';
    ctx.fillText(txt, 0, 2);
    ctx.restore();

    ctx.restore();
  }

  function drawFrame() {
    ctx.save();
    ctx.strokeStyle = 'rgba(231, 195, 106, 0.82)';
    ctx.lineWidth = 3;
    ctx.strokeRect(42, 42, W - 84, H - 84);
    ctx.strokeStyle = 'rgba(231, 195, 106, 0.30)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(64, 64, W - 128, H - 128);

    // corners
    const corners = [
      [42, 42, 1, 1],
      [W - 42, 42, -1, 1],
      [42, H - 42, 1, -1],
      [W - 42, H - 42, -1, -1]
    ];
    corners.forEach(([x, y, sx, sy]) => {
      ctx.strokeStyle = '#E7C36A';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, y + sy * 42);
      ctx.lineTo(x, y);
      ctx.lineTo(x + sx * 42, y);
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawHeader() {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // BIG logo (zoomed)
    if (state.logoImg) {
      const logoH = 190;
      const ratio = state.logoImg.width / state.logoImg.height || 1;
      const logoW = logoH * ratio;
      // soft glow behind logo
      ctx.save();
      ctx.shadowColor = 'rgba(231,195,106,0.35)';
      ctx.shadowBlur = 30;
      ctx.globalAlpha = 0.98;
      ctx.drawImage(state.logoImg, W / 2 - logoW / 2, 85, logoW, logoH);
      ctx.restore();
    }

    const brandY = 320;
    ctx.fillStyle = THEME.accent;
    ctx.font = '700 30px "Montserrat", sans-serif';
    trackText('AEBM MOHAMMÉDIA', W / 2, brandY, 12);

    const lineY = 358;
    ctx.strokeStyle = 'rgba(231,195,106,0.65)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 220, lineY);
    ctx.lineTo(W / 2 - 20, lineY);
    ctx.moveTo(W / 2 + 20, lineY);
    ctx.lineTo(W / 2 + 220, lineY);
    ctx.stroke();
    ctx.save();
    ctx.translate(W / 2, lineY);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = THEME.accent;
    ctx.fillRect(-5, -5, 10, 10);
    ctx.restore();

    ctx.fillStyle = THEME.accentSoft;
    ctx.font = 'italic 400 30px "Playfair Display", Georgia, serif';
    ctx.fillText('présente', W / 2, 400);

    ctx.restore();
  }

  function drawPhoto() {
    ctx.save();

    // Glow ring
    const ringGlow = ctx.createRadialGradient(PHOTO.cx, PHOTO.cy, PHOTO.r - 10, PHOTO.cx, PHOTO.cy, PHOTO.r + 60);
    ringGlow.addColorStop(0, 'rgba(231, 195, 106, 0.30)');
    ringGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ringGlow;
    ctx.beginPath();
    ctx.arc(PHOTO.cx, PHOTO.cy, PHOTO.r + 60, 0, Math.PI * 2);
    ctx.fill();

    // Outer ring
    ctx.beginPath();
    ctx.arc(PHOTO.cx, PHOTO.cy, PHOTO.r + 12, 0, Math.PI * 2);
    ctx.strokeStyle = '#E7C36A';
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(PHOTO.cx, PHOTO.cy, PHOTO.r + 4, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(231,195,106,0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Clip
    ctx.save();
    ctx.beginPath();
    ctx.arc(PHOTO.cx, PHOTO.cy, PHOTO.r, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    const ph = ctx.createLinearGradient(PHOTO.cx, PHOTO.cy - PHOTO.r, PHOTO.cx, PHOTO.cy + PHOTO.r);
    ph.addColorStop(0, '#2d2824');
    ph.addColorStop(1, '#151312');
    ctx.fillStyle = ph;
    ctx.fillRect(PHOTO.cx - PHOTO.r, PHOTO.cy - PHOTO.r, PHOTO.r * 2, PHOTO.r * 2);

    if (state.img) {
      clampOffsets();
      const baseScale = Math.max((PHOTO.r * 2) / state.img.width, (PHOTO.r * 2) / state.img.height);
      const scale = baseScale * state.zoom;
      const drawW = state.img.width * scale;
      const drawH = state.img.height * scale;
      const drawX = PHOTO.cx - drawW / 2 + state.offsetX;
      const drawY = PHOTO.cy - drawH / 2 + state.offsetY;
      ctx.drawImage(state.img, drawX, drawY, drawW, drawH);
    } else {
      // placeholder
      ctx.save();
      ctx.fillStyle = 'rgba(231,195,106,0.16)';
      ctx.beginPath();
      ctx.arc(PHOTO.cx, PHOTO.cy - 40, 80, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(PHOTO.cx, PHOTO.cy + 170, 160, 135, 0, Math.PI, 0, true);
      ctx.fill();
      ctx.fillStyle = 'rgba(243,223,168,0.7)';
      ctx.font = '500 26px "Montserrat", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Ajoute ta photo', PHOTO.cx, PHOTO.cy + 190);
      ctx.restore();
    }
    ctx.restore();

    // Inner shadow
    const innerShadow = ctx.createRadialGradient(PHOTO.cx, PHOTO.cy, PHOTO.r * 0.62, PHOTO.cx, PHOTO.cy, PHOTO.r);
    innerShadow.addColorStop(0, 'rgba(0,0,0,0)');
    innerShadow.addColorStop(1, 'rgba(0,0,0,0.35)');
    ctx.fillStyle = innerShadow;
    ctx.beginPath();
    ctx.arc(PHOTO.cx, PHOTO.cy, PHOTO.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawName() {
    const name = state.name.trim();
    if (!name) return;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const text = name.toUpperCase();
    ctx.font = '700 34px "Montserrat", sans-serif';
    const tracking = 5;
    const metrics = ctx.measureText(text);
    const textW = metrics.width + tracking * Math.max(0, text.length - 1);
    const pillW = Math.max(320, textW + 80);
    const pillH = 68;
    const pillY = 1125 - pillH / 2;
    const pillX = W / 2 - pillW / 2;

    // shadow for separation from photo
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = 'rgba(20,16,12,0.72)';
    roundRect(pillX, pillY, pillW, pillH, pillH / 2);
    ctx.fill();
    ctx.shadowColor = 'transparent';

    ctx.strokeStyle = 'rgba(231,195,106,0.75)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#F6E7B8';
    trackText(text, W / 2, 1125, tracking);
    ctx.restore();
  }

  function drawMainText() {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // "J'Y SERAI" lowered
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = '#FBF2D2';
    ctx.font = '800 150px "Playfair Display", Georgia, serif';
    ctx.fillText("J'Y SERAI", W / 2, 1385);

    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    // divider
    const divY = 1475;
    ctx.strokeStyle = 'rgba(231,195,106,0.75)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 280, divY);
    ctx.lineTo(W / 2 - 20, divY);
    ctx.moveTo(W / 2 + 20, divY);
    ctx.lineTo(W / 2 + 280, divY);
    ctx.stroke();
    ctx.save();
    ctx.translate(W / 2, divY);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#E7C36A';
    ctx.fillRect(-5, -5, 10, 10);
    ctx.restore();

    // Subtitle
    ctx.fillStyle = THEME.accentSoft;
    ctx.font = 'italic 400 54px "Playfair Display", Georgia, serif';
    ctx.fillText('Dîner du Nouvel An 2027', W / 2, 1550);

    // Details
    ctx.fillStyle = '#EFE7D8';
    ctx.font = '600 28px "Montserrat", sans-serif';
    trackText('31 DÉCEMBRE  •  21H  •  LE MANOIR', W / 2, 1635, 5);

    // Bottom logo (smaller, branded)
    if (state.logoImg) {
      const logoH = 110;
      const ratio = state.logoImg.width / state.logoImg.height || 1;
      const logoW = logoH * ratio;
      ctx.globalAlpha = 0.95;
      ctx.drawImage(state.logoImg, W / 2 - logoW / 2, 1715, logoW, logoH);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  function render() {
    ctx.clearRect(0, 0, W, H);
    drawBackground();
    drawFixedStickers();
    drawFrame();
    drawHeader();
    drawPhoto();
    drawName();
    drawMainText();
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

  // -------------------- Events --------------------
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

  // Upload drag & drop
  ['dragenter', 'dragover'].forEach((evt) => {
    uploadZone.addEventListener(evt, (e) => { e.preventDefault(); uploadZone.classList.add('dragover'); });
  });
  ['dragleave', 'drop'].forEach((evt) => {
    uploadZone.addEventListener(evt, (e) => { e.preventDefault(); uploadZone.classList.remove('dragover'); });
  });
  uploadZone.addEventListener('drop', (e) => {
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    handlePhotoFile(file);
  });
  uploadZone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); photoInput.click(); }
  });

  // Photo drag on canvas
  function onPointerDown(e) {
    if (!state.img) return;
    const pt = getCanvasPoint(e.clientX, e.clientY);
    if (!isInPhotoCircle(pt)) return;
    state.dragging = true;
    state.dragStartX = pt.x;
    state.dragStartY = pt.y;
    state.dragOriginX = state.offsetX;
    state.dragOriginY = state.offsetY;
    canvas.classList.add('dragging');
    canvas.setPointerCapture(e.pointerId);
  }
  function onPointerMove(e) {
    if (!state.dragging) return;
    const pt = getCanvasPoint(e.clientX, e.clientY);
    state.offsetX = state.dragOriginX + (pt.x - state.dragStartX);
    state.offsetY = state.dragOriginY + (pt.y - state.dragStartY);
    clampOffsets();
    render();
  }
  function onPointerUp(e) {
    if (!state.dragging) return;
    state.dragging = false;
    canvas.classList.remove('dragging');
    try { canvas.releasePointerCapture(e.pointerId); } catch (_) { /* noop */ }
  }
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  canvas.addEventListener('pointerleave', onPointerUp);

  // Download
  downloadBtn.addEventListener('click', () => {
    render();
    const name = state.name.trim();
    const safeName = name
      ? name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
      : 'badge';
    const filename = `jy-serai-aebm-${safeName}-story.png`;

    const done = () => burstConfetti();

    if (canvas.toBlob) {
      canvas.toBlob((blob) => {
        if (!blob) {
          const a = document.createElement('a');
          a.download = filename;
          a.href = canvas.toDataURL('image/png');
          a.click();
          done();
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
        done();
      }, 'image/png');
    } else {
      const a = document.createElement('a');
      a.download = filename;
      a.href = canvas.toDataURL('image/png');
      a.click();
      done();
    }
  });

  // WhatsApp
  function setupWhatsApp() {
    const url = 'https://wa.me/?text=' + encodeURIComponent(SHARE_TEXT);
    whatsappSharePage.href = url;
    whatsappShareBadge.addEventListener('click', () => {
      window.open(url, '_blank', 'noopener');
    });
  }

  // Reset
  resetBtn.addEventListener('click', () => {
    state.name = '';
    state.img = null;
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
        daysEl.textContent = '00'; hoursEl.textContent = '00'; minsEl.textContent = '00'; secsEl.textContent = '00';
        noteEl.textContent = "C'est le moment — bonne fête ! 🎉";
        return;
      }
      const totalSec = Math.floor(diff / 1000);
      daysEl.textContent = pad(Math.floor(totalSec / 86400));
      hoursEl.textContent = pad(Math.floor((totalSec % 86400) / 3600));
      minsEl.textContent = pad(Math.floor((totalSec % 3600) / 60));
      secsEl.textContent = pad(totalSec % 60);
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
    if (!confettiAnimating) { confettiAnimating = true; requestAnimationFrame(animateConfetti); }
  }
  function animateConfetti() {
    cctx.setTransform(1, 0, 0, 1, 0, 0);
    cctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    const dpr = window.devicePixelRatio || 1;
    cctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    confettiParticles = confettiParticles.filter((p) => p.life > 0 && p.y < window.innerHeight + 60);
    for (const p of confettiParticles) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.12; p.vx *= 0.99; p.rot += p.vr; p.life -= p.decay;
      cctx.save();
      cctx.translate(p.x, p.y);
      cctx.rotate(p.rot);
      cctx.globalAlpha = Math.max(0, p.life);
      cctx.fillStyle = p.color;
      if (p.shape === 'circle') { cctx.beginPath(); cctx.arc(0, 0, p.w / 2, 0, Math.PI * 2); cctx.fill(); }
      else { cctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); }
      cctx.restore();
    }
    if (confettiParticles.length > 0) requestAnimationFrame(animateConfetti);
    else { confettiAnimating = false; cctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height); }
  }
  window.addEventListener('resize', () => { if (confettiAnimating) resizeConfettiCanvas(); });

  // -------------------- Asset loading --------------------
  async function loadLogo() {
    const sources = [];
    if (window.AEBM_LOGO_DATA) sources.push(window.AEBM_LOGO_DATA);
    sources.push('assets/logo-aebm.png');
    for (const src of sources) {
      try { state.logoImg = await loadImage(src); return; } catch (_) { /* try next */ }
    }
  }
  async function loadPoster() {
    const sources = ['assets/fond-affiche.png', 'assets/affiche-fete.jpeg', 'assets/poster.jpeg'];
    for (const src of sources) {
      try { state.posterImg = await loadImage(src); return; } catch (_) { /* try next */ }
    }
  }

  // -------------------- Init --------------------
  async function init() {
    setZoomFill();
    setupWhatsApp();
    setupCountdown();
    render();
    await Promise.all([loadLogo(), loadPoster()]);
    render();
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
      render();
    }
    setTimeout(() => burstConfetti(), 500);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
