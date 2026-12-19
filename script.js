/**
 * AEBM Mohammédia — "J'Y SERAI" badge generator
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

  // -------------------- Constants --------------------
  const SIZE = 1080;
  const PHOTO = {
    cx: SIZE / 2,
    cy: 455,
    r: 245
  };

  const COLORS = {
    bgTop: '#161311',
    bgBottom: '#080706',
    gold: '#D6B26A',
    goldSoft: '#ECD9A6',
    goldPale: '#F6EBCF',
    cream: '#F5F0E6',
    muted: '#CFC6B6',
    ringOuter: '#D6B26A',
    ringInner: '#8A6A3A'
  };

  // -------------------- State --------------------
  const state = {
    name: '',
    img: null,
    imgSrc: null,
    // image transform (in canvas pixels, relative to photo center)
    zoom: 1,
    offsetX: 0,
    offsetY: 0,
    // drag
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
    // Limit panning so the image always covers the circle.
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

  // -------------------- Drawing --------------------
  function drawBackground() {
    // Base gradient
    const g = ctx.createLinearGradient(0, 0, 0, SIZE);
    g.addColorStop(0, COLORS.bgTop);
    g.addColorStop(1, COLORS.bgBottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, SIZE, SIZE);

    // Warm radial glow behind photo
    const glow = ctx.createRadialGradient(PHOTO.cx, PHOTO.cy - 40, 40, PHOTO.cx, PHOTO.cy - 40, 520);
    glow.addColorStop(0, 'rgba(214, 178, 106, 0.18)');
    glow.addColorStop(0.45, 'rgba(214, 178, 106, 0.06)');
    glow.addColorStop(1, 'rgba(214, 178, 106, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, SIZE, SIZE);

    // Soft vignette
    const vignette = ctx.createRadialGradient(SIZE / 2, SIZE / 2, SIZE * 0.25, SIZE / 2, SIZE / 2, SIZE * 0.78);
    vignette.addColorStop(0, 'rgba(0,0,0,0)');
    vignette.addColorStop(1, 'rgba(0,0,0,0.55)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, SIZE, SIZE);

    // Decorative sparkles
    drawSparkles();
  }

  function drawSparkles() {
    const points = [
      [90, 120, 2.2], [990, 140, 1.8], [120, 960, 1.6], [960, 940, 2.4],
      [180, 260, 1.2], [900, 280, 1.4], [540, 90, 1.5], [80, 540, 1.0],
      [1000, 560, 1.1], [860, 860, 1.0], [220, 860, 1.3]
    ];
    ctx.save();
    ctx.fillStyle = COLORS.gold;
    for (const [x, y, r] of points) {
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      // small cross sparkle for a few
      if (r > 1.8) {
        ctx.globalAlpha = 0.25;
        ctx.strokeStyle = COLORS.goldSoft;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x - 8, y);
        ctx.lineTo(x + 8, y);
        ctx.moveTo(x, y - 8);
        ctx.lineTo(x, y + 8);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawFrame() {
    ctx.save();
    // Outer border
    ctx.strokeStyle = 'rgba(214, 178, 106, 0.75)';
    ctx.lineWidth = 2;
    ctx.strokeRect(44, 44, SIZE - 88, SIZE - 88);

    // Inner border
    ctx.strokeStyle = 'rgba(214, 178, 106, 0.28)';
    ctx.lineWidth = 1;
    ctx.strokeRect(62, 62, SIZE - 124, SIZE - 124);

    // Corner accents
    drawCorner(44, 44, 1, 1);
    drawCorner(SIZE - 44, 44, -1, 1);
    drawCorner(44, SIZE - 44, 1, -1);
    drawCorner(SIZE - 44, SIZE - 44, -1, -1);
    ctx.restore();
  }

  function drawCorner(x, y, sx, sy) {
    const len = 34;
    ctx.save();
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x, y + sy * len);
    ctx.lineTo(x, y);
    ctx.lineTo(x + sx * len, y);
    ctx.stroke();
    ctx.restore();
  }

  function drawHeader() {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Top eyebrow
    ctx.fillStyle = COLORS.gold;
    ctx.font = '600 24px "Montserrat", sans-serif';
    trackText('AEBM MOHAMMÉDIA', SIZE / 2, 120, 10);

    // Small decorative line under eyebrow
    const lineY = 152;
    const lineW = 180;
    ctx.strokeStyle = 'rgba(214, 178, 106, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(SIZE / 2 - lineW, lineY);
    ctx.lineTo(SIZE / 2 - 18, lineY);
    ctx.moveTo(SIZE / 2 + 18, lineY);
    ctx.lineTo(SIZE / 2 + lineW, lineY);
    ctx.stroke();
    // diamond
    ctx.save();
    ctx.translate(SIZE / 2, lineY);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = COLORS.gold;
    ctx.fillRect(-4, -4, 8, 8);
    ctx.restore();

    // "présente"
    ctx.fillStyle = 'rgba(236, 217, 166, 0.8)';
    ctx.font = 'italic 400 24px "Playfair Display", Georgia, serif';
    ctx.fillText('présente', SIZE / 2, 188);

    ctx.restore();
  }

  /**
   * Draw text with manual letter-spacing (canvas doesn't support it everywhere).
   */
  function trackText(text, centerX, y, tracking) {
    const chars = Array.from(text);
    // Measure total width with tracking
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

  function drawPhoto() {
    ctx.save();

    // Outer glow ring
    const ringGlow = ctx.createRadialGradient(PHOTO.cx, PHOTO.cy, PHOTO.r - 10, PHOTO.cx, PHOTO.cy, PHOTO.r + 40);
    ringGlow.addColorStop(0, 'rgba(214, 178, 106, 0.25)');
    ringGlow.addColorStop(1, 'rgba(214, 178, 106, 0)');
    ctx.fillStyle = ringGlow;
    ctx.beginPath();
    ctx.arc(PHOTO.cx, PHOTO.cy, PHOTO.r + 40, 0, Math.PI * 2);
    ctx.fill();

    // Gold ring
    ctx.beginPath();
    ctx.arc(PHOTO.cx, PHOTO.cy, PHOTO.r + 10, 0, Math.PI * 2);
    ctx.strokeStyle = COLORS.ringOuter;
    ctx.lineWidth = 4;
    ctx.stroke();

    // Thin inner ring
    ctx.beginPath();
    ctx.arc(PHOTO.cx, PHOTO.cy, PHOTO.r + 2, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(214, 178, 106, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Clip to circle and draw photo
    ctx.save();
    ctx.beginPath();
    ctx.arc(PHOTO.cx, PHOTO.cy, PHOTO.r, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    // Placeholder background
    const ph = ctx.createLinearGradient(PHOTO.cx, PHOTO.cy - PHOTO.r, PHOTO.cx, PHOTO.cy + PHOTO.r);
    ph.addColorStop(0, '#2a2622');
    ph.addColorStop(1, '#171514');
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
      drawPhotoPlaceholder();
    }

    ctx.restore();

    // Subtle inner shadow on photo edge
    const innerShadow = ctx.createRadialGradient(PHOTO.cx, PHOTO.cy, PHOTO.r * 0.65, PHOTO.cx, PHOTO.cy, PHOTO.r);
    innerShadow.addColorStop(0, 'rgba(0,0,0,0)');
    innerShadow.addColorStop(1, 'rgba(0,0,0,0.35)');
    ctx.fillStyle = innerShadow;
    ctx.beginPath();
    ctx.arc(PHOTO.cx, PHOTO.cy, PHOTO.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawPhotoPlaceholder() {
    // silhouette icon
    ctx.save();
    ctx.fillStyle = 'rgba(214, 178, 106, 0.18)';
    // head
    ctx.beginPath();
    ctx.arc(PHOTO.cx, PHOTO.cy - 35, 70, 0, Math.PI * 2);
    ctx.fill();
    // shoulders
    ctx.beginPath();
    ctx.ellipse(PHOTO.cx, PHOTO.cy + 150, 140, 120, 0, Math.PI, 0, true);
    ctx.fill();

    // text
    ctx.fillStyle = 'rgba(236, 217, 166, 0.55)';
    ctx.font = '500 22px "Montserrat", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Ajoute ta photo', PHOTO.cx, PHOTO.cy + 170);
    ctx.restore();
  }

  function drawMainText() {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // "J'Y SERAI" with slight shadow
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = COLORS.goldPale;
    ctx.font = '800 122px "Playfair Display", Georgia, serif';
    ctx.fillText("J'Y SERAI", SIZE / 2, 808);

    // Reset shadow
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    // Decorative divider
    const divY = 874;
    const divW = 220;
    ctx.strokeStyle = 'rgba(214, 178, 106, 0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(SIZE / 2 - divW, divY);
    ctx.lineTo(SIZE / 2 - 16, divY);
    ctx.moveTo(SIZE / 2 + 16, divY);
    ctx.lineTo(SIZE / 2 + divW, divY);
    ctx.stroke();
    ctx.fillStyle = COLORS.gold;
    ctx.save();
    ctx.translate(SIZE / 2, divY);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-3.5, -3.5, 7, 7);
    ctx.restore();

    // Subtitle
    ctx.fillStyle = COLORS.goldSoft;
    ctx.font = 'italic 400 40px "Playfair Display", Georgia, serif';
    ctx.fillText('Dîner du Nouvel An', SIZE / 2, 922);

    // Event details
    ctx.fillStyle = COLORS.muted;
    ctx.font = '500 22px "Montserrat", sans-serif';
    trackText('31 DÉCEMBRE  •  21H  •  LE MANOIR', SIZE / 2, 978, 4);

    ctx.restore();
  }

  function drawName() {
    const name = state.name.trim();
    if (!name) return;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Small pill behind name
    ctx.font = '600 24px "Montserrat", sans-serif';
    const text = name.toUpperCase();
    const metrics = ctx.measureText(text);
    const tracking = 4;
    const textW = metrics.width + tracking * Math.max(0, text.length - 1);
    const pillW = textW + 56;
    const pillH = 44;
    const pillY = 728 - pillH / 2;
    const pillX = SIZE / 2 - pillW / 2;
    const r = pillH / 2;

    ctx.fillStyle = 'rgba(214, 178, 106, 0.1)';
    ctx.strokeStyle = 'rgba(214, 178, 106, 0.45)';
    ctx.lineWidth = 1;
    roundRect(pillX, pillY, pillW, pillH, r);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = COLORS.goldSoft;
    trackText(text, SIZE / 2, 728, tracking);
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

  function render() {
    ctx.clearRect(0, 0, SIZE, SIZE);
    drawBackground();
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
        state.imgSrc = e.target.result;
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
  // Keyboard activation for the label
  uploadZone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      photoInput.click();
    }
  });

  // -------------------- Events: drag photo on canvas --------------------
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

  // -------------------- Download --------------------
  downloadBtn.addEventListener('click', () => {
    // Render once more to be safe
    render();
    const name = state.name.trim();
    const safeName = name
      ? name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
      : 'badge';
    const filename = `jy-serai-aebm-${safeName}.png`;

    // Prefer toBlob for better memory behavior
    if (canvas.toBlob) {
      canvas.toBlob((blob) => {
        if (!blob) {
          // fallback
          const a = document.createElement('a');
          a.download = filename;
          a.href = canvas.toDataURL('image/png');
          a.click();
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
      }, 'image/png');
    } else {
      const a = document.createElement('a');
      a.download = filename;
      a.href = canvas.toDataURL('image/png');
      a.click();
    }
  });

  // -------------------- Reset --------------------
  resetBtn.addEventListener('click', () => {
    state.name = '';
    state.img = null;
    state.imgSrc = null;
    nameInput.value = '';
    photoInput.value = '';
    resetPhotoTransform();
    render();
  });

  // -------------------- Init --------------------
  function init() {
    setZoomFill();
    // Render immediately, then re-render when fonts are ready so text looks right.
    render();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        render();
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
