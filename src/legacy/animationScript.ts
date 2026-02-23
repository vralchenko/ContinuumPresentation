import gsap from 'gsap';

// ─── Canvas dimensions ──────────────────────────────────────
export const W = 1280;
export const H = 720;
export const TOTAL_DURATION = 47; // seconds

// ─── Colors ─────────────────────────────────────────────────
export const C = {
  bg1: '#060B18', bg2: '#0D1F3C',
  white: '#FFFFFF', secondary: '#94A3B8', muted: '#475569',
  blue: '#3B82F6', blueLight: '#60A5FA',
  gold: '#FCD34D', green: '#10B981', purple: '#8B5CF6',
  card: 'rgba(255,255,255,0.04)', border: 'rgba(255,255,255,0.10)',
};

export const f = (size: number, weight = 400, italic = false) =>
  `${italic ? 'italic ' : ''}${weight} ${size}px Inter,system-ui,sans-serif`;

// ─── Animation state (all values GSAP mutates) ───────────────
export interface AS {
  // Scene 1 – Logo
  s1_badge: number; s1_logo: number; s1_logoSc: number;
  s1_line: number; s1_tag: number; s1_tagY: number;
  // Scene 2 – Problem
  s2_l1: number; s2_l1Y: number;
  s2_l2: number; s2_l2Y: number;
  s2_l3: number; s2_l3Y: number;
  // Scene 3 – Solution
  s3_head: number; s3_headY: number;
  s3_sub: number; s3_subY: number;
  s3_f1: number; s3_f1Y: number;
  s3_f2: number; s3_f2Y: number;
  s3_f3: number; s3_f3Y: number;
  // Scene 4 – Revenue
  s4_head: number;
  s4_c1: number; s4_c1Y: number;
  s4_c2: number; s4_c2Y: number;
  s4_c3: number; s4_c3Y: number;
  // Scene 5 – Unit Economics
  s5_head: number;
  s5_cacOp: number; s5_cac: number;
  s5_ltvOp: number; s5_ltv: number;
  s5_ratioOp: number; s5_ratio: number; s5_ratioSc: number;
  // Scene 6 – Growth
  s6_head: number;
  s6_y1Op: number; s6_y1Rev: number; s6_y1Bar: number;
  s6_y2Op: number; s6_y2U: number; s6_y2Rev: number; s6_y2Bar: number;
  s6_y3Op: number; s6_y3U: number; s6_y3Rev: number; s6_y3Bar: number;
  // Scene 7 – Thesis
  s7_head: number;
  s7_p1: number; s7_p1Y: number; s7_p2: number; s7_p2Y: number;
  s7_p3: number; s7_p3Y: number; s7_p4: number; s7_p4Y: number;
  // Scene 8 – Closing
  s8_title: number; s8_titleY: number;
  s8_sub: number; s8_cta: number; s8_ctaSc: number;
  // Global
  progress: number;
}

export function createState(): AS {
  return {
    s1_badge: 0, s1_logo: 0, s1_logoSc: 0.85, s1_line: 0, s1_tag: 0, s1_tagY: 20,
    s2_l1: 0, s2_l1Y: 25, s2_l2: 0, s2_l2Y: 25, s2_l3: 0, s2_l3Y: 25,
    s3_head: 0, s3_headY: 20, s3_sub: 0, s3_subY: 20,
    s3_f1: 0, s3_f1Y: 20, s3_f2: 0, s3_f2Y: 20, s3_f3: 0, s3_f3Y: 20,
    s4_head: 0, s4_c1: 0, s4_c1Y: 30, s4_c2: 0, s4_c2Y: 30, s4_c3: 0, s4_c3Y: 30,
    s5_head: 0, s5_cacOp: 0, s5_cac: 0, s5_ltvOp: 0, s5_ltv: 0,
    s5_ratioOp: 0, s5_ratio: 0, s5_ratioSc: 0.7,
    s6_head: 0,
    s6_y1Op: 0, s6_y1Rev: 0, s6_y1Bar: 0,
    s6_y2Op: 0, s6_y2U: 0, s6_y2Rev: 0, s6_y2Bar: 0,
    s6_y3Op: 0, s6_y3U: 0, s6_y3Rev: 0, s6_y3Bar: 0,
    s7_head: 0,
    s7_p1: 0, s7_p1Y: 20, s7_p2: 0, s7_p2Y: 20,
    s7_p3: 0, s7_p3Y: 20, s7_p4: 0, s7_p4Y: 20,
    s8_title: 0, s8_titleY: 25, s8_sub: 0, s8_cta: 0, s8_ctaSc: 0.88,
    progress: 0,
  };
}

