/**
 * MotionCut Demo Studio — Main Browser Studio Controller
 * Orchestrates 60fps HTML5 Canvas composition, built-in demo playback, live Screen Capture,
 * local clip uploads, multi-track keyframe/caption editing, JSON import/export, and real WebM export.
 */

import {
  ASPECT_RATIOS,
  BACKDROPS,
  clamp,
  createDefaultProject,
  canvasPointToSourceFocus,
  exportProjectSpec,
  importProjectSpec,
  generateDemoStoryboard
} from './src/motion-engine.js';
import { renderDemoScene } from './src/demo-renderer.js';
import { renderCompositeFrame } from './src/compositor.js';

// ---------- DOM Elements ----------
const stageCanvas = document.getElementById('stage-canvas');
const stageCtx = stageCanvas.getContext('2d');

const backdropGrid = document.getElementById('backdrop-grid');
const backdropNameBadge = document.getElementById('backdrop-name-badge');
const resolutionBadge = document.getElementById('resolution-badge');
const aspectButtons = Array.from(document.querySelectorAll('.aspect-btn'));

const sliderPadding = document.getElementById('slider-padding');
const valPadding = document.getElementById('val-padding');
const sliderRadius = document.getElementById('slider-radius');
const valRadius = document.getElementById('val-radius');
const sliderShadow = document.getElementById('slider-shadow');
const valShadow = document.getElementById('val-shadow');

const toggleChrome = document.getElementById('toggle-chrome');
const toggleSpotlight = document.getElementById('toggle-spotlight');
const inputWindowTitle = document.getElementById('input-window-title');

const btnSourceDemo = document.getElementById('btn-source-demo');
const btnSourceScreen = document.getElementById('btn-source-screen');
const labelScreenBtn = document.getElementById('label-screen-btn');
const btnSourceFile = document.getElementById('btn-source-file');
const inputMediaFile = document.getElementById('input-media-file');

const btnImportJson = document.getElementById('btn-import-json');
const inputProjectJson = document.getElementById('input-project-json');
const btnExportJson = document.getElementById('btn-export-json');
const btnExportWebm = document.getElementById('btn-export-webm');
const labelExportWebm = document.getElementById('label-export-webm');

const hudSourcePill = document.getElementById('hud-source-pill');
const hudCameraPill = document.getElementById('hud-camera-pill');

const exportOverlay = document.getElementById('export-overlay');
const exportStatusTitle = document.getElementById('export-status-title');
const exportStatusSub = document.getElementById('export-status-sub');
const exportProgressFill = document.getElementById('export-progress-fill');
const btnCancelExport = document.getElementById('btn-cancel-export');

const btnPlayPause = document.getElementById('btn-play-pause');
const iconPlayState = document.getElementById('icon-play-state');
const btnRestart = document.getElementById('btn-restart');
const btnLoop = document.getElementById('btn-loop');
const timecodeDisplay = document.getElementById('timecode-display');

const btnAddKeyframe = document.getElementById('btn-add-keyframe');
const btnAddCaption = document.getElementById('btn-add-caption');
const btnResetDemo = document.getElementById('btn-reset-demo');

const tracksSurface = document.getElementById('tracks-surface');
const tracksRail = document.getElementById('tracks-rail');
const timelineRuler = document.getElementById('timeline-ruler');
const trackKeyframes = document.getElementById('track-keyframes');
const trackCaptions = document.getElementById('track-captions');
const playheadEl = document.getElementById('playhead');

const inspectorKeyframe = document.getElementById('inspector-keyframe');
const inspectorCaption = document.getElementById('inspector-caption');
const inspectorEmpty = document.getElementById('inspector-empty');

const kfTimeInput = document.getElementById('kf-time');
const kfScaleInput = document.getElementById('kf-scale');
const kfScaleVal = document.getElementById('kf-scale-val');
const kfFocusXInput = document.getElementById('kf-focus-x');
const kfFocusYInput = document.getElementById('kf-focus-y');
const kfTiltInput = document.getElementById('kf-tilt');
const kfEasingSelect = document.getElementById('kf-easing');
const btnDeleteKf = document.getElementById('btn-delete-kf');

const capTextInput = document.getElementById('cap-text');
const capStartInput = document.getElementById('cap-start');
const capEndInput = document.getElementById('cap-end');
const btnDeleteCap = document.getElementById('btn-delete-cap');

const toastEl = document.getElementById('toast');

// ---------- Offscreen Demo Source Canvas ----------
const demoCanvas = document.createElement('canvas');
demoCanvas.width = 1280;
demoCanvas.height = 720;
const demoCtx = demoCanvas.getContext('2d');

