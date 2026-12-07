import test from 'node:test';
import assert from 'node:assert/strict';

import {
  ASPECT_RATIOS,
  BACKDROPS,
  EASINGS,
  EASING_NAMES,
  PROJECT_SCHEMA_ID,
  PROJECT_SCHEMA_VERSION,
  canvasPointToSourceFocus,
  computeFrameLayout,
  createDefaultProject,
  evaluateCameraAtTime,
  evaluateCaptionAtTime,
  evaluateDemoStateAtTime,
  exportProjectSpec,
  generateDemoStoryboard,
  getEasingFn,
  importProjectSpec
} from '../src/motion-engine.js';

test('01. EASINGS hit exact boundary conditions f(0) === 0 and f(1) === 1 and clamp out-of-range inputs', () => {
  for (const name of EASING_NAMES) {
    const fn = EASINGS[name];
    assert.equal(fn(0), 0, `${name}(0) must equal 0`);
    assert.equal(fn(1), 1, `${name}(1) must equal 1`);
    assert.equal(fn(-0.5), 0, `${name}(-0.5) must clamp to 0`);
    assert.equal(fn(2.25), 1, `${name}(2.25) must clamp to 1`);
    const mid = fn(0.5);
    assert.ok(mid > 0 && mid < 1, `${name}(0.5) must lie strictly in (0, 1), got ${mid}`);
  }
});

test('02. springSmooth exhibits critically damped smooth progression with rapid settle', () => {
  const samples = [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1].map((u) => EASINGS.springSmooth(u));
  for (let i = 1; i < samples.length; i += 1) {
    assert.ok(samples[i] >= samples[i - 1], 'springSmooth must be monotonically non-decreasing');
  }
  assert.ok(samples[3] > 0.85, 'springSmooth(0.5) should already be > 85% settled');
});

test('03. getEasingFn resolves known easings and safely falls back to springSmooth', () => {
  assert.equal(getEasingFn('linear'), EASINGS.linear);
  assert.equal(getEasingFn('easeOutExpo'), EASINGS.easeOutExpo);
  assert.equal(getEasingFn('easeInOutCubic'), EASINGS.easeInOutCubic);
  assert.equal(getEasingFn('nonExistentCurve'), EASINGS.springSmooth);
  assert.equal(getEasingFn(null), EASINGS.springSmooth);
});

test('04. evaluateCameraAtTime returns neutral default camera for empty or invalid keyframes', () => {
  assert.deepEqual(evaluateCameraAtTime([], 3.5), {
    scale: 1,
    focusX: 0.5,
    focusY: 0.5,
    tiltDeg: 0
  });
  assert.deepEqual(evaluateCameraAtTime(null, 0), {
    scale: 1,
    focusX: 0.5,
    focusY: 0.5,
    tiltDeg: 0
  });
});

test('05. evaluateCameraAtTime sorts unsorted keyframes without mutating caller array', () => {
  const unsorted = [
    { id: 'b', timeSec: 4, scale: 2.0, focusX: 0.8, focusY: 0.2, tiltDeg: 2, easing: 'linear' },
    { id: 'a', timeSec: 0, scale: 1.0, focusX: 0.2, focusY: 0.8, tiltDeg: 0, easing: 'linear' }
  ];
  const snapshot = JSON.stringify(unsorted);

  const mid = evaluateCameraAtTime(unsorted, 2);
  assert.equal(JSON.stringify(unsorted), snapshot, 'input keyframes array must not be mutated');
  assert.ok(Math.abs(mid.scale - 1.5) < 1e-9);
  assert.ok(Math.abs(mid.focusX - 0.5) < 1e-9);
  assert.ok(Math.abs(mid.focusY - 0.5) < 1e-9);
  assert.ok(Math.abs(mid.tiltDeg - 1.0) < 1e-9);
});

test('06. evaluateCameraAtTime clamps timestamps before first and after last keyframe', () => {
  const kfs = [
    { id: 'k1', timeSec: 2, scale: 1.25, focusX: 0.3, focusY: 0.4, tiltDeg: -1, easing: 'springSmooth' },
    { id: 'k2', timeSec: 6, scale: 2.2, focusX: 0.75, focusY: 0.65, tiltDeg: 2.5, easing: 'easeOutExpo' }
  ];

  assert.deepEqual(evaluateCameraAtTime(kfs, -3), {
    scale: 1.25,
    focusX: 0.3,
    focusY: 0.4,
    tiltDeg: -1
  });
  assert.deepEqual(evaluateCameraAtTime(kfs, 15), {
    scale: 2.2,
    focusX: 0.75,
    focusY: 0.65,
    tiltDeg: 2.5
  });
});

