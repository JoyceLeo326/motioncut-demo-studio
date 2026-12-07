/**
 * MotionCut Demo Studio — HTML5 Canvas 2D Studio Compositor
 * Renders studio mesh backdrops, spring-eased zoom viewports, macOS window chrome,
 * drop shadows, cursor spotlight, frosted caption pills, and optional editor guides.
 */

import {
  BACKDROPS,
  computeFrameLayout,
  evaluateCameraAtTime,
  evaluateCaptionAtTime,
  clamp
} from './motion-engine.js';

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/**
 * Draws the selected studio gradient + radial mesh blobs across the full canvas.
 */
function drawBackdrop(ctx, width, height, backdropId) {
  const preset = BACKDROPS.find((b) => b.id === backdropId) || BACKDROPS[0];
  const rad = ((preset.angleDeg || 135) * Math.PI) / 180;
  const cx = width / 2;
  const cy = height / 2;
  const diag = Math.hypot(width, height) / 2;

  const grad = ctx.createLinearGradient(
    cx - Math.cos(rad) * diag,
    cy - Math.sin(rad) * diag,
    cx + Math.cos(rad) * diag,
    cy + Math.sin(rad) * diag
  );
  const stops = preset.stops || ['#090d1a', '#151b36', '#0e172a'];
  stops.forEach((color, idx) => {
    grad.addColorStop(idx / Math.max(1, stops.length - 1), color);
  });
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Soft radial studio mesh blobs
  const maxDim = Math.max(width, height);
  for (const blob of preset.meshBlobs || []) {
    const bx = blob.cx * width;
    const by = blob.cy * height;
    const br = blob.r * maxDim;
    const rg = ctx.createRadialGradient(bx, by, 0, bx, by, br);
    rg.addColorStop(0, blob.color);
    rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, width, height);
  }

  // Subtle dark cinema vignette around perimeter
  const vig = ctx.createRadialGradient(cx, cy, maxDim * 0.28, cx, cy, maxDim * 0.78);
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, 'rgba(0, 0, 0, 0.36)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);
}

/**
 * Wraps caption text cleanly across at most 2 lines so it stays readable on 16:9, 1:1, and 9:16.
 */
function wrapCaptionText(ctx, text, maxWidth) {
  const words = text.split(/\s+/);
  const lines = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth || !current) {
      current = test;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 3);
}

/**
 * Renders one complete composited studio frame at `timeSec`.
 * Returns `{ camera, layout, caption }` so interactive canvas handlers stay 100% in sync.
 */