// ---------- Studio State ----------
let project = createDefaultProject(12);
let timeSec = 0;
let isPlaying = true;
let isLooping = true;
let lastFrameTs = performance.now();

let selectedType = 'keyframe'; // 'keyframe' | 'caption' | null
let selectedId = project.keyframes[1]?.id || project.keyframes[0]?.id || null;

// Media Sources: 'demo' | 'screen' | 'video' | 'image'
let sourceMode = 'demo';
let screenStream = null;
let screenVideo = null;
let uploadedVideo = null;
let uploadedImage = null;
let uploadedObjectUrl = null;
let uploadedFileName = '';

// Interactive Canvas Reticle & Layout Cache
let lastLayout = null;
let reticleState = { focusX: 0.5, focusY: 0.5, untilTs: 0 };

// Export Recording State
let isExporting = false;
let activeRecorder = null;
let exportCancelled = false;

let toastTimer = null;

// ---------- Helpers ----------
function showToast(message, durationMs = 2800) {
  toastEl.textContent = message;
  toastEl.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove('visible');
  }, durationMs);
}

function formatTimecode(sec) {
  const safe = Math.max(0, Number(sec) || 0);
  const mins = Math.floor(safe / 60);
  const rem = safe - mins * 60;
  return `${String(mins).padStart(2, '0')}:${rem.toFixed(2).padStart(5, '0')}`;
}

function makeUid(prefix) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

function getSelectedKeyframe() {
  if (selectedType !== 'keyframe' || !selectedId) return null;
  return project.keyframes.find((k) => k.id === selectedId) || null;
}

function getSelectedCaption() {
  if (selectedType !== 'caption' || !selectedId) return null;
  return project.captions.find((c) => c.id === selectedId) || null;
}

function syncCanvasDimensions() {
  const spec = ASPECT_RATIOS[project.aspectRatio] || ASPECT_RATIOS['16:9'];
  if (stageCanvas.width !== spec.width || stageCanvas.height !== spec.height) {
    stageCanvas.width = spec.width;
    stageCanvas.height = spec.height;
  }
  resolutionBadge.textContent = `${spec.width}×${spec.height}`;
  aspectButtons.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.aspect === project.aspectRatio);
  });
}

function syncSidebarControls() {
  const s = project.style;
  sliderPadding.value = Math.round((s.paddingPct ?? 0.09) * 100);
  valPadding.textContent = `${sliderPadding.value}%`;

  sliderRadius.value = Math.round(s.cornerRadius ?? 16);
  valRadius.textContent = `${sliderRadius.value}px`;

  sliderShadow.value = Math.round((s.shadowIntensity ?? 0.68) * 100);
  valShadow.textContent = `${sliderShadow.value}%`;

  toggleChrome.checked = Boolean(s.windowChrome);
  toggleSpotlight.checked = Boolean(s.cursorSpotlight);
  inputWindowTitle.value = s.windowTitle || 'motioncut-studio — product-demo.app';

  const activeBackdrop = BACKDROPS.find((b) => b.id === s.backdropId) || BACKDROPS[0];
  backdropNameBadge.textContent = activeBackdrop.name;
  backdropGrid.querySelectorAll('.backdrop-swatch').forEach((el) => {
    el.classList.toggle('active', el.dataset.backdropId === activeBackdrop.id);
  });
}

function renderBackdropSwatches() {
  backdropGrid.innerHTML = '';
  for (const preset of BACKDROPS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'backdrop-swatch';
    btn.dataset.backdropId = preset.id;
    btn.title = preset.name;
    btn.setAttribute('aria-label', preset.name);
    btn.style.background = preset.swatchCss;
    btn.addEventListener('click', () => {
      project.style.backdropId = preset.id;
      syncSidebarControls();
    });
    backdropGrid.appendChild(btn);
  }
}

function renderTimelineRuler() {
  timelineRuler.innerHTML = '';
  const dur = Math.max(1, project.durationSec);
  const step = dur <= 12 ? 1 : dur <= 30 ? 2 : 5;
  for (let s = 0; s <= dur; s += step) {
    const pct = (s / dur) * 100;
    const tick = document.createElement('div');
    tick.className = pct >= 96 ? 'ruler-tick ruler-tick-end' : 'ruler-tick';
    tick.style.left = `${pct}%`;
    tick.textContent = `${s}s`;
    timelineRuler.appendChild(tick);
  }
}

