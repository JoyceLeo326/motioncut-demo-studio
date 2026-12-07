/**
 * MotionCut Demo Studio — Deterministic Motion & Spring Keyframe Engine
 * Pure ES Module compatible with both Browser native ESM and Node.js (>= 20).
 * Zero external dependencies.
 */

export const PROJECT_SCHEMA_ID = 'motioncut.project/v1';
export const PROJECT_SCHEMA_VERSION = '1.0.0';

export const ASPECT_RATIOS = Object.freeze({
  '16:9': Object.freeze({ id: '16:9', label: '16:9 Landscape', width: 1280, height: 720 }),
  '1:1': Object.freeze({ id: '1:1', label: '1:1 Social', width: 1080, height: 1080 }),
  '9:16': Object.freeze({ id: '9:16', label: '9:16 Vertical', width: 720, height: 1280 })
});

export const BACKDROPS = Object.freeze([
  Object.freeze({
    id: 'obsidian-aurora',
    name: 'Obsidian Aurora',
    angleDeg: 135,
    stops: ['#090d1a', '#151b36', '#0e172a'],
    meshBlobs: [
      { cx: 0.18, cy: 0.22, r: 0.58, color: 'rgba(99, 102, 241, 0.42)' },
      { cx: 0.84, cy: 0.78, r: 0.55, color: 'rgba(34, 211, 238, 0.30)' },
      { cx: 0.55, cy: 0.15, r: 0.42, color: 'rgba(168, 85, 247, 0.26)' }
    ],
    swatchCss: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 45%, #0e7490 100%)'
  }),
  Object.freeze({
    id: 'midnight-nebula',
    name: 'Midnight Nebula',
    angleDeg: 145,
    stops: ['#0d0618', '#220b3b', '#0d1128'],
    meshBlobs: [
      { cx: 0.22, cy: 0.76, r: 0.56, color: 'rgba(236, 72, 153, 0.36)' },
      { cx: 0.78, cy: 0.24, r: 0.58, color: 'rgba(124, 58, 237, 0.42)' },
      { cx: 0.50, cy: 0.52, r: 0.44, color: 'rgba(59, 130, 246, 0.22)' }
    ],
    swatchCss: 'linear-gradient(135deg, #2e1065 0%, #6d28d9 52%, #be185d 100%)'
  }),
  Object.freeze({
    id: 'sunset-velvet',
    name: 'Sunset Velvet',
    angleDeg: 130,
    stops: ['#1a0b14', '#3b1125', '#1b102c'],
    meshBlobs: [
      { cx: 0.20, cy: 0.28, r: 0.60, color: 'rgba(251, 113, 133, 0.44)' },
      { cx: 0.80, cy: 0.72, r: 0.56, color: 'rgba(245, 158, 11, 0.34)' },
      { cx: 0.56, cy: 0.20, r: 0.40, color: 'rgba(192, 38, 211, 0.26)' }
    ],
    swatchCss: 'linear-gradient(135deg, #881337 0%, #e11d48 50%, #f59e0b 100%)'
  }),
  Object.freeze({
    id: 'cyber-emerald',
    name: 'Cyber Emerald',
    angleDeg: 140,
    stops: ['#041312', '#072a28', '#091524'],
    meshBlobs: [
      { cx: 0.24, cy: 0.25, r: 0.54, color: 'rgba(16, 185, 129, 0.40)' },
      { cx: 0.78, cy: 0.74, r: 0.56, color: 'rgba(6, 182, 212, 0.34)' },
      { cx: 0.52, cy: 0.82, r: 0.42, color: 'rgba(59, 130, 246, 0.22)' }
    ],
    swatchCss: 'linear-gradient(135deg, #064e3b 0%, #059669 50%, #0891b2 100%)'
  }),
  Object.freeze({
    id: 'nordic-ice',
    name: 'Nordic Ice',
    angleDeg: 135,
    stops: ['#0c1729', '#162c4a', '#111827'],
    meshBlobs: [
      { cx: 0.25, cy: 0.22, r: 0.62, color: 'rgba(125, 211, 252, 0.38)' },
      { cx: 0.82, cy: 0.78, r: 0.54, color: 'rgba(96, 165, 250, 0.34)' },
      { cx: 0.62, cy: 0.30, r: 0.40, color: 'rgba(199, 210, 254, 0.24)' }
    ],
    swatchCss: 'linear-gradient(135deg, #0f172a 0%, #0284c7 52%, #7dd3fc 100%)'
  }),
  Object.freeze({
    id: 'solar-flare',
    name: 'Solar Flare',
    angleDeg: 125,
    stops: ['#1a0e05', '#3b1d08', '#1f0d1c'],
    meshBlobs: [
      { cx: 0.22, cy: 0.30, r: 0.58, color: 'rgba(249, 115, 22, 0.44)' },
      { cx: 0.78, cy: 0.72, r: 0.52, color: 'rgba(234, 179, 8, 0.34)' },
      { cx: 0.72, cy: 0.22, r: 0.45, color: 'rgba(244, 63, 94, 0.28)' }
    ],
    swatchCss: 'linear-gradient(135deg, #7c2d12 0%, #ea580c 52%, #eab308 100%)'
  }),
  Object.freeze({
    id: 'violet-mesh',
    name: 'Violet Mesh',
    angleDeg: 150,
    stops: ['#110c24', '#261754', '#131630'],
    meshBlobs: [
      { cx: 0.16, cy: 0.68, r: 0.58, color: 'rgba(139, 92, 246, 0.46)' },
      { cx: 0.80, cy: 0.24, r: 0.56, color: 'rgba(56, 189, 248, 0.34)' },
      { cx: 0.48, cy: 0.42, r: 0.46, color: 'rgba(232, 121, 249, 0.26)' }
    ],
    swatchCss: 'linear-gradient(135deg, #3b0764 0%, #7c3aed 50%, #38bdf8 100%)'
  }),
  Object.freeze({
    id: 'carbon-minimal',
    name: 'Carbon Minimal',
    angleDeg: 135,
    stops: ['#090a0f', '#141720', '#0c0e14'],
    meshBlobs: [
      { cx: 0.26, cy: 0.24, r: 0.54, color: 'rgba(148, 163, 184, 0.18)' },
      { cx: 0.78, cy: 0.78, r: 0.52, color: 'rgba(99, 102, 241, 0.16)' }
    ],
    swatchCss: 'linear-gradient(135deg, #090a0f 0%, #1e2433 55%, #334155 100%)'
  })
]);