test('07. evaluateCameraAtTime handles multi-keyframe transitions with distinct easings and duplicate timestamps', () => {
  const kfs = [
    { id: 'k1', timeSec: 0, scale: 1.0, focusX: 0.5, focusY: 0.5, tiltDeg: 0, easing: 'linear' },
    { id: 'k2', timeSec: 2, scale: 2.0, focusX: 0.2, focusY: 0.3, tiltDeg: -2, easing: 'springSmooth' },
    { id: 'k3', timeSec: 2, scale: 2.0, focusX: 0.2, focusY: 0.3, tiltDeg: -2, easing: 'linear' },
    { id: 'k4', timeSec: 4, scale: 1.0, focusX: 0.8, focusY: 0.7, tiltDeg: 2, easing: 'easeInOutCubic' }
  ];

  const t1 = evaluateCameraAtTime(kfs, 1.0);
  assert.ok(t1.scale > 1.8 && t1.scale < 2.0, 'springSmooth at midpoint should advance faster than linear');

  const atDup = evaluateCameraAtTime(kfs, 2.0);
  assert.ok(Number.isFinite(atDup.scale) && atDup.scale === 2.0);

  const t3 = evaluateCameraAtTime(kfs, 3.0);
  assert.ok(Math.abs(t3.scale - 1.5) < 1e-6, 'easeInOutCubic is symmetric at u=0.5');
  assert.ok(Math.abs(t3.focusX - 0.5) < 1e-6);
});

test('08. evaluateCaptionAtTime returns null outside ranges and smooth fade-in/out alpha envelope inside', () => {
  const captions = [
    { id: 'c1', startSec: 1.0, endSec: 4.0, text: 'Spring zoom demo' }
  ];

  assert.equal(evaluateCaptionAtTime(captions, 0.5), null);
  assert.equal(evaluateCaptionAtTime(captions, 4.5), null);

  const atStart = evaluateCaptionAtTime(captions, 1.0, 0.3);
  assert.ok(atStart !== null);
  assert.equal(atStart.alpha, 0);

  const fadingIn = evaluateCaptionAtTime(captions, 1.15, 0.3);
  assert.ok(fadingIn.alpha > 0.2 && fadingIn.alpha < 0.8);

  const steady = evaluateCaptionAtTime(captions, 2.5, 0.3);
  assert.equal(steady.alpha, 1);
  assert.equal(steady.text, 'Spring zoom demo');

  const fadingOut = evaluateCaptionAtTime(captions, 3.85, 0.3);
  assert.ok(fadingOut.alpha > 0.2 && fadingOut.alpha < 0.8);

  const atEnd = evaluateCaptionAtTime(captions, 4.0, 0.3);
  assert.equal(atEnd.alpha, 0);
});

test('09. evaluateCaptionAtTime adapts fade envelope cleanly for very short caption cues', () => {
  const shortCue = [{ id: 's1', startSec: 2.0, endSec: 2.2, text: 'Flash cue' }];
  const mid = evaluateCaptionAtTime(shortCue, 2.1, 0.5);
  assert.ok(mid !== null);
  assert.equal(mid.alpha, 1, 'midpoint of short cue must still reach full visibility');
});

test('10. computeFrameLayout produces exact aspect-preserved geometry across 16:9, 1:1, and 9:16', () => {
  for (const ratioKey of Object.keys(ASPECT_RATIOS)) {
    const { width: cw, height: ch } = ASPECT_RATIOS[ratioKey];
    const layout = computeFrameLayout(
      cw,
      ch,
      1280,
      720,
      { paddingPct: 0.1, cornerRadius: 16, windowChrome: true, shadowIntensity: 0.7 },
      { scale: 1, focusX: 0.5, focusY: 0.5, tiltDeg: 0 }
    );

    assert.ok(layout.windowRect.x >= layout.padding.x - 1e-6);
    assert.ok(layout.windowRect.y >= layout.padding.y - 1e-6);
    assert.ok(layout.windowRect.x + layout.windowRect.width <= cw - layout.padding.x + 1e-6);
    assert.ok(layout.windowRect.y + layout.windowRect.height <= ch - layout.padding.y + 1e-6);
    assert.ok(layout.chromeHeight >= 24 && layout.chromeHeight <= 38);
    assert.equal(layout.contentRect.y, layout.windowRect.y + layout.chromeHeight);

    const renderedAspect = layout.contentRect.width / layout.contentRect.height;
    assert.ok(Math.abs(renderedAspect - 1280 / 720) < 1e-6, `${ratioKey} must preserve source aspect ratio`);
  }
});