function renderTracks() {
  const dur = Math.max(0.5, project.durationSec);

  // Zoom Keyframes Lane
  trackKeyframes.innerHTML = '';
  const sortedKfs = [...project.keyframes].sort((a, b) => a.timeSec - b.timeSec);
  for (const kf of sortedKfs) {
    const el = document.createElement('div');
    el.className = 'kf-marker';
    if (selectedType === 'keyframe' && selectedId === kf.id) {
      el.classList.add('selected');
    }
    el.style.left = `${clamp((kf.timeSec / dur) * 100, 0, 100)}%`;
    el.title = `${kf.timeSec.toFixed(2)}s · ${kf.scale.toFixed(2)}x (${kf.easing})`;

    const diamond = document.createElement('span');
    diamond.className = 'kf-diamond';
    const text = document.createElement('span');
    text.textContent = `${kf.scale.toFixed(1)}x`;
    el.append(diamond, text);

    el.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      selectItem('keyframe', kf.id);
      timeSec = kf.timeSec;
      syncUploadedVideoTime(timeSec);

      // Horizontal drag to retime keyframe
      const rect = tracksRail.getBoundingClientRect();
      const onMove = (moveEvent) => {
        const frac = clamp((moveEvent.clientX - rect.left) / Math.max(1, rect.width), 0, 1);
        kf.timeSec = Number((frac * project.durationSec).toFixed(2));
        timeSec = kf.timeSec;
        syncUploadedVideoTime(timeSec);
        el.style.left = `${clamp(frac * 100, 0, 100)}%`;
        syncInspector();
      };
      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        project.keyframes.sort((a, b) => a.timeSec - b.timeSec);
        renderTracks();
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });

    trackKeyframes.appendChild(el);
  }

  // Captions Lane
  trackCaptions.innerHTML = '';
  for (const cap of project.captions) {
    const el = document.createElement('div');
    el.className = 'cap-block';
    if (selectedType === 'caption' && selectedId === cap.id) {
      el.classList.add('selected');
    }
    const leftPct = clamp((cap.startSec / dur) * 100, 0, 99);
    const widthPct = clamp(((cap.endSec - cap.startSec) / dur) * 100, 2, 100 - leftPct);
    el.style.left = `${leftPct}%`;
    el.style.width = `${widthPct}%`;
    el.textContent = cap.text;
    el.title = `${cap.startSec.toFixed(1)}s – ${cap.endSec.toFixed(1)}s: ${cap.text}`;

    el.addEventListener('click', (e) => {
      e.stopPropagation();
      selectItem('caption', cap.id);
      timeSec = clamp((cap.startSec + cap.endSec) / 2, 0, project.durationSec);
      syncUploadedVideoTime(timeSec);
    });

    trackCaptions.appendChild(el);
  }

  syncInspector();
}

function selectItem(type, id) {
  selectedType = type;
  selectedId = id;
  renderTracks();
}

function syncInspector() {
  const kf = getSelectedKeyframe();
  const cap = getSelectedCaption();

  inspectorKeyframe.classList.toggle('hidden', !kf);
  inspectorCaption.classList.toggle('hidden', !cap);
  inspectorEmpty.classList.toggle('hidden', Boolean(kf || cap));

  if (kf) {
    kfTimeInput.value = kf.timeSec.toFixed(2);
    kfScaleInput.value = kf.scale.toFixed(2);
    kfScaleVal.textContent = `${kf.scale.toFixed(2)}x`;
    kfFocusXInput.value = Math.round(kf.focusX * 100);
    kfFocusYInput.value = Math.round(kf.focusY * 100);
    kfTiltInput.value = kf.tiltDeg.toFixed(1);
    kfEasingSelect.value = kf.easing;
    btnDeleteKf.disabled = project.keyframes.length <= 1;
  } else if (cap) {
    capTextInput.value = cap.text;
    capStartInput.value = cap.startSec.toFixed(2);
    capEndInput.value = cap.endSec.toFixed(2);
  }
}

function updateSourceUi() {
  btnSourceDemo.classList.toggle('active', sourceMode === 'demo');
  btnSourceScreen.classList.toggle('active', sourceMode === 'screen');
  btnSourceFile.classList.toggle('active', sourceMode === 'video' || sourceMode === 'image');

  labelScreenBtn.textContent = screenStream ? 'Stop Screen' : 'Record Screen';

  if (sourceMode === 'demo') {
    hudSourcePill.textContent = 'Source: Built-in Interactive Demo';
  } else if (sourceMode === 'screen') {
    hudSourcePill.textContent = 'Source: Live Screen Capture';
  } else if (sourceMode === 'video') {
    hudSourcePill.textContent = `Source: Video (${uploadedFileName || 'Clip'})`;
  } else if (sourceMode === 'image') {
    hudSourcePill.textContent = `Source: Image (${uploadedFileName || 'Snapshot'})`;
  }
}

