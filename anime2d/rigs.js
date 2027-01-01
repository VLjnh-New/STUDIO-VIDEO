// VSUB_ANIME2D_CATDIEU_V7_30FPS
'use strict';

const INK = '#0a0e16';

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function lerp(a, b, t) { return a + (b - a) * clamp(t, 0, 1); }

function shadeHex(hex, factor) {
  const h = String(hex || '#334155').replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return '#1e293b';
  const r = clamp(Math.round(parseInt(h.slice(0, 2), 16) * factor), 0, 255);
  const g = clamp(Math.round(parseInt(h.slice(2, 4), 16) * factor), 0, 255);
  const b = clamp(Math.round(parseInt(h.slice(4, 6), 16) * factor), 0, 255);
  return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('');
}

/** 2-bone analytical Inverse Kinematics in 2D space (returns joint & end points). */
function solveIK2(x0, y0, tx, ty, L1, L2, bendDir) {
  const dx = tx - x0, dy = ty - y0;
  const dist = Math.max(1e-3, Math.hypot(dx, dy));
  const maxD = Math.max(1e-3, (L1 + L2) * 0.995);
  const minD = Math.abs(L1 - L2) + 1e-3;
  const d = clamp(dist, minD, maxD);
  const baseAng = Math.atan2(dy, dx);
  const cosA = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
  const ang1 = baseAng + (bendDir >= 0 ? 1 : -1) * Math.acos(cosA);
  const jx = x0 + Math.cos(ang1) * L1;
  const jy = y0 + Math.sin(ang1) * L1;
  const ex = x0 + (dx / dist) * d;
  const ey = y0 + (dy / dist) * d;
  return { jx, jy, ex, ey, ang1, ang2: Math.atan2(ey - jy, ex - jx) };
}

/** PRO V18 SPINE BONE: Mount an AI-painted vertical limb sprite directly along 2-bone IK vector (x0,y0)->(x1,y1)! */
function drawTexturedBone(ctx, img, x0, y0, x1, y1, widthPx, darkMul, padStart, padEnd) {
  const dx = x1 - x0, dy = y1 - y0;
  const len = Math.max(4, Math.hypot(dx, dy));
  const ang = Math.atan2(dy, dx);
  const ps = padStart || 6;
  const pe = padEnd || 6;
  const dh = len + ps + pe;
  const aspect = img.width / Math.max(1, img.height);
  const dw = Math.max(widthPx || 24, dh * aspect);
  ctx.save();
  ctx.translate(x0, y0);
  ctx.rotate(ang - Math.PI / 2);
  if (darkMul && darkMul < 0.99) {
    ctx.filter = `brightness(${darkMul.toFixed(2)})`;
  }
  ctx.drawImage(img, -dw * 0.5, -ps, dw, dh);
  ctx.filter = 'none';
  ctx.restore();
}

/** Draw ONE seamless continuous 2-bone cel-shaded limb (shoulder->elbow->wrist or hip->knee->ankle) — ZERO detached caps, ZERO double ends, ZERO zebra ink bars! */
function drawSeamlessLimb2Bone(ctx, x0, y0, jx, jy, ex, ey, w0, w1, w2, color, opts) {
  const o = opts || {};
  const isFur = Boolean(o.isFur);
  const isSkin = Boolean(o.isSkin);
  const dark = shadeHex(color, isSkin ? 0.80 : (isFur ? 0.80 : 0.64));
  const hi = shadeHex(color, isSkin ? 1.08 : (isFur ? 1.12 : 1.18));

  const a1 = Math.atan2(jy - y0, jx - x0);
  const a2 = Math.atan2(ey - jy, ex - jx);
  const n1x = -Math.sin(a1), n1y = Math.cos(a1);
  const n2x = -Math.sin(a2), n2y = Math.cos(a2);
  // Averaged smooth joint normal so elbow/knee never pinches or sticks out!
  let jnx = n1x + n2x, jny = n1y + n2y;
  const jnl = Math.hypot(jnx, jny);
  if (jnl > 0.25) { jnx /= jnl; jny /= jnl; } else { jnx = n1x; jny = n1y; }
  const miter = clamp(1 / Math.max(0.55, jnx * n1x + jny * n1y), 1.0, 1.38);

  const buildPath = () => {
    ctx.beginPath();
    ctx.moveTo(x0 + n1x * w0, y0 + n1y * w0);
    ctx.lineTo(jx + jnx * w1 * miter, jy + jny * w1 * miter);
    ctx.lineTo(ex + n2x * w2, ey + n2y * w2);
    ctx.arc(ex, ey, w2, a2 + Math.PI / 2, a2 - Math.PI / 2, true);
    ctx.lineTo(jx - jnx * w1 * miter, jy - jny * w1 * miter);
    ctx.lineTo(x0 - n1x * w0, y0 - n1y * w0);
    ctx.arc(x0, y0, w0, a1 - Math.PI / 2, a1 + Math.PI / 2, true);
    ctx.closePath();
  };

  ctx.save();
  buildPath();
  const minX = Math.min(x0, jx, ex) - w0, maxX = Math.max(x0, jx, ex) + w0;
  const minY = Math.min(y0, jy, ey) - w0, maxY = Math.max(y0, jy, ey) + w0;
  const grd = ctx.createLinearGradient(minX, minY, maxX, maxY);
  grd.addColorStop(0, hi);
  grd.addColorStop(0.52, color);
  grd.addColorStop(0.56, dark);
  grd.addColorStop(1, dark);
  ctx.fillStyle = grd;
  ctx.fill();

  // Clip interior details strictly inside the seamless limb silhouette!
  ctx.save();
  buildPath();
  ctx.clip();
  // Subtle single cel-shaded elbow/knee crease (NEVER thick zebra stripes!)
  if (!isFur && !isSkin) {
    ctx.strokeStyle = 'rgba(8, 12, 22, 0.34)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(jx - jnx * w1 * 0.65, jy - jny * w1 * 0.65);
    ctx.lineTo(jx + jnx * w1 * 0.25, jy + jny * w1 * 0.25);
    ctx.stroke();
    if (o.cuff) {
      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(a2);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-10, -w2 * 1.15, 8, w2 * 2.3);
      ctx.restore();
    }
  }
  if (o.rimColor) {
    ctx.strokeStyle = o.rimColor;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x0 - n1x * (w0 - 2), y0 - n1y * (w0 - 2));
    ctx.lineTo(jx - jnx * (w1 - 2), jy - jny * (w1 - 2));
    ctx.lineTo(ex - n2x * (w2 - 2), ey - n2y * (w2 - 2));
    ctx.stroke();
  }
  ctx.restore();

  // Crisp outer anime ink contour around the ENTIRE continuous 2-bone limb!
  buildPath();
  ctx.strokeStyle = INK;
  ctx.lineWidth = isSkin ? 2.0 : 2.5;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

/** Legacy single-segment cel-shaded limb helper (with proper clipped creases + outer ink outline). */
function drawTaperedLimb(ctx, x0, y0, x1, y1, w0, w1, color, rimColor, isLower) {
  drawSeamlessLimb2Bone(ctx, x0, y0, (x0 + x1) * 0.5, (y0 + y1) * 0.5, x1, y1, w0, (w0 + w1) * 0.5, w1, color, { rimColor, cuff: Boolean(isLower) });
}

