/**
 * MotionCut Demo Studio — Built-in Synthetic Interactive App Demo Renderer
 * Renders a crisp 1280×720 animated developer workspace (code editor + live terminal +
 * AI agent dashboard + animated cursor clicks) directly onto an offscreen HTML5 Canvas.
 */

import { evaluateDemoStateAtTime, clamp } from './motion-engine.js';

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/**
 * Simple deterministic token coloring for JavaScript snippet lines.
 */
function tokenizeLine(line) {
  const tokens = [];
  const regex = /(".*?"|'.*?'|\b(?:import|from|export|function|const|return|true|false)\b|\b\d+(?:\.\d+)?\b|[{}()[\].,:;]|\/\/.*$|\s+|[^\s{}()[\].,:;"']+)/g;
  let match;
  while ((match = regex.exec(line)) !== null) {
    const text = match[0];
    let color = '#e2e8f0';
    if (/^["']/.test(text)) color = '#86efac';
    else if (/^(import|from|export|function|const|return)$/.test(text)) color = '#c084fc';
    else if (/^(true|false|\d+(\.\d+)?)$/.test(text)) color = '#fbbf24';
    else if (/^[{}()[\].,:;]$/.test(text)) color = '#94a3b8';
    else if (/^\/\//.test(text)) color = '#64748b';
    else if (/^(evaluateCameraAtTime|computeFrameLayout|renderProductShowcase|drawCinematicFrame)$/.test(text)) {
      color = '#38bdf8';
    }
    tokens.push({ text, color });
  }
  return tokens;
}

/**
 * Renders the synthetic interactive product demo scene onto `ctx` (expected 1280×720).
 * Returns the evaluated demo state (including cursor position) so the compositor can
 * synchronize Cursor Spotlight effects.
 */
export function renderDemoScene(ctx, storyboard, timeSec) {
  const W = storyboard.width || 1280;
  const H = storyboard.height || 720;
  const state = evaluateDemoStateAtTime(storyboard, timeSec);

  ctx.save();

  // Base workspace background
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0b0e17');
  bg.addColorStop(1, '#0f1422');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle architectural grid lines
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.04)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < W; gx += 40) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, H);
    ctx.stroke();
  }
  for (let gy = 0; gy < H; gy += 40) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(W, gy);
    ctx.stroke();
  }

  // Top App Header Bar (inside simulated app)
  const topH = 54;
  ctx.fillStyle = '#111626';
  ctx.fillRect(0, 0, W, topH);
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(0, topH - 1, W, 1);

  // App Brand Pill
  drawRoundedRect(ctx, 20, 13, 28, 28, 8);
  const logoGrad = ctx.createLinearGradient(20, 13, 48, 41);
  logoGrad.addColorStop(0, '#6366f1');
  logoGrad.addColorStop(1, '#22d3ee');
  ctx.fillStyle = logoGrad;
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 14px ui-sans-serif, system-ui, -apple-system, sans-serif';
  ctx.fillText('M', 28, 32);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '600 15px ui-sans-serif, system-ui, -apple-system, sans-serif';
  ctx.fillText('MotionCut Workspace', 60, 32);

  // Phase Tabs in top bar
  const tabs = [
    { id: 'code', label: 'Engine' },
    { id: 'agent-run', label: 'Agent QA' },
    { id: 'deploy-live', label: 'WebM Export' }
  ];
  let tabX = 270;
  for (const tab of tabs) {
    const active = state.phase === tab.id;
    drawRoundedRect(ctx, tabX, 13, 114, 28, 7);
    ctx.fillStyle = active ? 'rgba(99, 102, 241, 0.24)' : 'rgba(255, 255, 255, 0.03)';
    ctx.fill();
    if (active) {
      ctx.strokeStyle = 'rgba(129, 140, 248, 0.55)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.fillStyle = active ? '#e0e7ff' : '#94a3b8';
    ctx.font = '600 12px ui-sans-serif, system-ui, -apple-system, sans-serif';
    ctx.fillText(tab.label, tabX + 18, 31);
    tabX += 124;
  }

  // Publish CTA Button (top right — gets clicked at end of storyboard)
  const deployDone = state.deployProgress >= 0.85;
  drawRoundedRect(ctx, W - 210, 11, 186, 32, 8);
  const ctaGrad = ctx.createLinearGradient(W - 210, 11, W - 24, 43);
  if (deployDone) {
    ctaGrad.addColorStop(0, '#059669');
    ctaGrad.addColorStop(1, '#10b981');
  } else {
    ctaGrad.addColorStop(0, '#4f46e5');
    ctaGrad.addColorStop(1, '#7c3aed');
  }
  ctx.fillStyle = ctaGrad;
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 12.5px ui-sans-serif, system-ui, -apple-system, sans-serif';
  ctx.fillText(deployDone ? '✓ WebM Ready (720p30)' : '● Export WebM Build', W - 190, 31);

  // Layout Columns
  const sideW = 218;
  const rightW = 360;
  const centerX = sideW + 16;
  const centerW = W - sideW - rightW - 44;
  const bodyY = topH + 16;
  const editorH = 382;
  const termY = bodyY + editorH + 14;
  const termH = H - termY - 16;

  // 1. Left File Explorer Sidebar
  drawRoundedRect(ctx, 16, bodyY, sideW - 14, H - bodyY - 16, 12);
  ctx.fillStyle = '#101524';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.stroke();

  ctx.fillStyle = '#64748b';
  ctx.font = '700 11px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('EXPLORER', 32, bodyY + 28);

  const files = [
    { name: 'src/motion-engine.js', tag: 'ESM', active: true },
    { name: 'src/compositor.js', tag: '2D', active: false },
    { name: 'src/demo-renderer.js', tag: 'UI', active: false },
    { name: 'tests/motion.test.js', tag: '20✓', active: false },
    { name: 'project.motioncut.json', tag: 'v1', active: false }
  ];
  files.forEach((f, idx) => {
    const fy = bodyY + 46 + idx * 38;
    drawRoundedRect(ctx, 24, fy, sideW - 30, 30, 7);
    ctx.fillStyle = f.active ? 'rgba(99, 102, 241, 0.2)' : 'transparent';
    ctx.fill();
    ctx.fillStyle = f.active ? '#e2e8f0' : '#94a3b8';
    ctx.font = '500 12px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(f.name, 34, fy + 19);

    ctx.fillStyle = f.active ? '#818cf8' : '#475569';
    ctx.font = '700 10px ui-monospace, monospace';
    ctx.fillText(f.tag, sideW - 38, fy + 19);
  });

  // Preset Badge Card at bottom of sidebar
  drawRoundedRect(ctx, 26, H - 150, sideW - 34, 118, 10);
  ctx.fillStyle = 'rgba(30, 41, 59, 0.55)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(99, 102, 241, 0.25)';
  ctx.stroke();

  ctx.fillStyle = '#a5b4fc';
  ctx.font = '700 11px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('SPRING PHYSICS', 38, H - 125);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 13px ui-monospace, monospace';
  ctx.fillText('ω = 7.2 rad/s', 38, H - 101);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 11.5px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('Critically damped', 38, H - 79);
  ctx.fillText('Zero dependencies', 38, H - 60);

  // 2. Center Code Editor Panel
  drawRoundedRect(ctx, centerX, bodyY, centerW, editorH, 12);
  ctx.fillStyle = '#0e1320';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.07)';
  ctx.stroke();

  // Editor Tab Strip
  ctx.fillStyle = '#131a2c';
  drawRoundedRect(ctx, centerX, bodyY, centerW, 36, 12);
  ctx.fill();
  ctx.fillStyle = '#0e1320';
  ctx.fillRect(centerX, bodyY + 24, centerW, 12);
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(centerX, bodyY + 35, centerW, 1);

  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(centerX + 18, bodyY + 18, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 12px ui-monospace, Menlo, monospace';
  ctx.fillText('src/motion-engine.js', centerX + 32, bodyY + 22);

  // Code Highlight Band on active line
  const activeLineIdx = Math.min(
    storyboard.codeLines.length - 1,
    Math.floor(state.progress * storyboard.codeLines.length)
  );
  ctx.fillStyle = 'rgba(99, 102, 241, 0.12)';
  ctx.fillRect(centerX + 1, bodyY + 52 + activeLineIdx * 28, centerW - 2, 26);

  // Render Syntax-Highlighted Code Lines with typing progress
  let remainingChars = state.typedChars;
  ctx.font = '500 13px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
  (storyboard.codeLines || []).forEach((line, idx) => {
    const ly = bodyY + 70 + idx * 28;
    // Line number
    ctx.fillStyle = idx === activeLineIdx ? '#818cf8' : '#475569';
    ctx.fillText(String(idx + 1).padStart(2, ' '), centerX + 16, ly);

    if (remainingChars <= 0 && line.length > 0) return;
    const visibleText = line.slice(0, Math.max(0, remainingChars));
    remainingChars -= line.length;

    let tx = centerX + 52;
    const tokens = tokenizeLine(visibleText);
    for (const tok of tokens) {
      ctx.fillStyle = tok.color;
      ctx.fillText(tok.text, tx, ly);
      tx += ctx.measureText(tok.text).width;
    }

    // Blinking cursor on active typing line
    if (remainingChars <= 0 && remainingChars > -line.length - 1 && Math.floor(timeSec * 2.5) % 2 === 0) {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(tx + 2, ly - 13, 2, 16);
    }
  });

  // Floating Spring Curve Preview Strip inside Editor bottom
  const curveX = centerX + 20;
  const curveY = bodyY + editorH - 76;
  const curveW = centerW - 40;
  drawRoundedRect(ctx, curveX, curveY, curveW, 58, 9);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
  ctx.stroke();

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 11px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('LIVE SPRING CAMERA ENVELOPE', curveX + 14, curveY + 20);
  ctx.fillStyle = '#38bdf8';
  ctx.font = '600 11px ui-monospace, monospace';
  ctx.fillText(`t = ${state.timeSec.toFixed(2)}s`, curveX + curveW - 76, curveY + 20);

  // Plot spring curve
  ctx.beginPath();
  const plotLeft = curveX + 14;
  const plotRight = curveX + curveW - 14;
  const plotBottom = curveY + 48;
  const plotTop = curveY + 27;
  for (let i = 0; i <= 48; i += 1) {
    const u = i / 48;
    const val = 1 - (1 + 7.2 * u) * Math.exp(-7.2 * u);
    const px = plotLeft + u * (plotRight - plotLeft);
    const py = plotBottom - val * (plotBottom - plotTop);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.strokeStyle = '#6366f1';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Animated bead along spring curve
  const beadU = (state.timeSec % 2.4) / 2.4;
  const beadVal = 1 - (1 + 7.2 * beadU) * Math.exp(-7.2 * beadU);
  const bx = plotLeft + beadU * (plotRight - plotLeft);
  const by = plotBottom - beadVal * (plotBottom - plotTop);
  ctx.fillStyle = '#22d3ee';
  ctx.beginPath();
  ctx.arc(bx, by, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // 3. Bottom Integrated Terminal Panel
  drawRoundedRect(ctx, centerX, termY, centerW, termH, 12);
  ctx.fillStyle = '#090c15';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.07)';
  ctx.stroke();

  ctx.fillStyle = '#64748b';
  ctx.font = '700 11px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('TERMINAL — node --test', centerX + 16, termY + 24);

  const visibleTerm = (storyboard.terminalLines || []).slice(0, state.visibleTerminalLines);
  const startLine = Math.max(0, visibleTerm.length - 7);
  ctx.font = '500 12px ui-monospace, SFMono-Regular, Menlo, monospace';
  visibleTerm.slice(startLine).forEach((line, idx) => {
    const ty = termY + 48 + idx * 23;
    if (line.startsWith('$')) ctx.fillStyle = '#38bdf8';
    else if (line.includes('✔') || line.includes('✓')) ctx.fillStyle = '#34d399';
    else if (line.startsWith('ℹ')) ctx.fillStyle = '#a5b4fc';
    else ctx.fillStyle = '#cbd5e1';
    ctx.fillText(line, centerX + 16, ty);
  });

  // 4. Right AI Agent & Live Metrics Panel
  const rightX = centerX + centerW + 14;
  drawRoundedRect(ctx, rightX, bodyY, rightW, H - bodyY - 16, 12);
  ctx.fillStyle = '#101524';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.07)';
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 13px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('Studio Pipeline Telemetry', rightX + 18, bodyY + 30);

  // Live Status Pill
  drawRoundedRect(ctx, rightX + rightW - 92, bodyY + 13, 74, 24, 12);
  ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
  ctx.fill();
  ctx.fillStyle = '#34d399';
  ctx.font = '700 11px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('● 60 FPS', rightX + rightW - 80, bodyY + 29);

  // Two KPI Stat Cards
  const cardW = (rightW - 48) / 2;
  const kpiY = bodyY + 50;
  const kpis = [
    { label: 'FRAME TIME', value: `${state.latencyMs} ms`, accent: '#38bdf8' },
    { label: 'UNIT TESTS', value: `${state.testsPassed}/20 PASS`, accent: '#34d399' }
  ];
  kpis.forEach((kpi, idx) => {
    const kx = rightX + 18 + idx * (cardW + 12);
    drawRoundedRect(ctx, kx, kpiY, cardW, 74, 10);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.stroke();

    ctx.fillStyle = '#64748b';
    ctx.font = '700 10px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText(kpi.label, kx + 12, kpiY + 24);
    ctx.fillStyle = kpi.accent;
    ctx.font = '700 20px ui-monospace, Menlo, monospace';
    ctx.fillText(kpi.value, kx + 12, kpiY + 54);
  });

  // Agent Workflow Checklist
  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 11px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('RENDER & EXPORT PIPELINE', rightX + 18, kpiY + 104);

  const steps = [
    { title: 'Parse .motioncut.json timeline', sub: 'Schema v1.0 validated' },
    { title: 'Evaluate spring camera track', sub: 'Critically damped zoom & tilt' },
    { title: 'Composite Canvas 2D layers', sub: 'Mesh backdrop + macOS chrome' },
    { title: 'Encode local WebM stream', sub: 'MediaRecorder VP9/VP8 30fps' }
  ];
  steps.forEach((step, idx) => {
    const sy = kpiY + 120 + idx * 66;
    const done = idx < state.agentStepIndex || state.deployProgress > 0.9;
    const active = idx === state.agentStepIndex && !done;

    drawRoundedRect(ctx, rightX + 18, sy, rightW - 36, 54, 10);
    ctx.fillStyle = active ? 'rgba(99, 102, 241, 0.16)' : 'rgba(15, 23, 42, 0.52)';
    ctx.fill();
    ctx.strokeStyle = active ? 'rgba(129, 140, 248, 0.55)' : 'rgba(255,255,255,0.05)';
    ctx.stroke();

    // Status Circle
    ctx.beginPath();
    ctx.arc(rightX + 38, sy + 27, 9, 0, Math.PI * 2);
    ctx.fillStyle = done ? '#10b981' : active ? '#6366f1' : '#334155';
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 11px ui-sans-serif, sans-serif';
    ctx.fillText(done ? '✓' : String(idx + 1), rightX + 34, sy + 31);

    ctx.fillStyle = done || active ? '#f1f5f9' : '#94a3b8';
    ctx.font = '600 12.5px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText(step.title, rightX + 58, sy + 24);
    ctx.fillStyle = '#64748b';
    ctx.font = '500 11px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText(step.sub, rightX + 58, sy + 41);
  });

  // Real-time Frame Throughput Sparkline Card at bottom of right panel
  const chartY = H - 178;
  drawRoundedRect(ctx, rightX + 18, chartY, rightW - 36, 144, 10);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.stroke();

  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 10.5px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('COMPOSITOR THROUGHPUT (60 FPS)', rightX + 32, chartY + 24);

  const barCount = 16;
  const barGap = 6;
  const availChartW = rightW - 64;
  const barW = (availChartW - barGap * (barCount - 1)) / barCount;
  for (let i = 0; i < barCount; i += 1) {
    const wave = 0.45 + 0.45 * Math.sin(timeSec * 3.1 + i * 0.55);
    const bh = Math.round(clamp(wave, 0.2, 0.96) * 82);
    const bxBar = rightX + 32 + i * (barW + barGap);
    const byBar = chartY + 126 - bh;
    const barGrad = ctx.createLinearGradient(bxBar, byBar, bxBar, chartY + 126);
    barGrad.addColorStop(0, '#22d3ee');
    barGrad.addColorStop(1, '#6366f1');
    drawRoundedRect(ctx, bxBar, byBar, barW, bh, 3);
    ctx.fillStyle = barGrad;
    ctx.fill();
  }

  // 5. Render Expanding Click Ripples
  for (const click of state.activeClicks) {
    const cx = click.x * W;
    const cy = click.y * H;
    const radius = 10 + click.progress * 44;
    const alpha = (1 - click.progress) * 0.85;

    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(34, 211, 238, ${alpha.toFixed(3)})`;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.52, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(99, 102, 241, ${(alpha * 0.28).toFixed(3)})`;
    ctx.fill();

    // Action Pill Callout near click
    if (click.label) {
      ctx.save();
      ctx.globalAlpha = clamp(1 - click.progress * 0.9, 0, 1);
      ctx.font = '600 11px ui-sans-serif, system-ui, sans-serif';
      const labelW = ctx.measureText(click.label).width + 18;
      const lx = clamp(cx + 16, 12, W - labelW - 12);
      const ly = clamp(cy - 34 - click.progress * 10, 12, H - 30);
      drawRoundedRect(ctx, lx, ly, labelW, 24, 12);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#e0f2fe';
      ctx.fillText(click.label, lx + 9, ly + 15.5);
      ctx.restore();
    }
  }

  // 6. Render Crisp Animated Vector Cursor
  const curX = state.cursorX * W;
  const curY = state.cursorY * H;
  ctx.save();
  ctx.translate(curX, curY);
  const pressScale = state.isClicking ? 0.84 : 1;
  ctx.scale(pressScale, pressScale);

  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 24);
  ctx.lineTo(6.5, 18.5);
  ctx.lineTo(11.5, 28);
  ctx.lineTo(15, 26);
  ctx.lineTo(10, 16.5);
  ctx.lineTo(18, 16.5);
  ctx.closePath();

  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.restore();

  ctx.restore();
  return state;
}