function stopScreenCapture() {
  if (screenStream) {
    for (const track of screenStream.getTracks()) {
      track.stop();
    }
    screenStream = null;
  }
  if (screenVideo) {
    screenVideo.srcObject = null;
    screenVideo = null;
  }
  if (sourceMode === 'screen') {
    sourceMode = 'demo';
  }
  updateSourceUi();
}

function syncUploadedVideoTime(targetSec) {
  if (sourceMode === 'video' && uploadedVideo && Number.isFinite(uploadedVideo.duration) && uploadedVideo.duration > 0) {
    const clamped = clamp(targetSec, 0, Math.max(0, uploadedVideo.duration - 0.03));
    if (Math.abs(uploadedVideo.currentTime - clamped) > 0.12) {
      try {
        uploadedVideo.currentTime = clamped;
      } catch {
        // Ignore seek error while metadata settles
      }
    }
  }
}

function setPlayState(playing) {
  isPlaying = playing;
  iconPlayState.textContent = isPlaying ? '⏸' : '▶';
  if (sourceMode === 'video' && uploadedVideo) {
    if (isPlaying) {
      uploadedVideo.play().catch(() => {});
    } else {
      uploadedVideo.pause();
    }
  }
}

// ---------- Event Wiring ----------
// Left Style Sliders & Toggles
sliderPadding.addEventListener('input', () => {
  project.style.paddingPct = Number(sliderPadding.value) / 100;
  valPadding.textContent = `${sliderPadding.value}%`;
});

sliderRadius.addEventListener('input', () => {
  project.style.cornerRadius = Number(sliderRadius.value);
  valRadius.textContent = `${sliderRadius.value}px`;
});

sliderShadow.addEventListener('input', () => {
  project.style.shadowIntensity = Number(sliderShadow.value) / 100;
  valShadow.textContent = `${sliderShadow.value}%`;
});

toggleChrome.addEventListener('change', () => {
  project.style.windowChrome = toggleChrome.checked;
});

toggleSpotlight.addEventListener('change', () => {
  project.style.cursorSpotlight = toggleSpotlight.checked;
});

inputWindowTitle.addEventListener('input', () => {
  project.style.windowTitle = inputWindowTitle.value;
});

aspectButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const ratio = btn.dataset.aspect;
    if (ASPECT_RATIOS[ratio]) {
      project.aspectRatio = ratio;
      syncCanvasDimensions();
      showToast(`Switched canvas aspect ratio to ${ASPECT_RATIOS[ratio].label}`);
    }
  });
});

// Source Switchers
btnSourceDemo.addEventListener('click', () => {
  stopScreenCapture();
  if (uploadedVideo) uploadedVideo.pause();
  sourceMode = 'demo';
  updateSourceUi();
  showToast('Using built-in interactive product demo scene');
});

btnSourceScreen.addEventListener('click', async () => {
  if (screenStream) {
    stopScreenCapture();
    showToast('Stopped screen capture');
    return;
  }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
    showToast('Screen capture (getDisplayMedia) is not supported in this browser.');
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getDisplayMedia({
      video: { frameRate: { ideal: 60, max: 60 } },
      audio: false
    });
    screenStream = stream;
    screenVideo = document.createElement('video');
    screenVideo.srcObject = stream;
    screenVideo.muted = true;
    screenVideo.playsInline = true;
    await screenVideo.play();

    const [videoTrack] = stream.getVideoTracks();
    if (videoTrack) {
      videoTrack.addEventListener('ended', () => {
        stopScreenCapture();
        showToast('Screen sharing ended — returned to built-in demo');
      });
    }

    sourceMode = 'screen';
    updateSourceUi();
    showToast('Live screen stream connected! Click Export WebM anytime to record.');
  } catch (err) {
    showToast(`Screen capture cancelled or unavailable (${err.name || 'Error'}).`);
  }
});

btnSourceFile.addEventListener('click', () => {
  inputMediaFile.value = '';
  inputMediaFile.click();
});

