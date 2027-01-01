// VSUB_ANIME2D_RIG_V3
'use strict';

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas');
const {
  clamp, lerp, drawCelFlame, drawHumanRig, drawWolfRig, drawRobotBoilerRig, drawHologramRig, drawGiantRobotHand,
} = require('./rigs');

const W = 1280, H = 720, FPS = 24;
const GROUND_Y = 612;

const ELEM_RGB = {
  fire: [255, 122, 26],
  ice: [56, 212, 255],
  dna: [64, 245, 126],
  plasma: [56, 189, 248],
  void: [217, 70, 239],
  gold: [250, 204, 21],
};

function easeInOut(u) {
  u = clamp(u, 0, 1);
  return u * u * (3 - 2 * u);
}

function registerVietnameseFont() {
  const cacheDir = process.env.VSUB_MANJU_CACHE || path.join(process.env.HOME || process.env.USERPROFILE || '.', '.cache', 'vsub_manju');
  const candidates = [
    path.join(cacheDir, 'NotoSans-Bold.ttf'),
    '/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf',
    '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
    '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',
    'C:/Windows/Fonts/arialbd.ttf',
    'C:/Windows/Fonts/segoeuib.ttf',
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      try {
        GlobalFonts.registerFromPath(p, 'VSubVN');
        return 'VSubVN';
      } catch (_) {}
    }
  }
  return 'sans-serif';
}