/** Draw a sculpted Manhwa gloved hand / gripping fist (or slender bare anime hand for female/hologram!). */
function drawAnimeHand(ctx, hx, hy, ang, grip, darkMul, bareSkin) {
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(ang);
  if (bareSkin) {
    ctx.fillStyle = shadeHex(bareSkin, darkMul || 1.0);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(3, 0, 7.5, 4.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    return;
  }
  const col = shadeHex('#334155', darkMul || 1.0);
  const dark = shadeHex('#1e293b', darkMul || 1.0);
  ctx.fillStyle = col;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.0;
  // Gloved wrist cuff + angular Manhwa palm/knuckles
  ctx.beginPath();
  ctx.moveTo(-4, -5.5);
  ctx.lineTo(6.5, -6.2);
  ctx.lineTo(11, -1.8);
  ctx.lineTo(10, 4.8);
  ctx.lineTo(4.5, 6.2);
  ctx.lineTo(-4, 5.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.roundRect(1, -5.2, 5.5, 3.6, 1.5);
  ctx.fill();
  ctx.stroke();
  if (!grip) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(5.5, -1); ctx.lineTo(10, -1);
    ctx.moveTo(5.5, 2.2); ctx.lineTo(9.5, 2.2);
    ctx.stroke();
  }
  ctx.restore();
}

/** Draw a strapped Manhwa combat snow boot (rotates naturally when kneeling/crawling/leaping — NO grey box behind butt!). */
function drawAnimeBoot(ctx, ex, ey, darkMul, bootRot) {
  ctx.save();
  ctx.translate(ex, ey);
  if (bootRot) ctx.rotate(bootRot);
  const base = shadeHex('#273244', darkMul || 1.0);
  const sole = '#0b0f18';
  ctx.fillStyle = base;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(-9, -8);
  ctx.lineTo(6, -8);
  ctx.lineTo(12, -2);
  ctx.lineTo(22, 1);
  ctx.lineTo(23, 8.5);
  ctx.lineTo(-10, 8.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Thick gripped boot sole & fur trim cuff
  ctx.fillStyle = sole;
  ctx.fillRect(-10, 5.5, 33, 4);
  ctx.fillStyle = shadeHex('#94a3b8', darkMul || 1.0);
  ctx.fillRect(-9, -9.5, 16, 3.6);
  ctx.strokeRect(-9, -9.5, 16, 3.6);
  ctx.restore();
}

/** Draw vibrant 3-layer CEL-SHADED ANIME FIRE tongue (pops sharply even against bright white snow!). */
function drawCelFlame(ctx, fx, fy, w, h, t, seed) {
  const sw1 = Math.sin(t * 21 + seed * 1.9) * (w * 0.36);
  const sw2 = Math.cos(t * 31 + seed * 2.7) * (w * 0.22);
  ctx.save();
  // 1. Opaque deep crimson-orange anime outer flame silhouette with dark burnt-red rim!
  const og = ctx.createLinearGradient(fx, fy, fx, fy - h);
  og.addColorStop(0, '#c2410c');
  og.addColorStop(0.45, '#f97316');
  og.addColorStop(1, '#fb923c');
  ctx.fillStyle = og;
  ctx.strokeStyle = 'rgba(124, 45, 18, 0.82)';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(fx - w, fy + 4);
  ctx.bezierCurveTo(fx - w * 1.15, fy - h * 0.38, fx - w * 0.35 + sw1, fy - h * 0.72, fx + sw1 + sw2, fy - h);
  ctx.bezierCurveTo(fx + w * 0.45 + sw1, fy - h * 0.68, fx + w * 1.15, fy - h * 0.34, fx + w, fy + 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 2. Vibrant golden-yellow middle tongue
  const mw = w * 0.62, mh = h * 0.68;
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.moveTo(fx - mw, fy + 2);
  ctx.bezierCurveTo(fx - mw * 0.9, fy - mh * 0.45, fx - mw * 0.2 + sw1 * 0.6, fy - mh * 0.8, fx + sw1 * 0.65, fy - mh);
  ctx.bezierCurveTo(fx + mw * 0.25 + sw1 * 0.6, fy - mh * 0.78, fx + mw * 0.9, fy - mh * 0.45, fx + mw, fy + 2);
  ctx.closePath();
  ctx.fill();

  // 3. Hot white-cream inner core
  const cw = w * 0.30, ch = h * 0.34;
  ctx.fillStyle = '#fffbeb';
  ctx.beginPath();
  ctx.ellipse(fx + sw1 * 0.2, fy - ch * 0.45, cw, ch, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Draw held prop attached to hand at (hx, hy) rotated by ang. */
function drawProp(ctx, prop, hx, hy, ang, t, swingVel) {
  if (!prop) return;
  const p = String(prop).toLowerCase();
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(ang);

  if (p === 'torch' || p === 'flare') {
    const isFlare = p === 'flare';
    // Sleek tapered pine-branch / flare handle with cloth wrap + charred tip
    ctx.fillStyle = isFlare ? '#b91c1c' : '#4a2c18';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-3.2, 8);
    ctx.lineTo(-4.8, -42);
    ctx.lineTo(4.8, -42);
    ctx.lineTo(3.2, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Oil-soaked cloth wrap & glowing ember rim
    ctx.fillStyle = isFlare ? '#1e293b' : '#292524';
    ctx.beginPath();
    ctx.roundRect(-6.0, -49, 12.0, 12, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fb923c';
    ctx.fillRect(-4.5, -50, 9.0, 3.5);
    // Roaring organic layered anime fire plume + warm radial glow (NO rigid ice-cream cone!)
    const fy = -46;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const rg = ctx.createRadialGradient(0, fy - 16, 4, 0, fy - 16, isFlare ? 105 : 88);
    rg.addColorStop(0, 'rgba(255, 244, 185, 0.78)');
    rg.addColorStop(0.38, 'rgba(255, 130, 24, 0.42)');
    rg.addColorStop(1, 'rgba(220, 38, 12, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(0, fy - 16, isFlare ? 105 : 88, 0, Math.PI * 2);
    ctx.fill();
    for (let k = 0; k < 5; k++) {
      const fl = ((t * 3.8 + k * 0.21) % 1);
      const sw = Math.sin(t * 16 + k * 2.3) * (6 + fl * 14);
      const r = (15 - k * 1.4) * (1 - fl * 0.65);
      const fg = ctx.createRadialGradient(sw, fy - fl * 44, 1, sw, fy - fl * 44, Math.max(4, r * 1.7));
      fg.addColorStop(0, k < 2 ? 'rgba(255, 252, 220, 0.92)' : 'rgba(255, 195, 65, 0.85)');
      fg.addColorStop(0.5, 'rgba(249, 100, 16, 0.65)');
      fg.addColorStop(1, 'rgba(194, 45, 10, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(sw, fy - fl * 44, Math.max(4, r * 1.7), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    // Rising glowing embers
    for (let i = 0; i < 8; i++) {
      const sp = ((t * 2.9 + i * 0.37) % 1);
      const sx = Math.sin(t * 9 + i * 2.1) * 24 * sp;
      const sy = fy - 16 - sp * 74;
      ctx.fillStyle = sp < 0.5 ? '#fef08a' : '#ff6d00';
      ctx.beginPath();
      ctx.arc(sx, sy, Math.max(1.4, (1 - sp) * 3.6), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (p === 'sword' || p === 'ice_blade' || p === 'plasma_blade') {
    const col = p === 'ice_blade' ? '#38bdf8' : (p === 'plasma_blade' ? '#ff9100' : '#cbd5e1');
    const glow = p === 'ice_blade' ? 'rgba(56,189,248,0.55)' : (p === 'plasma_blade' ? 'rgba(255,145,0,0.6)' : 'rgba(226,232,240,0.35)');
    // Smear arc if swinging fast
    if (Math.abs(swingVel || 0) > 0.35) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = glow;
      ctx.lineWidth = 26;
      ctx.beginPath();
      ctx.arc(0, 0, 88, -Math.PI * 0.85, -Math.PI * 0.15);
      ctx.stroke();
      ctx.restore();
    }
    // Hilt
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.fillRect(-4, -8, 8, 22);
    ctx.strokeRect(-4, -8, 8, 22);
    ctx.fillStyle = '#eab308';
    ctx.fillRect(-14, -12, 28, 6);
    ctx.strokeRect(-14, -12, 28, 6);
    // Tapered blade
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(-6, -12);
    ctx.lineTo(-4, -108);
    ctx.lineTo(0, -124);
    ctx.lineTo(5, -108);
    ctx.lineTo(6, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(0, -112);
    ctx.stroke();
  } else if (p === 'serum') {
    // Glowing emerald immortal regeneration vial
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const rg = ctx.createRadialGradient(0, -16, 2, 0, -16, 36);
    rg.addColorStop(0, 'rgba(74, 222, 128, 0.85)');
    rg.addColorStop(1, 'rgba(74, 222, 128, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(0, -16, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-8, -32, 16, 32, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(-5, -26, 10, 20);
    ctx.fillStyle = '#bbf7d0';
    ctx.fillRect(-3, -24, 3, 16);
  } else if (p === 'gun' || p === 'laser') {
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(-8, -14, 52, 16, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(10, -10, 26, 5);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-6, 0, 12, 16);
    ctx.strokeRect(-6, 0, 12, 16);
  }
  ctx.restore();
}

/** Expressive Anime/Manhwa Head with blinking, 10 emotions & real 6-shape Vina-TTS audio lip-sync! */
function drawHumanHead(ctx, cfg, pose, t, lipOpen, blink) {
  const skin = cfg.skin || '#f0c4a0';
  const skinDark = shadeHex(skin, 0.78);
  const hair = cfg.hair || '#151922';
  const hairHi = shadeHex(hair, 1.48);
  const eyeCol = cfg.eye || '#b45309';
  const em = String(pose.emotion || 'normal').toLowerCase();
  const isFem = Boolean(cfg.female);
  const isOld = Boolean(cfg.old);

  ctx.save();
  ctx.rotate(pose.headTilt || 0);

  // 1. Back hair layer swaying with wind / velocity
  const sway = Math.sin(t * 5.2 + (pose.seed || 0)) * 3.5 - clamp((pose.vx || 0) * 0.03, -8, 8);
  ctx.fillStyle = shadeHex(hair, 0.72);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  if (isFem) {
    ctx.moveTo(-22, -26);
    ctx.quadraticCurveTo(-30 + sway, 14, -22 + sway * 1.4, 48);
    ctx.lineTo(14 + sway, 46);
    ctx.quadraticCurveTo(24 + sway * 0.6, 8, 22, -24);
  } else {
    ctx.moveTo(-24, -22);
    ctx.lineTo(-27 + sway, 6);
    ctx.lineTo(-16 + sway * 0.5, 16);
    ctx.lineTo(16, 12);
    ctx.lineTo(20, -24);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 2. Sculpted Manhwa V-jaw head (3/4 heroic view facing right)
  ctx.beginPath();
  ctx.moveTo(-18, -26);
  ctx.quadraticCurveTo(-22, -4, -18, 12);
  ctx.quadraticCurveTo(-8, 26, 6, 28); // sharp Manhwa chin
  ctx.quadraticCurveTo(20, 22, 22, 4);
  ctx.quadraticCurveTo(23, -16, 16, -28);
  ctx.quadraticCurveTo(0, -34, -18, -26);
  ctx.closePath();
  ctx.fillStyle = skin;
  ctx.fill();
  // Cel-shaded left cheek shadow
  ctx.save();
  ctx.clip();
  ctx.fillStyle = skinDark;
  ctx.beginPath();
  ctx.ellipse(-18, 6, 15, 28, 0.12, 0, Math.PI * 2);
  ctx.fill();
  // Pale dread gradient when shocked or cold
  if (em === 'shock' || em === 'cold') {
    const pg = ctx.createLinearGradient(0, -32, 0, 2);
    pg.addColorStop(0, 'rgba(30, 58, 110, 0.45)');
    pg.addColorStop(1, 'rgba(30, 58, 110, 0)');
    ctx.fillStyle = pg;
    ctx.fillRect(-28, -36, 56, 38);
  }
  // Subtle warm orange bounce light from chest furnace lamp on chin!
  if (cfg.chestCore) {
    const cg = ctx.createRadialGradient(4, 30, 2, 4, 24, 26);
    cg.addColorStop(0, 'rgba(255, 145, 30, 0.42)');
    cg.addColorStop(1, 'rgba(255, 145, 30, 0)');
    ctx.fillStyle = cg;
    ctx.fillRect(-24, 0, 52, 34);
  }
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Ear
  ctx.fillStyle = skinDark;
  ctx.beginPath();
  ctx.ellipse(-18, 1, 4.5, 7, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Chin scar or combat blood streak
  if (cfg.scar || em === 'pain') {
    ctx.strokeStyle = em === 'pain' ? '#dc2626' : '#9a5b42';
    ctx.lineWidth = em === 'pain' ? 2.2 : 1.5;
    ctx.beginPath();
    ctx.moveTo(10, 8);
    ctx.lineTo(13, 16);
    ctx.stroke();
  }

  // 3. Detailed Anime Eyes (3/4 perspective: left eye slightly narrower, right eye larger)
  const drawEye = (ex, ey, ew, eh) => {
    ctx.save();
    ctx.translate(ex, ey);
    if (em === 'pain') {
      // Squeezed >< wince eyes
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-ew, -3);
      ctx.lineTo(0, 1);
      ctx.lineTo(-ew, 5);
      ctx.stroke();
      ctx.restore();
      return;
    }
    const openH = eh * (1 - clamp(blink, 0, 1) * 0.92) * (em === 'cold' ? 0.65 : (em === 'shock' ? 1.22 : 1.0));
    if (openH < 1.8) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-ew, 1);
      ctx.quadraticCurveTo(0, 4, ew, 1);
      ctx.stroke();
      ctx.restore();
      return;
    }
    // Sclera
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(0, 0, ew, openH, 0, 0, Math.PI * 2);
    ctx.fill();
    // Iris & Pupil
    ctx.save();
    ctx.clip();
    const irisR = em === 'shock' ? openH * 0.45 : openH * 0.84;
    const jitter = em === 'shock' ? Math.sin(t * 55) * 0.9 : 0;
    const irisCol = em === 'glow' ? (cfg.glowEye || '#38bdf8') : eyeCol;
    ctx.fillStyle = irisCol;
    ctx.beginPath();
    ctx.arc(1.2 + jitter, 0.5, Math.max(2.2, irisR), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.arc(1.3 + jitter, 0.6, Math.max(1.2, irisR * 0.48), 0, Math.PI * 2);
    ctx.fill();
    // Specular anime catchlights
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(3.0, -openH * 0.35, Math.max(1.1, irisR * 0.28), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Glowing aura trail when em === 'glow'
    if (em === 'glow') {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const eg = ctx.createRadialGradient(1, 0, 1, 1, 0, 18);
      eg.addColorStop(0, cfg.glowEye || '#38bdf8');
      eg.addColorStop(1, 'rgba(56,189,248,0)');
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.arc(1, 0, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Thick upper anime lash
    ctx.strokeStyle = INK;
    ctx.lineWidth = isFem ? 3.2 : 2.8;
    ctx.beginPath();
    ctx.moveTo(-ew - 1, -openH * 0.15);
    ctx.quadraticCurveTo(0, -openH * 1.25, ew + 1.5, -openH * 0.15);
    ctx.stroke();
    ctx.restore();
  };
  drawEye(-2, -3, 6.2, 5.2);
  drawEye(13.5, -3, 5.5, 5.2);

  // Glasses if old / merchant
  if (cfg.glasses) {
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(-2, -3, 7.5, 0, Math.PI * 2);
    ctx.moveTo(5.5, -3);
    ctx.lineTo(7.5, -3);
    ctx.arc(13.5, -3, 7.0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Expressive Eyebrows
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  const browTilt = em === 'angry' ? 4.5 : (em === 'sad' || em === 'pain' ? -3.2 : (em === 'shock' ? -4.0 : (em === 'cold' ? 2.2 : 1.0)));
  const browY = em === 'shock' ? -13.5 : -10.5;
  ctx.beginPath();
  ctx.moveTo(-9, browY - browTilt * 0.6);
  ctx.lineTo(4, browY + browTilt * 0.7);
  ctx.moveTo(8, browY + browTilt * 0.7);
  ctx.lineTo(19, browY - browTilt * 0.5);
  ctx.stroke();

  // Sharp anime nose
  ctx.strokeStyle = shadeHex(skin, 0.58);
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(7.5, 2);
  ctx.lineTo(10.5, 7);
  ctx.lineTo(7.5, 8.2);
  ctx.stroke();

  // 4. REAL 6-SHAPE AUDIO LIP-SYNC MOUTH driven by Vina-TTS RMS!
  const lo = clamp(lipOpen || 0, 0, 1);
  ctx.save();
  ctx.translate(6.5, 16);
  if (em === 'angry' && lo < 0.25) {
    // Gritted teeth snarl
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(-6, -3, 13, 6, 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-6, 0); ctx.lineTo(7, 0);
    ctx.stroke();
  } else if (em === 'smirk' && lo < 0.2) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-5, 1);
    ctx.quadraticCurveTo(2, 2.5, 8, -2);
    ctx.stroke();
  } else if (lo < 0.10 && em !== 'shock') {
    // Closed expressive mouth
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-5, 0.5);
    ctx.quadraticCurveTo(1, em === 'pain' ? -1.5 : 1.5, 6.5, 0);
    ctx.stroke();
  } else {
    // Open speaking / shouting / gasping mouth!
    const mh = em === 'shock' ? Math.max(7.5, lo * 11) : Math.max(2.6, lo * 10.5);
    const mw = 5.5 + lo * 4.5;
    ctx.fillStyle = '#5c1220';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.ellipse(0.5, 0, mw, mh, 0, 0, Math.PI * 2);
    ctx.fill();
    // Upper teeth & tongue inside open mouth
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-mw, -mh, mw * 2, Math.min(3.5, mh * 0.55));
    ctx.fillStyle = '#e11d48';
    ctx.beginPath();
    ctx.ellipse(0.5, mh * 0.72, mw * 0.7, mh * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.stroke();
  }
  ctx.restore();

  // Elderly silver beard
  if (isOld) {
    ctx.fillStyle = '#cbd5e1';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-6, 18);
    ctx.quadraticCurveTo(6, 42, 16, 20);
    ctx.quadraticCurveTo(6, 26, -6, 18);
    ctx.fill();
    ctx.stroke();
  }

  // Anime sweat drop (shock/pain) or anger vein
  if (em === 'shock' || em === 'pain') {
    const dy = (t * 18) % 8;
    ctx.fillStyle = '#7dd3fc';
    ctx.strokeStyle = '#0369a1';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-13, -12 + dy);
    ctx.quadraticCurveTo(-17, -4 + dy, -13, -2 + dy);
    ctx.quadraticCurveTo(-9, -4 + dy, -13, -12 + dy);
    ctx.fill();
    ctx.stroke();
  } else if (em === 'angry') {
    const p = 0.85 + 0.25 * Math.sin(t * 22);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2.2;
    ctx.save();
    ctx.translate(-12, -16);
    ctx.scale(p, p);
    ctx.beginPath();
    ctx.moveTo(-4, -1); ctx.lineTo(-1, -1); ctx.lineTo(-1, -4);
    ctx.moveTo(4, -1); ctx.lineTo(1, -1); ctx.lineTo(1, -4);
    ctx.moveTo(-4, 2); ctx.lineTo(-1, 2); ctx.lineTo(-1, 5);
    ctx.moveTo(4, 2); ctx.lineTo(1, 2); ctx.lineTo(1, 5);
    ctx.stroke();
    ctx.restore();
  }

  // 5. Layered Spiky Anime Front Hair & Bangs (Manhwa Solo-Leveling silhouette!)
  ctx.fillStyle = hair;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-24, -14);
  ctx.quadraticCurveTo(-26, -34, -6, -38);
  ctx.quadraticCurveTo(14, -40, 24, -22);
  // Spiky front bangs
  ctx.lineTo(28 + sway * 0.4, -10);
  ctx.lineTo(18, -14);
  ctx.lineTo(21 + sway * 0.3, -4);
  ctx.lineTo(11, -14);
  ctx.lineTo(8 + sway * 0.2, -2);
  ctx.lineTo(1, -15);
  ctx.lineTo(-6 + sway * 0.2, -3);
  ctx.lineTo(-12, -14);
  ctx.lineTo(-19 + sway * 0.3, 0);
  ctx.lineTo(-22, -10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hair rim highlight + frost snow dust speckles!
  ctx.strokeStyle = hairHi;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(-12, -30);
  ctx.quadraticCurveTo(2, -34, 15, -26);
  ctx.stroke();
  if (cfg.frostHair !== false) {
    ctx.fillStyle = '#e0f2fe';
    for (const [fx, fy, fr] of [[-10, -32, 2.0], [2, -34, 2.2], [12, -29, 1.8], [-16, -24, 1.6], [17, -18, 1.5]]) {
      ctx.beginPath();
      ctx.arc(fx, fy, fr, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Visible freezing breath puff in snow scenes!
  if (cfg.coldBreath !== false) {
    const bp = (t * 0.55 + (pose.seed || 0) * 0.3) % 1;
    if (bp < 0.55) {
      const k = bp / 0.55;
      ctx.fillStyle = `rgba(224, 242, 254, ${(1 - k) * 0.42})`;
      ctx.beginPath();
      ctx.arc(14 + k * 28, 16 - k * 10, 5 + k * 14, 0, Math.PI * 2);
      ctx.arc(22 + k * 36, 13 - k * 14, 4 + k * 10, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** Draw an AI-painted Manhwa cutout head sprite mounted on the head bone with HEROIC 1:6.8 scale, REAL BLINKING & 30Hz lip-sync! */
function drawSpriteHead(ctx, cfg, pose, t, lipOpen, blink, sprites) {
  const em = String(pose.emotion || 'normal').toLowerCase();
  const lo = clamp(lipOpen || 0, 0, 1);
  const isBlinking = Boolean(sprites.head_blink && blink > 0.42 && lo < 0.14 && em !== 'angry' && em !== 'shock');
  const useOpen = !isBlinking && Boolean(sprites.head_open && (lo > 0.18 || (em === 'angry' && lo > 0.10)));
  const img = isBlinking ? sprites.head_blink : (useOpen ? sprites.head_open : sprites.head);
  // Heroic 1:6.8 anime proportion (compact sharp head — NO chibi bobblehead!)
  const targetH = cfg.female ? 54 : 58;
  const baseAspect = sprites.head ? (sprites.head.width / Math.max(1, sprites.head.height)) : (img.width / Math.max(1, img.height));
  const dw = targetH * baseAspect;
  const dh = targetH;
  const talkStretch = 1 + lo * 0.030;
  const talkBob = lo * 1.4;

  ctx.save();
  ctx.rotate((pose.headTilt || 0) + Math.sin(t * 9) * lo * 0.035);
  ctx.scale(1 / Math.sqrt(talkStretch), talkStretch);
  ctx.drawImage(img, -dw * 0.50, -dh * 0.58 + talkBob, dw, dh);

  // Subtle dark dramatic anime brow shadow when angry/cold/pain
  if (em === 'angry' || em === 'cold') {
    const bg = ctx.createLinearGradient(0, -dh * 0.45, 0, -dh * 0.02);
    bg.addColorStop(0, 'rgba(6, 10, 22, 0.36)');
    bg.addColorStop(1, 'rgba(6, 10, 22, 0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.ellipse(0, -dh * 0.22, dw * 0.34, dh * 0.24, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Glowing eye aura when em === 'glow'
  if (em === 'glow') {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const eg = ctx.createRadialGradient(dw * 0.14, -dh * 0.02, 2, dw * 0.14, -dh * 0.02, 24);
    eg.addColorStop(0, cfg.glowEye || 'rgba(56, 224, 255, 0.85)');
    eg.addColorStop(1, 'rgba(56, 224, 255, 0)');
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(dw * 0.14, -dh * 0.02, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Anime sweat drop (shock / pain) or pulsing anger vein
  if (em === 'shock' || em === 'pain') {
    const dy = (t * 18) % 9;
    ctx.fillStyle = '#7dd3fc';
    ctx.strokeStyle = '#0369a1';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-dw * 0.36, -dh * 0.24 + dy);
    ctx.quadraticCurveTo(-dw * 0.43, -dh * 0.10 + dy, -dw * 0.36, -dh * 0.06 + dy);
    ctx.quadraticCurveTo(-dw * 0.29, -dh * 0.10 + dy, -dw * 0.36, -dh * 0.24 + dy);
    ctx.fill();
    ctx.stroke();
  } else if (em === 'angry') {
    const p = 0.85 + 0.25 * Math.sin(t * 22);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2.4;
    ctx.save();
    ctx.translate(-dw * 0.32, -dh * 0.28);
    ctx.scale(p, p);
    ctx.beginPath();
    ctx.moveTo(-5, -1); ctx.lineTo(-1, -1); ctx.lineTo(-1, -5);
    ctx.moveTo(5, -1); ctx.lineTo(1, -1); ctx.lineTo(1, -5);
    ctx.moveTo(-5, 2); ctx.lineTo(-1, 2); ctx.lineTo(-1, 6);
    ctx.moveTo(5, 2); ctx.lineTo(1, 2); ctx.lineTo(1, 6);
    ctx.stroke();
    ctx.restore();
  }

  // Visible freezing breath vapor in outdoor snow scenes
  if (cfg.coldBreath !== false && !cfg.isHolo) {
    const bp = (t * 0.55 + (pose.seed || 0) * 0.3) % 1;
    if (bp < 0.55) {
      const k = bp / 0.55;
      ctx.fillStyle = `rgba(224, 242, 254, ${(1 - k) * 0.36})`;
      ctx.beginPath();
      ctx.arc(dw * 0.34 + k * 28, dh * 0.20 - k * 10, 5 + k * 13, 0, Math.PI * 2);
      ctx.arc(dw * 0.44 + k * 36, dh * 0.16 - k * 14, 4 + k * 9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** AUTHENTIC CHINESE HOẠT HÌNH GẤU / CÁT ĐIÊU 2D HEAD (Round White Panda-Bear Head + Character Hair/Ears + 10 Hyper-Expressive Meme/Drama Faces + 30Hz Lip-Sync + Comic Emotes!). */
function drawCatDieuBearHead(ctx, cfg, pose, t, lipOpen, blink) {
  const em = String(pose.emotion || 'normal').toLowerCase();
  const isFem = Boolean(cfg.female);
  const isHolo = Boolean(cfg.isHolo);
  const lo = clamp(lipOpen || 0, 0, 1);
  const earCol = isHolo ? '#d97706' : (cfg.hair || '#1e293b');
  const faceFill = isHolo ? '#fff4d6' : '#f8fafc';
  const faceShade = isHolo ? '#fed7aa' : '#e2e8f0';
  const talkStretch = 1 + lo * 0.045;
  const talkBob = lo * 1.8;

  ctx.save();
  ctx.rotate((pose.headTilt || 0) + Math.sin(t * 9.5) * lo * 0.045);
  ctx.scale(1 / Math.sqrt(talkStretch), talkStretch);
  ctx.translate(0, talkBob);

  // 1. Iconic Round Panda/Bear Ears (crisp thick cartoon ink!)
  ctx.fillStyle = earCol;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  for (const [ex, ey] of [[-26, -26], [20, -28]]) {
    ctx.beginPath();
    ctx.arc(ex, ey, 11.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isFem ? '#f9a8d4' : (isHolo ? '#fef08a' : '#475569');
    ctx.beginPath();
    ctx.arc(ex, ey, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = earCol;
  }

  // 2. Round Clean White Cát Điêu Bear Head + 2-Tone Cel Shading!
  ctx.fillStyle = faceFill;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.ellipse(0, 0, 39, 34, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, 39, 34, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = faceShade;
  ctx.beginPath(); ctx.ellipse(-18, 12, 34, 30, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = faceFill;
  ctx.beginPath(); ctx.ellipse(-8, 4, 33, 28, 0, 0, Math.PI * 2); ctx.fill();

  if (em === 'shock' || em === 'pain' || em === 'cold') {
    const pg = ctx.createLinearGradient(0, -34, 0, -2);
    pg.addColorStop(0, em === 'shock' ? 'rgba(30, 58, 138, 0.58)' : 'rgba(56, 189, 248, 0.32)');
    pg.addColorStop(1, 'rgba(30, 58, 138, 0)');
    ctx.fillStyle = pg;
    ctx.fillRect(-42, -36, 84, 36);
    if (em === 'shock') {
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.55)';
      ctx.lineWidth = 1.6;
      for (let gx = -26; gx <= 26; gx += 7) {
        ctx.beginPath(); ctx.moveTo(gx, -34); ctx.lineTo(gx, -14 + Math.abs(gx) * 0.25); ctx.stroke();
      }
    }
  } else if (em === 'glow') {
    const gg = ctx.createLinearGradient(0, -34, 0, 4);
    gg.addColorStop(0, 'rgba(6, 12, 26, 0.86)');
    gg.addColorStop(0.75, 'rgba(6, 12, 26, 0.55)');
    gg.addColorStop(1, 'rgba(6, 12, 26, 0)');
    ctx.fillStyle = gg;
    ctx.fillRect(-42, -36, 84, 42);
  }
  ctx.fillStyle = (em === 'cold' || em === 'pain') ? 'rgba(125, 211, 252, 0.52)' : (isFem ? 'rgba(251, 113, 133, 0.38)' : 'rgba(248, 113, 113, 0.22)');
  ctx.beginPath(); ctx.ellipse(-10, 12, 7.5, 4.2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(24, 12, 7.5, 4.2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.ellipse(0, 0, 39, 34, 0, 0, Math.PI * 2);
  ctx.stroke();

  // 3. Signature Character Bangs / Hair Tuft
  const sway = Math.sin(t * 7.5) * 2.5;
  ctx.fillStyle = earCol;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  if (isFem) {
    ctx.moveTo(-34, -12);
    ctx.quadraticCurveTo(-28, -38, 4, -36);
    ctx.quadraticCurveTo(30, -34, 34, -10);
    ctx.lineTo(22, -16); ctx.lineTo(14 + sway * 0.3, -8); ctx.lineTo(4, -18);
    ctx.lineTo(-10 + sway * 0.2, -10); ctx.lineTo(-22, -16);
    ctx.closePath();
  } else {
    ctx.moveTo(-28, -22);
    ctx.quadraticCurveTo(-10, -42, 16, -35);
    ctx.lineTo(28 + sway * 0.4, -18); ctx.lineTo(15, -22);
    ctx.lineTo(18 + sway * 0.3, -11); ctx.lineTo(5, -22);
    ctx.lineTo(-2 + sway * 0.2, -12); ctx.lineTo(-12, -23); ctx.lineTo(-22, -15);
    ctx.closePath();
  }
  ctx.fill();
  ctx.stroke();

  // 4. HYPER-EXPRESSIVE CÁT ĐIÊU EYES
  const isClosed = (blink > 0.45 && em !== 'shock' && em !== 'angry' && em !== 'glow');
  const eL = -2, eR = 20, eY = -2;
  if (em === 'pain' || em === 'cold') {
    ctx.strokeStyle = INK; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(eL - 7, eY - 5); ctx.lineTo(eL + 3, eY); ctx.lineTo(eL - 7, eY + 5);
    ctx.moveTo(eR + 7, eY - 5); ctx.lineTo(eR - 3, eY); ctx.lineTo(eR + 7, eY + 5);
    ctx.stroke();
  } else if (isClosed) {
    ctx.strokeStyle = INK; ctx.lineWidth = 3.0; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(eL - 7, eY); ctx.quadraticCurveTo(eL, eY + 4, eL + 7, eY);
    ctx.moveTo(eR - 7, eY); ctx.quadraticCurveTo(eR, eY + 4, eR + 7, eY);
    ctx.stroke();
  } else if (em === 'shock') {
    const sh = Math.sin(t * 42) * 1.4;
    for (const ex of [eL, eR]) {
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.arc(ex, eY, 9.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(ex + 1 + sh, eY + sh * 0.6, 2.8, 0, Math.PI * 2); ctx.fill();
    }
  } else if (em === 'glow') {
    const glowCol = cfg.glowEye || '#38bdf8';
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const ex of [eL, eR]) {
      const eg = ctx.createRadialGradient(ex, eY, 1, ex, eY, 22);
      eg.addColorStop(0, glowCol); eg.addColorStop(1, 'rgba(56,189,248,0)');
      ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(ex, eY, 22, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    for (const ex of [eL, eR]) {
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = glowCol; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(ex, eY, 8, 4.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  } else if (em === 'smirk') {
    for (const ex of [eL, eR]) {
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(ex, eY + 1, 7.2, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(ex + 2.2, eY + 3.2, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(ex - 8, eY + 0.5); ctx.lineTo(ex + 8, eY + 0.5); ctx.stroke();
    }
  } else {
    const eyeH = em === 'angry' ? 6.4 : 8.2;
    for (const ex of [eL, eR]) {
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.ellipse(ex, eY, 7.4, eyeH, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = em === 'angry' ? '#dc2626' : (isHolo ? '#f59e0b' : '#0f172a');
      ctx.beginPath(); ctx.arc(ex + 1.8, eY + 0.5, em === 'angry' ? 4.2 : 4.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ex + 3.4, eY - 2.2, 2.0, 0, Math.PI * 2); ctx.fill();
    }
  }

  if (em !== 'pain' && em !== 'cold') {
    ctx.strokeStyle = INK; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
    const tilt = em === 'angry' ? 5.5 : (em === 'sad' ? -4.0 : (em === 'shock' ? -4.5 : (em === 'smirk' ? 2.5 : 1.0)));
    const by = em === 'shock' ? -15 : -12;
    ctx.beginPath();
    ctx.moveTo(eL - 8, by - tilt * 0.6); ctx.lineTo(eL + 7, by + tilt * 0.7);
    ctx.moveTo(eR - 7, by + tilt * 0.7); ctx.lineTo(eR + 8, by - tilt * 0.6);
    ctx.stroke();
  }

  ctx.fillStyle = '#0f172a';
  ctx.beginPath(); ctx.ellipse(9, 6.5, 4.2, 2.8, 0, 0, Math.PI * 2); ctx.fill();

  // 5. EXPRESSIVE 30Hz LIP-SYNC CARTOON MOUTH
  ctx.save();
  ctx.translate(9, 16);
  if (em === 'angry' && lo < 0.22) {
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.roundRect(-10, -4, 20, 8.5, 3); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.moveTo(-3, -4); ctx.lineTo(-3, 4.5); ctx.moveTo(4, -4); ctx.lineTo(4, 4.5); ctx.stroke();
  } else if (em === 'smirk' && lo < 0.22) {
    ctx.strokeStyle = INK; ctx.lineWidth = 2.8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-8, 1); ctx.quadraticCurveTo(2, 5, 11, -3); ctx.stroke();
  } else if (lo < 0.10 && em !== 'shock') {
    ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath();
    if (em === 'pain' || em === 'cold' || em === 'sad') {
      ctx.moveTo(-7, 3); ctx.quadraticCurveTo(0, -3, 7, 3);
    } else {
      ctx.moveTo(-7, 0); ctx.quadraticCurveTo(-3, 4, 0, 0); ctx.quadraticCurveTo(3, 4, 7, 0);
    }
    ctx.stroke();
  } else {
    const mw = 7.5 + lo * 6.5;
    const mh = em === 'shock' ? Math.max(9.5, lo * 13) : Math.max(4.5, lo * 12.5);
    ctx.fillStyle = '#7f1d1d'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(0, 1, mw, mh, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fb7185';
    ctx.beginPath(); ctx.ellipse(0, mh * 0.45, mw * 0.58, Math.max(2.2, mh * 0.36), 0, 0, Math.PI * 2); ctx.fill();
    if (mh > 7.5) {
      ctx.fillStyle = '#ffffff'; ctx.fillRect(-mw * 0.65, -mh + 1.5, mw * 1.3, 3.2);
    }
  }
  ctx.restore();

  if (cfg.glasses) {
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(eL, eY, 10.5, 0, Math.PI * 2); ctx.moveTo(eL + 10.5, eY); ctx.lineTo(eR - 10.5, eY); ctx.arc(eR, eY, 10.5, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 6. SIGNATURE CHINESE CÁT ĐIÊU FLOATING COMIC EMOTES (!, 💢, 💧)
  if (em === 'shock') {
    const pop = 0.9 + 0.16 * Math.sin(t * 24);
    ctx.save(); ctx.translate(-44, -28); ctx.scale(pop, pop);
    ctx.fillStyle = '#ef4444'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.0;
    ctx.beginPath(); ctx.roundRect(-5, -24, 10, 22, 4); ctx.stroke(); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 6, 5.2, 0, Math.PI * 2); ctx.stroke(); ctx.fill();
    ctx.restore();
    const dy = (t * 24) % 10;
    ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = INK; ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(36, -18 + dy); ctx.quadraticCurveTo(43, -4 + dy, 36, 0 + dy); ctx.quadraticCurveTo(29, -4 + dy, 36, -18 + dy);
    ctx.fill(); ctx.stroke();
  } else if (em === 'angry') {
    const p = 0.88 + 0.22 * Math.sin(t * 24);
    ctx.save(); ctx.translate(-34, -26); ctx.scale(p, p);
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-7, -2); ctx.lineTo(-2, -2); ctx.lineTo(-2, -7);
    ctx.moveTo(7, -2); ctx.lineTo(2, -2); ctx.lineTo(2, -7);
    ctx.moveTo(-7, 2); ctx.lineTo(-2, 2); ctx.lineTo(-2, 7);
    ctx.moveTo(7, 2); ctx.lineTo(2, 2); ctx.lineTo(2, 7);
    ctx.stroke(); ctx.restore();
  } else if (em === 'pain' || em === 'cold') {
    const dy = (t * 20) % 9;
    ctx.fillStyle = '#7dd3fc'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-34, -14 + dy); ctx.quadraticCurveTo(-40, -2 + dy, -34, 2 + dy); ctx.quadraticCurveTo(-28, -2 + dy, -34, -14 + dy);
    ctx.fill(); ctx.stroke();
  }

  if (cfg.coldBreath !== false && !isHolo) {
    const bp = (t * 0.65 + (pose.seed || 0) * 0.3) % 1;
    if (bp < 0.55) {
      const k = bp / 0.55;
      ctx.fillStyle = `rgba(224, 242, 254, ${(1 - k) * 0.55})`;
      ctx.beginPath();
      ctx.arc(34 + k * 28, 14 - k * 12, 6 + k * 13, 0, Math.PI * 2);
      ctx.arc(44 + k * 36, 10 - k * 16, 4.5 + k * 9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** 100% UNIFIED CHINESE CÁT ĐIÊU / GẤU 2D CARTOON HUMAN RIG (Zero AI-Photo Mismatch, Zero Double-Arm Glitches, Crisp Thick-Ink Cel Shading!). */
function drawHumanRig(ctx, cfg, x, y, facing, pose, t, lipOpen, blink, sprites) {
  const sc = (cfg.scale || 1.24) * 1.04;
  const coat = cfg.coat || '#2b4c65';
  const pants = cfg.pants || '#1e293b';
  const accent = cfg.accent || '#ff7a1a';
  const fur = cfg.fur || '#e2e8f0';

  const sq = pose.squashAmt || 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale((facing >= 0 ? 1 : -1) * sc * (1 + sq * 0.11), sc * (1 - sq * 0.09));

  ctx.fillStyle = 'rgba(6, 12, 24, 0.44)';
  ctx.beginPath(); ctx.ellipse(0, 4, 42, 10.5, 0, 0, Math.PI * 2); ctx.fill();

  const bodyRot = pose.bodyRot || 0;
  const rollSpin = pose.rollSpin || 0;
  const hipX = pose.hipX || 0;
  const hipY = (pose.hipY !== undefined ? (pose.hipY * 0.86) : -94);
  const torsoLen = 72;
  if (rollSpin) {
    ctx.translate(hipX, hipY - 22); ctx.rotate(rollSpin); ctx.translate(-hipX, -(hipY - 22));
  }
  const cosB = Math.cos(bodyRot), sinB = Math.sin(bodyRot);
  const toWorld = (lx, ly) => ({
    x: hipX + lx * cosB - ly * sinB,
    y: hipY + lx * sinB + ly * cosB,
  });
  const shF = toWorld(cfg.female ? -12 : -15, -torsoLen + 20);
  const shB = toWorld(cfg.female ? 12 : 14, -torsoLen + 20);
  const isBareArms = Boolean(cfg.isHolo);
  const armColor = isBareArms ? '#fde68a' : coat;
  const armW0 = cfg.female ? 8.5 : 11.0;
  const armW1 = cfg.female ? 7.2 : 9.2;
  const armW2 = cfg.female ? 6.2 : 7.8;
  const bareHandSkin = isBareArms ? '#fef08a' : (cfg.female ? '#f8fafc' : null);

  if (cfg.cape) {
    const wf = Math.sin(t * 9.5) * 14 + Math.cos(t * 6.2) * 7;
    ctx.fillStyle = shadeHex(coat, 0.70); ctx.strokeStyle = INK; ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(shF.x - 4, shF.y - 2);
    ctx.quadraticCurveTo(hipX - 42 + wf * 0.5, hipY - 10, hipX - 68 + wf, hipY + 62);
    ctx.lineTo(hipX - 20 + wf * 0.6, hipY + 70);
    ctx.quadraticCurveTo(hipX - 8, hipY + 14, shB.x, shB.y);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  const fLX = pose.footLX !== undefined ? pose.footLX * 0.88 : -16;
  const fLY = pose.footLY !== undefined ? pose.footLY : 0;
  const fRX = pose.footRX !== undefined ? pose.footRX * 0.88 : 18;
  const fRY = pose.footRY !== undefined ? pose.footRY : 0;
  const bootAngle = (leg, fx, fy) => {
    if (fy > -8 && fx > hipX - 38) return 0;
    return clamp((leg.ang2 - Math.PI / 2) * 0.55, -0.75, 0.95);
  };

  const legB = solveIK2(hipX - 6, hipY + 2, fLX, fLY - 10, 46, 46, -1);
  drawSeamlessLimb2Bone(ctx, hipX - 6, hipY + 2, legB.jx, legB.jy, legB.ex, legB.ey, 13, 10.5, 8.8, shadeHex(pants, 0.78), { cuff: true });
  drawAnimeBoot(ctx, legB.ex, legB.ey, 0.80, bootAngle(legB, fLX, fLY));

  const rawHBX = pose.handBX !== undefined ? pose.handBX * 0.86 : (shB.x + 18);
  const rawHBY = pose.handBY !== undefined ? pose.handBY * 0.86 : (shB.y + 44);
  const minBX = pose.allowBackSwing ? (shB.x - 22) : (shB.x - 2);
  const hBX = Math.max(minBX, rawHBX);
  const hBY = clamp(rawHBY, shB.y - 52, shB.y + 62);
  const armB = solveIK2(shB.x, shB.y, hBX, hBY, 35, 33, 1);
  drawSeamlessLimb2Bone(ctx, shB.x, shB.y, armB.jx, armB.jy, armB.ex, armB.ey, armW0 * 0.92, armW1 * 0.92, armW2 * 0.92, shadeHex(armColor, 0.78), { isSkin: isBareArms, cuff: !isBareArms });
  if (pose.propBack) drawProp(ctx, pose.propBack, armB.ex, armB.ey, armB.ang2 + 1.3, t, pose.swingVel);
  drawAnimeHand(ctx, armB.ex, armB.ey, armB.ang2, Boolean(pose.propBack), 0.80, bareHandSkin);

  const legF = solveIK2(hipX + 7, hipY + 2, fRX, fRY - 10, 46, 46, -1);
  drawSeamlessLimb2Bone(ctx, hipX + 7, hipY + 2, legF.jx, legF.jy, legF.ex, legF.ey, 13.5, 11, 9.0, pants, { cuff: true });
  drawAnimeBoot(ctx, legF.ex, legF.ey, 1.0, bootAngle(legF, fRX, fRY));

  // 100% UNIFIED CLEAN VECTOR CARTOON PARKA / DRESS TORSO!
  ctx.save();
  ctx.translate(hipX, hipY);
  ctx.rotate(bodyRot);

  const grd = ctx.createLinearGradient(-26, -torsoLen, 26, 12);
  grd.addColorStop(0, shadeHex(coat, 0.78));
  grd.addColorStop(0.45, coat);
  grd.addColorStop(1, shadeHex(coat, 1.18));
  ctx.fillStyle = grd; ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
  ctx.beginPath();
  if (cfg.female) {
    ctx.moveTo(-20, -torsoLen + 4); ctx.quadraticCurveTo(0, -torsoLen - 2, 20, -torsoLen + 4);
    ctx.quadraticCurveTo(26, -24, 29, 14); ctx.quadraticCurveTo(0, 20, -29, 14); ctx.quadraticCurveTo(-26, -24, -20, -torsoLen + 4);
  } else {
    ctx.moveTo(-23, -torsoLen + 6); ctx.quadraticCurveTo(0, -torsoLen - 2, 24, -torsoLen + 6);
    ctx.quadraticCurveTo(30, -32, 25, 12); ctx.quadraticCurveTo(0, 18, -25, 12); ctx.quadraticCurveTo(-30, -32, -23, -torsoLen + 6);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();

  ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(4, -torsoLen + 8); ctx.lineTo(4, 14); ctx.stroke();
  ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.roundRect(-25, -8, 50, 10, 3); ctx.fill(); ctx.stroke();
  ctx.fillStyle = accent; ctx.beginPath(); ctx.roundRect(-1, -7, 11, 8, 2); ctx.fill(); ctx.stroke();

  if (cfg.furCollar !== false) {
    ctx.fillStyle = fur; ctx.strokeStyle = INK; ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.ellipse(0, -torsoLen + 6, 28, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  if (cfg.chestCore && !cfg.isHolo) {
    const lp = 0.85 + 0.15 * Math.sin(t * 11);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const rg = ctx.createRadialGradient(8, -torsoLen + 32, 3, 8, -torsoLen + 32, 46 * lp);
    rg.addColorStop(0, 'rgba(255, 220, 120, 0.90)'); rg.addColorStop(0.45, 'rgba(255, 122, 26, 0.42)'); rg.addColorStop(1, 'rgba(255, 122, 26, 0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(8, -torsoLen + 32, 46 * lp, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#334155'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(8, -torsoLen + 32, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fb923c'; ctx.beginPath(); ctx.arc(8, -torsoLen + 32, 8.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fef9c3'; ctx.beginPath(); ctx.arc(8, -torsoLen + 32, 4.5, 0, Math.PI * 2); ctx.fill();
  }

  if (pose.woundGlow > 0) {
    const wg = clamp(pose.woundGlow, 0, 1);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(74, 222, 128, ${0.95 * wg})`; ctx.lineWidth = 4.0;
    ctx.beginPath();
    ctx.moveTo(-14, -torsoLen + 14); ctx.lineTo(-4, -torsoLen + 26); ctx.lineTo(-12, -torsoLen + 38);
    ctx.moveTo(-4, -torsoLen + 26); ctx.lineTo(8, -torsoLen + 20);
    ctx.stroke(); ctx.restore();
  }

  ctx.save();
  ctx.translate(2, -torsoLen - 28);
  drawCatDieuBearHead(ctx, cfg, pose, t, lipOpen, blink);
  ctx.restore();
  ctx.restore();

  const rawHFX = pose.handFX !== undefined ? (pose.handFX * 0.86 + (pose.prop ? 16 : 0)) : (shF.x + 18);
  const rawHFY = pose.handFY !== undefined ? pose.handFY * 0.86 : (shF.y + 44);
  const minFX = pose.allowBackSwing ? (shF.x - 28) : (shF.x - 8);
  const hFX = Math.max(minFX, rawHFX);
  const hFY = clamp(rawHFY, shF.y - 46, shF.y + 64);
  const armF = solveIK2(shF.x, shF.y, hFX, hFY, 35, 33, 1);
  drawSeamlessLimb2Bone(ctx, shF.x, shF.y, armF.jx, armF.jy, armF.ex, armF.ey, armW0, armW1, armW2, armColor, { isSkin: isBareArms, rimColor: isBareArms ? null : accent, cuff: !isBareArms });
  if (pose.prop) drawProp(ctx, pose.prop, armF.ex, armF.ey, pose.propAng !== undefined ? (pose.propAng + 0.35) : (armF.ang2 + 1.35), t, pose.swingVel);
  drawAnimeHand(ctx, armF.ex, armF.ey, armF.ang2, Boolean(pose.prop), 1.0, bareHandSkin);

  if (pose.strideAmp > 25 && !cfg.isHolo) {
    for (let k = 0; k < 3; k++) {
      const kp = ((t * 4.5 + k * 0.33) % 1);
      ctx.fillStyle = `rgba(241, 245, 249, ${(1 - kp) * 0.65})`;
      ctx.strokeStyle = `rgba(15, 23, 42, ${(1 - kp) * 0.25})`; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(-26 - kp * 46, -5 - kp * 14, 6 + kp * 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }
  ctx.restore();
}

/** 100% UNIFIED THICK-INK CARTOON FROST WOLF RIG (Matches Cát Điêu / Gấu 2D Style + Bầy Sói 4–5 Con + Snapping Hinged Jaw & Glowing Cyan Ice Mane!). */
function drawWolfRig(ctx, cfg, x, y, facing, pose, t, lipOpen, blink, sprites) {
  const sc = (cfg.scale || 1.20) * (cfg.packScale || 1.0);
  const packBright = cfg.packBright || 1.0;
  const fur = shadeHex(cfg.coat || '#f1f8ff', packBright);
  const furDark = shadeHex(fur, 0.72);
  const ice = cfg.accent || '#38bdf8';
  const pitch = pose.bodyRot || 0;
  const cy = pose.hipY !== undefined ? pose.hipY : -96;
  const jawOpen = clamp(Math.max(pose.jawOpen || 0, (lipOpen || 0) * 0.90), 0, 1);
  const phase = pose.stridePhase || 0;
  const strideAmp = pose.strideAmp || 0;
  const sp = {}; // Unified Cát Điêu 2D cartoon vector style — NEVER clash realistic photos with cartoon characters!

  // Subtle elastic squash-and-stretch impulse on clause switches / impacts
  const sq = pose.squashAmt || 0;
  ctx.save();
  ctx.translate(x, y);
  if (cfg.packAlpha && cfg.packAlpha < 1.0) ctx.globalAlpha = cfg.packAlpha;
  ctx.scale((facing >= 0 ? 1 : -1) * sc * (1 + sq * 0.10), sc * (1 - sq * 0.08));

  // Ground shadow (scales down when wolf leaps into air!)
  const leapH = Math.max(0, -(pose.leapY || 0));
  const shScale = clamp(1 - leapH / 320, 0.45, 1.0);
  ctx.fillStyle = `rgba(6, 12, 24, ${0.44 * shScale})`;
  ctx.beginPath();
  ctx.ellipse(0, 6 + leapH, 94 * shScale, 15 * shScale, 0, 0, Math.PI * 2);
  ctx.fill();

  // PRO V19.3 PRIORITY #1: GOD-TIER AI-PAINTED FULL-BODY FROST WOLF (pose_run <-> pose_snarl + elastic gallop + Sakuga afterimages + frost breath!)
  if (sp.pose_run || sp.pose_snarl) {
    const roaring = (jawOpen > 0.34 || (lipOpen || 0) > 0.14 || leapH > 22 || (strideAmp > 32 && Math.sin(phase) > 0.25));
    const img = (roaring && sp.pose_snarl) ? sp.pose_snarl : (sp.pose_run || sp.pose_snarl);
    const gallop = strideAmp > 0 ? Math.sin(phase) : Math.sin(t * 2.8) * 0.22;
    const bounceY = strideAmp > 0 ? -Math.abs(Math.sin(phase)) * Math.min(26, strideAmp * 0.48) : Math.sin(t * 3.0) * 3;
    const stretchX = 1 + gallop * 0.08 + (jawOpen > 0.6 ? 0.05 : 0);
    const stretchY = 1 - gallop * 0.065 + (lipOpen || 0) * 0.032;
    const targetW = (roaring ? 322 : 296) * (cfg.packScale || 1.0);
    const dw = targetW;
    const dh = targetW * (img.height / Math.max(1, img.width));
    const packBright = cfg.packBright || 1.0;

    // Sakuga 2-ghost cyan speed afterimages when lunging/leaping!
    if (leapH > 18 || Math.abs(pose.vx || 0) > 90) {
      for (const [gx, ga] of [[-54, 0.22], [-28, 0.36]]) {
        ctx.save();
        ctx.globalAlpha = ga * (cfg.packAlpha || 1.0);
        ctx.translate(gx, bounceY + 6);
        ctx.rotate(pitch + gallop * 0.07);
        ctx.scale(stretchX, stretchY);
        ctx.drawImage(img, -dw * 0.50, -dh + 6, dw, dh);
        ctx.restore();
      }
    }

    ctx.save();
    if (cfg.packAlpha && cfg.packAlpha < 1.0) ctx.globalAlpha = cfg.packAlpha;
    if (packBright < 0.99) ctx.filter = `brightness(${packBright.toFixed(2)}) saturate(0.92)`;
    ctx.translate(0, bounceY);
    ctx.rotate(pitch + gallop * 0.08);
    ctx.scale(stretchX, stretchY);
    ctx.drawImage(img, -dw * 0.50, -dh + 6, dw, dh);
    ctx.filter = 'none';

    // Chilling frost-crystal mist drifting off back ice spikes + glowing cyan eye flare & icy breath!
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 4; k++) {
      const mp = ((t * 1.4 + k * 0.25) % 1);
      ctx.fillStyle = `rgba(125, 211, 252, ${(1 - mp) * 0.30 * packBright})`;
      ctx.beginPath();
      ctx.arc(-dw * 0.12 - mp * 55 + k * 18, -dh * 0.72 - mp * 22, 8 + mp * 14, 0, Math.PI * 2);
      ctx.fill();
    }
    if (roaring || packBright < 0.95) {
      const eg = ctx.createRadialGradient(dw * 0.37, -dh * 0.64, 2, dw * 0.37, -dh * 0.64, roaring ? 34 : 22);
      eg.addColorStop(0, 'rgba(103, 232, 249, 0.92)');
      eg.addColorStop(1, 'rgba(6, 182, 212, 0)');
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.arc(dw * 0.37, -dh * 0.64, roaring ? 34 : 22, 0, Math.PI * 2);
      ctx.fill();
    }
    if (roaring) {
      const bp = (t * 1.8) % 1;
      ctx.fillStyle = `rgba(186, 230, 253, ${(1 - bp) * 0.56})`;
      ctx.beginPath();
      ctx.arc(dw * 0.48 + bp * 68, -dh * 0.44 - bp * 18, 11 + bp * 24, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.restore();

    // Kicked-up snow dust under wolf paws when prowling/running!
    if (strideAmp > 14 && leapH < 25) {
      for (let k = 0; k < 3; k++) {
        const spk = ((t * 4.2 + k * 0.33) % 1);
        ctx.fillStyle = `rgba(226, 244, 255, ${(1 - spk) * 0.50})`;
        ctx.beginPath();
        ctx.arc(-52 - spk * 64, -4 - spk * 16, 7 + spk * 14, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
    return;
  }

  // Fallback 10-bone anatomical rig only if pose_run/pose_snarl sprites are missing
  if (sp.wolf_head) {
    const roaring = (jawOpen > 0.34 || (lipOpen || 0) > 0.16);
    const wHead = (roaring && sp.wolf_head_roar) ? sp.wolf_head_roar : sp.wolf_head;
    const gallop = strideAmp > 0 ? Math.sin(phase) : Math.sin(t * 2.6) * 0.22;
    const bounceY = strideAmp > 0 ? -Math.abs(Math.sin(phase)) * Math.min(20, strideAmp * 0.38) : Math.sin(t * 3.0) * 2.5;
    const bodyPitch = pitch + gallop * 0.09;

    const drawPredatorLeg2Bone = (hx, hy, ph, isFront, darkMul) => {
      const swing = Math.sin(ph) * Math.max(14, strideAmp);
      const lift = Math.max(0, -Math.cos(ph)) * Math.max(12, strideAmp) * 0.56;
      const pawX = hx + (isFront ? 6 : -14) + swing * (isFront ? 1.12 : 1.0) + (leapH > 20 ? (isFront ? 58 : -54) : 0);
      const pawY = (-cy) - 6 - lift - (leapH > 20 ? 18 : 0);
      // REAL anatomical bend: front elbow bends backward (+1), hind hock bends backward smoothly for clean predator stride!
      const ik = solveIK2(hx, hy, pawX, pawY, isFront ? 52 : 58, isFront ? 52 : 52, isFront ? 1 : -1);
      const c = shadeHex(fur, darkMul);
      drawSeamlessLimb2Bone(ctx, hx, hy, ik.jx, ik.jy, ik.ex, ik.ey, isFront ? 15.5 : 19, 10.5, 7.2, c, { isFur: true });
      // Clawed icy wolf paw
      ctx.fillStyle = shadeHex(c, 0.80);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(ik.ex + 7, ik.ey + 2, 14, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Glowing cyan claws!
      ctx.fillStyle = '#38bdf8';
      for (const cx of [14, 18, 21]) {
        ctx.beginPath(); ctx.moveTo(ik.ex + cx - 2, ik.ey); ctx.lineTo(ik.ex + cx + 5, ik.ey + 5); ctx.lineTo(ik.ex + cx - 1, ik.ey + 5); ctx.closePath(); ctx.fill();
      }
    };

    ctx.save();
    ctx.translate(0, cy + bounceY);
    ctx.rotate(bodyPitch);

    // 1. Far legs (true 2-bone IK bending knees/hocks!)
    drawPredatorLeg2Bone(-68, 2, phase + 2.7, false, 0.68);
    drawPredatorLeg2Bone(52, 8, phase + 0.5, true, 0.72);

    // 2. Whipping articulated fluffy wolf tail!
    if (sp.wolf_tail) {
      const tw = Math.sin(t * 8.0 + phase) * 0.24;
      ctx.save();
      ctx.translate(-78, -14);
      ctx.rotate(tw);
      const th = 68, twW = th * (sp.wolf_tail.width / Math.max(1, sp.wolf_tail.height));
      ctx.drawImage(sp.wolf_tail, -twW + 12, -th * 0.56, twW, th);
      ctx.restore();
    }

    // 3. SLEEK ARCHED MUSCULAR PREDATOR BODY (deep chest + narrow tucked waist + jagged fur ruff — NOT a chubby oval!)
    const bg = ctx.createLinearGradient(0, -44, 0, 34);
    bg.addColorStop(0, '#f1f8ff');
    bg.addColorStop(0.55, '#dbeafe');
    bg.addColorStop(0.58, '#94a3b8');
    bg.addColorStop(1, '#64748b');
    ctx.fillStyle = bg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(-84, -14);
    ctx.quadraticCurveTo(-40, -34, 6, -34);     // sleek back arch
    ctx.quadraticCurveTo(56, -44, 86, -24);     // broad muscular shoulder hump
    ctx.quadraticCurveTo(96, 6, 62, 26);        // deep predator ribcage
    ctx.quadraticCurveTo(18, 28, -22, 10);      // lean tucked wolf waist!
    ctx.quadraticCurveTo(-56, 18, -82, 4);      // powerful hind haunch
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Jagged translucent cyan crystal ice spikes along arched spine!
    ctx.fillStyle = '#38bdf8';
    ctx.strokeStyle = '#0c4a6e';
    ctx.lineWidth = 2.2;
    for (const [sx, sy, sh, rot] of [[-54, -22, 28, -0.52], [-22, -30, 40, -0.32], [12, -34, 48, -0.15], [44, -36, 38, 0.12]]) {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(rot);
      ctx.beginPath(); ctx.moveTo(-10, 6); ctx.lineTo(0, -sh); ctx.lineTo(10, 6); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(0, -sh + 5); ctx.lineTo(-2, 2); ctx.stroke();
      ctx.restore();
    }

    // 4. Near legs (foreground true 2-bone IK bending!)
    drawPredatorLeg2Bone(-56, 6, phase + 3.2, false, 0.96);
    drawPredatorLeg2Bone(62, 12, phase, true, 1.0);

    // 5. Fierce AI-painted wolf head snapping closed <-> roaring + icy frost breath!
    ctx.save();
    ctx.translate(82, -26);
    ctx.rotate((pose.headTilt || 0) + (roaring ? -0.12 : 0) + Math.sin(t * 9) * (lipOpen || 0) * 0.06);
    const hh = 116, hw = hh * (sp.wolf_head.width / Math.max(1, sp.wolf_head.height));
    ctx.drawImage(wHead, -hw * 0.44, -hh * 0.56, hw, hh);
    if (roaring) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const bp = (t * 1.8) % 1;
      ctx.fillStyle = `rgba(186, 230, 253, ${(1 - bp) * 0.58})`;
      ctx.beginPath();
      ctx.arc(hw * 0.56 + bp * 64, 6 - bp * 16, 10 + bp * 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    ctx.restore();

    if (strideAmp > 14 && leapH < 25) {
      for (let k = 0; k < 3; k++) {
        const spk = ((t * 4.0 + k * 0.33) % 1);
        ctx.fillStyle = `rgba(226, 244, 255, ${(1 - spk) * 0.50})`;
        ctx.beginPath();
        ctx.arc(-55 - spk * 58, -4 - spk * 16, 7 + spk * 14, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
    return;
  }

  // Pure procedural fallback if NO wolf sprites exist at all

  const drawWolfLeg = (hipX, hipY, ph, isFront, darkMul) => {
    const swing = Math.sin(ph) * Math.max(14, strideAmp);
    const lift = Math.max(0, -Math.cos(ph)) * Math.max(12, strideAmp) * 0.56;
    const tx = hipX + (isFront ? 6 : -12) + swing * (isFront ? 1.1 : 1.0) + (leapH > 20 ? (isFront ? 54 : -48) : 0);
    const ty = (-cy) - 6 - lift - (leapH > 20 ? 18 : 0);
    const ik = solveIK2(hipX, hipY, tx, ty, isFront ? 48 : 52, isFront ? 48 : 48, isFront ? 1 : -1);
    const c = shadeHex(fur, darkMul);
    drawSeamlessLimb2Bone(ctx, hipX, hipY, ik.jx, ik.jy, ik.ex, ik.ey, isFront ? 14.5 : 17.5, 10, 7.2, c, { isFur: true });
    // Clawed icy cartoon paw
    ctx.fillStyle = shadeHex(c, 0.85);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(ik.ex + 6, ik.ey + 2, 13, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#38bdf8';
    for (const cx of [13, 17, 20]) {
      ctx.beginPath(); ctx.moveTo(ik.ex + cx - 2, ik.ey); ctx.lineTo(ik.ex + cx + 5, ik.ey + 5); ctx.lineTo(ik.ex + cx - 1, ik.ey + 5); ctx.closePath(); ctx.fill();
    }
  };

  ctx.save();
  ctx.translate(0, cy);
  ctx.rotate(pitch);

  // Far legs (back depth)
  drawWolfLeg(-64, 18, phase + 2.6, false, 0.70);
  drawWolfLeg(52, 16, phase + 0.5, true, 0.72);

  // Fluffy whipping tail
  const tw = Math.sin(t * 7.5 + phase) * 18;
  ctx.fillStyle = furDark;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-78, -6);
  ctx.quadraticCurveTo(-125, -24 + tw, -148, -6 + tw * 1.4);
  ctx.quadraticCurveTo(-122, 16 + tw * 0.6, -74, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Muscular furry body
  const bg = ctx.createLinearGradient(0, -36, 0, 34);
  bg.addColorStop(0, fur);
  bg.addColorStop(0.62, fur);
  bg.addColorStop(0.65, furDark);
  bg.addColorStop(1, furDark);
  ctx.fillStyle = bg;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.0;
  ctx.beginPath();
  ctx.moveTo(-82, -10);
  ctx.quadraticCurveTo(-30, -40, 32, -38);
  ctx.quadraticCurveTo(78, -34, 86, -4);
  ctx.quadraticCurveTo(74, 30, 22, 28);
  ctx.quadraticCurveTo(-36, 26, -76, 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Translucent Jagged Cyan CRYSTAL ICE SPIKES along back spine!
  if (cfg.iceSpikes !== false) {
    ctx.fillStyle = ice;
    ctx.strokeStyle = '#0c4a6e';
    ctx.lineWidth = 2.2;
    for (const [sx, sy, sh, rot] of [[-52, -26, 32, -0.55], [-24, -34, 42, -0.35], [4, -36, 48, -0.18], [32, -34, 40, 0.08], [54, -26, 30, 0.28]]) {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.moveTo(-10, 8);
      ctx.lineTo(0, -sh);
      ctx.lineTo(10, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -sh + 5); ctx.lineTo(-2, 4);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Near legs (foreground) + soft fur shoulder blend patches so legs merge seamlessly into cartoon wolf body!
  drawWolfLeg(-54, 20, phase + 3.1, false, 0.96);
  drawWolfLeg(62, 18, phase, true, 1.0);
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.ellipse(-52, 12, 20, 14, -0.2, 0, Math.PI * 2);
  ctx.ellipse(58, 10, 19, 14, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Fierce Articulated Wolf Head + HINGED LOWER JAW!
  ctx.save();
  ctx.translate(82, -24);
  ctx.rotate(pose.headTilt || 0);

  // Hinged Lower Jaw (opens wide when snarling/biting/speaking!)
  ctx.save();
  ctx.translate(8, 12);
  ctx.rotate(jawOpen * 0.58);
  ctx.fillStyle = furDark;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-10, -4);
  ctx.lineTo(44, 2);
  ctx.lineTo(36, 15);
  ctx.lineTo(-8, 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Lower fangs
  ctx.fillStyle = '#ffffff';
  for (const fx of [18, 28, 37]) {
    ctx.beginPath();
    ctx.moveTo(fx - 3, 2); ctx.lineTo(fx, -8); ctx.lineTo(fx + 3, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // Inner dark mouth when jaw opens
  if (jawOpen > 0.08) {
    ctx.fillStyle = '#4c0519';
    ctx.beginPath();
    ctx.moveTo(6, 4);
    ctx.lineTo(46, 2);
    ctx.lineTo(38, 12 + jawOpen * 22);
    ctx.lineTo(4, 16);
    ctx.closePath();
    ctx.fill();
    // Icy cyan breath vapor exhaling from jaws!
    const bp = (t * 1.4) % 1;
    ctx.fillStyle = `rgba(186, 230, 253, ${(1 - bp) * 0.5})`;
    ctx.beginPath();
    ctx.arc(46 + bp * 42, 8 - bp * 12, 8 + bp * 18, 0, Math.PI * 2);
    ctx.fill();
  }

  // Pointed ears
  ctx.fillStyle = fur;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-16, -24); ctx.lineTo(-26, -54); ctx.lineTo(-2, -32);
  ctx.moveTo(-4, -26); ctx.lineTo(-8, -56); ctx.lineTo(12, -30);
  ctx.fill();
  ctx.stroke();

  // Upper snout & skull
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.moveTo(-26, -12);
  ctx.quadraticCurveTo(-18, -36, 12, -30);
  ctx.lineTo(54, -10);
  ctx.lineTo(52, 6);
  ctx.lineTo(10, 12);
  ctx.lineTo(-22, 16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Black wolf nose & razor upper fangs
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.ellipse(52, -6, 6, 4.5, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  for (const fx of [24, 34, 44]) {
    ctx.beginPath();
    ctx.moveTo(fx - 3.5, 5); ctx.lineTo(fx, 16); ctx.lineTo(fx + 3.5, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Blazing Glowing Cyan Alpha Eye!
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const eg = ctx.createRadialGradient(18, -14, 2, 18, -14, 28);
  eg.addColorStop(0, 'rgba(103, 232, 249, 0.95)');
  eg.addColorStop(0.5, 'rgba(6, 182, 212, 0.45)');
  eg.addColorStop(1, 'rgba(6, 182, 212, 0)');
  ctx.fillStyle = eg;
  ctx.beginPath();
  ctx.arc(18, -14, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#67e8f9';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(9, -15);
  ctx.lineTo(22, -19);
  ctx.lineTo(25, -11);
  ctx.lineTo(13, -10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore(); // head
  ctx.restore(); // torso
  ctx.restore();
}

/** 100% UNIFIED THICK-INK CARTOON BOILER ROBOT RIG (Matches Cát Điêu / Gấu 2D Style!). */
function drawRobotBoilerRig(ctx, cfg, x, y, facing, pose, t, lipOpen, sprites) {
  const sc = cfg.scale || 1.18;
  const steel = cfg.coat || '#64748b';
  const darkSteel = shadeHex(steel, 0.65);
  const rust = '#9a3412';
  const bob = Math.abs(Math.sin((pose.stridePhase || 0))) * -8 + Math.sin(t * 4) * 2;
  const sp = {}; // Unified Cát Điêu cartoon thick-ink mech!

  // Subtle elastic squash-and-stretch impulse on clause switches / impacts (FunnyAnimationAssitant DynamicEffectType!)
  const sq = pose.squashAmt || 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale((facing >= 0 ? 1 : -1) * sc * (1 + sq * 0.08), sc * (1 - sq * 0.07));

  // Heavy ground shadow
  ctx.fillStyle = 'rgba(4, 10, 20, 0.48)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 76, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  const stride = Math.sin(pose.stridePhase || 0) * (pose.strideAmp || 0);
  // Piston legs (AI-painted rusted mechanical legs OR procedural fallback!)
  for (const [lx, off, mul] of [[-28, -stride, 0.78], [28, stride, 1.0]]) {
    const fy = -Math.max(0, off * 0.4);
    if (sp.leg) {
      drawTexturedBone(ctx, sp.leg, lx, -76 + bob, lx + off * 0.5, -2 + fy, 42, mul, 10, 8);
    } else {
      drawTaperedLimb(ctx, lx, -68 + bob, lx + off * 0.5, -12 + fy, 18, 16, shadeHex(steel, mul));
      ctx.fillStyle = shadeHex(darkSteel, mul);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.roundRect(lx + off * 0.5 - 24, -18 + fy, 52, 22, 6);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Back clamp arm (AI-painted mechanical clamp arm!)
  const hBX = pose.handBX !== undefined ? pose.handBX : 82;
  const hBY = pose.handBY !== undefined ? pose.handBY : -98 + bob;
  const armB = solveIK2(48, -148 + bob, hBX, hBY, 54, 52, 1);
  if (sp.arm_claw) {
    drawTexturedBone(ctx, sp.arm_claw, 46, -148 + bob, armB.ex, armB.ey, 42, 0.80, 10, 18);
  } else {
    drawTaperedLimb(ctx, 48, -148 + bob, armB.jx, armB.jy, 16, 14, darkSteel);
    drawTaperedLimb(ctx, armB.jx, armB.jy, armB.ex, armB.ey, 14, 12, steel);
    const pinch = 0.25 + 0.25 * Math.sin(t * 6) + (pose.grabClose ? -0.2 : 0);
    ctx.save();
    ctx.translate(armB.ex, armB.ey);
    ctx.rotate(armB.ang2);
    ctx.fillStyle = '#475569';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.rotate(dir * (0.28 + pinch));
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(24, dir * 10); ctx.lineTo(34, 0); ctx.lineTo(18, dir * 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // Main Boiler Torso (AI Manhwa Cutout Sprite OR Procedural Riveted Boiler)
  ctx.save();
  ctx.translate(0, -125 + bob);
  ctx.rotate(pose.bodyRot || 0);

  // Steam puff from top chimney
  const spu = (t * 1.6) % 1;
  ctx.fillStyle = `rgba(226, 232, 240, ${(1 - spu) * 0.42})`;
  ctx.beginPath();
  ctx.arc(-6 - spu * 22, -98 - spu * 48, 8 + spu * 18, 0, Math.PI * 2);
  ctx.fill();

  const eyePulse = 0.85 + (lipOpen || 0) * 0.45 + 0.1 * Math.sin(t * 14);
  if (sp.body) {
    const bh = 186;
    const bw = bh * (sp.body.width / Math.max(1, sp.body.height));
    ctx.drawImage(sp.body, -bw * 0.50, -bh * 0.54, bw, bh);
    // Live flickering furnace glow over belly grate + volumetric yellow searchlight beam!
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const fg = ctx.createRadialGradient(bw * 0.22, bh * 0.16, 4, bw * 0.22, bh * 0.16, 48 + Math.sin(t * 22) * 8);
    fg.addColorStop(0, 'rgba(255, 220, 100, 0.55)');
    fg.addColorStop(0.5, 'rgba(255, 110, 20, 0.25)');
    fg.addColorStop(1, 'rgba(255, 80, 0, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.arc(bw * 0.22, bh * 0.16, 52, 0, Math.PI * 2); ctx.fill();

    const beam = ctx.createLinearGradient(bw * 0.24, -bh * 0.16, 280, 10);
    beam.addColorStop(0, `rgba(253, 224, 71, ${0.38 * eyePulse})`);
    beam.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(bw * 0.24, -bh * 0.24);
    ctx.lineTo(280, -135);
    ctx.lineTo(280, 48);
    ctx.lineTo(bw * 0.24, -bh * 0.06);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else {
    const tg = ctx.createLinearGradient(-64, 0, 64, 0);
    tg.addColorStop(0, darkSteel);
    tg.addColorStop(0.45, steel);
    tg.addColorStop(1, darkSteel);
    ctx.fillStyle = tg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(-62, -52, 124, 118, 22);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = rust;
    ctx.beginPath();
    ctx.ellipse(-36, -18, 16, 10, 0.3, 0, Math.PI * 2);
    ctx.ellipse(38, 28, 14, 9, -0.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#431407';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.0;
    ctx.beginPath(); ctx.roundRect(-34, -18, 68, 62, 10); ctx.fill(); ctx.stroke();
    const fp = 0.85 + 0.15 * Math.sin(t * 18);
    ctx.fillStyle = '#f97316';
    ctx.beginPath(); ctx.roundRect(-24, 6 - fp * 14, 48, 30 + fp * 10, 6); ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath(); ctx.roundRect(-14, 16 - fp * 8, 28, 18 + fp * 6, 4); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3.0;
    for (const gx of [-14, 0, 14]) { ctx.beginPath(); ctx.moveTo(gx, -18); ctx.lineTo(gx, 44); ctx.stroke(); }

    ctx.fillStyle = steel;
    ctx.beginPath(); ctx.arc(0, -52, 40, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const beam = ctx.createLinearGradient(18, -72, 270, -25);
    beam.addColorStop(0, `rgba(253, 224, 71, ${0.42 * eyePulse})`);
    beam.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(16, -84); ctx.lineTo(270, -145); ctx.lineTo(270, 40); ctx.lineTo(16, -60); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#1e293b'; ctx.strokeStyle = INK; ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.arc(10, -72, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.arc(10, -72, 11.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(14, -76, 4.0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  // Front forging hammer arm (AI-painted mechanical hammer arm!)
  const hFX = pose.handFX !== undefined ? pose.handFX : -64;
  const hFY = pose.handFY !== undefined ? pose.handFY : -80 + bob;
  const armF = solveIK2(-54, -145 + bob, hFX, hFY, 54, 52, 1);
  if (sp.arm_hammer) {
    drawTexturedBone(ctx, sp.arm_hammer, -52, -145 + bob, armF.ex, armF.ey, 44, 1.0, 10, 18);
  } else {
    drawTaperedLimb(ctx, -54, -145 + bob, armF.jx, armF.jy, 17, 14, steel);
    drawTaperedLimb(ctx, armF.jx, armF.jy, armF.ex, armF.ey, 14, 13, darkSteel);
    ctx.save();
    ctx.translate(armF.ex, armF.ey);
    ctx.rotate(armF.ang2);
    ctx.fillStyle = '#64748b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(-8, -22, 34, 44, 6);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

/** Floating Amber AI Hologram Woman Rig (MẸ - Lõi Nhiệt Mẫu) with 3D spinning data rings, AI sprites & lip-sync! */
function drawHologramRig(ctx, cfg, x, y, facing, pose, t, lipOpen, blink, sprites) {
  const floatY = Math.sin(t * 2.8) * 12;
  ctx.save();
  ctx.translate(x, y + floatY);
  ctx.globalAlpha = 0.90 + 0.06 * Math.sin(t * 19);

  // Ambient orange hologram aura
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const rg = ctx.createRadialGradient(0, -155, 14, 0, -155, 155);
  rg.addColorStop(0, 'rgba(255, 165, 45, 0.50)');
  rg.addColorStop(0.55, 'rgba(255, 110, 20, 0.22)');
  rg.addColorStop(1, 'rgba(255, 90, 0, 0)');
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.arc(0, -155, 155, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Back half of 2 tilted rotating hologram data rings (positioned around waist/lower torso so face stays 100% clear!)
  const drawRing = (ry, rx, tilt, speed, backHalf) => {
    ctx.save();
    ctx.translate(0, ry);
    ctx.rotate(tilt);
    ctx.strokeStyle = 'rgba(255, 196, 86, 0.85)';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, rx * 0.22, 0, backHalf ? Math.PI : 0, backHalf ? Math.PI * 2 : Math.PI);
    ctx.stroke();
    for (let k = 0; k < 6; k++) {
      const a = t * speed + k * (Math.PI / 3);
      const isBack = Math.sin(a) < 0;
      if (isBack !== backHalf) continue;
      const dx = Math.cos(a) * rx, dy = Math.sin(a) * rx * 0.22;
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(dx, dy, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };
  drawRing(-72, 94, 0.12, 1.8, true);
  drawRing(-126, 78, -0.15, -2.4, true);

  const holoCfg = {
    ...cfg,
    female: true,
    isHolo: true,
    skin: '#ffe0b5',
    hair: '#ff9526',
    eye: '#fde047',
    coat: cfg.coat || '#2a180d',
    pants: '#1c1008',
    accent: '#ffb03a',
    furCollar: false,
    chestCore: false,
    frostHair: false,
    coldBreath: false,
    cape: false,
    scale: cfg.scale || 1.18,
  };
  drawHumanRig(ctx, holoCfg, 0, 0, facing, { ...pose, emotion: pose.emotion || 'normal' }, t, lipOpen, blink, sprites);

  // Front half of spinning hologram data rings + subtle scanlines
  drawRing(-72, 94, 0.12, 1.8, false);
  drawRing(-126, 78, -0.15, -2.4, false);
  ctx.strokeStyle = 'rgba(255, 210, 120, 0.14)';
  ctx.lineWidth = 1.1;
  for (let sy = -280; sy < -10; sy += 9) {
    ctx.beginPath();
    ctx.moveTo(-62, sy + ((t * 28) % 9));
    ctx.lineTo(62, sy + ((t * 28) % 9));
    ctx.stroke();
  }
  ctx.restore();
}

/** Giant Articulated Rusted Steel Robot Hand smashing UP out of ice chasm to grab & drag Luc Han! */
function drawGiantRobotHand(ctx, x, y, riseProgress, clampAmount, t) {
  const p = clamp(riseProgress, 0, 1);
  const cl = clamp(clampAmount, 0, 1);
  ctx.save();
  ctx.translate(x, y + (1 - p) * 260);
  ctx.rotate(-0.18 + Math.sin(t * 9) * 0.03);

  // Orange furnace glow radiating from inside palm
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const rg = ctx.createRadialGradient(8, -110, 10, 8, -110, 115);
  rg.addColorStop(0, 'rgba(255, 165, 35, 0.85)');
  rg.addColorStop(0.5, 'rgba(255, 95, 10, 0.35)');
  rg.addColorStop(1, 'rgba(255, 95, 10, 0)');
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.arc(8, -110, 115, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Heavy steel wrist & forearm
  ctx.fillStyle = '#475569';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(-48, -60, 96, 260, 14);
  ctx.fill();
  ctx.stroke();
  // Wrist hydraulic piston & rust
  ctx.fillStyle = '#7c3f1d';
  ctx.fillRect(-44, -20, 32, 60);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(-52, -72, 104, 24);
  ctx.strokeRect(-52, -72, 104, 24);

  // Mechanical Palm
  ctx.fillStyle = '#52525b';
  ctx.beginPath();
  ctx.roundRect(-56, -152, 112, 86, 16);
  ctx.fill();
  ctx.stroke();

  // 4 Articulated Steel Fingers curling tightly as clampAmount increases!
  for (let i = 0; i < 4; i++) {
    const fx = -42 + i * 28;
    const baseRot = (-0.28 + i * 0.16) * (1 - cl * 0.55);
    const curl = cl * 0.85;
    ctx.save();
    ctx.translate(fx, -148);
    ctx.rotate(baseRot);
    drawTaperedLimb(ctx, 0, 0, 0, -48, 12, 10, '#64748b');
    ctx.translate(0, -48);
    ctx.rotate(curl * (i < 2 ? 0.9 : -0.9));
    drawTaperedLimb(ctx, 0, 0, 0, -38, 10, 7, '#475569');
    ctx.restore();
  }
  // Opposable Thumb closing inward!
  ctx.save();
  ctx.translate(54, -106);
  ctx.rotate(0.75 - cl * 0.95);
  drawTaperedLimb(ctx, 0, 0, 46, -24, 13, 9, '#64748b');
  ctx.restore();

  ctx.restore();
}

/** PRO V17: 100% Cohesive AI-Painted Full-Body Sprite Actor (ZERO vector sticks! Squash/stretch, anticipation, 2-frame sprint cycle, speed afterimages, rim light & snow dust!) */
function drawFullSpriteActor(ctx, cfg, x, y, facing, pose, t, u, lipOpen, blink, sp, hasWarmLight) {
  const act = String(pose.action || 'idle_shiver').toLowerCase();
  const rig = String(cfg.rig || 'human').toLowerCase();
  const em = String(pose.emotion || 'normal').toLowerCase();
  const sc = cfg.scale || 1.24;
  const dir = facing >= 0 ? 1 : -1;

  // Pick the exact AI-painted full-body pose sprite for this action & timing phase!
  let img = sp.idle || sp.run_1 || sp.attack;
  let sx = 1.0, sy = 1.0, rot = 0, offX = 0, offY = 0;
  let afterimages = 0;
  let snowDust = false;

  if (act === 'run' || act === 'sprint_escape' || act === 'walk') {
    const freq = act === 'sprint_escape' ? 11.0 : (act === 'run' ? 8.8 : 5.2);
    const ph = t * freq + (pose.seed || 0);
    const cycle = Math.floor(ph / Math.PI) % 2;
    if (act === 'walk') {
      img = (cycle === 0 && sp.run_1) ? sp.run_1 : (sp.idle || sp.run_1);
    } else {
      img = (cycle === 0 ? sp.run_1 : (sp.run_2 || sp.run_1)) || sp.idle;
      afterimages = act === 'sprint_escape' ? 2 : 1;
    }
    const bounce = Math.abs(Math.sin(ph));
    offY = -bounce * (act === 'walk' ? 10 : 22);
    rot = act === 'walk' ? 0.04 : 0.11;
    sx = 1 + Math.sin(ph) * 0.055;
    sy = 1 - Math.sin(ph) * 0.045;
    snowDust = true;
  } else if (act === 'swing_torch' || act === 'fire_ring_cast' || act === 'slash_lunge' || act === 'attack') {
    if (u < 0.20) {
      // Anticipation crouch squash!
      const k = u / 0.20;
      img = sp.idle || sp.attack;
      sx = 1 + k * 0.10;
      sy = 1 - k * 0.12;
      rot = -0.10 * k;
    } else if (u < 0.62) {
      // Explosive attack lunge!
      const k = clamp((u - 0.20) / 0.24, 0, 1);
      img = sp.attack || sp.idle;
      offX = Math.sin(k * Math.PI * 0.5) * 46;
      offY = -Math.sin(k * Math.PI) * 16;
      sx = 1.08;
      sy = 0.95;
      rot = 0.07;
      afterimages = 2;
      snowDust = true;
    } else {
      img = sp.attack || sp.idle;
      offX = 28;
      sy = 1 + Math.sin(t * 5) * 0.02;
    }
  } else if (act === 'fall_crash') {
    if (u < 0.24) {
      const k = (u / 0.24) ** 2;
      img = sp.hurt || sp.idle;
      offY = lerp(-360, 0, k);
      rot = -0.45 + k * 0.35;
    } else {
      const dt = (u - 0.24) / 0.76;
      const sq = Math.exp(-dt * 9) * 0.28;
      img = sp.kneel || sp.hurt || sp.idle;
      sx = 1 + sq;
      sy = 1 - sq;
      snowDust = dt < 0.35;
    }
  } else if (act === 'kneel_pant' || act === 'crawl_dig' || act === 'strike_flint' || act === 'wound_regen') {
    img = sp.kneel || sp.idle;
    const br = Math.sin(t * (act === 'crawl_dig' ? 12 : 4.5));
    sy = 1 + br * 0.032;
    sx = 1 - br * 0.02;
    if (act === 'crawl_dig' || act === 'strike_flint') {
      offX = Math.sin(t * 16) * 5;
      snowDust = true;
    }
  } else if (act === 'knockback_fly' || act === 'wolf_recoil' || act === 'hand_grab_drag' || act === 'dodge_roll') {
    img = sp.hurt || sp.kneel || sp.idle;
    if (act === 'hand_grab_drag') {
      const drag = clamp((u - 0.32) / 0.68, 0, 1);
      offY = drag * 95 + Math.sin(t * 24) * 5;
      rot = -0.22 + Math.sin(t * 22) * 0.08;
    } else if (act === 'dodge_roll') {
      const k = clamp(u * 1.4, 0, 1);
      offY = -Math.sin(k * Math.PI) * 70;
      rot = k * Math.PI * 2;
      afterimages = 2;
    } else {
      const k = clamp(u * 1.35, 0, 1);
      offY = -Math.sin(k * Math.PI) * 65;
      rot = -0.18 * (1 - k);
      afterimages = 1;
      snowDust = true;
    }
  } else if (act === 'wolf_lunge' || act === 'wolf_bite') {
    if (u < 0.22) {
      img = sp.idle || sp.run_1 || sp.attack;
      sx = 1.12; sy = 0.86;
    } else {
      const k = clamp((u - 0.22) / 0.56, 0, 1);
      img = sp.attack || sp.run_1 || sp.idle;
      offY = -Math.sin(k * Math.PI) * 140;
      rot = lerp(-0.22, 0.18, k);
      sx = 1.08; sy = 0.94;
      afterimages = 3;
    }
  } else if (act === 'wolf_prowl') {
    const ph = t * 5.2 + (pose.seed || 0);
    img = (Math.floor(ph / Math.PI) % 2 === 0 ? sp.idle : (sp.run_1 || sp.idle));
    offY = -Math.abs(Math.sin(ph)) * 8;
    sx = 1 + Math.sin(ph) * 0.03;
    snowDust = true;
  } else if (act === 'robot_emerge' || act === 'robot_stomp') {
    img = (act === 'robot_stomp' && Math.sin(t * 5) > 0.3 && sp.attack) ? sp.attack : (sp.idle || sp.attack);
    const emg = act === 'robot_emerge' ? clamp(u * 1.5, 0, 1) : 1.0;
    offY = (1 - emg) * 190 - Math.abs(Math.sin(t * 5.2)) * 8;
  } else {
    // idle_shiver / talk_intense: subtle breathing + speaking pulse!
    img = sp.idle || sp.run_1 || sp.attack;
    const lo = clamp(lipOpen || 0, 0, 1);
    sy = 1 + Math.sin(t * 3.0 + (pose.seed || 0)) * 0.016 + lo * 0.024;
    sx = 1 / Math.sqrt(sy);
    if (act === 'idle_shiver') offX = Math.sin(t * 26) * 2.0;
  }

  // Natural grounded height matching Solo Leveling heroic proportions!
  const baseH = (rig === 'beast') ? 245 : (rig === 'robot' ? 305 : (rig === 'hologram' ? 320 : 335));
  const dh = baseH * (img === sp.kneel ? 0.78 : 1.0) * (sc / 1.22);
  const dw = dh * (img.width / Math.max(1, img.height));
  const floatH = rig === 'hologram' ? (-28 + Math.sin(t * 2.8) * 14) : 0;

  ctx.save();
  ctx.translate(x, y);

  // Ground shadow
  const airH = Math.max(0, -(offY + floatH));
  const shSc = clamp(1 - airH / 340, 0.35, 1.0);
  ctx.fillStyle = `rgba(4, 10, 22, ${0.46 * shSc})`;
  ctx.beginPath();
  ctx.ellipse(offX * dir, 6, Math.max(46, dw * 0.34) * shSc, 13 * shSc, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sakuga speed afterimages behind moving actor!
  if (afterimages > 0) {
    for (let g = afterimages; g >= 1; g--) {
      ctx.save();
      ctx.globalAlpha = 0.28 / g;
      ctx.translate((offX - g * 32) * dir, offY + floatH);
      ctx.scale(dir * sx, sy);
      ctx.rotate(rot);
      ctx.drawImage(img, -dw * 0.5, -dh + 6, dw, dh);
      ctx.restore();
    }
  }

  // Main 100% AI-Painted Full-Body Sprite with Anime Rim Lighting!
  ctx.save();
  ctx.translate(offX * dir, offY + floatH);
  ctx.scale(dir * sx, sy);
  ctx.rotate(rot);
  if (rig === 'hologram') {
    ctx.globalAlpha = 0.90 + 0.06 * Math.sin(t * 18);
  }
  ctx.shadowColor = hasWarmLight ? 'rgba(255, 155, 45, 0.60)' : (rig === 'hologram' ? 'rgba(255, 180, 60, 0.65)' : 'rgba(103, 232, 249, 0.45)');
  ctx.shadowBlur = 14;
  ctx.drawImage(img, -dw * 0.5, -dh + 6, dw, dh);
  ctx.shadowBlur = 0;

  // Live volumetric yellow searchlight beam from R-01's cyclops lamp eye!
  if (rig === 'robot') {
    const eyeP = 0.85 + (lipOpen || 0) * 0.45 + 0.1 * Math.sin(t * 14);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const bm = ctx.createLinearGradient(dw * 0.10, -dh * 0.78, dw * 0.10 + 310, -dh * 0.55);
    bm.addColorStop(0, `rgba(253, 224, 71, ${0.42 * eyeP})`);
    bm.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = bm;
    ctx.beginPath();
    ctx.moveTo(dw * 0.06, -dh * 0.84);
    ctx.lineTo(dw * 0.06 + 320, -dh * 1.10);
    ctx.lineTo(dw * 0.06 + 320, -dh * 0.20);
    ctx.lineTo(dw * 0.06, -dh * 0.72);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Kicked-up snow dust under boots/paws during high-speed motion!
  if (snowDust && airH < 25) {
    for (let k = 0; k < 4; k++) {
      const kp = ((t * 4.2 + k * 0.25) % 1);
      ctx.fillStyle = `rgba(226, 244, 255, ${(1 - kp) * 0.52})`;
      ctx.beginPath();
      ctx.arc((-28 - kp * 68) * dir, -4 - kp * 18, 7 + kp * 16, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** PRO V17: Pixel-Locked Waist-Up Anime Bust Portrait (Blinking + Lip-Sync + Angry/Shock Cuts + Rim Light!) */
function drawBustSprite(ctx, cfg, cx, bottomY, targetH, facing, em, t, lipOpen, blink, sp, hasWarmLight, isDimmed) {
  const e = String(em || 'normal').toLowerCase();
  const lo = clamp(lipOpen || 0, 0, 1);
  let img = sp.bust_closed || sp.bust_angry || sp.idle;
  if (e === 'angry' && sp.bust_angry) {
    img = sp.bust_angry;
  } else if ((e === 'shock' || e === 'pain') && sp.bust_shock) {
    img = sp.bust_shock;
  } else if (blink > 0.45 && lo < 0.14 && sp.bust_blink) {
    img = sp.bust_blink;
  } else if (lo > 0.16 && (sp.bust_open || sp.bust_angry)) {
    img = sp.bust_open || sp.bust_angry;
  }
  if (!img) return;
  const baseRef = sp.bust_closed || img;
  const aspect = baseRef.width / Math.max(1, baseRef.height);
  const dh = targetH;
  const dw = dh * aspect;
  const breathY = 1 + Math.sin(t * 2.8) * 0.012 + lo * 0.018;
  const nodRot = Math.sin(t * 8.5) * lo * 0.016;

  ctx.save();
  ctx.translate(cx, bottomY);
  ctx.scale((facing >= 0 ? 1 : -1) * (1 / Math.sqrt(breathY)), breathY);
  ctx.rotate(nodRot);
  if (isDimmed) {
    ctx.globalAlpha = 0.56;
    ctx.filter = 'blur(3px) brightness(0.65)';
  } else {
    ctx.shadowColor = hasWarmLight ? 'rgba(255, 160, 48, 0.55)' : 'rgba(103, 232, 249, 0.48)';
    ctx.shadowBlur = 18;
  }
  ctx.drawImage(img, -dw * 0.5, -dh + 12, dw, dh);
  ctx.shadowBlur = 0;
  ctx.filter = 'none';
  ctx.restore();
}

module.exports = {
  INK,
  clamp,
  lerp,
  shadeHex,
  solveIK2,
  drawCelFlame,
  drawFullSpriteActor,
  drawBustSprite,
  drawHumanRig,
  drawWolfRig,
  drawRobotBoilerRig,
  drawHologramRig,
  drawGiantRobotHand,
};