inputMediaFile.addEventListener('change', () => {
  const file = inputMediaFile.files?.[0];
  if (!file) return;

  stopScreenCapture();
  if (uploadedObjectUrl) {
    URL.revokeObjectURL(uploadedObjectUrl);
    uploadedObjectUrl = null;
  }
  const url = URL.createObjectURL(file);
  uploadedObjectUrl = url;
  uploadedFileName = file.name;

  if (file.type.startsWith('video/')) {
    const vid = document.createElement('video');
    vid.src = url;
    vid.muted = true;
    vid.loop = isLooping;
    vid.playsInline = true;
    vid.addEventListener('loadedmetadata', () => {
      uploadedVideo = vid;
      uploadedImage = null;
      sourceMode = 'video';
      if (Number.isFinite(vid.duration) && vid.duration >= 2 && vid.duration <= 180) {
        project.durationSec = Number(vid.duration.toFixed(1));
        renderTimelineRuler();
        renderTracks();
      }
      timeSec = 0;
      vid.currentTime = 0;
      if (isPlaying) vid.play().catch(() => {});
      updateSourceUi();
      showToast(`Loaded video clip: ${file.name}`);
    });
    vid.addEventListener('error', () => {
      showToast('Could not decode the selected video file.');
    });
  } else if (file.type.startsWith('image/')) {
    const img = new Image();
    img.onload = () => {
      uploadedImage = img;
      if (uploadedVideo) uploadedVideo.pause();
      uploadedVideo = null;
      sourceMode = 'image';
      updateSourceUi();
      showToast(`Loaded image clip: ${file.name}`);
    };
    img.onerror = () => {
      showToast('Could not load the selected image file.');
    };
    img.src = url;
  } else {
    showToast('Please select a video or image file.');
  }
});

// Click directly on Canvas to set focal target (focusX, focusY)
stageCanvas.addEventListener('click', (e) => {
  if (isExporting || !lastLayout) return;
  const rect = stageCanvas.getBoundingClientRect();
  const normX = clamp((e.clientX - rect.left) / Math.max(1, rect.width), 0, 1);
  const normY = clamp((e.clientY - rect.top) / Math.max(1, rect.height), 0, 1);
  const focus = canvasPointToSourceFocus(normX, normY, lastLayout);

  let targetKf = getSelectedKeyframe();
  if (!targetKf) {
    // Pick nearest keyframe to playhead or create a new zoomed keyframe
    targetKf = project.keyframes.find((k) => Math.abs(k.timeSec - timeSec) < 0.25);
    if (!targetKf) {
      targetKf = {
        id: makeUid('kf'),
        timeSec: Number(timeSec.toFixed(2)),
        scale: 1.65,
        focusX: focus.focusX,
        focusY: focus.focusY,
        tiltDeg: 0,
        easing: 'springSmooth'
      };
      project.keyframes.push(targetKf);
      project.keyframes.sort((a, b) => a.timeSec - b.timeSec);
    }
    selectedType = 'keyframe';
    selectedId = targetKf.id;
  }

  targetKf.focusX = focus.focusX;
  targetKf.focusY = focus.focusY;
  if (targetKf.scale < 1.15) {
    targetKf.scale = 1.55;
  }

  reticleState = {
    focusX: focus.focusX,
    focusY: focus.focusY,
    untilTs: performance.now() + 1400
  };

  renderTracks();
  showToast(`Aimed zoom focus to (${Math.round(focus.focusX * 100)}%, ${Math.round(focus.focusY * 100)}%)`);
});

// Transport & Timeline Controls
btnPlayPause.addEventListener('click', () => {
  setPlayState(!isPlaying);
});

btnRestart.addEventListener('click', () => {
  timeSec = 0;
  syncUploadedVideoTime(0);
});

btnLoop.addEventListener('click', () => {
  isLooping = !isLooping;
  btnLoop.classList.toggle('active', isLooping);
  if (uploadedVideo) uploadedVideo.loop = isLooping;
});

function scrubFromPointer(clientX) {
  const rect = tracksRail.getBoundingClientRect();
  const frac = clamp((clientX - rect.left) / Math.max(1, rect.width), 0, 1);
  timeSec = frac * project.durationSec;
  syncUploadedVideoTime(timeSec);
}

function startScrubDrag(e) {
  scrubFromPointer(e.clientX);
  const onMove = (ev) => scrubFromPointer(ev.clientX);
  const onUp = () => {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
  };
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
}

timelineRuler.addEventListener('pointerdown', startScrubDrag);

tracksSurface.addEventListener('pointerdown', (e) => {
  if (e.target === tracksSurface) {
    startScrubDrag(e);
  }
});

trackKeyframes.addEventListener('click', (e) => {
  if (e.target === trackKeyframes) scrubFromPointer(e.clientX);
});

trackCaptions.addEventListener('click', (e) => {
  if (e.target === trackCaptions) scrubFromPointer(e.clientX);
});

btnAddKeyframe.addEventListener('click', () => {
  const newKf = {
    id: makeUid('kf'),
    timeSec: Number(clamp(timeSec, 0, project.durationSec).toFixed(2)),
    scale: 1.65,
    focusX: 0.5,
    focusY: 0.5,
    tiltDeg: 0,
    easing: 'springSmooth'
  };
  project.keyframes.push(newKf);
  project.keyframes.sort((a, b) => a.timeSec - b.timeSec);
  selectItem('keyframe', newKf.id);
  showToast(`Added zoom keyframe at ${newKf.timeSec.toFixed(2)}s`);
});