/** Compute real-time 24 FPS skeletal pose for ANY of the 22 actions! */
function computeActorPose(actor, u, t, durS, lipOpen) {
  const act = String(actor.action || 'idle_shiver').toLowerCase();
  const em = String(actor.emotion || 'normal').toLowerCase();
  const seed = actor.seed || 1;
  const x = lerp(actor.x0 ?? 0.35, actor.x1 ?? (actor.x0 ?? 0.35), easeInOut(u)) * W;
  let y = GROUND_Y + (actor.yOff || 0);
  const vx = ((actor.x1 ?? actor.x0 ?? 0.35) - (actor.x0 ?? 0.35)) * W / Math.max(0.5, durS);

  const pose = {
    x, y, vx, seed, emotion: em,
    prop: actor.prop || '', propBack: '',
    bodyRot: 0, headTilt: Math.sin(t * 2.1 + seed) * 0.04,
    hipX: 0, hipY: -108 + Math.sin(t * 3.2 + seed) * 2.5,
    footLX: -18, footLY: 0, footRX: 20, footRY: 0,
    handFX: -24, handFY: -125, handBX: 26, handBY: -122,
    woundGlow: 0, swingVel: 0, stridePhase: 0, strideAmp: 0, jawOpen: 0,
  };

  if (act === 'fall_crash') {
    // Drops from top of sky -> SLAMS onto cracked ice lake with squash & sprawl!
    const fallEnd = 0.24;
    if (u < fallEnd) {
      const k = (u / fallEnd) ** 2;
      pose.y = lerp(GROUND_Y - 380, GROUND_Y, k);
      pose.bodyRot = -0.65 + k * 0.45;
      pose.hipY = -98;
      pose.handFX = -48; pose.handFY = -188;
      pose.handBX = 52; pose.handBY = -195;
      pose.footLX = -35; pose.footLY = -22;
      pose.footRX = 32; pose.footRY = -15;
    } else {
      const dt = (u - fallEnd) / (1 - fallEnd);
      const bounce = Math.exp(-dt * 9) * Math.sin(dt * 28) * 18;
      pose.hipY = -58 - bounce;
      pose.bodyRot = 0.78 - dt * 0.25; // sprawled then pushing up
      pose.footLX = -68; pose.footLY = -4;
      pose.footRX = -32; pose.footRY = -6;
      pose.handFX = 46; pose.handFY = -6;
      pose.handBX = 64; pose.handBY = -16;
      pose.headTilt = -0.35;
    }
  } else if (act === 'crawl_dig') {
    // Hands & knees furiously clawing snow / climbing out of ice!
    const dig = Math.sin(t * 14);
    pose.hipY = -66 + Math.abs(dig) * 6;
    pose.bodyRot = 0.72 + dig * 0.08;
    pose.footLX = -62; pose.footLY = -4;
    pose.footRX = -34; pose.footRY = -6;
    pose.handFX = 48 + dig * 22; pose.handFY = -10 - Math.max(0, dig) * 18;
    pose.handBX = 62 - dig * 22; pose.handBY = -10 - Math.max(0, -dig) * 18;
    pose.headTilt = -0.28;
  } else if (act === 'run' || act === 'sprint_escape') {
    // Full 2-bone IK anime sprint cycle!
    const freq = act === 'sprint_escape' ? 13.5 : 10.5;
    const ph = t * freq + seed;
    pose.stridePhase = ph;
    pose.strideAmp = 48;
    pose.bodyRot = 0.28 + Math.sin(ph * 2) * 0.04;
    pose.hipY = -104 - Math.abs(Math.sin(ph)) * 12;
    pose.footLX = Math.sin(ph) * 48;
    pose.footLY = -Math.max(0, -Math.cos(ph)) * 28;
    pose.footRX = Math.sin(ph + Math.PI) * 48;
    pose.footRY = -Math.max(0, -Math.cos(ph + Math.PI)) * 28;
    pose.handFX = Math.sin(ph + Math.PI) * 44;
    pose.handFY = -132 + Math.cos(ph) * 16;
    pose.handBX = Math.sin(ph) * 44;
    pose.handBY = -132 - Math.cos(ph) * 16;
  } else if (act === 'walk') {
    const ph = t * 6.8 + seed;
    pose.stridePhase = ph;
    pose.strideAmp = 28;
    pose.bodyRot = 0.08;
    pose.hipY = -108 - Math.abs(Math.sin(ph)) * 5;
    pose.footLX = Math.sin(ph) * 28;
    pose.footLY = -Math.max(0, -Math.cos(ph)) * 14;
    pose.footRX = Math.sin(ph + Math.PI) * 28;
    pose.footRY = -Math.max(0, -Math.cos(ph + Math.PI)) * 14;
    pose.handFX = -10 + Math.sin(ph + Math.PI) * 24;
    pose.handFY = -118;
    pose.handBX = 16 + Math.sin(ph) * 24;
    pose.handBY = -118;
  } else if (act === 'strike_flint') {
    // Rapid hands striking flint stones together emitting sparks!
    const st = Math.sin(t * 22);
    pose.hipY = -84;
    pose.bodyRot = 0.34;
    pose.footLX = -32; pose.footRX = 24;
    pose.handFX = 42 + st * 12; pose.handFY = -108 - Math.abs(st) * 8;
    pose.handBX = 56 - st * 10; pose.handBY = -106;
  } else if (act === 'swing_torch' || act === 'fire_ring_cast' || act === 'slash_lunge') {
    // Anticipation crouch -> EXPLOSIVE 2D SMEAR SWING -> Follow-through!
    if (u < 0.24) {
      const k = u / 0.24;
      pose.hipY = -102 + k * 14;
      pose.bodyRot = -0.20 * k;
      pose.handFX = -42 - k * 16; pose.handFY = -175 - k * 14;
      pose.handBX = 28; pose.handBY = -135;
      pose.propAng = -0.9;
    } else if (u < 0.56) {
      const k = easeInOut((u - 0.24) / 0.32);
      pose.hipY = -88 - Math.sin(k * Math.PI) * 14;
      pose.bodyRot = lerp(-0.20, 0.36, k);
      const ang = lerp(-2.2, 0.65, k);
      pose.handFX = 18 + Math.cos(ang) * 68;
      pose.handFY = -152 + Math.sin(ang) * 58;
      pose.handBX = -22; pose.handBY = -126;
      pose.footLX = -38; pose.footRX = 46;
      pose.propAng = ang + 1.1;
      pose.swingVel = 1.0;
    } else {
      const k = (u - 0.56) / 0.44;
      pose.hipY = -96 - Math.sin(t * 4) * 3;
      pose.bodyRot = 0.24 - k * 0.10;
      pose.handFX = 74; pose.handFY = -146 + Math.sin(t * 6) * 6;
      pose.handBX = -18; pose.handBY = -124;
      pose.footLX = -34; pose.footRX = 42;
      pose.propAng = 0.35;
    }
  } else if (act === 'dodge_roll') {
    const k = clamp(u * 1.4, 0, 1);
    pose.hipY = -64 - Math.sin(k * Math.PI) * 55;
    pose.bodyRot = k * Math.PI * 2;
    pose.footLX = -26; pose.footLY = -20;
    pose.footRX = 22; pose.footRY = -22;
    pose.handFX = 28; pose.handFY = -95;
    pose.handBX = -20; pose.handBY = -95;
  } else if (act === 'knockback_fly') {
    // Hit & launched backwards sliding across snow!
    const k = clamp(u * 1.35, 0, 1);
    pose.hipY = -72 - Math.sin(k * Math.PI) * 95;
    pose.bodyRot = -0.85 * Math.sin(k * Math.PI) - 0.55;
    pose.handFX = 42; pose.handFY = -168;
    pose.handBX = 58; pose.handBY = -148;
    pose.footLX = -44; pose.footLY = -18;
    pose.footRX = -12; pose.footRY = -10;
  } else if (act === 'wound_regen') {
    // Clutching injured glowing green shoulder, trembling then standing tall!
    pose.woundGlow = 0.65 + 0.35 * Math.sin(t * 10);
    pose.hipY = -98 - u * 10;
    pose.bodyRot = 0.18 - u * 0.16;
    pose.handFX = -6; pose.handFY = -164 + Math.sin(t * 12) * 3; // clutching shoulder!
    pose.handBX = 28; pose.handBY = -126;
    pose.headTilt = -0.14 + u * 0.18;
  } else if (act === 'kneel_pant') {
    const br = Math.sin(t * 5.2);
    pose.hipY = -74 + br * 4;
    pose.bodyRot = 0.28 + br * 0.04;
    pose.footLX = -42; pose.footLY = -2;
    pose.footRX = 24; pose.footRY = 0;
    pose.handFX = 28; pose.handFY = -62;
    pose.handBX = -14; pose.handBY = -76;
  } else if (act === 'talk_intense') {
    // Expressive anime dialogue acting (gesturing with hands + breathing + head emphasis with lipOpen!)
    const g = Math.sin(t * 4.5 + seed) * (0.4 + lipOpen * 0.9);
    pose.bodyRot = 0.06 + g * 0.04;
    pose.headTilt = -0.05 + lipOpen * 0.10 * Math.sin(t * 7);
    pose.handFX = 38 + g * 18; pose.handFY = -142 - lipOpen * 16;
    pose.handBX = -22; pose.handBY = -118;
  } else if (act === 'hand_grab_drag') {
    // Struggling wildly as giant robot hand clamps ankle and drags Luc Han downward into chasm!
    const strg = Math.sin(t * 24);
    const drag = clamp((u - 0.35) / 0.65, 0, 1);
    pose.y = GROUND_Y + drag * 115;
    pose.hipY = -78;
    pose.bodyRot = -0.75 + strg * 0.08;
    pose.handFX = 52 + strg * 16; pose.handFY = -155 + strg * 12;
    pose.handBX = 68 - strg * 14; pose.handBY = -130;
    pose.footLX = -48; pose.footLY = -4;
    pose.footRX = -24; pose.footRY = -12;
  } else if (act === 'wolf_prowl') {
    const ph = t * 5.4 + seed;
    pose.stridePhase = ph;
    pose.strideAmp = 24;
    pose.hipY = -96 + Math.sin(ph) * 4;
    pose.bodyRot = 0.06;
    pose.jawOpen = 0.25 + 0.18 * Math.sin(t * 6);
  } else if (act === 'wolf_lunge' || act === 'wolf_bite') {
    // Wolf coils low -> EXPLODES THROUGH AIR with jaws snapping wide!
    if (u < 0.25) {
      pose.hipY = -78;
      pose.bodyRot = -0.18;
      pose.jawOpen = 0.4;
    } else {
      const k = clamp((u - 0.25) / 0.55, 0, 1);
      pose.leapY = -Math.sin(k * Math.PI) * 145;
      pose.y = GROUND_Y + pose.leapY;
      pose.bodyRot = lerp(-0.28, 0.24, k);
      pose.stridePhase = t * 14;
      pose.strideAmp = 54;
      pose.jawOpen = 0.92;
    }
  } else if (act === 'wolf_recoil') {
    const k = clamp(u * 1.4, 0, 1);
    pose.y = GROUND_Y - Math.sin(k * Math.PI) * 55;
    pose.bodyRot = -0.25 * (1 - k);
    pose.stridePhase = t * 11;
    pose.strideAmp = 34;
    pose.jawOpen = 0.7;
  } else if (act === 'robot_emerge' || act === 'robot_stomp') {
    const emerge = act === 'robot_emerge' ? clamp(u * 1.6, 0, 1) : 1.0;
    pose.y = GROUND_Y + (1 - emerge) * 210;
    pose.stridePhase = t * 5.2;
    pose.strideAmp = act === 'robot_stomp' ? 22 : 6;
    pose.handBX = 78 + Math.sin(t * 4) * 12;
    pose.handBY = -115 - Math.cos(t * 4) * 14;
  } else {
    // idle_shiver (freezing -70C shiver + arms guarding chest)
    const sh = Math.sin(t * 28) * 1.8;
    pose.hipX = sh;
    pose.bodyRot = 0.08;
    pose.handFX = 18; pose.handFY = -138 + sh;
    pose.handBX = 28; pose.handBY = -134 - sh;
  }
  return pose;
}