export function renderCompositeFrame(ctx, sourceDrawable, sourceW, sourceH, project, timeSec, options = {}) {
  const canvasW = ctx.canvas.width;
  const canvasH = ctx.canvas.height;
  const style = project.style || {};

  const camera = evaluateCameraAtTime(project.keyframes, timeSec);
  const layout = computeFrameLayout(canvasW, canvasH, sourceW, sourceH, style, camera);
  const caption = evaluateCaptionAtTime(project.captions, timeSec);

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // 1. Studio Backdrop
  drawBackdrop(ctx, canvasW, canvasH, style.backdropId);

  // 2. Transformed Window Group (subtle tilt + drop shadow + clipped chrome & zoomed source)
  const { windowRect, contentRect, sourceCrop, cornerRadius, chromeHeight, shadow } = layout;

  ctx.save();
  if (Math.abs(camera.tiltDeg) > 0.01) {
    ctx.translate(windowRect.centerX, windowRect.centerY);
    ctx.rotate((camera.tiltDeg * Math.PI) / 180);
    ctx.translate(-windowRect.centerX, -windowRect.centerY);
  }

  // Multi-layer studio drop shadow
  if (shadow.intensity > 0.01) {
    ctx.save();
    drawRoundedRectPath(ctx, windowRect.x, windowRect.y, windowRect.width, windowRect.height, cornerRadius);
    ctx.shadowColor = `rgba(0, 0, 0, ${shadow.opacity})`;
    ctx.shadowBlur = shadow.blur;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = shadow.offsetY;
    ctx.fillStyle = '#090b12';
    ctx.fill();
    ctx.restore();
  }

  // Clip rounded window frame
  ctx.save();
  drawRoundedRectPath(ctx, windowRect.x, windowRect.y, windowRect.width, windowRect.height, cornerRadius);
  ctx.clip();

  // Window interior fallback background
  ctx.fillStyle = '#0a0d16';
  ctx.fillRect(windowRect.x, windowRect.y, windowRect.width, windowRect.height);

  // Optional macOS Window Chrome Titlebar
  if (chromeHeight > 0) {
    const barGrad = ctx.createLinearGradient(0, windowRect.y, 0, windowRect.y + chromeHeight);
    barGrad.addColorStop(0, '#1d2233');
    barGrad.addColorStop(1, '#141825');
    ctx.fillStyle = barGrad;
    ctx.fillRect(windowRect.x, windowRect.y, windowRect.width, chromeHeight);

    // Subtle bottom divider
    ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
    ctx.fillRect(windowRect.x, windowRect.y + chromeHeight - 1, windowRect.width, 1);

    // Traffic Lights
    const dotY = windowRect.y + chromeHeight / 2;
    const dotR = clamp(chromeHeight * 0.17, 4.5, 6);
    const dotColors = ['#ff5f57', '#febc2e', '#28c840'];
    dotColors.forEach((col, i) => {
      ctx.beginPath();
      ctx.arc(windowRect.x + 18 + i * (dotR * 3.1), dotY, dotR, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    });

    // Centered Window Title Pill
    const title = style.windowTitle || 'motioncut-studio — product-demo.app';
    ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
    ctx.font = `500 ${Math.round(clamp(chromeHeight * 0.36, 11, 13))}px ui-sans-serif, system-ui, -apple-system, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, windowRect.centerX, dotY + 0.5);
    ctx.textAlign = 'start';
    ctx.textBaseline = 'alphabetic';
  }

  // Draw Clipped Zoomed Source Frame
  if (sourceDrawable && sourceW > 0 && sourceH > 0) {
    ctx.drawImage(
      sourceDrawable,
      sourceCrop.sx,
      sourceCrop.sy,
      sourceCrop.sw,
      sourceCrop.sh,
      contentRect.x,
      contentRect.y,
      contentRect.width,
      contentRect.height
    );
  }

  // Optional Cursor Spotlight Halo
  if (style.cursorSpotlight) {
    const spotSourceX = typeof options.cursorNormX === 'number' ? options.cursorNormX * sourceW : camera.focusX * sourceW;
    const spotSourceY = typeof options.cursorNormY === 'number' ? options.cursorNormY * sourceH : camera.focusY * sourceH;

    const u = (spotSourceX - sourceCrop.sx) / Math.max(1, sourceCrop.sw);
    const v = (spotSourceY - sourceCrop.sy) / Math.max(1, sourceCrop.sh);

    if (u >= -0.15 && u <= 1.15 && v >= -0.15 && v <= 1.15) {
      const sx = contentRect.x + u * contentRect.width;
      const sy = contentRect.y + v * contentRect.height;
      const spotR = Math.min(contentRect.width, contentRect.height) * 0.22;

      const halo = ctx.createRadialGradient(sx, sy, 4, sx, sy, spotR);
      halo.addColorStop(0, 'rgba(56, 189, 248, 0.24)');
      halo.addColorStop(0.45, 'rgba(99, 102, 241, 0.10)');
      halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(contentRect.x, contentRect.y, contentRect.width, contentRect.height);

      // Subtle glowing focus ring
      ctx.beginPath();
      ctx.arc(sx, sy, 18, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  ctx.restore(); // end rounded window clip

  // Crisp 1px glass specular rim around window frame
  drawRoundedRectPath(ctx, windowRect.x + 0.5, windowRect.y + 0.5, windowRect.width - 1, windowRect.height - 1, cornerRadius);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.restore(); // end tilt transform

  // 3. Timed Caption Pill Overlay
  if (caption && caption.alpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = caption.alpha;
    const fontSize = Math.round(clamp(Math.min(canvasW, canvasH) * 0.031, 18, 28));
    ctx.font = `600 ${fontSize}px ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;

    const maxTextW = canvasW * 0.78;
    const lines = wrapCaptionText(ctx, caption.text, maxTextW);
    const lineH = Math.round(fontSize * 1.35);
    const maxLineW = Math.max(...lines.map((l) => ctx.measureText(l).width));

    const padX = Math.round(fontSize * 1.1);
    const padY = Math.round(fontSize * 0.52);
    const pillW = maxLineW + padX * 2;
    const pillH = lines.length * lineH + padY * 2 - Math.round(fontSize * 0.18);
    const pillX = (canvasW - pillW) / 2;
    const bottomMargin = Math.round(clamp(canvasH * 0.055, 24, 62));
    const pillY = canvasH - pillH - bottomMargin;

    // Frosted dark glass pill
    drawRoundedRectPath(ctx, pillX, pillY, pillW, pillH, Math.min(20, pillH / 2));
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = 'rgba(9, 11, 18, 0.84)';
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    lines.forEach((line, idx) => {
      const ly = pillY + padY + lineH * idx + lineH * 0.44;
      ctx.fillText(line, canvasW / 2, ly);
    });
    ctx.restore();
  }

  // 4. Interactive Focus Reticle Guide (editor preview only — NEVER rendered into WebM export!)
  if (options.showEditorGuides && options.reticle && options.reticle.alpha > 0.01) {
    const { focusX, focusY, alpha } = options.reticle;
    const srcX = focusX * sourceW;
    const srcY = focusY * sourceH;
    const u = (srcX - sourceCrop.sx) / Math.max(1, sourceCrop.sw);
    const v = (srcY - sourceCrop.sy) / Math.max(1, sourceCrop.sh);
    if (u >= 0 && u <= 1 && v >= 0 && v <= 1) {
      const rx = contentRect.x + u * contentRect.width;
      const ry = contentRect.y + v * contentRect.height;
      ctx.save();
      ctx.globalAlpha = clamp(alpha, 0, 1);

      ctx.beginPath();
      ctx.arc(rx, ry, 22, 0, Math.PI * 2);
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(rx - 30, ry);
      ctx.lineTo(rx - 12, ry);
      ctx.moveTo(rx + 12, ry);
      ctx.lineTo(rx + 30, ry);
      ctx.moveTo(rx, ry - 30);
      ctx.lineTo(rx, ry - 12);
      ctx.moveTo(rx, ry + 12);
      ctx.lineTo(rx, ry + 30);
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(rx, ry, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = '#22d3ee';
      ctx.fill();
      ctx.restore();
    }
  }

  ctx.restore();
  return { camera, layout, caption };
}