btnAddCaption.addEventListener('click', () => {
  const start = Number(clamp(timeSec, 0, Math.max(0, project.durationSec - 0.5)).toFixed(2));
  const end = Number(clamp(start + 2.4, start + 0.5, project.durationSec).toFixed(2));
  const newCap = {
    id: makeUid('cap'),
    startSec: start,
    endSec: end,
    text: 'Highlight key product workflow with crisp subtitles'
  };
  project.captions.push(newCap);
  selectItem('caption', newCap.id);
  capTextInput.focus();
  showToast(`Added caption cue (${start.toFixed(1)}s – ${end.toFixed(1)}s)`);
});

btnResetDemo.addEventListener('click', () => {
  project = createDefaultProject(12);
  timeSec = 0;
  selectedType = 'keyframe';
  selectedId = project.keyframes[1]?.id || project.keyframes[0]?.id || null;
  syncCanvasDimensions();
  syncSidebarControls();
  renderTimelineRuler();
  renderTracks();
  showToast('Restored default MotionCut demo preset');
});

// Keyframe Inspector Handlers
kfTimeInput.addEventListener('change', () => {
  const kf = getSelectedKeyframe();
  if (!kf) return;
  kf.timeSec = Number(clamp(Number(kfTimeInput.value), 0, project.durationSec).toFixed(2));
  project.keyframes.sort((a, b) => a.timeSec - b.timeSec);
  renderTracks();
});

kfScaleInput.addEventListener('input', () => {
  const kf = getSelectedKeyframe();
  if (!kf) return;
  kf.scale = Number(clamp(Number(kfScaleInput.value), 1, 2.5).toFixed(2));
  kfScaleVal.textContent = `${kf.scale.toFixed(2)}x`;
  renderTracks();
});

kfFocusXInput.addEventListener('input', () => {
  const kf = getSelectedKeyframe();
  if (!kf) return;
  kf.focusX = clamp(Number(kfFocusXInput.value) / 100, 0, 1);
});

kfFocusYInput.addEventListener('input', () => {
  const kf = getSelectedKeyframe();
  if (!kf) return;
  kf.focusY = clamp(Number(kfFocusYInput.value) / 100, 0, 1);
});

kfTiltInput.addEventListener('input', () => {
  const kf = getSelectedKeyframe();
  if (!kf) return;
  kf.tiltDeg = clamp(Number(kfTiltInput.value), -8, 8);
});

kfEasingSelect.addEventListener('change', () => {
  const kf = getSelectedKeyframe();
  if (!kf) return;
  kf.easing = kfEasingSelect.value;
  renderTracks();
});

btnDeleteKf.addEventListener('click', () => {
  const kf = getSelectedKeyframe();
  if (!kf || project.keyframes.length <= 1) return;
  project.keyframes = project.keyframes.filter((item) => item.id !== kf.id);
  selectedId = project.keyframes[0]?.id || null;
  renderTracks();
  showToast('Deleted zoom keyframe');
});

// Caption Inspector Handlers
capTextInput.addEventListener('input', () => {
  const cap = getSelectedCaption();
  if (!cap) return;
  cap.text = capTextInput.value || ' ';
  renderTracks();
});

capStartInput.addEventListener('change', () => {
  const cap = getSelectedCaption();
  if (!cap) return;
  const val = clamp(Number(capStartInput.value), 0, project.durationSec - 0.2);
  cap.startSec = Number(val.toFixed(2));
  if (cap.endSec <= cap.startSec + 0.2) {
    cap.endSec = Number(clamp(cap.startSec + 0.5, 0.5, project.durationSec).toFixed(2));
  }
  renderTracks();
});

capEndInput.addEventListener('change', () => {
  const cap = getSelectedCaption();
  if (!cap) return;
  const val = clamp(Number(capEndInput.value), cap.startSec + 0.2, project.durationSec);
  cap.endSec = Number(val.toFixed(2));
  renderTracks();
});

btnDeleteCap.addEventListener('click', () => {
  const cap = getSelectedCaption();
  if (!cap) return;
  project.captions = project.captions.filter((item) => item.id !== cap.id);
  selectedType = project.keyframes.length ? 'keyframe' : null;
  selectedId = project.keyframes[0]?.id || null;
  renderTracks();
  showToast('Deleted caption cue');
});

