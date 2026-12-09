/**
 * Presentation state machine, navigation, wheel debounce, HUD (notes/timer/fullscreen),
 * and smart ./images/ auto-probing + localStorage drag-and-drop photo loader.
 */
(function () {
  const SLIDES = window.SLIDES_DATA || [];
  const PHOTO_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'];
  const WHEEL_DEBOUNCE_MS = 480;
  const STORAGE_PREFIX = 'paradoxes_photo_';

  // DOM references
  const slideContainer = document.getElementById('slide-container');
  const progressFill = document.getElementById('top-progress-fill');
  const slideCounter = document.getElementById('slide-counter');
  const notesDrawer = document.getElementById('notes-drawer');
  const notesSlideLabel = document.getElementById('notes-slide-label');
  const notesTiming = document.getElementById('notes-timing');
  const notesScript = document.getElementById('notes-script');
  const timerEl = document.getElementById('presenter-timer');
  const timerDisplay = document.getElementById('timer-display');
  const fileInput = document.getElementById('photo-file-input');

  const btnPrev = document.getElementById('btn-prev');
  const btnNext = document.getElementById('btn-next');
  const btnNotes = document.getElementById('btn-notes');
  const btnTimer = document.getElementById('btn-timer');
  const btnFullscreen = document.getElementById('btn-fullscreen');
  const btnNotesClose = document.getElementById('notes-close');

  // Application state
  let slideIndex = 0;
  let stepIndex = 0;
  let activeEngine = null;
  let lastWheelTime = 0;
  let pendingPhotoMeta = null;

  // Timer state (10:00 countdown)
  let timerSeconds = 600;
  let timerVisible = false;
  let timerRunning = false;
  let timerInterval = null;

  // Cache of probed local ./images/ paths & session custom overrides
  const localPhotoCache = {};
  const sessionPhotoCache = {};

  const TOTAL_DECK_STEPS = SLIDES.reduce((sum, s) => sum + s.totalSteps, 0);

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getGlobalStepIndex(sIdx, stIdx) {
    let count = 0;
    for (let i = 0; i < sIdx; i++) {
      count += SLIDES[i].totalSteps;
    }
    return count + stIdx;
  }

  /* ========================================================================
     Smart Photo Probing (.jpg -> .jpeg -> .png -> .webp) & Drag-Drop Persistence
     ======================================================================== */

  function probeImageUrl(url) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img.naturalWidth > 0 ? url : null);
      img.onerror = () => resolve(null);
      img.src = url;
    });
  }

  async function findLocalPhoto(photoId) {
    if (Object.prototype.hasOwnProperty.call(localPhotoCache, photoId)) {
      return localPhotoCache[photoId];
    }
    for (const ext of PHOTO_EXTENSIONS) {
      const candidate = `./images/${photoId}.${ext}`;
      const found = await probeImageUrl(candidate);
      if (found) {
        localPhotoCache[photoId] = found;
        return found;
      }
    }
    localPhotoCache[photoId] = null;
    return null;
  }

  function getCustomPhoto(photoId) {
    if (sessionPhotoCache[photoId]) return sessionPhotoCache[photoId];
    try {
      const stored = localStorage.getItem(STORAGE_PREFIX + photoId);
      if (stored) {
        sessionPhotoCache[photoId] = stored;
        return stored;
      }
    } catch (_) {
      // Ignore storage access errors
    }
    return null;
  }

  function saveCustomPhoto(photoId, dataUrl) {
    sessionPhotoCache[photoId] = dataUrl;
    try {
      localStorage.setItem(STORAGE_PREFIX + photoId, dataUrl);
      return true;
    } catch (_) {
      return false;
    }
  }

  function clearCustomPhoto(photoId) {
    delete sessionPhotoCache[photoId];
    try {
      localStorage.removeItem(STORAGE_PREFIX + photoId);
    } catch (_) {
      // Ignore storage access errors
    }
  }

  function isImageFile(file) {
    if (!file) return false;
    if (file.type && file.type.startsWith('image/')) return true;
    return /\.(jpe?g|png|webp|gif|avif|bmp|svg)$/i.test(file.name || '');
  }

  function showFrameStatus(frame, message) {
    if (!frame || !frame.isConnected) return;
    let pill = frame.querySelector('.photo-status-pill');
    if (!pill) {
      pill = document.createElement('div');
      pill.className = 'photo-status-pill';
      frame.appendChild(pill);
    }
    pill.textContent = message;
    pill.classList.add('is-visible');
    clearTimeout(pill._hideTimer);
    pill._hideTimer = setTimeout(() => {
      if (pill.isConnected) pill.classList.remove('is-visible');
    }, 1800);
  }

  async function persistImageToDisk(photoId, dataUrl) {
    try {
      const res = await fetch('/api/save-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ photoId, dataUrl })
      });
      if (!res.ok) return null;
      const payload = await res.json();
      return payload && payload.ok ? payload.path : null;
    } catch (_) {
      return null;
    }
  }

  function resizeAndStorePhoto(file, photoId, onDone, onError) {
    const reader = new FileReader();
    reader.onerror = () => onError && onError('Could not read file');
    reader.onload = async (ev) => {
      const rawDataUrl = ev.target.result;
      const diskSupportedMime = /^data:image\/(jpeg|jpg|png|webp);base64,/i.test(rawDataUrl);

      // Try saving full-quality image directly into ./images/ via server.py
      if (diskSupportedMime) {
        const savedPath = await persistImageToDisk(photoId, rawDataUrl);
        if (savedPath) {
          clearCustomPhoto(photoId);
          const bustedUrl = `${savedPath}?v=${Date.now()}`;
          localPhotoCache[photoId] = bustedUrl;
          onDone(bustedUrl, false, `Saved to ${savedPath}`);
          return;
        }
      }

      // Fallback: resize and save into browser localStorage / session cache
      const img = new Image();
      img.onerror = () => onError && onError('Unsupported image format');
      img.onload = async () => {
        const maxDim = 960;
        let w = img.naturalWidth || 800;
        let h = img.naturalHeight || 800;
        if (w > maxDim || h > maxDim) {
          if (w >= h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);

        let dataUrl = canvas.toDataURL('image/jpeg', 0.80);
        const savedPath = await persistImageToDisk(photoId, dataUrl);
        if (savedPath) {
          clearCustomPhoto(photoId);
          const bustedUrl = `${savedPath}?v=${Date.now()}`;
          localPhotoCache[photoId] = bustedUrl;
          onDone(bustedUrl, false, `Saved to ${savedPath}`);
          return;
        }

        if (!saveCustomPhoto(photoId, dataUrl)) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.60);
          saveCustomPhoto(photoId, dataUrl);
        }
        onDone(dataUrl, true, 'Saved in browser');
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  }

  function applyDroppedUrl(rawUrl, photoMeta, frame) {
    if (!rawUrl) return;
    const cleanUrl = rawUrl.trim().split('\n')[0];
    if (!cleanUrl || (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://') && !cleanUrl.startsWith('data:image/'))) {
      return;
    }
    saveCustomPhoto(photoMeta.id, cleanUrl);
    renderPhotoFrameContent(frame, photoMeta, cleanUrl, true);
    showFrameStatus(frame, 'Photo replaced');
  }

  function handleFileForPhoto(file, photoMeta) {
    const liveFrame = slideContainer.querySelector(`.photo-frame[data-photo-id="${photoMeta.id}"]`);
    if (liveFrame) showFrameStatus(liveFrame, 'Saving…');

    resizeAndStorePhoto(
      file,
      photoMeta.id,
      (resolvedSrc, isCustom, statusMsg) => {
        const targetFrame = slideContainer.querySelector(`.photo-frame[data-photo-id="${photoMeta.id}"]`);
        if (targetFrame) {
          renderPhotoFrameContent(targetFrame, photoMeta, resolvedSrc, isCustom);
          showFrameStatus(targetFrame, statusMsg || 'Photo replaced');
        }
      },
      (errMsg) => {
        const targetFrame = slideContainer.querySelector(`.photo-frame[data-photo-id="${photoMeta.id}"]`);
        if (targetFrame) showFrameStatus(targetFrame, errMsg);
      }
    );
  }

  function openPhotoPicker(photoMeta, triggerEl) {
    if (triggerEl && typeof triggerEl.blur === 'function') triggerEl.blur();
    pendingPhotoMeta = photoMeta;
    fileInput.value = '';
    fileInput.click();
  }

  function renderPhotoFrameContent(frame, photoMeta, src, isCustom) {
    if (!frame || !frame.isConnected) return;

    if (src) {
      frame.innerHTML = `
        <img src="${escapeHtml(src)}" alt="${escapeHtml(photoMeta.keyword)}" />
        <div class="photo-actions" data-interactive="true">
          <button type="button" class="photo-action-btn js-replace-photo" data-interactive="true">Replace</button>
          ${isCustom ? '<button type="button" class="photo-action-btn js-reset-photo" data-interactive="true">Reset</button>' : ''}
        </div>
      `;
      const replaceBtn = frame.querySelector('.js-replace-photo');
      replaceBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openPhotoPicker(photoMeta, e.currentTarget);
      });

      const resetBtn = frame.querySelector('.js-reset-photo');
      if (resetBtn) {
        resetBtn.addEventListener('click', async (e) => {
          e.stopPropagation();
          e.currentTarget.blur();
          clearCustomPhoto(photoMeta.id);
          delete localPhotoCache[photoMeta.id];
          const localSrc = await findLocalPhoto(photoMeta.id);
          renderPhotoFrameContent(frame, photoMeta, localSrc, false);
          showFrameStatus(frame, localSrc ? 'Restored original' : 'Reset to placeholder');
        });
      }
    } else {
      frame.innerHTML = `
        <div class="photo-placeholder" data-interactive="true">
          <svg class="placeholder-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.35">
            <rect x="3" y="4" width="18" height="16" rx="2.5"></rect>
            <circle cx="8.5" cy="9.5" r="1.5"></circle>
            <path d="M21 16l-5-5-6 6-3-3-4 4"></path>
          </svg>
          <span class="placeholder-filename">images/${escapeHtml(photoMeta.id)}.*</span>
          <span class="placeholder-keyword-label">Pinterest Search</span>
          <span class="placeholder-keyword">“${escapeHtml(photoMeta.keyword)}”</span>
          <span class="placeholder-cta">Click or drag Pinterest photo here</span>
        </div>
      `;
      const dropzone = frame.querySelector('.photo-placeholder');
      dropzone.addEventListener('click', (e) => {
        e.stopPropagation();
        openPhotoPicker(photoMeta, e.currentTarget);
      });
    }
  }

  function hydratePhotoFrame(frame, photoMeta) {
    frame.dataset.photoId = photoMeta.id;

    // Wire drag-and-drop regardless of initial state
    frame.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.stopPropagation();
      frame.classList.add('is-dragover');
    });
    frame.addEventListener('dragleave', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!frame.contains(e.relatedTarget)) {
        frame.classList.remove('is-dragover');
      }
    });
    frame.addEventListener('drop', (e) => {
      e.preventDefault();
      e.stopPropagation();
      frame.classList.remove('is-dragover');
      const dt = e.dataTransfer;
      const file = dt && dt.files && dt.files[0];
      if (isImageFile(file)) {
        handleFileForPhoto(file, photoMeta);
        return;
      }
      // Support dragging an image directly from another browser tab (e.g., Pinterest)
      const html = dt && dt.getData('text/html');
      if (html) {
        const match = html.match(/src=["']([^"']+)["']/i);
        if (match && match[1]) {
          applyDroppedUrl(match[1], photoMeta, frame);
          return;
        }
      }
      const uriList = dt && dt.getData('text/uri-list');
      if (uriList) {
        applyDroppedUrl(uriList, photoMeta, frame);
      }
    });

    const saved = getCustomPhoto(photoMeta.id);
    if (saved) {
      renderPhotoFrameContent(frame, photoMeta, saved, true);
      return;
    }

    // Show clean placeholder immediately while probing local files
    renderPhotoFrameContent(frame, photoMeta, null, false);
    findLocalPhoto(photoMeta.id).then((foundUrl) => {
      if (foundUrl && !getCustomPhoto(photoMeta.id)) {
        renderPhotoFrameContent(frame, photoMeta, foundUrl, false);
      }
    });
  }

  fileInput.addEventListener('change', () => {
    const file = fileInput.files && fileInput.files[0];
    const meta = pendingPhotoMeta;
    pendingPhotoMeta = null;
    if (file && meta) {
      if (!isImageFile(file)) {
        const liveFrame = slideContainer.querySelector(`.photo-frame[data-photo-id="${meta.id}"]`);
        if (liveFrame) showFrameStatus(liveFrame, 'Please choose an image file');
        return;
      }
      handleFileForPhoto(file, meta);
    }
  });

  fileInput.addEventListener('cancel', () => {
    pendingPhotoMeta = null;
  });

  // Prevent dropping files outside the frame from navigating away from the deck
  window.addEventListener('dragover', (e) => e.preventDefault());
  window.addEventListener('drop', (e) => e.preventDefault());

  /* ========================================================================
     Minimal SVG Line Icons for Quine's Slide (Slide 3)
     ======================================================================== */

  function getQuineIconSvg(type) {
    if (type === 'broken-link') {
      return `
        <svg class="quine-icon" viewBox="0 0 36 36" fill="none" stroke="#C2410C" stroke-width="1.5" stroke-linecap="round">
          <path d="M15 21l-3.5 3.5a4.5 4.5 0 0 1-6.4-6.4L9 14.2a4.5 4.5 0 0 1 6.4 0"></path>
          <path d="M21 15l3.5-3.5a4.5 4.5 0 0 1 6.4 6.4L27 21.8a4.5 4.5 0 0 1-6.4 0"></path>
          <line x1="11" y1="8" x2="14" y2="11"></line>
          <line x1="22" y1="25" x2="25" y2="28"></line>
        </svg>
      `;
    }
    if (type === 'check-circle') {
      return `
        <svg class="quine-icon" viewBox="0 0 36 36" fill="none" stroke="#1D4ED8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="18" cy="18" r="13"></circle>
          <path d="M12.5 18.5l3.8 3.8 7.5-8"></path>
        </svg>
      `;
    }
    return `
      <svg class="quine-icon" viewBox="0 0 36 36" fill="none" stroke="#151514" stroke-width="1.5" stroke-linecap="round">
        <path d="M18 18c-2.5-4-5.5-6-8.5-6a6 6 0 0 0 0 12c3 0 6-2 8.5-6zm0 0c2.5 4 5.5 6 8.5 6a6 6 0 0 0 0-12c-3 0-6 2-8.5 6z"></path>
      </svg>
    `;
  }

  /* ========================================================================
     Slide Rendering
     ======================================================================== */

  function buildSlideElement(slide) {
    const el = document.createElement('section');
    el.className = 'slide';
    el.dataset.slideId = slide.id;

    const tagClass = slide.tagTone === 'terracotta' ? 'eyebrow-tag is-terracotta' : 'eyebrow-tag';
    const eyebrowHtml = `
      <div class="slide-eyebrow">
        <span>${escapeHtml(slide.eyebrow)}</span>
        <span aria-hidden="true">·</span>
        <span class="${tagClass}">${escapeHtml(slide.tag)}</span>
      </div>
    `;

    // Layout 1: Title Slide (Slide 1)
    if (slide.id === 'slide-01') {
      el.innerHTML = `
        <div class="editorial-grid photo-right">
          <div class="photo-column">
            <div class="photo-frame" data-interactive="true"></div>
          </div>
          <div class="stage-column">
            ${eyebrowHtml}
            <h1 class="slide-title slide-title-hero">${escapeHtml(slide.title)}</h1>
            <p class="slide-subtitle step-reveal" data-reveal-step="1">${escapeHtml(slide.subtitle)}</p>
          </div>
        </div>
      `;
      hydratePhotoFrame(el.querySelector('.photo-frame'), slide.photo);
      return el;
    }

    // Layout 2: Photo + Diagram Stage (Slides 4, 6, 7, 8, 9, 10, 11)
    if (slide.layout === 'photo') {
      const sideClass = slide.photoSide === 'right' ? 'photo-right' : 'photo-left';
      el.innerHTML = `
        <div class="editorial-grid ${sideClass}">
          <div class="photo-column">
            <div class="photo-frame" data-interactive="true"></div>
          </div>
          <div class="stage-column">
            ${eyebrowHtml}
            <h1 class="slide-title">${escapeHtml(slide.title)}</h1>
            <div class="diagram-surface" id="diagram-mount"></div>
            <div class="diagram-focus-caption" id="focus-caption"></div>
          </div>
        </div>
      `;
      hydratePhotoFrame(el.querySelector('.photo-frame'), slide.photo);
      return el;
    }

    // Layout 3: What is a Paradox? (Slide 2)
    if (slide.layout === 'paradox-def') {
      el.innerHTML = `
        <div class="centered-stage">
          ${eyebrowHtml}
          <h1 class="slide-title">${escapeHtml(slide.title)}</h1>
          <p class="paradox-definition">${escapeHtml(slide.definition || '')}</p>
          <div class="paradox-chain" id="diagram-mount"></div>
          <p class="paradox-footnote step-reveal" data-reveal-step="2">
            “Not a magic trick — a stress test for science.”
          </p>
        </div>
      `;
      return el;
    }

    // Layout 4: Quine's 3 Classifications (Slide 3)
    if (slide.layout === 'quine') {
      const cardsHtml = slide.cards
        .map(
          (card, idx) => `
          <article class="quine-card step-reveal" data-reveal-step="${idx}">
            <div style="display:flex;align-items:center;justify-content:space-between;">
              ${getQuineIconSvg(card.icon)}
              <span class="quine-num">${escapeHtml(card.num)}</span>
            </div>
            <h2 class="quine-name">${escapeHtml(card.name)}</h2>
            <p class="quine-desc">${escapeHtml(card.desc)}</p>
          </article>
        `
        )
        .join('');

      el.innerHTML = `
        <div class="centered-stage">
          ${eyebrowHtml}
          <h1 class="slide-title">${escapeHtml(slide.title)}</h1>
          <div class="quine-grid">${cardsHtml}</div>
        </div>
      `;
      return el;
    }

    // Layout 5: Zeno's Resolution: Unit Square (Slide 5)
    if (slide.layout === 'unit-square') {
      el.innerHTML = `
        <div class="centered-stage">
          ${eyebrowHtml}
          <h1 class="slide-title">${escapeHtml(slide.title)}</h1>
          <div class="zeno-square-wrap">
            <div id="diagram-mount"></div>
            <div class="zeno-resolution-eq step-reveal" data-reveal-step="4">
              1/2 + 1/4 + 1/8 + 1/16 + … = 1 Hour
            </div>
            <div class="diagram-focus-caption" id="focus-caption" style="justify-content:center;margin-top:0;"></div>
          </div>
        </div>
      `;
      return el;
    }

    // Layout 6: Closing Slide (Slide 12)
    el.innerHTML = `
      <div class="centered-stage">
        ${eyebrowHtml}
        <p class="closing-quote">
          In science, a paradox isn’t a dead end—<span class="step-reveal" data-reveal-step="1">it’s a <span class="closing-signpost">signpost</span> pointing to new physics.</span>
        </p>
        <div class="closing-footer step-reveal" data-reveal-step="1">
          Thank You · Q&amp;A
        </div>
      </div>
    `;
    return el;
  }

  function applyStep(slide, currentStep) {
    // 1. Toggle declarative step-reveal elements
    const reveals = slideContainer.querySelectorAll('.step-reveal');
    reveals.forEach((node) => {
      const targetStep = Number(node.dataset.revealStep || 0);
      node.classList.toggle('is-shown', currentStep >= targetStep);
    });

    // 2. Update focus caption if present
    const captionEl = slideContainer.querySelector('#focus-caption');
    if (captionEl && slide.stepCaptions) {
      const cap = slide.stepCaptions[currentStep] || slide.stepCaptions[slide.stepCaptions.length - 1];
      captionEl.innerHTML = `
        <span class="focus-tag ${escapeHtml(cap.tone)}">${escapeHtml(cap.tag)}</span>
        <span>${escapeHtml(cap.text)}</span>
      `;
    }

    // 3. Drive SVG / Canvas animation engine
    if (activeEngine) {
      activeEngine.setStep(currentStep);
    }

    // 4. Update HUD progress bar, counter, and presenter notes
    const globalStep = getGlobalStepIndex(slideIndex, currentStep);
    const pct = ((globalStep + 1) / TOTAL_DECK_STEPS) * 100;
    progressFill.style.width = `${pct.toFixed(2)}%`;

    slideCounter.textContent = `${pad2(slide.number)} / ${pad2(SLIDES.length)} · STEP ${currentStep + 1}/${slide.totalSteps}`;

    notesSlideLabel.textContent = `SLIDE ${pad2(slide.number)} · ${slide.title.toUpperCase()}`;
    notesTiming.textContent = slide.timing;
    notesScript.textContent = slide.speakerNote;
  }

  function renderSlide(newSlideIndex, newStepIndex) {
    if (activeEngine) {
      activeEngine.destroy();
      activeEngine = null;
    }

    slideIndex = Math.max(0, Math.min(SLIDES.length - 1, newSlideIndex));
    const slide = SLIDES[slideIndex];
    stepIndex = Math.max(0, Math.min(slide.totalSteps - 1, newStepIndex));

    slideContainer.innerHTML = '';
    const slideEl = buildSlideElement(slide);
    slideContainer.appendChild(slideEl);

    const mount = slideEl.querySelector('#diagram-mount');
    if (mount && window.SlideAnimations) {
      activeEngine = window.SlideAnimations.create(slide.id, mount);
    }

    applyStep(slide, stepIndex);

    requestAnimationFrame(() => {
      slideEl.classList.add('is-visible');
    });
  }

  /* ========================================================================
     Navigation Actions
     ======================================================================== */

  function next() {
    const slide = SLIDES[slideIndex];
    if (stepIndex < slide.totalSteps - 1) {
      stepIndex += 1;
      applyStep(slide, stepIndex);
    } else if (slideIndex < SLIDES.length - 1) {
      renderSlide(slideIndex + 1, 0);
    }
  }

  function prev() {
    if (stepIndex > 0) {
      stepIndex -= 1;
      applyStep(SLIDES[slideIndex], stepIndex);
    } else if (slideIndex > 0) {
      const prevSlide = SLIDES[slideIndex - 1];
      renderSlide(slideIndex - 1, prevSlide.totalSteps - 1);
    }
  }

  /* ========================================================================
     Presenter HUD Controls (Notes, 10:00 Timer, Fullscreen)
     ======================================================================== */

  function toggleNotes(forceState) {
    const isOpen = typeof forceState === 'boolean' ? forceState : !notesDrawer.classList.contains('is-open');
    notesDrawer.classList.toggle('is-open', isOpen);
    notesDrawer.setAttribute('aria-hidden', String(!isOpen));
    btnNotes.classList.toggle('is-active', isOpen);
  }

  function updateTimerDisplay() {
    const mins = Math.floor(timerSeconds / 60);
    const secs = timerSeconds % 60;
    timerDisplay.textContent = `${pad2(mins)}:${pad2(secs)}`;
    timerEl.classList.toggle('is-warning', timerSeconds < 60);
    timerEl.classList.toggle('is-paused', !timerRunning);
  }

  function startTimerInterval() {
    if (timerInterval) return;
    timerInterval = setInterval(() => {
      if (timerRunning && timerSeconds > 0) {
        timerSeconds -= 1;
        updateTimerDisplay();
      }
    }, 1000);
  }

  function toggleTimerVisibility() {
    timerVisible = !timerVisible;
    timerEl.classList.toggle('is-hidden', !timerVisible);
    btnTimer.classList.toggle('is-active', timerVisible);
    if (timerVisible && !timerRunning && timerSeconds === 600) {
      timerRunning = true;
      startTimerInterval();
    }
    updateTimerDisplay();
  }

  timerEl.addEventListener('click', (e) => {
    e.stopPropagation();
    timerRunning = !timerRunning;
    if (timerRunning) startTimerInterval();
    updateTimerDisplay();
  });

  timerEl.addEventListener('dblclick', (e) => {
    e.stopPropagation();
    timerSeconds = 600;
    timerRunning = true;
    startTimerInterval();
    updateTimerDisplay();
  });

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }

  document.addEventListener('fullscreenchange', () => {
    btnFullscreen.classList.toggle('is-active', Boolean(document.fullscreenElement));
  });

  /* ========================================================================
     Event Listeners (Keyboard, Click, Wheel with 480ms Debounce)
     ======================================================================== */

  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;

    const key = e.key;
    if (key === 'ArrowRight' || key === 'ArrowDown' || key === ' ' || key === 'PageDown') {
      e.preventDefault();
      next();
    } else if (key === 'ArrowLeft' || key === 'ArrowUp' || key === 'PageUp') {
      e.preventDefault();
      prev();
    } else if (key === 'n' || key === 'N') {
      e.preventDefault();
      toggleNotes();
    } else if (key === 't' || key === 'T') {
      e.preventDefault();
      toggleTimerVisibility();
    } else if (key === 'f' || key === 'F') {
      e.preventDefault();
      toggleFullscreen();
    } else if (key === 'Escape' && notesDrawer.classList.contains('is-open')) {
      e.preventDefault();
      toggleNotes(false);
    }
  });

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-interactive="true"]')) return;
    const selection = window.getSelection();
    if (selection && selection.toString().length > 0) return;
    next();
  });

  window.addEventListener(
    'wheel',
    (e) => {
      if (Math.abs(e.deltaY) < 8) return;
      const now = performance.now();
      if (now - lastWheelTime < WHEEL_DEBOUNCE_MS) return;
      lastWheelTime = now;
      if (e.deltaY > 0) {
        next();
      } else {
        prev();
      }
    },
    { passive: true }
  );

  // HUD buttons
  btnPrev.addEventListener('click', (e) => {
    e.stopPropagation();
    prev();
  });
  btnNext.addEventListener('click', (e) => {
    e.stopPropagation();
    next();
  });
  btnNotes.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleNotes();
  });
  btnNotesClose.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleNotes(false);
  });
  btnTimer.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleTimerVisibility();
  });
  btnFullscreen.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleFullscreen();
  });

  // Boot presentation
  if (SLIDES.length > 0) {
    renderSlide(0, 0);
  }
})();