// ─── Helpers ─────────────────────────────────────────────────
function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
}
function fmtNum(n: number): string {
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `${Math.round(n / 1e3)}K`;
  return String(Math.round(n));
}
function badge(ctx: CanvasRenderingContext2D, icon: string, text: string, cx: number, cy: number, color: string, font: string) {
  ctx.font = `900 24px ${font}`;
  const iconW = ctx.measureText(icon).width;
  ctx.font = `800 18px ${font}`; ctx.letterSpacing = '2px';
  const txtW = ctx.measureText(text).width;

  const gap = 12;
  const tw = txtW + iconW + gap;
  const pw = 24, ph = 24;

  rr(ctx, cx - tw / 2 - pw, cy - ph, tw + pw * 2, ph * 2, 10);
  ctx.fillStyle = color + '28'; ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();

  const startX = cx - tw / 2;
  ctx.textBaseline = 'middle';

  ctx.font = `900 24px ${font}`; ctx.fillStyle = color; ctx.textAlign = 'left';
  ctx.fillText(icon, startX, cy + 2);

  ctx.font = `800 18px ${font}`; ctx.letterSpacing = '2px';
  ctx.fillText(text, startX + iconW + gap, cy + 2);
  ctx.letterSpacing = '0px';
}
function card(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, accentColor: string, label: string, value: string, desc: string, font: string) {
  rr(ctx, x, y, w, h, 12); ctx.fillStyle = C.card; ctx.fill();
  ctx.fillStyle = accentColor; ctx.fillRect(x, y + 18, 5, h - 36);
  ctx.font = `600 14px ${font}`; ctx.fillStyle = C.secondary; ctx.textAlign = 'left';
  ctx.letterSpacing = '2px'; ctx.fillText(label, x + 26, y + 44); ctx.letterSpacing = '0px';
  ctx.font = `800 42px ${font}`; ctx.fillStyle = C.white; ctx.fillText(value, x + 26, y + 104);
  ctx.font = `400 16px ${font}`; ctx.fillStyle = C.muted;
  const words = desc.split(' '); let line = ''; let ly = y + 144;
  for (const w_ of words) { const t = line + w_ + ' '; if (ctx.measureText(t).width > w - 44 && line) { ctx.fillText(line.trim(), x + 26, ly); line = w_ + ' '; ly += 24; } else line = t; }
  ctx.fillText(line.trim(), x + 26, ly);
}
function growthRow(ctx: CanvasRenderingContext2D, font: string, yr: string, users: string, rev: string, mult: string, barProg: number, barX: number, bW: number, y: number, color: string) {
  const ML = 100;
  ctx.font = `700 14px ${font}`; ctx.fillStyle = color; ctx.textAlign = 'left';
  ctx.letterSpacing = '2px'; ctx.fillText(yr, ML, y); ctx.letterSpacing = '0px';
  ctx.font = `600 28px ${font}`; ctx.fillStyle = C.white; ctx.fillText(users, ML, y + 36);

  // Big, glowing revenue text
  ctx.font = `800 36px ${font}`; ctx.fillStyle = color;
  ctx.shadowColor = color; ctx.shadowBlur = Math.min(barProg * 30, 30);
  ctx.fillText(rev, ML + 300, y + 36);
  ctx.shadowBlur = 0;

  if (mult) { ctx.font = `900 36px ${font}`; ctx.fillStyle = color; ctx.fillText(mult, ML + 520, y + 36); }
  const bY = y + 56, bH = 8;
  rr(ctx, barX, bY, bW, bH, 4); ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fill();
  if (barProg > 0.001) {
    ctx.shadowColor = color; ctx.shadowBlur = 12;
    rr(ctx, barX, bY, bW * Math.min(barProg, 1), bH, 4); ctx.fillStyle = color; ctx.fill();
    ctx.shadowBlur = 0;
  }
}
function thesisPill(ctx: CanvasRenderingContext2D, font: string, title: string, sub: string, color: string, cx: number, cy: number) {
  const cw = 530, ch = 140;
  rr(ctx, cx - cw / 2, cy - ch / 2, cw, ch, 12); ctx.fillStyle = C.card; ctx.fill();
  ctx.fillStyle = color; ctx.fillRect(cx - cw / 2, cy - ch / 2, cw, 5);
  ctx.font = `800 32px ${font}`; ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.fillText(title, cx, cy - 10);
  ctx.font = `500 18px ${font}`; ctx.fillStyle = C.muted; ctx.fillText(sub, cx, cy + 30);
}