test('11. computeFrameLayout omits chrome height when windowChrome is disabled', () => {
  const layout = computeFrameLayout(
    1280,
    720,
    1280,
    720,
    { paddingPct: 0.08, windowChrome: false, cornerRadius: 12 },
    { scale: 1, focusX: 0.5, focusY: 0.5, tiltDeg: 0 }
  );
  assert.equal(layout.chromeHeight, 0);
  assert.equal(layout.contentRect.y, layout.windowRect.y);
  assert.equal(layout.contentRect.height, layout.windowRect.height);
});

test('12. computeFrameLayout strictly clamps zoomed sourceCrop within source bounds near all corners', () => {
  const corners = [
    { focusX: 0, focusY: 0 },
    { focusX: 1, focusY: 0 },
    { focusX: 0, focusY: 1 },
    { focusX: 1, focusY: 1 },
    { focusX: 0.02, focusY: 0.98 }
  ];

  for (const pt of corners) {
    const layout = computeFrameLayout(
      1280,
      720,
      1920,
      1080,
      { paddingPct: 0.1, windowChrome: true },
      { scale: 2.5, focusX: pt.focusX, focusY: pt.focusY, tiltDeg: 0 }
    );
    const { sx, sy, sw, sh } = layout.sourceCrop;
    assert.ok(Math.abs(sw - 1920 / 2.5) < 1e-6);
    assert.ok(Math.abs(sh - 1080 / 2.5) < 1e-6);
    assert.ok(sx >= 0 && sx + sw <= 1920 + 1e-6, `sx=${sx}, sw=${sw} must remain inside [0, 1920]`);
    assert.ok(sy >= 0 && sy + sh <= 1080 + 1e-6, `sy=${sy}, sh=${sh} must remain inside [0, 1080]`);
  }
});

test('13. canvasPointToSourceFocus maps center and clamped clicks accurately even under active zoom', () => {
  const layout = computeFrameLayout(
    1280,
    720,
    1280,
    720,
    { paddingPct: 0.1, windowChrome: false },
    { scale: 2.0, focusX: 0.75, focusY: 0.25, tiltDeg: 0 }
  );

  // Clicking exact canvas center should map back to the active viewport center (0.75, 0.25)
  const centerFocus = canvasPointToSourceFocus(0.5, 0.5, layout);
  assert.ok(Math.abs(centerFocus.focusX - 0.75) < 1e-3);
  assert.ok(Math.abs(centerFocus.focusY - 0.25) < 1e-3);

  // Out-of-bounds clicks clamp strictly to [0, 1]
  const clampedLow = canvasPointToSourceFocus(-1, -1, layout);
  const clampedHigh = canvasPointToSourceFocus(2, 2, layout);
  assert.ok(clampedLow.focusX >= 0 && clampedLow.focusY >= 0);
  assert.ok(clampedHigh.focusX <= 1 && clampedHigh.focusY <= 1);
});

test('14. exportProjectSpec and importProjectSpec perform lossless round-trip preserving all fields', () => {
  const original = createDefaultProject(14);
  original.aspectRatio = '9:16';
  original.style.backdropId = 'cyber-emerald';
  original.style.paddingPct = 0.12;
  original.style.cornerRadius = 22;

  const json = exportProjectSpec(original);
  const envelope = JSON.parse(json);
  assert.equal(envelope.schema, PROJECT_SCHEMA_ID);
  assert.equal(envelope.version, PROJECT_SCHEMA_VERSION);

  const restored = importProjectSpec(json);
  assert.equal(restored.name, original.name);
  assert.equal(restored.durationSec, 14);
  assert.equal(restored.aspectRatio, '9:16');
  assert.equal(restored.style.backdropId, 'cyber-emerald');
  assert.equal(restored.style.paddingPct, 0.12);
  assert.equal(restored.style.cornerRadius, 22);
  assert.equal(restored.keyframes.length, original.keyframes.length);
  assert.equal(restored.captions.length, original.captions.length);
});