// Project JSON Export & Import
btnExportJson.addEventListener('click', () => {
  try {
    const json = exportProjectSpec(project);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `motioncut-project-${project.aspectRatio.replace(':', 'x')}.motioncut.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Exported portable .motioncut.json project file');
  } catch (err) {
    showToast(`Export failed: ${err.message}`);
  }
});

btnImportJson.addEventListener('click', () => {
  inputProjectJson.value = '';
  inputProjectJson.click();
});

inputProjectJson.addEventListener('change', async () => {
  const file = inputProjectJson.files?.[0];
  if (!file) return;
  try {
    const text = await file.text();
    const imported = importProjectSpec(text);
    project = imported;
    if (!project.storyboard) {
      project.storyboard = generateDemoStoryboard(project.durationSec);
    }
    timeSec = 0;
    selectedType = 'keyframe';
    selectedId = project.keyframes[0]?.id || null;
    syncCanvasDimensions();
    syncSidebarControls();
    renderTimelineRuler();
    renderTracks();
    showToast(`Imported project "${project.name}" (${project.keyframes.length} keyframes)`);
  } catch (err) {
    showToast(`Invalid project JSON: ${err.message}`, 4200);
  }
});

// ---------- Real WebM Video Export via canvas.captureStream + MediaRecorder ----------
function pickBestWebmMimeType() {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm'
  ];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) return mime;
  }
  return '';
}

function finishExportUi() {
  isExporting = false;
  activeRecorder = null;
  exportOverlay.classList.add('hidden');
  btnExportWebm.classList.remove('recording');
  labelExportWebm.textContent = 'Record / Export WebM';
  exportProgressFill.style.width = '0%';
}

btnCancelExport.addEventListener('click', () => {
  if (!isExporting) return;
  exportCancelled = true;
  if (activeRecorder && activeRecorder.state !== 'inactive') {
    activeRecorder.stop();
  }
  finishExportUi();
  showToast('WebM export cancelled');
});

btnExportWebm.addEventListener('click', () => {
  if (isExporting) {
    btnCancelExport.click();
    return;
  }
  if (typeof stageCanvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
    showToast('Your browser does not support MediaRecorder / canvas.captureStream.', 4000);
    return;
  }

  const mimeType = pickBestWebmMimeType();
  const stream = stageCanvas.captureStream(30);
  const chunks = [];

  let recorder;
  try {
    recorder = new MediaRecorder(stream, {
      ...(mimeType ? { mimeType } : {}),
      videoBitsPerSecond: 6_500_000
    });
  } catch {
    recorder = new MediaRecorder(stream);
  }

  isExporting = true;
  exportCancelled = false;
  activeRecorder = recorder;

  // Reset timeline to 0 and start playback for full-timeline capture
  timeSec = 0;
  syncUploadedVideoTime(0);
  setPlayState(true);

  exportOverlay.classList.remove('hidden');
  btnExportWebm.classList.add('recording');
  labelExportWebm.textContent = 'Exporting WebM…';
  exportStatusTitle.textContent = 'Rendering WebM Video (0%)';
  exportStatusSub.textContent = `${stageCanvas.width}×${stageCanvas.height} · 30fps · ${mimeType || 'video/webm'} · No Watermark`;

  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) {
      chunks.push(ev.data);
    }
  };

  recorder.onstop = () => {
    for (const track of stream.getTracks()) track.stop();
    const wasCancelled = exportCancelled;
    finishExportUi();

    if (wasCancelled || chunks.length === 0) return;

    const blob = new Blob(chunks, { type: mimeType || 'video/webm' });
    const sizeMb = (blob.size / (1024 * 1024)).toFixed(2);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    a.download = `motioncut-${project.aspectRatio.replace(':', 'x')}-${stamp}.webm`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    showToast(`Downloaded playable WebM video (${sizeMb} MB)!`, 4000);
  };

  recorder.onerror = () => {
    finishExportUi();
    showToast('MediaRecorder encountered an encoding error.', 3500);
  };

  recorder.start(250);
});

// Keyboard Shortcuts
window.addEventListener('keydown', (e) => {
  const tag = document.activeElement?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

  if (e.code === 'Space') {
    e.preventDefault();
    setPlayState(!isPlaying);
  } else if (e.code === 'ArrowLeft') {
    e.preventDefault();
    timeSec = clamp(timeSec - 0.25, 0, project.durationSec);
    syncUploadedVideoTime(timeSec);
  } else if (e.code === 'ArrowRight') {
    e.preventDefault();
    timeSec = clamp(timeSec + 0.25, 0, project.durationSec);
    syncUploadedVideoTime(timeSec);
  } else if (e.key === 'k' || e.key === 'K') {
    e.preventDefault();
    btnAddKeyframe.click();
  } else if (e.key === 'Delete' || e.key === 'Backspace') {
    if (selectedType === 'keyframe' && project.keyframes.length > 1) {
      btnDeleteKf.click();
    } else if (selectedType === 'caption') {
      btnDeleteCap.click();
    }
  }
});

// ---------- Main 60fps Render Loop ----------
function getActiveDrawable(nowTimeSec) {
  if (sourceMode === 'screen' && screenVideo && screenVideo.readyState >= 2) {
    return {
      drawable: screenVideo,
      width: screenVideo.videoWidth || 1280,
      height: screenVideo.videoHeight || 720,
      cursorNormX: undefined,
      cursorNormY: undefined
    };
  }
  if (sourceMode === 'video' && uploadedVideo && uploadedVideo.readyState >= 2) {
    return {
      drawable: uploadedVideo,
      width: uploadedVideo.videoWidth || 1280,
      height: uploadedVideo.videoHeight || 720,
      cursorNormX: undefined,
      cursorNormY: undefined
    };
  }
  if (sourceMode === 'image' && uploadedImage && uploadedImage.naturalWidth > 0) {
    return {
      drawable: uploadedImage,
      width: uploadedImage.naturalWidth,
      height: uploadedImage.naturalHeight,
      cursorNormX: undefined,
      cursorNormY: undefined
    };
  }

  // Default: Built-in interactive procedural demo scene
  const demoState = renderDemoScene(demoCtx, project.storyboard, nowTimeSec);
  return {
    drawable: demoCanvas,
    width: demoCanvas.width,
    height: demoCanvas.height,
    cursorNormX: demoState.cursorX,
    cursorNormY: demoState.cursorY
  };
}

function tick(nowTs) {
  const dt = Math.min(0.1, Math.max(0, (nowTs - lastFrameTs) / 1000));
  lastFrameTs = nowTs;

  if (isPlaying) {
    timeSec += dt;
    if (timeSec >= project.durationSec) {
      if (isExporting && activeRecorder && activeRecorder.state === 'recording') {
        timeSec = project.durationSec;
        // Render final frame before stopping recorder
        const src = getActiveDrawable(timeSec);
        renderCompositeFrame(stageCtx, src.drawable, src.width, src.height, project, timeSec, {
          cursorNormX: src.cursorNormX,
          cursorNormY: src.cursorNormY,
          showEditorGuides: false
        });
        activeRecorder.stop();
      } else if (isLooping) {
        timeSec = 0;
        syncUploadedVideoTime(0);
      } else {
        timeSec = project.durationSec;
        setPlayState(false);
      }
    }
  }

  if (isExporting) {
    const pct = Math.round(clamp((timeSec / Math.max(0.1, project.durationSec)) * 100, 0, 100));
    exportProgressFill.style.width = `${pct}%`;
    exportStatusTitle.textContent = `Rendering WebM Video (${pct}%)`;
    labelExportWebm.textContent = `Exporting ${pct}%…`;
  }

  const src = getActiveDrawable(timeSec);
  const reticleAlpha = !isExporting && nowTs < reticleState.untilTs
    ? clamp((reticleState.untilTs - nowTs) / 1400, 0, 1)
    : 0;

  const { camera, layout } = renderCompositeFrame(
    stageCtx,
    src.drawable,
    src.width,
    src.height,
    project,
    timeSec,
    {
      cursorNormX: src.cursorNormX,
      cursorNormY: src.cursorNormY,
      showEditorGuides: !isExporting,
      reticle: reticleAlpha > 0 ? { focusX: reticleState.focusX, focusY: reticleState.focusY, alpha: reticleAlpha } : null
    }
  );
  lastLayout = layout;

  // Update playhead & live HUD readouts
  const pctPos = clamp((timeSec / Math.max(0.1, project.durationSec)) * 100, 0, 100);
  playheadEl.style.left = `${pctPos}%`;
  timecodeDisplay.textContent = `${formatTimecode(timeSec)} / ${formatTimecode(project.durationSec)}`;
  hudCameraPill.textContent = `Zoom ${camera.scale.toFixed(2)}x · Focus (${Math.round(camera.focusX * 100)}%, ${Math.round(camera.focusY * 100)}%)`;

  requestAnimationFrame(tick);
}

// ---------- Bootstrap Studio ----------
function init() {
  renderBackdropSwatches();
  syncCanvasDimensions();
  syncSidebarControls();
  renderTimelineRuler();
  renderTracks();
  updateSourceUi();
  requestAnimationFrame(tick);
}

init();