// ─── Render frame ─────────────────────────────────────────────
export function renderFrame(ctx: CanvasRenderingContext2D, S: AS, fontReady: boolean) {
  const fn = fontReady ? 'Inter' : 'system-ui';
  // Background
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, C.bg1); bg.addColorStop(1, C.bg2);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  // Subtle grid
  ctx.strokeStyle = 'rgba(255,255,255,0.025)'; ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 80) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y <= H; y += 80) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

  // ── SCENE 1: LOGO ──
  if (S.s1_badge > 0.01) {
    ctx.save(); ctx.globalAlpha = S.s1_badge;
    badge(ctx, '✦', 'INVESTOR BRIEFING 2026', W / 2, 72, C.blue, fn); ctx.restore();
  }
  if (S.s1_logo > 0.01) {
    ctx.save(); ctx.globalAlpha = S.s1_logo;
    ctx.translate(W / 2, H / 2 - 30); ctx.scale(S.s1_logoSc, S.s1_logoSc);
    ctx.font = `900 90px ${fn}`; ctx.fillStyle = C.white;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '14px';
    ctx.fillText('CONTINUUM', 0, 0); ctx.letterSpacing = '0px'; ctx.restore();
  }
  if (S.s1_line > 0.1) {
    ctx.save(); ctx.globalAlpha = S.s1_logo;
    ctx.strokeStyle = C.gold; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(W / 2 - S.s1_line, H / 2 + 28); ctx.lineTo(W / 2 + S.s1_line, H / 2 + 28); ctx.stroke();
    ctx.restore();
  }
  if (S.s1_tag > 0.01) {
    ctx.save(); ctx.globalAlpha = S.s1_tag; ctx.translate(0, S.s1_tagY);
    ctx.font = `300 20px ${fn}`; ctx.fillStyle = C.secondary;
    ctx.textAlign = 'center'; ctx.letterSpacing = '3px';
    ctx.fillText('MEMORIAL PLATFORM  ·  SWITZERLAND → EUROPE', W / 2, H / 2 + 78);
    ctx.letterSpacing = '0px'; ctx.restore();
  }

  // ── SCENE 2: PROBLEM ──
  const drawLine = (txt: string, y: number, op: number, oY: number, sz: number, col: string) => {
    if (op < 0.01) return; ctx.save(); ctx.globalAlpha = op; ctx.translate(0, oY);
    ctx.font = `${sz > 45 ? 800 : 500} ${sz}px ${fn}`; ctx.fillStyle = col;
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(txt, W / 2, y); ctx.restore();
  };
  drawLine('Every life has a story worth preserving.', H / 2 - 60, S.s2_l1, S.s2_l1Y, 52, C.white);
  drawLine('Most of them fade away.', H / 2 + 30, S.s2_l2, S.s2_l2Y, 48, C.secondary);
  drawLine('We built a solution.', H / 2 + 120, S.s2_l3, S.s2_l3Y, 48, C.blueLight);

  // ── SCENE 3: SOLUTION ──
  if (S.s3_head > 0.01) {
    ctx.save(); ctx.globalAlpha = S.s3_head; ctx.translate(0, S.s3_headY);
    ctx.font = `700 24px ${fn}`; ctx.fillStyle = C.blueLight;
    ctx.textAlign = 'left'; ctx.letterSpacing = '2px'; ctx.fillText('CONTINUUM', 100, 62); ctx.letterSpacing = '0px';
    ctx.font = `800 68px ${fn}`; ctx.fillStyle = C.white; ctx.textAlign = 'center';
    ctx.fillText('A digital memorial platform', W / 2, H / 2 - 50); ctx.restore();
  }
  if (S.s3_sub > 0.01) {
    ctx.save(); ctx.globalAlpha = S.s3_sub; ctx.translate(0, S.s3_subY);
    ctx.font = `400 32px ${fn}`; ctx.fillStyle = C.secondary; ctx.textAlign = 'center';
    ctx.fillText('Keeping stories alive — forever.', W / 2, H / 2 + 18); ctx.restore();
  }
  const fx = W / 2, fgap = 380;
  if (S.s3_f1 > 0.01) { ctx.save(); ctx.globalAlpha = S.s3_f1; ctx.translate(0, S.s3_f1Y); badge(ctx, '∞', 'SUBSCRIPTION', fx - fgap, H / 2 + 110, C.green, fn); ctx.restore(); }
  if (S.s3_f2 > 0.01) { ctx.save(); ctx.globalAlpha = S.s3_f2; ctx.translate(0, S.s3_f2Y); badge(ctx, '✚', 'SWISS-MADE', fx, H / 2 + 110, C.blue, fn); ctx.restore(); }
  if (S.s3_f3 > 0.01) { ctx.save(); ctx.globalAlpha = S.s3_f3; ctx.translate(0, S.s3_f3Y); badge(ctx, '★', 'EU-READY', fx + fgap, H / 2 + 110, C.purple, fn); ctx.restore(); }

  // ── SCENE 4: REVENUE ──
  if (S.s4_head > 0.01) {
    ctx.save(); ctx.globalAlpha = S.s4_head;
    ctx.font = `300 18px ${fn}`; ctx.fillStyle = C.blueLight; ctx.textAlign = 'left';
    ctx.letterSpacing = '3px'; ctx.fillText('REVENUE ARCHITECTURE', 100, 118); ctx.letterSpacing = '0px';
    ctx.font = `800 68px ${fn}`; ctx.fillStyle = C.white; ctx.fillText('Three revenue streams.', 100, 190); ctx.restore();
  }
  const cY = 265, cH = 230, cW = 340, cG = 30;
  if (S.s4_c1 > 0.01) { ctx.save(); ctx.globalAlpha = S.s4_c1; ctx.translate(0, S.s4_c1Y); card(ctx, 100, cY, cW, cH, C.green, 'SUBSCRIPTION', 'CHF 12 / month', 'CHF 144/year · Core recurring revenue', fn); ctx.restore(); }
  if (S.s4_c2 > 0.01) { ctx.save(); ctx.globalAlpha = S.s4_c2; ctx.translate(0, S.s4_c2Y); card(ctx, 100 + cW + cG, cY, cW, cH, C.blue, 'ACTIVATION FEE', 'CHF 150', 'One-time per memorial creation', fn); ctx.restore(); }
  if (S.s4_c3 > 0.01) { ctx.save(); ctx.globalAlpha = S.s4_c3; ctx.translate(0, S.s4_c3Y); card(ctx, 100 + 2 * (cW + cG), cY, cW, cH, C.purple, 'PREMIUM ADD-ONS', '~CHF 50 avg', '10–20% of users · margin uplift', fn); ctx.restore(); }

  // ── SCENE 5: UNIT ECONOMICS ──
  if (S.s5_head > 0.01) {
    ctx.save(); ctx.globalAlpha = S.s5_head;
    ctx.font = `300 15px ${fn}`; ctx.fillStyle = C.blueLight; ctx.textAlign = 'center';
    ctx.letterSpacing = '3px'; ctx.fillText('UNIT ECONOMICS', W / 2, 96); ctx.letterSpacing = '0px'; ctx.restore();
  }
  if (S.s5_cacOp > 0.01) {
    ctx.save(); ctx.globalAlpha = S.s5_cacOp;
    const cx = W / 2 - 320;
    ctx.font = `400 17px ${fn}`; ctx.fillStyle = C.secondary; ctx.textAlign = 'center'; ctx.fillText('Customer Acquisition Cost', cx, 190);
    ctx.font = `800 78px ${fn}`; ctx.fillStyle = C.white; ctx.fillText(`CHF ${Math.round(S.s5_cac)}`, cx, 296); ctx.restore();
  }
  if (S.s5_ltvOp > 0.01) {
    ctx.save(); ctx.globalAlpha = S.s5_ltvOp;
    const cx = W / 2 + 320;
    ctx.font = `400 17px ${fn}`; ctx.fillStyle = C.secondary; ctx.textAlign = 'center'; ctx.fillText('Lifetime Value', cx, 190);
    ctx.font = `800 78px ${fn}`; ctx.fillStyle = C.white; ctx.fillText(`CHF ${Math.round(S.s5_ltv)}`, cx, 296); ctx.restore();
  }
  if (S.s5_cacOp > 0.5 && S.s5_ltvOp > 0.5) {
    ctx.save(); ctx.globalAlpha = Math.min(S.s5_cacOp, S.s5_ltvOp) * 0.4;
    ctx.strokeStyle = C.border; ctx.lineWidth = 1; ctx.setLineDash([5, 5]);
    ctx.beginPath(); ctx.moveTo(W / 2, 150); ctx.lineTo(W / 2, 360); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
  }
  if (S.s5_ratioOp > 0.01) {
    ctx.save(); ctx.globalAlpha = S.s5_ratioOp;

    // Base Case 9x
    ctx.translate(W / 2 - 250, H / 2 + 130); ctx.scale(S.s5_ratioSc, S.s5_ratioSc);
    ctx.shadowColor = C.gold; ctx.shadowBlur = 50;
    ctx.font = `900 130px ${fn}`; ctx.fillStyle = C.gold;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${Math.round(S.s5_ratio)}×`, 0, 0); ctx.shadowBlur = 0;
    ctx.font = `300 20px ${fn}`; ctx.fillStyle = C.secondary;
    ctx.fillText('Base Case', 0, 90);
    ctx.font = `400 14px ${fn}`; ctx.fillStyle = C.muted;
    ctx.fillText('LTV CHF 900 ÷ CAC CHF 100', 0, 120);

    // Stress Case 4-5x
    ctx.setTransform(1, 0, 0, 1, 0, 0); // reset transform
    ctx.translate(W / 2 + 250, H / 2 + 130); ctx.scale(S.s5_ratioSc, S.s5_ratioSc);
    ctx.font = `900 130px ${fn}`; ctx.fillStyle = C.white;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(Math.round(S.s5_ratio) >= 4 ? '4–5×' : '0×', 0, 0);
    ctx.font = `300 20px ${fn}`; ctx.fillStyle = C.secondary;
    ctx.fillText('Stress Case', 0, 90);
    ctx.font = `400 14px ${fn}`; ctx.fillStyle = C.muted;
    ctx.fillText('LTV CHF 900 ÷ CAC CHF 200', 0, 120);

    ctx.restore();
    ctx.save(); ctx.globalAlpha = S.s5_ratioOp;
    ctx.font = `400 20px ${fn}`; ctx.fillStyle = C.secondary; ctx.textAlign = 'center';
    ctx.fillText('LTV / CAC Ratio signals exceptional capital efficiency (vs 3× investor benchmark).', W / 2, 636); ctx.restore();
  }

  // ── SCENE 6: GROWTH ──
  if (S.s6_head > 0.01) {
    ctx.save(); ctx.globalAlpha = S.s6_head;
    ctx.font = `300 18px ${fn}`; ctx.fillStyle = C.blueLight; ctx.textAlign = 'left';
    ctx.letterSpacing = '3px'; ctx.fillText('GROWTH TRAJECTORY', 100, 96); ctx.letterSpacing = '0px';
    ctx.font = `800 58px ${fn}`; ctx.fillStyle = C.white; ctx.fillText('3 Years. 25× Revenue.', 100, 168); ctx.restore();
  }
  const bX = 560, bW = 620;
  if (S.s6_y1Op > 0.01) { ctx.save(); ctx.globalAlpha = S.s6_y1Op; growthRow(ctx, fn, 'YEAR 1', '1,000 users', `CHF ${fmtNum(S.s6_y1Rev)}`, '', S.s6_y1Bar, bX, bW, 260, C.green); ctx.restore(); }
  if (S.s6_y2Op > 0.01) { ctx.save(); ctx.globalAlpha = S.s6_y2Op; growthRow(ctx, fn, 'YEAR 2', `${Math.round(S.s6_y2U).toLocaleString()} users`, `CHF ${fmtNum(S.s6_y2Rev)}`, '7×', S.s6_y2Bar, bX, bW, 380, C.blue); ctx.restore(); }
  if (S.s6_y3Op > 0.01) { ctx.save(); ctx.globalAlpha = S.s6_y3Op; growthRow(ctx, fn, 'YEAR 3', `${Math.round(S.s6_y3U).toLocaleString()} users`, `CHF ${fmtNum(S.s6_y3Rev)}`, '25×', S.s6_y3Bar, bX, bW, 500, C.gold); ctx.restore(); }

  // ── SCENE 7: THESIS ──
  if (S.s7_head > 0.01) {
    ctx.save(); ctx.globalAlpha = S.s7_head;
    ctx.font = `800 68px ${fn}`; ctx.fillStyle = C.white; ctx.textAlign = 'center';
    ctx.fillText('Why the Numbers Work', W / 2, 128); ctx.restore();
  }
  const pills = [
    { t: '9× LTV/CAC', s: 'Best-in-class capital efficiency', c: C.gold, cx: 310, cy: 305 },
    { t: 'Recurring Revenue', s: 'Annual subscriptions — predictable cash', c: C.green, cx: 970, cy: 305 },
    { t: 'CH → EU Expansion', s: 'Swiss pilot → pan-European scale', c: C.blue, cx: 310, cy: 510 },
    { t: '25× in 3 Years', s: 'CHF 170K → CHF 4.3M conservative', c: C.purple, cx: 970, cy: 510 },
  ];
  const pOps = [S.s7_p1, S.s7_p2, S.s7_p3, S.s7_p4];
  const pYs = [S.s7_p1Y, S.s7_p2Y, S.s7_p3Y, S.s7_p4Y];
  pills.forEach((p, i) => {
    if (pOps[i] < 0.01) return;
    ctx.save(); ctx.globalAlpha = pOps[i]; ctx.translate(0, pYs[i]);
    thesisPill(ctx, fn, p.t, p.s, p.c, p.cx, p.cy); ctx.restore();
  });

  // ── SCENE 8: CLOSING ──
  if (S.s8_title > 0.01) {
    ctx.save(); ctx.globalAlpha = S.s8_title; ctx.translate(0, S.s8_titleY);
    ctx.shadowColor = C.blueLight; ctx.shadowBlur = 60;
    ctx.font = `900 110px ${fn}`; ctx.fillStyle = C.white;
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.letterSpacing = '18px';
    ctx.fillText('CONTINUUM', W / 2, H / 2 - 44); ctx.shadowBlur = 0; ctx.letterSpacing = '0px'; ctx.restore();
  }
  if (S.s8_sub > 0.01) {
    ctx.save(); ctx.globalAlpha = S.s8_sub;
    ctx.font = `400 36px ${fn}`; ctx.fillStyle = C.secondary; ctx.textAlign = 'center';
    ctx.fillText("Let's build the future of memory together.", W / 2, H / 2 + 30); ctx.restore();
  }
  if (S.s8_cta > 0.01) {
    ctx.save(); ctx.globalAlpha = S.s8_cta;
    ctx.translate(W / 2, H / 2 + 130); ctx.scale(S.s8_ctaSc, S.s8_ctaSc);
    const grd = ctx.createLinearGradient(-180, 0, 180, 0);
    grd.addColorStop(0, '#2563EB'); grd.addColorStop(1, '#7C3AED');
    ctx.fillStyle = grd; rr(ctx, -180, -36, 360, 72, 36); ctx.fill();
    ctx.font = `700 22px ${fn}`; ctx.fillStyle = C.white;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Schedule a Conversation', 0, 0); ctx.restore();
  }

  // ── PROGRESS BAR ──
  ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(0, H - 3, W, 3);
  ctx.fillStyle = C.blue; ctx.fillRect(0, H - 3, S.progress * W, 3);
}

// ─── Timeline builder ─────────────────────────────────────────
export type AudioEvent = 'chime' | 'whoosh' | 'impact' | 'tick' | 'rise';
export type AudioCB = (evt: AudioEvent) => void;

export function buildTimeline(S: AS, onAudio?: AudioCB): gsap.core.Timeline {
  const tl = gsap.timeline({ paused: true });
  const a = (evt: AudioEvent, at: number) => { if (onAudio) tl.call(() => onAudio(evt), [], at); };

  // Progress bar
  tl.to(S, { progress: 1, duration: TOTAL_DURATION, ease: 'none' }, 0);

  // ── S1: Logo (0-4s)
  a('chime', 0.3);
  tl.to(S, { s1_badge: 1, duration: 0.6 }, 0.3);
  tl.to(S, { s1_logo: 1, s1_logoSc: 1, duration: 1.0, ease: 'power3.out' }, 0.7);
  tl.to(S, { s1_line: 250, duration: 0.9, ease: 'power2.out' }, 1.4);
  tl.to(S, { s1_tag: 1, s1_tagY: 0, duration: 0.7 }, 2.0);
  tl.to(S, { s1_logo: 0, s1_tag: 0, s1_badge: 0, s1_line: 0, duration: 0.7 }, 3.4);

  // ── S2: Problem (4-8s)
  a('whoosh', 4.1);
  tl.to(S, { s2_l1: 1, s2_l1Y: 0, duration: 0.8, ease: 'power2.out' }, 4.2);
  tl.to(S, { s2_l2: 1, s2_l2Y: 0, duration: 0.8, ease: 'power2.out' }, 5.1);
  tl.to(S, { s2_l3: 1, s2_l3Y: 0, duration: 0.8, ease: 'power2.out' }, 6.0);
  tl.to(S, { s2_l1: 0, s2_l2: 0, s2_l3: 0, duration: 0.7 }, 7.5);

  // ── S3: Solution (8-13s)
  a('whoosh', 8.3);
  tl.to(S, { s3_head: 1, s3_headY: 0, duration: 0.8, ease: 'power2.out' }, 8.5);
  tl.to(S, { s3_sub: 1, s3_subY: 0, duration: 0.7 }, 9.3);
  a('tick', 10.0); tl.to(S, { s3_f1: 1, s3_f1Y: 0, duration: 0.6 }, 10.0);
  a('tick', 10.4); tl.to(S, { s3_f2: 1, s3_f2Y: 0, duration: 0.6 }, 10.4);
  a('tick', 10.8); tl.to(S, { s3_f3: 1, s3_f3Y: 0, duration: 0.6 }, 10.8);
  tl.to(S, { s3_head: 0, s3_sub: 0, s3_f1: 0, s3_f2: 0, s3_f3: 0, duration: 0.7 }, 12.4);

  // ── S4: Revenue (13-20s)
  a('whoosh', 13.4);
  tl.to(S, { s4_head: 1, duration: 0.7 }, 13.5);
  a('tick', 14.3); tl.to(S, { s4_c1: 1, s4_c1Y: 0, duration: 0.7, ease: 'back.out(1.4)' }, 14.3);
  a('tick', 15.1); tl.to(S, { s4_c2: 1, s4_c2Y: 0, duration: 0.7, ease: 'back.out(1.4)' }, 15.1);
  a('tick', 15.9); tl.to(S, { s4_c3: 1, s4_c3Y: 0, duration: 0.7, ease: 'back.out(1.4)' }, 15.9);
  tl.to(S, { s4_head: 0, s4_c1: 0, s4_c2: 0, s4_c3: 0, duration: 0.7 }, 19.0);

  // ── S5: Unit Economics (20-27s)
  a('whoosh', 19.9);
  tl.to(S, { s5_head: 1, duration: 0.7 }, 20.0);
  a('rise', 20.6); tl.to(S, { s5_cacOp: 1, s5_cac: 100, duration: 1.6, ease: 'power2.out' }, 20.6);
  a('rise', 21.5); tl.to(S, { s5_ltvOp: 1, s5_ltv: 900, duration: 1.6, ease: 'power2.out' }, 21.5);
  a('impact', 23.0); tl.to(S, { s5_ratioOp: 1, s5_ratioSc: 1, s5_ratio: 9, duration: 1.1, ease: 'power2.out' }, 23.0);
  tl.to(S, { s5_head: 0, s5_cacOp: 0, s5_ltvOp: 0, s5_ratioOp: 0, duration: 0.8 }, 26.0);

  // ── S6: Growth (27-38s)
  a('whoosh', 26.9);
  tl.to(S, { s6_head: 1, duration: 0.7 }, 27.0);
  a('rise', 27.9); tl.to(S, { s6_y1Op: 1, s6_y1Rev: 170000, s6_y1Bar: 0.08, duration: 1.4, ease: 'back.out(1.2)' }, 27.9);
  a('rise', 30.2); tl.to(S, { s6_y2Op: 1, s6_y2U: 7000, s6_y2Rev: 1200000, s6_y2Bar: 0.37, duration: 1.6, ease: 'back.out(1.2)' }, 30.2);
  a('impact', 32.8); tl.to(S, { s6_y3Op: 1, s6_y3U: 25000, s6_y3Rev: 4300000, s6_y3Bar: 1.0, duration: 2.0, ease: 'back.out(1.4)' }, 32.8);
  tl.to(S, { s6_head: 0, s6_y1Op: 0, s6_y2Op: 0, s6_y3Op: 0, duration: 0.8 }, 36.8);

  // ── S7: Investment Thesis (38-43s)
  a('whoosh', 37.9);
  tl.to(S, { s7_head: 1, duration: 0.7 }, 38.0);
  a('tick', 38.8); tl.to(S, { s7_p1: 1, s7_p1Y: 0, duration: 0.6, ease: 'back.out(1.2)' }, 38.8);
  a('tick', 39.3); tl.to(S, { s7_p2: 1, s7_p2Y: 0, duration: 0.6, ease: 'back.out(1.2)' }, 39.3);
  a('tick', 39.8); tl.to(S, { s7_p3: 1, s7_p3Y: 0, duration: 0.6, ease: 'back.out(1.2)' }, 39.8);
  a('tick', 40.3); tl.to(S, { s7_p4: 1, s7_p4Y: 0, duration: 0.6, ease: 'back.out(1.2)' }, 40.3);
  tl.to(S, { s7_head: 0, s7_p1: 0, s7_p2: 0, s7_p3: 0, s7_p4: 0, duration: 0.7 }, 42.0);

  // ── S8: Closing (43-47s)
  a('chime', 43.1);
  tl.to(S, { s8_title: 1, s8_titleY: 0, duration: 1.0, ease: 'power3.out' }, 43.1);
  tl.to(S, { s8_sub: 1, duration: 0.8 }, 44.0);
  tl.to(S, { s8_cta: 1, s8_ctaSc: 1, duration: 0.7, ease: 'back.out(1.5)' }, 44.8);

  return tl;
}