export const DEFAULT_STYLE = Object.freeze({
  backdropId: 'obsidian-aurora',
  paddingPct: 0.09,
  cornerRadius: 16,
  shadowIntensity: 0.68,
  windowChrome: true,
  cursorSpotlight: true,
  windowTitle: 'motioncut-studio — product-demo.app'
});

export const DEFAULT_CAMERA = Object.freeze({
  scale: 1,
  focusX: 0.5,
  focusY: 0.5,
  tiltDeg: 0
});

/**
 * Clamps a numeric value to [min, max].
 */
export function clamp(value, min, max) {
  if (!Number.isFinite(value)) return min;
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

/**
 * Linear interpolation between a and b at factor t.
 */
export function lerp(a, b, t) {
  return a + (b - a) * t;
}

// Critically damped spring normalization constant for omega = 7.2
const SPRING_OMEGA = 7.2;
const SPRING_UNIT_NORM = 1 - (1 + SPRING_OMEGA) * Math.exp(-SPRING_OMEGA);

/**
 * Built-in deterministic easing functions mapping [0, 1] -> [0, 1].
 */
export const EASINGS = Object.freeze({
  linear(t) {
    return clamp(t, 0, 1);
  },

  easeOutExpo(t) {
    const u = clamp(t, 0, 1);
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    return 1 - Math.pow(2, -10 * u);
  },

  easeInOutCubic(t) {
    const u = clamp(t, 0, 1);
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    return u < 0.5
      ? 4 * u * u * u
      : 1 - Math.pow(-2 * u + 2, 3) / 2;
  },

  /**
   * Normalized critically damped spring step response:
   * x'' + 2*w*x' + w^2*x = w^2, x(0) = 0, x'(0) = 0, normalized so f(1) === 1.
   */
  springSmooth(t) {
    const u = clamp(t, 0, 1);
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    const raw = 1 - (1 + SPRING_OMEGA * u) * Math.exp(-SPRING_OMEGA * u);
    return clamp(raw / SPRING_UNIT_NORM, 0, 1);
  }
});

export const EASING_NAMES = Object.freeze(Object.keys(EASINGS));

/**
 * Resolves an easing function by name, falling back to springSmooth.
 */
export function getEasingFn(name) {
  if (typeof name === 'string' && Object.prototype.hasOwnProperty.call(EASINGS, name)) {
    return EASINGS[name];
  }
  return EASINGS.springSmooth;
}

/**
 * Normalizes a single camera keyframe into safe numeric bounds.
 */
export function normalizeKeyframe(kf, index = 0) {
  const safe = kf && typeof kf === 'object' ? kf : {};
  return {
    id: typeof safe.id === 'string' && safe.id.trim() ? safe.id.trim() : `kf-${index + 1}`,
    timeSec: Math.max(0, Number.isFinite(Number(safe.timeSec)) ? Number(safe.timeSec) : 0),
    scale: clamp(Number.isFinite(Number(safe.scale)) ? Number(safe.scale) : 1, 1, 3),
    focusX: clamp(Number.isFinite(Number(safe.focusX)) ? Number(safe.focusX) : 0.5, 0, 1),
    focusY: clamp(Number.isFinite(Number(safe.focusY)) ? Number(safe.focusY) : 0.5, 0, 1),
    tiltDeg: clamp(Number.isFinite(Number(safe.tiltDeg)) ? Number(safe.tiltDeg) : 0, -15, 15),
    easing: EASING_NAMES.includes(safe.easing) ? safe.easing : 'springSmooth'
  };
}

/**
 * Evaluates smooth camera state (scale, focusX, focusY, tiltDeg) at timestamp timeSec.
 * Does not mutate the input keyframes array.
 */
export function evaluateCameraAtTime(keyframes, timeSec) {
  if (!Array.isArray(keyframes) || keyframes.length === 0) {
    return { ...DEFAULT_CAMERA };
  }

  const t = Number.isFinite(timeSec) ? timeSec : 0;
  const sorted = keyframes
    .map((kf, idx) => normalizeKeyframe(kf, idx))
    .sort((a, b) => a.timeSec - b.timeSec);

  if (sorted.length === 1 || t <= sorted[0].timeSec) {
    const first = sorted[0];
    return {
      scale: first.scale,
      focusX: first.focusX,
      focusY: first.focusY,
      tiltDeg: first.tiltDeg
    };
  }

  const last = sorted[sorted.length - 1];
  if (t >= last.timeSec) {
    return {
      scale: last.scale,
      focusX: last.focusX,
      focusY: last.focusY,
      tiltDeg: last.tiltDeg
    };
  }

  for (let i = 0; i < sorted.length - 1; i += 1) {
    const k1 = sorted[i];
    const k2 = sorted[i + 1];
    if (t >= k1.timeSec && t <= k2.timeSec) {
      const span = k2.timeSec - k1.timeSec;
      if (span <= 0) {
        return {
          scale: k2.scale,
          focusX: k2.focusX,
          focusY: k2.focusY,
          tiltDeg: k2.tiltDeg
        };
      }
      const rawU = (t - k1.timeSec) / span;
      const easeFn = getEasingFn(k2.easing);
      const eased = easeFn(rawU);
      return {
        scale: lerp(k1.scale, k2.scale, eased),
        focusX: lerp(k1.focusX, k2.focusX, eased),
        focusY: lerp(k1.focusY, k2.focusY, eased),
        tiltDeg: lerp(k1.tiltDeg, k2.tiltDeg, eased)
      };
    }
  }

  return {
    scale: last.scale,
    focusX: last.focusX,
    focusY: last.focusY,
    tiltDeg: last.tiltDeg
  };
}

/**
 * Evaluates active caption cue and smooth fade-in / fade-out alpha envelope at timeSec.
 */
export function evaluateCaptionAtTime(captions, timeSec, fadeDurationSec = 0.28) {
  if (!Array.isArray(captions) || captions.length === 0 || !Number.isFinite(timeSec)) {
    return null;
  }

  let active = null;
  for (let i = 0; i < captions.length; i += 1) {
    const cap = captions[i];
    if (!cap || typeof cap.text !== 'string' || !cap.text.trim()) continue;
    const startSec = Number(cap.startSec);
    const endSec = Number(cap.endSec);
    if (!Number.isFinite(startSec) || !Number.isFinite(endSec) || endSec <= startSec) continue;
    if (timeSec >= startSec && timeSec <= endSec) {
      if (!active || startSec >= active.startSec) {
        active = {
          id: typeof cap.id === 'string' && cap.id.trim() ? cap.id.trim() : `cap-${i + 1}`,
          text: cap.text.trim(),
          startSec,
          endSec
        };
      }
    }
  }

  if (!active) return null;

  const duration = active.endSec - active.startSec;
  const effectiveFade = Math.max(0.001, Math.min(Math.max(0, fadeDurationSec), duration * 0.4));
  const elapsed = timeSec - active.startSec;
  const remaining = active.endSec - timeSec;

  let alpha = 1;
  if (fadeDurationSec > 0) {
    const fadeIn = clamp(elapsed / effectiveFade, 0, 1);
    const fadeOut = clamp(remaining / effectiveFade, 0, 1);
    // Smoothstep envelope for organic fade transitions
    const smoothIn = fadeIn * fadeIn * (3 - 2 * fadeIn);
    const smoothOut = fadeOut * fadeOut * (3 - 2 * fadeOut);
    alpha = Math.min(smoothIn, smoothOut);
  }

  return {
    ...active,
    alpha: clamp(alpha, 0, 1),
    progress: clamp(elapsed / duration, 0, 1)
  };
}

/**
 * Computes exact deterministic destination geometry, rounded window chrome coordinates,
 * shadow parameters, and strictly clamped source zoom viewport.
 */
export function computeFrameLayout(canvasW, canvasH, sourceW, sourceH, style = {}, camera = {}) {
  const cw = Math.max(1, Number(canvasW) || 1280);
  const ch = Math.max(1, Number(canvasH) || 720);
  const swOrig = Math.max(1, Number(sourceW) || 1280);
  const shOrig = Math.max(1, Number(sourceH) || 720);

  const mergedStyle = {
    ...DEFAULT_STYLE,
    ...(style && typeof style === 'object' ? style : {})
  };

  const paddingPct = clamp(Number(mergedStyle.paddingPct), 0, 0.35);
  const paddingX = cw * paddingPct;
  const paddingY = ch * paddingPct;

  const availW = Math.max(1, cw - paddingX * 2);
  const availH = Math.max(1, ch - paddingY * 2);

  const windowChrome = Boolean(mergedStyle.windowChrome);
  const baseChromeHeight = windowChrome
    ? Math.round(clamp(Math.min(cw, ch) * 0.044, 24, 38))
    : 0;

  const availMediaH = Math.max(1, availH - baseChromeHeight);
  const sourceAspect = swOrig / shOrig;
  const boxAspect = availW / availMediaH;

  let mediaW;
  let mediaH;
  if (sourceAspect >= boxAspect) {
    mediaW = availW;
    mediaH = mediaW / sourceAspect;
  } else {
    mediaH = availMediaH;
    mediaW = mediaH * sourceAspect;
  }

  const windowW = mediaW;
  const windowH = mediaH + baseChromeHeight;
  const windowX = (cw - windowW) / 2;
  const windowY = (ch - windowH) / 2;

  const cornerRadius = clamp(
    Number.isFinite(Number(mergedStyle.cornerRadius)) ? Number(mergedStyle.cornerRadius) : DEFAULT_STYLE.cornerRadius,
    0,
    Math.min(windowW, windowH) * 0.25
  );

  const shadowIntensity = clamp(
    Number.isFinite(Number(mergedStyle.shadowIntensity))
      ? Number(mergedStyle.shadowIntensity)
      : DEFAULT_STYLE.shadowIntensity,
    0,
    1
  );

  const safeCamera = {
    scale: clamp(Number(camera?.scale ?? 1), 1, 3),
    focusX: clamp(Number(camera?.focusX ?? 0.5), 0, 1),
    focusY: clamp(Number(camera?.focusY ?? 0.5), 0, 1),
    tiltDeg: clamp(Number(camera?.tiltDeg ?? 0), -15, 15)
  };

  // Clipped zoom viewport in source coordinates: strictly bounded inside [0, swOrig] x [0, shOrig]
  const cropW = swOrig / safeCamera.scale;
  const cropH = shOrig / safeCamera.scale;
  const desiredSx = safeCamera.focusX * swOrig - cropW / 2;
  const desiredSy = safeCamera.focusY * shOrig - cropH / 2;
  const sx = clamp(desiredSx, 0, Math.max(0, swOrig - cropW));
  const sy = clamp(desiredSy, 0, Math.max(0, shOrig - cropH));

  return {
    canvas: { width: cw, height: ch },
    source: { width: swOrig, height: shOrig },
    padding: { pct: paddingPct, x: paddingX, y: paddingY },
    chromeHeight: baseChromeHeight,
    cornerRadius,
    windowRect: {
      x: windowX,
      y: windowY,
      width: windowW,
      height: windowH,
      centerX: windowX + windowW / 2,
      centerY: windowY + windowH / 2
    },
    contentRect: {
      x: windowX,
      y: windowY + baseChromeHeight,
      width: mediaW,
      height: mediaH
    },
    sourceCrop: {
      sx,
      sy,
      sw: cropW,
      sh: cropH
    },
    shadow: {
      intensity: shadowIntensity,
      blur: Math.round(shadowIntensity * 68),
      offsetY: Math.round(shadowIntensity * 28),
      opacity: Number((shadowIntensity * 0.62).toFixed(3))
    },
    camera: safeCamera
  };
}

/**
 * Maps a normalized canvas pointer position (0..1, 0..1) into source normalized focus (focusX, focusY).
 * Accounts for current contentRect and active sourceCrop so aiming works accurately even while zoomed.
 */
export function canvasPointToSourceFocus(normX, normY, layout) {
  const px = clamp(normX, 0, 1) * layout.canvas.width;
  const py = clamp(normY, 0, 1) * layout.canvas.height;

  const { contentRect, sourceCrop, source } = layout;
  const localU = clamp((px - contentRect.x) / Math.max(1, contentRect.width), 0, 1);
  const localV = clamp((py - contentRect.y) / Math.max(1, contentRect.height), 0, 1);

  const srcX = sourceCrop.sx + localU * sourceCrop.sw;
  const srcY = sourceCrop.sy + localV * sourceCrop.sh;

  return {
    focusX: Number(clamp(srcX / Math.max(1, source.width), 0, 1).toFixed(4)),
    focusY: Number(clamp(srcY / Math.max(1, source.height), 0, 1).toFixed(4))
  };
}

/**
 * Generates a deterministic built-in synthetic interactive product demo storyboard
 * (code editor + live terminal + AI agent dashboard + animated cursor clicks).
 */
export function generateDemoStoryboard(durationSec = 12) {
  const duration = clamp(Number(durationSec) || 12, 4, 120);
  const scaleTime = (frac) => Number((frac * duration).toFixed(3));

  const cursorTrack = [
    { timeSec: scaleTime(0.00), x: 0.16, y: 0.28 },
    { timeSec: scaleTime(0.14), x: 0.38, y: 0.34 },
    { timeSec: scaleTime(0.26), x: 0.45, y: 0.46 },
    { timeSec: scaleTime(0.42), x: 0.79, y: 0.30 },
    { timeSec: scaleTime(0.58), x: 0.80, y: 0.66 },
    { timeSec: scaleTime(0.72), x: 0.42, y: 0.80 },
    { timeSec: scaleTime(0.86), x: 0.82, y: 0.17 },
    { timeSec: scaleTime(1.00), x: 0.52, y: 0.50 }
  ];

  const clicks = [
    { timeSec: scaleTime(0.16), x: 0.38, y: 0.34, label: 'Apply Spring Preset' },
    { timeSec: scaleTime(0.44), x: 0.79, y: 0.30, label: 'Run AI Agent Suite' },
    { timeSec: scaleTime(0.73), x: 0.42, y: 0.80, label: 'Inspect Test Runner' },
    { timeSec: scaleTime(0.87), x: 0.82, y: 0.17, label: 'Publish WebM Build' }
  ];

  const scenes = [
    { id: 'code', label: 'Spring Keyframe Editor', startSec: 0, endSec: scaleTime(0.36) },
    { id: 'agent-run', label: 'Autonomous QA & Metrics', startSec: scaleTime(0.36), endSec: scaleTime(0.78) },
    { id: 'deploy-live', label: 'Zero-Watermark WebM Export', startSec: scaleTime(0.78), endSec: duration }
  ];

  const codeLines = [
    'import { evaluateCameraAtTime, computeFrameLayout } from "./motion-engine.js";',
    '',
    'export function renderProductShowcase(ctx, source, timeline, t) {',
    '  const camera = evaluateCameraAtTime(timeline.keyframes, t);',
    '  const layout = computeFrameLayout(1280, 720, source.w, source.h, {',
    '    backdropId: "obsidian-aurora",',
    '    windowChrome: true,',
    '    cursorSpotlight: true',
    '  }, camera);',
    '  return drawCinematicFrame(ctx, source, layout);',
    '}'
  ];

  const terminalLines = [
    '$ npm test',
    '▶ MotionCut Deterministic Engine Suite',
    '  ✔ springSmooth(0) === 0 && springSmooth(1) === 1 (0.4ms)',
    '  ✔ evaluateCameraAtTime clamps & interpolates keyframes (0.7ms)',
    '  ✔ computeFrameLayout bounds 16:9 / 1:1 / 9:16 zoom crops (0.6ms)',
    '  ✔ exportProjectSpec <-> importProjectSpec round-trip (0.8ms)',
    'ℹ pass 20 | fail 0 | zero external dependencies',
    '$ motioncut export --codec vp9 --fps 30 --watermark none',
    '✓ Rendered 1280×720 WebM ready for instant download!'
  ];

  return {
    id: 'builtin-ai-studio-demo',
    title: 'MotionCut Product Studio Walkthrough',
    durationSec: duration,
    width: 1280,
    height: 720,
    cursorTrack,
    clicks,
    scenes,
    codeLines,
    terminalLines
  };
}

/**
 * Deterministically evaluates the synthetic demo UI state at timestamp timeSec.
 */
export function evaluateDemoStateAtTime(storyboard, timeSec) {
  const sb = storyboard && typeof storyboard === 'object' ? storyboard : generateDemoStoryboard(12);
  const duration = Math.max(0.1, Number(sb.durationSec) || 12);
  const t = clamp(Number.isFinite(timeSec) ? timeSec : 0, 0, duration);
  const progress = t / duration;

  // Interpolate cursor along cursorTrack using easeInOutCubic per segment
  const track = Array.isArray(sb.cursorTrack) && sb.cursorTrack.length > 0
    ? sb.cursorTrack
    : [{ timeSec: 0, x: 0.5, y: 0.5 }];

  let cursorX = track[0].x;
  let cursorY = track[0].y;
  if (t >= track[track.length - 1].timeSec) {
    cursorX = track[track.length - 1].x;
    cursorY = track[track.length - 1].y;
  } else {
    for (let i = 0; i < track.length - 1; i += 1) {
      const a = track[i];
      const b = track[i + 1];
      if (t >= a.timeSec && t <= b.timeSec) {
        const span = Math.max(0.0001, b.timeSec - a.timeSec);
        const eased = EASINGS.easeInOutCubic((t - a.timeSec) / span);
        cursorX = lerp(a.x, b.x, eased);
        cursorY = lerp(a.y, b.y, eased);
        break;
      }
    }
  }

  // Evaluate active click ripples (each lasts 0.65s)
  const rippleDuration = 0.65;
  const activeClicks = [];
  let isClicking = false;
  if (Array.isArray(sb.clicks)) {
    for (const click of sb.clicks) {
      const age = t - click.timeSec;
      if (age >= 0 && age <= rippleDuration) {
        const rippleProgress = age / rippleDuration;
        if (age <= 0.16) isClicking = true;
        activeClicks.push({
          x: click.x,
          y: click.y,
          label: click.label,
          progress: rippleProgress
        });
      }
    }
  }

  // Determine active scene phase
  let phase = 'code';
  if (Array.isArray(sb.scenes)) {
    for (const scene of sb.scenes) {
      if (t >= scene.startSec && t <= scene.endSec) {
        phase = scene.id;
        break;
      }
    }
  }

  const totalCodeChars = (sb.codeLines || []).reduce((acc, line) => acc + line.length, 0);
  const typedChars = Math.round(totalCodeChars * clamp(progress / 0.55, 0.22, 1));
  const totalTermLines = (sb.terminalLines || []).length;
  const visibleTerminalLines = Math.max(
    1,
    Math.min(totalTermLines, Math.floor(progress * (totalTermLines + 1.5)) + 1)
  );

  const agentStepIndex = progress < 0.34 ? 0 : progress < 0.62 ? 1 : progress < 0.84 ? 2 : 3;
  const deployProgress = clamp((progress - 0.72) / 0.24, 0, 1);
  const testsPassed = Math.min(20, Math.max(4, Math.round(progress * 24)));
  const latencyMs = Math.round(16.4 - 4.2 * Math.sin(progress * Math.PI * 2));

  return {
    timeSec: t,
    progress,
    cursorX,
    cursorY,
    isClicking,
    activeClicks,
    phase,
    typedChars,
    visibleTerminalLines,
    agentStepIndex,
    deployProgress,
    testsPassed,
    latencyMs
  };
}

/**
 * Creates a ready-to-render default studio project complete with spring zoom keyframes & timed captions.
 */
export function createDefaultProject(durationSec = 12) {
  const duration = clamp(Number(durationSec) || 12, 4, 120);
  const scaleTime = (frac) => Number((frac * duration).toFixed(2));

  return {
    name: 'Product Launch Demo',
    durationSec: duration,
    aspectRatio: '16:9',
    style: { ...DEFAULT_STYLE },
    keyframes: [
      { id: 'kf-1', timeSec: scaleTime(0.00), scale: 1.00, focusX: 0.50, focusY: 0.50, tiltDeg: 0.0, easing: 'springSmooth' },
      { id: 'kf-2', timeSec: scaleTime(0.18), scale: 1.58, focusX: 0.39, focusY: 0.38, tiltDeg: -1.4, easing: 'springSmooth' },
      { id: 'kf-3', timeSec: scaleTime(0.46), scale: 1.78, focusX: 0.78, focusY: 0.42, tiltDeg: 1.6, easing: 'easeOutExpo' },
      { id: 'kf-4', timeSec: scaleTime(0.74), scale: 1.52, focusX: 0.46, focusY: 0.78, tiltDeg: -1.0, easing: 'springSmooth' },
      { id: 'kf-5', timeSec: scaleTime(0.94), scale: 1.00, focusX: 0.50, focusY: 0.50, tiltDeg: 0.0, easing: 'easeInOutCubic' }
    ],
    captions: [
      {
        id: 'cap-1',
        startSec: scaleTime(0.03),
        endSec: scaleTime(0.32),
        text: 'Spring-physics zoom keyframes with zero-install browser rendering'
      },
      {
        id: 'cap-2',
        startSec: scaleTime(0.36),
        endSec: scaleTime(0.68),
        text: 'Click anywhere on stage to smoothly refocus the camera viewport'
      },
      {
        id: 'cap-3',
        startSec: scaleTime(0.72),
        endSec: scaleTime(0.98),
        text: 'Export crisp watermark-free WebM videos locally via MediaRecorder'
      }
    ],
    storyboard: generateDemoStoryboard(duration)
  };
}

/**
 * Validates a project object and throws descriptive errors on schema violations.
 */
export function validateProjectObject(project) {
  if (!project || typeof project !== 'object' || Array.isArray(project)) {
    throw new Error('Project must be a non-null object.');
  }

  const durationSec = Number(project.durationSec);
  if (!Number.isFinite(durationSec) || durationSec <= 0 || durationSec > 600) {
    throw new Error('Project durationSec must be a positive number <= 600.');
  }

  if (!Object.prototype.hasOwnProperty.call(ASPECT_RATIOS, project.aspectRatio)) {
    throw new Error(`Unsupported aspectRatio "${project.aspectRatio}". Expected one of: ${Object.keys(ASPECT_RATIOS).join(', ')}.`);
  }

  if (!project.style || typeof project.style !== 'object' || Array.isArray(project.style)) {
    throw new Error('Project style must be an object.');
  }

  const validBackdrop = BACKDROPS.some((b) => b.id === project.style.backdropId);
  if (!validBackdrop) {
    throw new Error(`Unknown backdropId "${project.style.backdropId}".`);
  }

  if (!Array.isArray(project.keyframes) || project.keyframes.length === 0) {
    throw new Error('Project keyframes must be a non-empty array.');
  }

  for (let i = 0; i < project.keyframes.length; i += 1) {
    const kf = project.keyframes[i];
    if (!kf || typeof kf !== 'object') {
      throw new Error(`Keyframe at index ${i} must be an object.`);
    }
    if (!Number.isFinite(Number(kf.timeSec)) || Number(kf.timeSec) < 0) {
      throw new Error(`Keyframe at index ${i} has invalid timeSec.`);
    }
    if (!Number.isFinite(Number(kf.scale)) || Number(kf.scale) < 1 || Number(kf.scale) > 3) {
      throw new Error(`Keyframe at index ${i} has scale outside [1, 3].`);
    }
    if (!Number.isFinite(Number(kf.focusX)) || Number(kf.focusX) < 0 || Number(kf.focusX) > 1) {
      throw new Error(`Keyframe at index ${i} has focusX outside [0, 1].`);
    }
    if (!Number.isFinite(Number(kf.focusY)) || Number(kf.focusY) < 0 || Number(kf.focusY) > 1) {
      throw new Error(`Keyframe at index ${i} has focusY outside [0, 1].`);
    }
  }

  if (!Array.isArray(project.captions)) {
    throw new Error('Project captions must be an array.');
  }

  for (let i = 0; i < project.captions.length; i += 1) {
    const cap = project.captions[i];
    if (!cap || typeof cap !== 'object') {
      throw new Error(`Caption at index ${i} must be an object.`);
    }
    if (typeof cap.text !== 'string' || !cap.text.trim()) {
      throw new Error(`Caption at index ${i} must have non-empty text.`);
    }
    const s = Number(cap.startSec);
    const e = Number(cap.endSec);
    if (!Number.isFinite(s) || !Number.isFinite(e) || s < 0 || e <= s) {
      throw new Error(`Caption at index ${i} has invalid startSec/endSec interval.`);
    }
  }

  return true;
}

/**
 * Validates and serializes a project into a portable `.motioncut.json` string.
 */
export function exportProjectSpec(project) {
  validateProjectObject(project);

  const normalized = {
    schema: PROJECT_SCHEMA_ID,
    version: PROJECT_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    project: {
      name: typeof project.name === 'string' && project.name.trim() ? project.name.trim() : 'Untitled Demo',
      durationSec: Number(project.durationSec),
      aspectRatio: project.aspectRatio,
      style: {
        backdropId: project.style.backdropId,
        paddingPct: clamp(Number(project.style.paddingPct ?? DEFAULT_STYLE.paddingPct), 0, 0.35),
        cornerRadius: clamp(Number(project.style.cornerRadius ?? DEFAULT_STYLE.cornerRadius), 0, 48),
        shadowIntensity: clamp(Number(project.style.shadowIntensity ?? DEFAULT_STYLE.shadowIntensity), 0, 1),
        windowChrome: Boolean(project.style.windowChrome),
        cursorSpotlight: Boolean(project.style.cursorSpotlight),
        windowTitle: typeof project.style.windowTitle === 'string' && project.style.windowTitle.trim()
          ? project.style.windowTitle.trim()
          : DEFAULT_STYLE.windowTitle
      },
      keyframes: project.keyframes
        .map((kf, idx) => normalizeKeyframe(kf, idx))
        .sort((a, b) => a.timeSec - b.timeSec),
      captions: project.captions.map((cap, idx) => ({
        id: typeof cap.id === 'string' && cap.id.trim() ? cap.id.trim() : `cap-${idx + 1}`,
        startSec: Number(cap.startSec),
        endSec: Number(cap.endSec),
        text: cap.text.trim()
      })),
      storyboard: project.storyboard && typeof project.storyboard === 'object'
        ? project.storyboard
        : generateDemoStoryboard(Number(project.durationSec))
    }
  };

  return JSON.stringify(normalized, null, 2);
}

/**
 * Parses and validates a `.motioncut.json` string into a normalized studio project object.
 */
export function importProjectSpec(jsonStr) {
  if (typeof jsonStr !== 'string' || !jsonStr.trim()) {
    throw new Error('Project spec input must be a non-empty JSON string.');
  }

  let parsed;
  try {
    parsed = JSON.parse(jsonStr);
  } catch (err) {
    throw new Error(`Invalid JSON syntax in project spec: ${err.message}`);
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Project spec root must be a JSON object.');
  }

  if (parsed.schema !== PROJECT_SCHEMA_ID) {
    throw new Error(`Invalid project schema "${parsed.schema}". Expected "${PROJECT_SCHEMA_ID}".`);
  }

  if (!parsed.project || typeof parsed.project !== 'object') {
    throw new Error('Project spec is missing required "project" payload.');
  }

  validateProjectObject(parsed.project);

  const p = parsed.project;
  return {
    name: typeof p.name === 'string' && p.name.trim() ? p.name.trim() : 'Imported Demo',
    durationSec: Number(p.durationSec),
    aspectRatio: p.aspectRatio,
    style: {
      ...DEFAULT_STYLE,
      ...p.style,
      paddingPct: clamp(Number(p.style.paddingPct ?? DEFAULT_STYLE.paddingPct), 0, 0.35),
      cornerRadius: clamp(Number(p.style.cornerRadius ?? DEFAULT_STYLE.cornerRadius), 0, 48),
      shadowIntensity: clamp(Number(p.style.shadowIntensity ?? DEFAULT_STYLE.shadowIntensity), 0, 1),
      windowChrome: Boolean(p.style.windowChrome),
      cursorSpotlight: Boolean(p.style.cursorSpotlight)
    },
    keyframes: p.keyframes
      .map((kf, idx) => normalizeKeyframe(kf, idx))
      .sort((a, b) => a.timeSec - b.timeSec),
    captions: p.captions.map((cap, idx) => ({
      id: typeof cap.id === 'string' && cap.id.trim() ? cap.id.trim() : `cap-${idx + 1}`,
      startSec: Number(cap.startSec),
      endSec: Number(cap.endSec),
      text: cap.text.trim()
    })),
    storyboard: p.storyboard && typeof p.storyboard === 'object'
      ? p.storyboard
      : generateDemoStoryboard(Number(p.durationSec))
  };
}