/** Draw vibrant cel-shaded anime flame + dark smoke curl (pops crisply even on white snow!). */
function drawAnimeFlamePlume(ctx, fx, fy, w, h, t, seed) {
  // Subtle dark smoke wisp rising above flame tip
  const sm = (t * 0.9 + seed * 0.23) % 1;
  ctx.fillStyle = `rgba(30, 24, 22, ${(1 - sm) * 0.22})`;
  ctx.beginPath();
  ctx.arc(fx + Math.sin(t * 4 + seed) * 16 * sm, fy - h - sm * 58, 10 + sm * 18, 0, Math.PI * 2);
  ctx.fill();
  drawCelFlame(ctx, fx, fy, w, h, t, seed);
}

/** Draw live animated stage VFX: ice cracks, blazing cel-shaded fire ring, cave campfire! */
function drawStageBackFX(ctx, fxSet, u, t, fireX, iceX) {
  if (fxSet.has('ice_cracks')) {
    const grow = clamp(u * 2.5, 0.25, 1.0);
    ctx.save();
    ctx.translate(iceX, GROUND_Y + 4);
    ctx.strokeStyle = 'rgba(12, 74, 110, 0.78)';
    ctx.lineWidth = 5.0;
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + 0.2;
      const len = (120 + (i % 3) * 60) * grow;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(ang) * len * 0.55, Math.sin(ang) * len * 0.14);
      ctx.lineTo(Math.cos(ang + 0.12) * len, Math.sin(ang + 0.12) * len * 0.22);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.92)';
    ctx.lineWidth = 2.6;
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + 0.2;
      const len = (120 + (i % 3) * 60) * grow;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(ang) * len * 0.55, Math.sin(ang) * len * 0.14);
      ctx.lineTo(Math.cos(ang + 0.12) * len, Math.sin(ang + 0.12) * len * 0.22);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (fxSet.has('campfire')) {
    const cx = fireX + 125, cy = GROUND_Y + 4;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const rg = ctx.createRadialGradient(cx, cy - 28, 12, cx, cy - 28, 225 + Math.sin(t * 16) * 20);
    rg.addColorStop(0, 'rgba(255, 210, 110, 0.55)');
    rg.addColorStop(0.45, 'rgba(255, 100, 18, 0.28)');
    rg.addColorStop(1, 'rgba(255, 80, 0, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.arc(cx, cy - 28, 235, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#451a03'; ctx.strokeStyle = '#0a0e16'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.roundRect(cx - 44, cy - 8, 88, 14, 5); ctx.fill(); ctx.stroke();
    for (let k = -2; k <= 2; k++) {
      drawAnimeFlamePlume(ctx, cx + k * 14, cy - 2, 20 - Math.abs(k) * 3, 74 - Math.abs(k) * 14 + Math.sin(t * 20 + k) * 12, t, k + 5);
    }
  }

  if (fxSet.has('fire_ring')) {
    const rad = lerp(65, 275, clamp(u * 2.2, 0, 1));
    // Dark charred snow-melt ring under flames so cel fire pops with HUGE contrast!
    ctx.save();
    ctx.strokeStyle = 'rgba(67, 20, 7, 0.62)';
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.ellipse(fireX, GROUND_Y + 4, rad, rad * 0.22, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalCompositeOperation = 'lighter';
    const rg = ctx.createRadialGradient(fireX, GROUND_Y - 10, rad * 0.35, fireX, GROUND_Y - 10, rad * 1.48);
    rg.addColorStop(0, 'rgba(255, 140, 28, 0.32)');
    rg.addColorStop(0.65, 'rgba(234, 88, 12, 0.28)');
    rg.addColorStop(1, 'rgba(220, 38, 12, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.ellipse(fireX, GROUND_Y - 6, rad * 1.48, rad * 0.50, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + t * 1.5;
      const fx = fireX + Math.cos(a) * rad;
      const fy = GROUND_Y + Math.sin(a) * rad * 0.22;
      const fh = 64 + Math.sin(t * 22 + i * 1.7) * 22;
      drawAnimeFlamePlume(ctx, fx, fy + 4, 21, fh, t, i);
    }
  }
}

/** Curved glowing emerald anime bio-energy ribbons + rising DNA spores (NO ugly straight sticks!). */
function drawWorldDNAHelix(ctx, dnaX, dnaY, t) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const rg = ctx.createRadialGradient(dnaX, dnaY - 150, 12, dnaX, dnaY - 150, 155);
  rg.addColorStop(0, 'rgba(52, 211, 153, 0.36)');
  rg.addColorStop(0.55, 'rgba(16, 185, 129, 0.14)');
  rg.addColorStop(1, 'rgba(16, 185, 129, 0)');
  ctx.fillStyle = rg;
  ctx.beginPath(); ctx.arc(dnaX, dnaY - 150, 155, 0, Math.PI * 2); ctx.fill();

  // Two smooth spiraling sine-wave energy ribbons curving gracefully around hero!
  for (const [phaseOff, col, lw] of [[0, 'rgba(74, 222, 128, 0.78)', 5.5], [Math.PI, 'rgba(45, 212, 191, 0.72)', 4.5]]) {
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let s = 0; s <= 32; s++) {
      const yy = dnaY - 6 - s * 10;
      const ang = s * 0.32 - t * 5.2 + phaseOff;
      const rx = 86 * (0.75 + 0.25 * Math.sin((s / 32) * Math.PI));
      const xx = dnaX + Math.sin(ang) * rx;
      if (s === 0) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy);
    }
    ctx.stroke();
  }
  // Floating bio-luminescent emerald cells spiraling upward!
  for (let k = 0; k < 22; k++) {
    const p = ((t * 0.55 + k * 0.13) % 1);
    const yy = dnaY - p * 310;
    const ang = p * 9.5 + k * 1.4 - t * 3.5;
    const xx = dnaX + Math.cos(ang) * (58 + (k % 3) * 24);
    const r = (2.2 + (k % 4) * 1.2) * Math.sin(p * Math.PI);
    ctx.fillStyle = k % 2 ? 'rgba(134, 239, 172, 0.90)' : 'rgba(94, 234, 212, 0.85)';
    ctx.beginPath();
    ctx.arc(xx, yy, Math.max(0.8, r), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawFrontVFX(ctx, fxSet, elemKey, u, t, impactU, isIndoor) {
  const rgb = ELEM_RGB[elemKey] || ELEM_RGB.ice;
  const colStr = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;

  // Razor-sharp anime crescent slash (ONLY when explicitly requested on attack/slash beats!)
  if ((fxSet.has('ice_slash') || fxSet.has('claw_slash')) && u >= 0.22 && u <= 0.62) {
    const p = (u - 0.22) / 0.40;
    const alpha = Math.sin(p * Math.PI);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha * 0.95})`;
    ctx.lineWidth = 22 * alpha;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(W * 0.20, H * 0.72);
    ctx.quadraticCurveTo(W * 0.50, H * 0.34, W * 0.84, H * 0.22);
    ctx.stroke();
    ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
    ctx.lineWidth = 8 * alpha;
    ctx.stroke();
    ctx.restore();
  }

  // 3-layer howling snowstorm particles (disabled inside indoor caves/shelters!)
  if (!isIndoor && (fxSet.has('blizzard') || fxSet.has('snow'))) {
    ctx.save();
    for (let i = 0; i < 85; i++) {
      const z = 0.25 + ((i * 73) % 100) / 133.0;
      const sx = (((i * 197) % W) - t * (260 + z * 380) + W * 20) % W;
      const sy = (((i * 131) % H) + t * (120 + z * 190)) % H;
      ctx.strokeStyle = `rgba(226, 244, 255, ${0.24 + z * 0.52})`;
      ctx.lineWidth = 1.2 + z * 2.2;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 10 + z * 16, sy - 4 - z * 6);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Rising glowing fire embers
  if (fxSet.has('fire') || fxSet.has('embers') || fxSet.has('fire_ring') || fxSet.has('explosion')) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 45; i++) {
      const z = 0.3 + ((i * 53) % 70) / 100.0;
      const ex = (((i * 239) % W) + Math.sin(t * 3 + i) * 35 + W) % W;
      const ey = (H - (((i * 97) % H) + t * (140 + z * 160)) % H);
      ctx.fillStyle = i % 2 ? 'rgba(255, 160, 40, 0.88)' : 'rgba(254, 240, 138, 0.92)';
      ctx.beginPath();
      ctx.arc(ex, ey, 1.8 + z * 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Radial anime speedlines on high-intensity combat/skill shots
  if (fxSet.has('speedlines')) {
    ctx.save();
    ctx.translate(W / 2, H / 2);
    const step = Math.floor(t * 14);
    for (let i = 0; i < 44; i++) {
      const ang = (i / 44) * Math.PI * 2 + (step % 3) * 0.04;
      const r0 = 360 + ((i * 61 + step * 31) % 140);
      ctx.strokeStyle = i % 3 === 0 ? colStr : 'rgba(255,255,255,0.52)';
      ctx.lineWidth = i % 2 ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0 * 0.62);
      ctx.lineTo(Math.cos(ang) * 860, Math.sin(ang) * 860 * 0.62);
      ctx.stroke();
    }
    ctx.restore();
  }

  // True Japanese Sakuga 2-frame Impact Flash right at impactU!
  if (impactU !== null && u >= impactU && u <= impactU + 0.08) {
    const k = (u - impactU) / 0.08;
    ctx.save();
    ctx.fillStyle = k < 0.45 ? 'rgba(255,255,255,0.68)' : `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${(1 - k) * 0.45})`;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
}

/** Draw Sakuga Slanted Manga Skill Cut-In banner with locked Character Portrait or Close-up Rig! */
function drawSakugaCutin(ctx, refImg, skillName, elemKey, u, t, fontFam) {
  const rgb = ELEM_RGB[elemKey] || ELEM_RGB.fire;
  const col = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
  ctx.fillStyle = `rgb(${Math.round(rgb[0] * 0.10)},${Math.round(rgb[1] * 0.10)},${Math.round(rgb[2] * 0.12)})`;
  ctx.fillRect(0, 0, W, H);

  // High-speed streaks
  for (let i = 0; i < 38; i++) {
    const yy = ((i * 89 + Math.floor(t * 24) * 37) % H);
    const lx = (((i * 211) - t * 2200) % W + W) % W - 200;
    ctx.strokeStyle = i % 2 ? col : 'rgba(255,255,255,0.55)';
    ctx.lineWidth = (i % 3) + 1.5;
    ctx.beginPath(); ctx.moveTo(lx, yy); ctx.lineTo(lx + 420, yy - 32); ctx.stroke();
  }

  const slam = clamp(u / 0.18, 0, 1);
  const slamE = 1 - (1 - slam) ** 3;
  const slideX = (1 - slamE) * W * 0.85;

  // Slanted strip clip
  const sh = 290;
  const yc = H / 2 - 22;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, yc - sh / 2 + 52);
  ctx.lineTo(W, yc - sh / 2 - 52);
  ctx.lineTo(W, yc + sh / 2 - 52);
  ctx.lineTo(0, yc + sh / 2 + 52);
  ctx.closePath();
  ctx.save();
  ctx.clip();
  if (refImg) {
    const zoom = 1.06 + u * 0.12;
    const dw = W * zoom, dh = dw * (refImg.height / Math.max(1, refImg.width));
    ctx.drawImage(refImg, (W - dw) / 2 + slideX, yc - dh * 0.36, dw, dh);
  }
  ctx.restore();
  ctx.strokeStyle = col;
  ctx.lineWidth = 14;
  ctx.stroke();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();

  // Skill Name Glow Banner
  if (skillName) {
    const txt = `⚡ ${skillName.toUpperCase()} ⚡`;
    ctx.save();
    ctx.font = `bold 44px "${fontFam}", sans-serif`;
    const tw = ctx.measureText(txt).width;
    const tx = (W - tw) / 2 - (1 - slamE) * 240;
    const ty = H * 0.80;
    ctx.fillStyle = 'rgba(8, 12, 22, 0.86)';
    ctx.strokeStyle = col;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(tx - 32, ty - 42, tw + 64, 62, 14);
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 5;
    ctx.strokeStyle = col;
    ctx.strokeText(txt, tx, ty);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(txt, tx, ty);
    ctx.restore();
  }
}

function drawCinemaHUD(ctx, tLocal, durS, speaker, subText, elemKey, fontFam, coldTitle, coldEp, cliffText) {
  const rgb = ELEM_RGB[elemKey] || ELEM_RGB.ice;
  const col = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;

  if (coldTitle && tLocal < 4.4) {
    const fa = clamp(tLocal / 0.4, 0, 1) * clamp((4.4 - tLocal) / 0.6, 0, 1);
    ctx.save();
    ctx.globalAlpha = fa;
    const line = coldEp ? `${coldTitle}  —  ${coldEp}` : coldTitle;
    ctx.font = `bold 21px "${fontFam}", sans-serif`;
    const tw = ctx.measureText(line).width;
    ctx.fillStyle = 'rgba(8, 14, 26, 0.82)';
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect((W - tw) / 2 - 24, 18, tw + 48, 42, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(line, (W - tw) / 2, 46);
    ctx.restore();
  }

  const cliffStart = Math.max(durS * 0.62, durS - 2.6);
  if (cliffText && tLocal > cliffStart) {
    const cf = clamp((tLocal - cliffStart) / 0.45, 0, 1);
    ctx.save();
    ctx.fillStyle = `rgba(6, 10, 18, ${0.68 * cf})`;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = cf;
    const parts = cliffText.split('|').map(s => s.trim()).filter(Boolean);
    const wrap = (str, maxW, font) => {
      ctx.font = font;
      const words = str.split(/\s+/), lines = [];
      let cur = '';
      for (const w of words) {
        const cand = cur ? `${cur} ${w}` : w;
        if (ctx.measureText(cand).width > maxW && cur) { lines.push(cur); cur = w; } else cur = cand;
      }
      if (cur) lines.push(cur);
      return lines;
    };
    const f1 = `bold 38px "${fontFam}", sans-serif`;
    const f2 = `bold 26px "${fontFam}", sans-serif`;
    const l1 = wrap(parts[0] || cliffText, W - 180, f1);
    const l2 = wrap(parts[1] || 'ĐÓN XEM TẬP TIẾP THEO', W - 200, f2);
    let yc = H / 2 - (l1.length * 48 + l2.length * 36) / 2 + 24;
    ctx.font = f1;
    for (const ln of l1) {
      const tw = ctx.measureText(ln).width;
      ctx.lineWidth = 6; ctx.strokeStyle = '#000000'; ctx.strokeText(ln, (W - tw) / 2, yc);
      ctx.fillStyle = '#fde047'; ctx.fillText(ln, (W - tw) / 2, yc);
      yc += 48;
    }
    yc += 12;
    ctx.font = f2;
    for (const ln of l2) {
      const tw = ctx.measureText(ln).width;
      ctx.lineWidth = 4; ctx.strokeStyle = '#000000'; ctx.strokeText(ln, (W - tw) / 2, yc);
      ctx.fillStyle = '#e0f2fe'; ctx.fillText(ln, (W - tw) / 2, yc);
      yc += 36;
    }
    ctx.restore();
    return;
  }

  if (subText) {
    // Subtle dark cinema bottom fade so white subtitles pop sharply
    const bgG = ctx.createLinearGradient(0, H - 115, 0, H);
    bgG.addColorStop(0, 'rgba(6, 10, 18, 0)');
    bgG.addColorStop(1, 'rgba(6, 10, 18, 0.72)');
    ctx.fillStyle = bgG;
    ctx.fillRect(0, H - 115, W, 115);

    const isNarr = !speaker || /^(KỂ|KE|NARRATOR|DẪN CHUYỆN)$/i.test(speaker.trim());
    const disp = isNarr ? subText : `“${subText}”`;
    ctx.save();
    ctx.font = `bold 29px "${fontFam}", sans-serif`;
    const tw = ctx.measureText(disp).width;
    const tx = (W - tw) / 2;
    const ty = H - 28;

    if (!isNarr) {
      const spLbl = speaker.split('(')[0].trim().toUpperCase();
      ctx.font = `bold 16px "${fontFam}", sans-serif`;
      const stw = ctx.measureText(spLbl).width;
      ctx.fillStyle = 'rgba(10, 16, 28, 0.88)';
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect((W - stw) / 2 - 14, ty - 62, stw + 28, 26, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef3c7';
      ctx.fillText(spLbl, (W - stw) / 2, ty - 43);
    }

    ctx.font = `bold 29px "${fontFam}", sans-serif`;
    ctx.lineWidth = 6;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#080c14';
    ctx.strokeText(disp, tx, ty);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(disp, tx, ty);
    ctx.restore();
  }
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length < 4) {
    console.error('Usage: node render_scene.js <timeline.json> <map_bgs_dir> <char_refs_dir> <out_clips_dir> [shardIdx] [shardTotal] [ffmpegBin]');
    process.exit(2);
  }
  const [tlPath, bgsDir, refsDir, outDir] = args;
  const shardIdx = parseInt(args[4] || '0', 10) || 0;
  const shardTotal = Math.max(1, parseInt(args[5] || '1', 10) || 1);
  const ffmpegBin = args[6] || process.env.FFMPEG_BIN || 'ffmpeg';
  const spritesDir = args[7] || (fs.existsSync(path.join(path.dirname(bgsDir), 'sprites')) ? path.join(path.dirname(bgsDir), 'sprites') : '');

  fs.mkdirSync(outDir, { recursive: true });
  const tl = JSON.parse(fs.readFileSync(tlPath, 'utf8'));
  const shots = tl.shots || [];
  const castDefs = tl.cast || {};
  const fontFam = registerVietnameseFont();

  // Preload all available AI-painted empty backgrounds, character ref portraits & AI cutout sprites once!
  const bgImgs = {};
  if (fs.existsSync(bgsDir)) {
    for (const f of fs.readdirSync(bgsDir)) {
      if (/\.(jpg|jpeg|png|webp)$/i.test(f)) {
        const key = path.basename(f, path.extname(f)).toLowerCase();
        bgImgs[key] = await loadImage(path.join(bgsDir, f));
      }
    }
  }
  const refImgs = {};
  if (fs.existsSync(refsDir)) {
    for (const f of fs.readdirSync(refsDir)) {
      if (/\.(jpg|jpeg|png|webp)$/i.test(f)) {
        const key = path.basename(f, path.extname(f)).toLowerCase();
        refImgs[key] = await loadImage(path.join(refsDir, f));
      }
    }
  }
  const spritesById = {};
  if (spritesDir && fs.existsSync(spritesDir)) {
    for (const entry of fs.readdirSync(spritesDir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const cid = entry.name.toLowerCase();
      const pack = {};
      const cdir = path.join(spritesDir, entry.name);
      for (const sf of fs.readdirSync(cdir)) {
        if (/\.png$/i.test(sf)) {
          const sk = path.basename(sf, '.png').toLowerCase();
          try {
            pack[sk] = await loadImage(path.join(cdir, sf));
          } catch (_) {}
        }
      }
      if (Object.keys(pack).length > 0) spritesById[cid] = pack;
    }
  }
  const defaultBg = Object.values(bgImgs)[0] || null;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');

  const myShots = shots.filter((_, i) => (i % shardTotal) === shardIdx);
  console.log(`[anime2d] Shard ${shardIdx}/${shardTotal}: rendering ${myShots.length}/${shots.length} hybrid 2D shots @ 24fps CFR (bgs=${Object.keys(bgImgs).length}, spriteSets=${Object.keys(spritesById).length})`);

  for (const sh of myShots) {
    const idx = sh.index ?? 0;
    const sid = sh.id || `S${String(idx + 1).padStart(2, '0')}`;
    const outMp4 = path.join(outDir, `${String(idx).padStart(3, '0')}_${sid}.mp4`);
    const nFrames = sh.n_frames || Math.max(24, Math.round((sh.dur_s || 3.0) * FPS));
    const durS = nFrames / FPS;
    const lipArr = Array.isArray(sh.lip_rms) ? sh.lip_rms : [];
    const fxSet = new Set((sh.vfx || []).map(v => String(v).toLowerCase()));
    const elemKey = String(sh.skill_color || (fxSet.has('fire_ring') || fxSet.has('fire') ? 'fire' : (fxSet.has('dna_regen') ? 'dna' : 'ice'))).toLowerCase();
    const actType = String(sh.act || 'act1').toLowerCase();
    const isCutin = actType === 'skill_cutin';
    const bgImg = bgImgs[String(sh.bg || '').toLowerCase()] || defaultBg;
    const actors = Array.isArray(sh.actors) && sh.actors.length ? sh.actors : [{ id: 'luc_han', x0: 0.35, x1: 0.42, facing: 1, action: 'talk_intense', emotion: 'normal' }];
    const speaker = String(sh.speaker || 'KỂ');
    const spLower = speaker.split('(')[0].trim().toLowerCase();
    const camMode = String(sh.camera || 'wide').toLowerCase();
    const subChunks = Array.isArray(sh.subtitle_chunks) ? sh.subtitle_chunks : [];
    const impactU = (actType === 'skill_unleash' || fxSet.has('impact_frame') || fxSet.has('explosion') || fxSet.has('ice_slash') || fxSet.has('claw_slash')) ? 0.30 : null;

    const coldTitle = idx === 0 ? (tl.title || '') : '';
    const coldEp = idx === 0 ? (tl.episode_label || '') : '';
    const cliffTxt = idx === shots.length - 1 ? (tl.cliffhanger || '') : '';

    const ff = spawn(ffmpegBin, [
      '-y', '-v', 'error',
      '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS),
      '-i', 'pipe:0',
      '-c:v', 'libx264', '-pix_fmt', 'yuv420p',
      '-bf', '0', '-g', String(FPS), '-keyint_min', String(FPS), '-sc_threshold', '0',
      '-fps_mode', 'cfr', '-video_track_timescale', '24000',
      '-crf', '20', '-preset', 'veryfast',
      outMp4,
    ], { stdio: ['pipe', 'inherit', 'inherit'] });

    const t0 = Date.now();
    for (let fi = 0; fi < nFrames; fi++) {
      const tLocal = fi / FPS;
      const u = fi / Math.max(1, nFrames - 1);
      const lipVal = clamp(lipArr[fi] ?? 0, 0, 1);

      ctx.clearRect(0, 0, W, H);

      if (isCutin) {
        const primaryCid = String((actors[0] && actors[0].ref_id) || (actors[0] && actors[0].id) || '').toLowerCase();
        const rImg = refImgs[primaryCid] || Object.values(refImgs)[0] || null;
        drawSakugaCutin(ctx, rImg, sh.skill_name || '', elemKey, u, tLocal, fontFam);
      } else {
        // Compute all actor poses first so camera can track/closeup smoothly!
        const computed = actors.map((a, aIdx) => {
          const def = castDefs[a.id] || castDefs[String(a.id || '').toLowerCase()] || {};
          const aName = String(def.name || a.id || '').split('(')[0].trim().toLowerCase();
          const isSpeaking = spLower && spLower !== 'kể' && spLower !== 'ke' && (aName.includes(spLower) || spLower.includes(aName) || (aIdx === 0 && spLower.includes('lục hàn')));
          const blinkCycle = (tLocal + (aIdx * 1.37) + idx * 0.6) % 3.4;
          const blink = (blinkCycle > 3.24) ? Math.sin(((blinkCycle - 3.24) / 0.16) * Math.PI) : 0;
          const pose = computeActorPose({ ...a, seed: idx * 7 + aIdx * 3 }, u, tLocal, durS, isSpeaking ? lipVal : 0);
          return { actor: a, def, pose, lip: isSpeaking ? lipVal : 0, blink, isSpeaking };
        });

        // Focus & actor-anchored VFX targets!
        const focusItem = computed.find(c => c.isSpeaking) || computed[0];
        const focusX = focusItem ? focusItem.pose.x : W * 0.5;
        const focusHeadY = focusItem ? (focusItem.pose.y + focusItem.pose.hipY - 95) : H * 0.5;
        const fireActor = computed.find(c => ['fire_ring_cast', 'swing_torch', 'strike_flint'].includes(String(c.actor.action || '').toLowerCase())) || computed.find(c => String(c.def.rig || 'human') === 'human') || focusItem;
        const grabActor = computed.find(c => String(c.actor.action || '').toLowerCase() === 'hand_grab_drag') || computed.find(c => String(c.def.rig || 'human') === 'human') || focusItem;
        const dnaActor = computed.find(c => String(c.actor.action || '').toLowerCase() === 'wound_regen') || computed.find(c => String(c.def.rig || 'human') === 'human') || focusItem;
        const isIndoor = /(hang_|ham_|cave|lab|phong_|xuong_)/i.test(String(sh.bg || ''));

        let camZoom = 1.04 + 0.04 * easeInOut(u);
        let camX = W * 0.5;
        let camY = H * 0.5;
        let camRot = 0;
        let bgParallaxX = (u - 0.5) * -90;

        if (camMode === 'closeup_actor') {
          camZoom = 1.56 + 0.10 * easeInOut(u);
          camX = clamp(focusX, W * 0.28, W * 0.72);
          camY = clamp(focusHeadY + 34, H * 0.34, H * 0.62);
          bgParallaxX = (W * 0.5 - camX) * 0.25;
        } else if (camMode === 'follow_actor') {
          camZoom = 1.22;
          camX = clamp(focusX, W * 0.35, W * 0.65);
          camY = H * 0.52;
          bgParallaxX = -(focusX - W * 0.3) * 0.42 - tLocal * 42;
        } else if (camMode === 'action_clash') {
          camZoom = 1.10 + 0.14 * Math.sin(u * Math.PI);
          camX = W * 0.5;
          camY = H * 0.52;
          camRot = Math.sin(u * Math.PI) * 0.045;
        } else if (camMode === 'low_angle_boss') {
          const bossItem = computed[computed.length - 1] || focusItem;
          camZoom = 1.32 + 0.08 * easeInOut(u);
          camX = clamp(bossItem.pose.x, W * 0.30, W * 0.74);
          camY = H * 0.54;
        }

        // Decaying impact camera shake!
        let shX = Math.sin(tLocal * 1.4) * 2.0, shY = Math.cos(tLocal * 1.1) * 1.6;
        if (impactU !== null && u >= impactU) {
          const dtI = (u - impactU) * durS;
          if (dtI < 0.55) {
            const dec = Math.exp(-dtI * 7.5);
            shX += Math.sin(dtI * 92) * 16 * dec;
            shY += Math.cos(dtI * 78) * 12 * dec;
          }
        }
        if (fxSet.has('quake')) {
          shX += Math.sin(tLocal * 48) * 6;
          shY += Math.cos(tLocal * 41) * 5;
        }

        // 1. Layer 0: Parallax AI-Painted 2D Environment Background (overscanned 1.26x so pans/shakes never show borders!)
        ctx.save();
        ctx.translate(W / 2 + shX * 0.4, H / 2 + shY * 0.4);
        ctx.rotate(camRot * 0.5);
        const bgScale = Math.max(1.22, camZoom * 0.90);
        ctx.scale(bgScale, bgScale);
        if (bgImg) {
          const bx = clamp(bgParallaxX * 0.35, -130, 130);
          ctx.drawImage(bgImg, -W / 2 + bx, -H / 2, W, H);
        } else {
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(-W / 2, -H / 2, W, H);
        }
        ctx.restore();

        // Atmospheric depth separation on closeups & combat so characters pop sharply off the background!
        if (camMode === 'closeup_actor' || actType === 'skill_unleash') {
          ctx.fillStyle = 'rgba(6, 12, 26, 0.24)';
          ctx.fillRect(0, 0, W, H);
        }

        // 2. Layer 1 & 2: Camera-transformed interactive stage FX + Hybrid AI-Sprite 2D Skeletal Actors!
        ctx.save();
        ctx.translate(W / 2 + shX, H / 2 + shY);
        ctx.rotate(camRot);
        ctx.scale(camZoom, camZoom);
        ctx.translate(-camX, -camY);

        drawStageBackFX(ctx, fxSet, u, tLocal, fireActor ? fireActor.pose.x : focusX, focusX);

        for (const item of computed) {
          const { actor, def, pose, lip, blink } = item;
          const cid = String(actor.id || '').toLowerCase();
          const sp = spritesById[cid] || spritesById[String(actor.ref_id || '').toLowerCase()] || null;
          const rig = String(def.rig || actor.rig || 'human').toLowerCase();
          const facing = actor.facing !== undefined ? actor.facing : (pose.vx < -10 ? -1 : 1);
          const cfgWithEnv = isIndoor ? { ...def, coldBreath: false } : def;
          if (rig === 'wolf' || rig === 'beast') {
            drawWolfRig(ctx, cfgWithEnv, pose.x, pose.y, facing, pose, tLocal, lip, blink, sp);
          } else if (rig === 'robot_boiler' || rig === 'robot') {
            drawRobotBoilerRig(ctx, cfgWithEnv, pose.x, pose.y, facing, pose, tLocal, lip, sp);
          } else if (rig === 'hologram') {
            drawHologramRig(ctx, cfgWithEnv, pose.x, pose.y, facing, pose, tLocal, lip, blink, sp);
          } else {
            drawHumanRig(ctx, cfgWithEnv, pose.x, pose.y, facing, pose, tLocal, lip, blink, sp);
          }
        }

        // World-space actor-anchored DNA regeneration ribbons!
        if (fxSet.has('dna_regen') || fxSet.has('blood_glow')) {
          const dx = dnaActor ? dnaActor.pose.x : focusX;
          const dy = dnaActor ? dnaActor.pose.y : GROUND_Y;
          drawWorldDNAHelix(ctx, dx, dy, tLocal);
        }

        // Expanding anime shockwave ring + flying debris shards right at skill impact!
        if (impactU !== null && u >= impactU && u <= impactU + 0.32) {
          const ip = (u - impactU) / 0.32;
          const ix = fireActor ? fireActor.pose.x : focusX;
          const iy = GROUND_Y - 120;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - ip) * 0.85})`;
          ctx.lineWidth = Math.max(2, (1 - ip) * 14);
          ctx.beginPath();
          ctx.ellipse(ix, iy, 40 + ip * 380, 26 + ip * 220, 0, 0, Math.PI * 2);
          ctx.stroke();
          for (let d = 0; d < 12; d++) {
            const da = (d / 12) * Math.PI * 2 + 0.3;
            const dr = 30 + ip * (180 + (d % 3) * 90);
            ctx.fillStyle = d % 2 ? `rgba(255, 235, 160, ${1 - ip})` : `rgba(125, 211, 252, ${1 - ip})`;
            ctx.beginPath();
            ctx.arc(ix + Math.cos(da) * dr, iy + Math.sin(da) * dr * 0.65, Math.max(1.5, (1 - ip) * 6), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // Massive R-01 Steel Hand smashing up out of ice chasm right under grabActor's ankle!
        if (fxSet.has('chasm_grab')) {
          const rise = clamp(u / 0.35, 0, 1);
          const cl = clamp((u - 0.25) / 0.25, 0, 1);
          const gx = grabActor ? grabActor.pose.x : focusX;
          drawGiantRobotHand(ctx, gx - 34, GROUND_Y + 42, rise, cl, tLocal);
        }

        ctx.restore();

        // 3. Layer 3: Foreground Snowstorm, Fire Embers, Slash Arcs, Speedlines & Sakuga Impact!
        drawFrontVFX(ctx, fxSet, elemKey, u, tLocal, impactU, isIndoor);

        // 3b. Cinematic Atmospheric Color Grade + Edge Vignette + 2.35:1 Sakuga Letterbox on Skill Unleash!
        const hasWarmLight = fxSet.has('fire_ring') || fxSet.has('campfire') || fxSet.has('fire') || isIndoor;
        ctx.save();
        const vig = ctx.createRadialGradient(W * 0.5, H * 0.48, W * 0.28, W * 0.5, H * 0.5, W * 0.72);
        vig.addColorStop(0, hasWarmLight ? 'rgba(255, 140, 40, 0.05)' : 'rgba(56, 189, 248, 0.03)');
        vig.addColorStop(1, 'rgba(4, 8, 18, 0.44)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, W, H);
        if (actType === 'skill_unleash') {
          const barH = Math.round(38 * Math.sin(clamp(u, 0, 1) * Math.PI));
          if (barH > 2) {
            ctx.fillStyle = '#05070d';
            ctx.fillRect(0, 0, W, barH);
            ctx.fillRect(0, H - barH, W, barH);
          }
        }
        ctx.restore();
      }

      // 4. Timed Vietnamese Subtitles & Title/Cliffhanger Cards
      let activeSub = '';
      for (const sc of subChunks) {
        if (tLocal >= sc.start - 0.04 && tLocal <= sc.end + 0.08) {
          activeSub = sc.text;
          break;
        }
      }
      drawCinemaHUD(ctx, tLocal, durS, speaker, activeSub, elemKey, fontFam, coldTitle, coldEp, cliffTxt);

      // Subtle fade-in / fade-out at episode boundaries
      if (idx === 0 && fi < 8) {
        ctx.fillStyle = `rgba(0,0,0,${1 - fi / 8})`;
        ctx.fillRect(0, 0, W, H);
      } else if (idx === shots.length - 1 && fi >= nFrames - 10) {
        ctx.fillStyle = `rgba(0,0,0,${1 - (nFrames - 1 - fi) / 10})`;
        ctx.fillRect(0, 0, W, H);
      }

      const buf = canvas.data();
      if (!ff.stdin.write(buf)) {
        await new Promise(res => ff.stdin.once('drain', res));
      }
    }
    ff.stdin.end();
    const rc = await new Promise(res => ff.on('close', res));
    if (rc !== 0) throw new Error(`ffmpeg failed rc=${rc} on shot ${sid}`);
    console.log(`  [2D-RIG] ${sid} (${nFrames}f = ${durS.toFixed(2)}s · cam=${camMode}) OK in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