test('15. importProjectSpec rejects malformed JSON, invalid schema header, and bad aspect ratios', () => {
  assert.throws(() => importProjectSpec('{bad json'), /Invalid JSON syntax/);
  assert.throws(() => importProjectSpec(''), /non-empty JSON string/);

  const wrongSchema = JSON.stringify({ schema: 'other.app/v9', project: createDefaultProject() });
  assert.throws(() => importProjectSpec(wrongSchema), /Invalid project schema/);

  const badAspect = createDefaultProject();
  badAspect.aspectRatio = '4:3';
  const badAspectEnvelope = JSON.stringify({ schema: PROJECT_SCHEMA_ID, project: badAspect });
  assert.throws(() => importProjectSpec(badAspectEnvelope), /Unsupported aspectRatio/);
});

test('16. importProjectSpec rejects invalid keyframes, unknown backdrops, and invalid caption intervals', () => {
  const base = createDefaultProject();

  const badBackdrop = structuredClone(base);
  badBackdrop.style.backdropId = 'nonexistent-gradient';
  assert.throws(
    () => importProjectSpec(JSON.stringify({ schema: PROJECT_SCHEMA_ID, project: badBackdrop })),
    /Unknown backdropId/
  );

  const badScale = structuredClone(base);
  badScale.keyframes[0].scale = 5.5;
  assert.throws(
    () => importProjectSpec(JSON.stringify({ schema: PROJECT_SCHEMA_ID, project: badScale })),
    /scale outside/
  );

  const badCaption = structuredClone(base);
  badCaption.captions[0].startSec = 5;
  badCaption.captions[0].endSec = 3;
  assert.throws(
    () => importProjectSpec(JSON.stringify({ schema: PROJECT_SCHEMA_ID, project: badCaption })),
    /invalid startSec\/endSec/
  );
});

test('17. generateDemoStoryboard builds deterministic scaled scenes, cursor track, and click cues', () => {
  const sb = generateDemoStoryboard(10);
  assert.equal(sb.durationSec, 10);
  assert.equal(sb.width, 1280);
  assert.equal(sb.height, 720);
  assert.ok(sb.cursorTrack.length >= 6);
  assert.ok(sb.clicks.length >= 3);
  assert.equal(sb.scenes.length, 3);
  assert.equal(sb.cursorTrack[0].timeSec, 0);
  assert.equal(sb.cursorTrack[sb.cursorTrack.length - 1].timeSec, 10);
});

test('18. evaluateDemoStateAtTime progresses smoothly across code, agent-run, and deploy-live phases', () => {
  const sb = generateDemoStoryboard(12);
  const early = evaluateDemoStateAtTime(sb, 0.5);
  const mid = evaluateDemoStateAtTime(sb, 6.0);
  const late = evaluateDemoStateAtTime(sb, 11.5);

  assert.equal(early.phase, 'code');
  assert.equal(mid.phase, 'agent-run');
  assert.equal(late.phase, 'deploy-live');

  assert.ok(early.typedChars < late.typedChars);
  assert.ok(early.visibleTerminalLines <= late.visibleTerminalLines);
  assert.ok(late.deployProgress > 0.8);
  assert.ok(mid.cursorX >= 0 && mid.cursorX <= 1 && mid.cursorY >= 0 && mid.cursorY <= 1);
});

test('19. evaluateDemoStateAtTime emits click ripple precisely at scheduled storyboard click timestamps', () => {
  const sb = generateDemoStoryboard(12);
  const firstClick = sb.clicks[0];

  const before = evaluateDemoStateAtTime(sb, Math.max(0, firstClick.timeSec - 0.5));
  assert.equal(before.activeClicks.length, 0);

  const during = evaluateDemoStateAtTime(sb, firstClick.timeSec + 0.08);
  assert.equal(during.isClicking, true);
  assert.equal(during.activeClicks.length, 1);
  assert.equal(during.activeClicks[0].label, firstClick.label);
});

test('20. BACKDROPS catalog provides 8 curated studio presets with valid gradient stops and mesh blobs', () => {
  assert.equal(BACKDROPS.length, 8);
  const ids = new Set();
  for (const preset of BACKDROPS) {
    assert.ok(!ids.has(preset.id), `duplicate backdrop id: ${preset.id}`);
    ids.add(preset.id);
    assert.ok(preset.name.length > 0);
    assert.ok(Array.isArray(preset.stops) && preset.stops.length >= 2);
    assert.ok(Array.isArray(preset.meshBlobs) && preset.meshBlobs.length >= 2);
  }
});
