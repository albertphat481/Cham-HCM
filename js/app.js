/* ==========================================================================
   CHẠM - Main Application Router, 7-Band Renderer & Interactive Modules
   ========================================================================== */

(function () {
  const appMain = document.getElementById('app-main');
  const navLinks = document.querySelectorAll('.nav-link');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileDrawerBackdrop = document.getElementById('mobile-drawer-backdrop');
  const mobileDrawerClose = document.getElementById('mobile-drawer-close');
  const readerToggleBtn = document.getElementById('reader-toggle-btn');
  const readerPopover = document.getElementById('reader-popover');

  let active3DController = null;
  let activeLightboxNav = null;
  let bandSpyObserver = null;
  let toastTimer = null;
  let revealSweepTimer = null;
  let revealObserver = null;
  let twObserver = null;
  let revealScrollCleanup = null;
  let cleanupWelcomeScroll = null;
  const typewriterTimers = new Set();
  let activeSpeakBtn = null;
  let logoVoiceAudio = null;
  let lastFocusedEl = null;

  function stopLogoVoice() {
    if (!logoVoiceAudio) return;
    try {
      logoVoiceAudio.pause();
      logoVoiceAudio.currentTime = 0;
    } catch (_) {
      // Ignore media reset errors
    }
    logoVoiceAudio = null;
  }

  /* ========================================================================
     0. SECURITY, ICON & UTILITY HELPERS
     ======================================================================== */
  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeUrl(url) {
    if (!url || typeof url !== 'string') return '';
    const trimmed = url.trim();
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return '';
  }

  function normalizeVi(str) {
    return String(str == null ? '' : str)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd');
  }

  function prefersReducedMotion() {
    return Boolean(
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function isTouchFirstDevice() {
    const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    return Boolean(coarse || window.innerWidth < 768);
  }

  function storageGet(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (_) {
      return fallback;
    }
  }

  function storageGetRaw(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : raw;
    } catch (_) {
      return fallback;
    }
  }

  function storageSet(key, val) {
    try {
      localStorage.setItem(key, typeof val === 'string' ? val : JSON.stringify(val));
    } catch (_) {
      // Ignore quota or private-browsing storage errors
    }
  }

  const ICON_PATHS = {
    play: '<polygon points="6 4 20 12 6 20 6 4"/>',
    pause: '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>',
    rotate: '<path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/>',
    reset: '<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    minus: '<line x1="5" y1="12" x2="19" y2="12"/>',
    hand: '<path d="M18 11V6a2 2 0 0 0-4 0v4"/><path d="M14 10V4a2 2 0 0 0-4 0v6"/><path d="M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2a8 8 0 0 1-7-4l-2.6-4.5a2 2 0 0 1 3.4-2L8 14"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    chevronLeft: '<polyline points="15 18 9 12 15 6"/>',
    chevronRight: '<polyline points="9 18 15 12 9 6"/>',
    volume: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
    bookmark: '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
    bookmarkFilled: '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" fill="currentColor"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    close: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>'
  };

  function icon(name, size) {
    const body = ICON_PATHS[name] || '';
    const px = Number(size) || 15;
    return `<svg viewBox="0 0 24 24" width="${px}" height="${px}" stroke="currentColor" stroke-width="1.75" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;">${body}</svg>`;
  }

  function cleanupActive3D() {
    if (active3DController && typeof active3DController.dispose === 'function') {
      active3DController.dispose();
    }
    active3DController = null;
    window.__map3DController = null;
  }

  function cleanupScrollReveal() {
    if (revealSweepTimer) {
      clearTimeout(revealSweepTimer);
      revealSweepTimer = null;
    }
    if (revealObserver) {
      revealObserver.disconnect();
      revealObserver = null;
    }
    if (twObserver) {
      twObserver.disconnect();
      twObserver = null;
    }
    if (revealScrollCleanup) {
      revealScrollCleanup();
      revealScrollCleanup = null;
    }
    typewriterTimers.forEach((id) => clearTimeout(id));
    typewriterTimers.clear();
  }

  function clamp01(v) {
    return Math.min(1, Math.max(0, v));
  }

  function showToast(message) {
    const el = document.getElementById('toast-msg');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  function copyText(text, msg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(msg),
        () => showToast('Không thể sao chép tự động')
      );
    } else {
      showToast('Trình duyệt không hỗ trợ sao chép nhanh');
    }
  }

  function setButtonIconLabel(btn, iconName, label, iconSize) {
    btn.innerHTML = `${icon(iconName, iconSize || 14)}<span>${escapeHtml(label)}</span>`;
  }

  /* ========================================================================
     1. MODALS (Lightbox, Ebook Reader, Media Player)
     ======================================================================== */
  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalContent = document.getElementById('modal-content');
  const modalCloseBtn = document.getElementById('modal-close-btn');

  function openModal(html, options) {
    if (!modalBackdrop || !modalContent) return;
    if (!modalBackdrop.classList.contains('open')) {
      lastFocusedEl = document.activeElement;
    }
    activeLightboxNav = (options && options.lightboxNav) || null;
    modalContent.innerHTML = html;
    modalBackdrop.classList.add('open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (modalCloseBtn && typeof modalCloseBtn.focus === 'function') {
      modalCloseBtn.focus({ preventScroll: true });
    }
  }

  function closeModal() {
    if (!modalBackdrop || !modalBackdrop.classList.contains('open')) return;
    stopLogoVoice();
    modalBackdrop.classList.remove('open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
    activeLightboxNav = null;
    if (!isDrawerOpen()) {
      document.body.style.overflow = '';
    }
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function' && lastFocusedEl.isConnected) {
      lastFocusedEl.focus({ preventScroll: true });
    }
    lastFocusedEl = null;
  }

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeModal();
    });
  }

  function openPhotoLightbox(items, startIdx) {
    if (!items || !items.length) return;
    let idx = ((startIdx % items.length) + items.length) % items.length;
    const g = items[idx];
    if (!g) return;
    const hasMultiple = items.length > 1;
    const safeImg = escapeHtml(g.imgSrc || '');

    openModal(
      `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:8px;padding-right:42px;">
          <span class="card-tag" style="margin:0;">${escapeHtml(g.tag || 'Tư liệu triển lãm CHẠM')}</span>
          ${hasMultiple ? `<span style="font-size:0.8rem;font-weight:600;color:var(--ink-muted);font-variant-numeric:tabular-nums;">${idx + 1} / ${items.length}</span>` : ''}
        </div>
        <h2 style="font-family:var(--font-display);font-size:1.75rem;color:var(--crimson);margin-bottom:14px;line-height:1.2;">${escapeHtml(g.title)}</h2>
        ${safeImg ? `
          <div style="border-radius:4px;overflow:hidden;margin-bottom:14px;background:var(--paper-alt);border:1px solid var(--line-strong);">
            <img src="${safeImg}" alt="${escapeHtml(g.title)}" style="width:100%;max-height:460px;object-fit:contain;display:block;margin:0 auto;" />
          </div>
        ` : ''}
        <p style="color:var(--ink-secondary);margin-bottom:18px;line-height:1.68;">${escapeHtml(g.desc || '')}</p>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
          ${hasMultiple
            ? `<button type="button" class="btn btn-outline-bronze" id="lb-prev">${icon('chevronLeft', 16)}<span>Ảnh trước</span></button>`
            : '<span></span>'}
          <button type="button" class="mini-action-btn" id="lb-copy-link">${icon('copy', 14)}<span>Sao chép liên kết</span></button>
          ${hasMultiple
            ? `<button type="button" class="btn btn-bronze" id="lb-next"><span>Ảnh tiếp</span>${icon('chevronRight', 16)}</button>`
            : '<span></span>'}
        </div>
      `,
      hasMultiple
        ? {
            lightboxNav: {
              prev: () => openPhotoLightbox(items, idx - 1),
              next: () => openPhotoLightbox(items, idx + 1)
            }
          }
        : undefined
    );

    const prevEl = modalContent.querySelector('#lb-prev');
    const nextEl = modalContent.querySelector('#lb-next');
    const copyEl = modalContent.querySelector('#lb-copy-link');
    if (prevEl) prevEl.addEventListener('click', () => openPhotoLightbox(items, idx - 1));
    if (nextEl) nextEl.addEventListener('click', () => openPhotoLightbox(items, idx + 1));
    if (copyEl) copyEl.addEventListener('click', () => copyText(window.location.href, 'Đã sao chép liên kết'));
  }

  function openEbookModal() {
    const d1 = window.CHAM_DATA && window.CHAM_DATA.hocThoVan && window.CHAM_DATA.hocThoVan.bands[0];
    if (!d1 || !d1.ebookChapters || !d1.ebookChapters.length) return;
    let chapIdx = 0;

    function renderEbook() {
      const chap = d1.ebookChapters[chapIdx];
      openModal(`
        <span class="card-tag">Ebook Học liệu số Ngữ văn 12</span>
        <h2 style="font-family:var(--font-display);font-size:1.75rem;color:var(--crimson);margin-bottom:14px;padding-right:38px;line-height:1.2;">${escapeHtml(d1.ebookTitle)}</h2>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:18px;" role="tablist" aria-label="Chọn chương Ebook">
          ${d1.ebookChapters.map((_, i) => `
            <button type="button" class="tp-pill ${i === chapIdx ? 'active' : ''}" data-ebook-chap="${i}" role="tab" aria-selected="${i === chapIdx ? 'true' : 'false'}">
              Chương ${i + 1}
            </button>
          `).join('')}
        </div>
        <div style="border-top:1.5px solid var(--line-strong);padding-top:18px;">
          <h3 style="font-family:var(--font-display);font-size:1.35rem;font-weight:600;color:var(--ink-primary);margin-bottom:8px;">${escapeHtml(chap.title)}</h3>
          <p style="font-size:0.98rem;line-height:1.8;color:var(--ink-secondary);">${escapeHtml(chap.body)}</p>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:18px;flex-wrap:wrap;">
          <button type="button" class="btn btn-outline-bronze" id="eb-prev" ${chapIdx === 0 ? 'disabled style="opacity:0.4;cursor:not-allowed;"' : ''}>${icon('chevronLeft', 16)}<span>Chương trước</span></button>
          <span style="font-size:0.82rem;color:var(--ink-muted);font-variant-numeric:tabular-nums;">${chapIdx + 1} / ${d1.ebookChapters.length}</span>
          <button type="button" class="btn btn-bronze" id="eb-next" ${chapIdx === d1.ebookChapters.length - 1 ? 'disabled style="opacity:0.4;cursor:not-allowed;"' : ''}><span>Chương tiếp</span>${icon('chevronRight', 16)}</button>
        </div>
      `);

      modalContent.querySelectorAll('[data-ebook-chap]').forEach((btn) => {
        btn.addEventListener('click', () => {
          chapIdx = Number(btn.getAttribute('data-ebook-chap'));
          renderEbook();
        });
      });
      const prev = modalContent.querySelector('#eb-prev');
      const next = modalContent.querySelector('#eb-next');
      if (prev) prev.addEventListener('click', () => { if (chapIdx > 0) { chapIdx--; renderEbook(); } });
      if (next) next.addEventListener('click', () => { if (chapIdx < d1.ebookChapters.length - 1) { chapIdx++; renderEbook(); } });
    }

    renderEbook();
  }

  /* ========================================================================
     2. REUSABLE 3D VIEWER SHELL & CONTROLS
     ======================================================================== */
  function render3DViewerHTML(prefix, modelKeys, defaultKey) {
    const metaMap = (window.CHAM_3D && window.CHAM_3D.MODEL_META) || {};
    const meta = metaMap[defaultKey] || { name: defaultKey, desc: '' };
    const touchFirst = isTouchFirstDevice();
    const initialInteractive = !touchFirst;
    const hintText = touchFirst
      ? 'Chạm "Chạm xoay 3D" để xoay mô hình • Cuộn trang bình thường khi đã khóa'
      : 'Kéo chuột để xoay mô hình • Dùng nút + / − để thu phóng';

    return `
      <div class="viewer-3d-shell" id="${escapeHtml(prefix)}-3d-shell">
        <div class="viewer-3d-toolbar">
          <div class="viewer-3d-tabs" id="${escapeHtml(prefix)}-3d-tabs" role="group" aria-label="Chọn mô hình 3D">
            ${modelKeys.map((k) => {
              const m = metaMap[k] || { name: k };
              const isActive = k === defaultKey;
              return `
                <button type="button" class="viewer-tab-btn ${isActive ? 'active' : ''}" data-model="${escapeHtml(k)}" aria-pressed="${isActive ? 'true' : 'false'}">
                  ${escapeHtml(m.name)}
                </button>
              `;
            }).join('')}
          </div>
          <div class="viewer-3d-controls">
            <button type="button" class="viewer-ctrl-btn" id="${escapeHtml(prefix)}-3d-zoom-out" aria-label="Thu nhỏ mô hình" title="Thu nhỏ">${icon('minus', 14)}</button>
            <button type="button" class="viewer-ctrl-btn" id="${escapeHtml(prefix)}-3d-zoom-in" aria-label="Phóng to mô hình" title="Phóng to">${icon('plus', 14)}</button>
            <button type="button" class="viewer-ctrl-btn viewer-touch-lock ${initialInteractive ? 'active is-unlocked' : ''}" id="${escapeHtml(prefix)}-3d-lock" aria-pressed="${initialInteractive ? 'true' : 'false'}" style="display:inline-flex;align-items:center;gap:6px;">
              ${icon(initialInteractive ? 'hand' : 'lock', 14)}<span>${initialInteractive ? 'Khóa xoay' : 'Chạm xoay 3D'}</span>
            </button>
            <button type="button" class="viewer-ctrl-btn" id="${escapeHtml(prefix)}-3d-spin" aria-pressed="true" style="display:inline-flex;align-items:center;gap:6px;">
              ${icon('pause', 14)}<span>Tạm dừng xoay</span>
            </button>
            <button type="button" class="viewer-ctrl-btn" id="${escapeHtml(prefix)}-3d-reset" aria-label="Đặt lại góc nhìn" style="display:inline-flex;align-items:center;gap:6px;">
              ${icon('reset', 14)}<span>Đặt lại góc</span>
            </button>
          </div>
        </div>
        <div class="viewer-3d-canvas-wrap ${initialInteractive ? 'is-interactive' : 'touch-locked'}" id="${escapeHtml(prefix)}-3d-canvas"></div>
        <div class="viewer-3d-info">
          <span id="${escapeHtml(prefix)}-3d-info-text">${escapeHtml(meta.name)} — ${escapeHtml(meta.desc)}</span>
          <span id="${escapeHtml(prefix)}-3d-hint" style="opacity:0.78;font-size:0.78rem;">${escapeHtml(hintText)}</span>
        </div>
      </div>
    `;
  }

  function wire3DViewer(prefix, defaultKey) {
    cleanupActive3D();
    if (!window.CHAM_3D || typeof window.CHAM_3D.mountViewer !== 'function') return null;

    const canvasWrap = document.getElementById(`${prefix}-3d-canvas`);
    const ctrl = window.CHAM_3D.mountViewer(`${prefix}-3d-canvas`, defaultKey);
    active3DController = ctrl;

    const tabs = document.querySelectorAll(`#${prefix}-3d-tabs .viewer-tab-btn`);
    const infoEl = document.getElementById(`${prefix}-3d-info-text`);
    const lockBtn = document.getElementById(`${prefix}-3d-lock`);
    const spinBtn = document.getElementById(`${prefix}-3d-spin`);
    const zoomInBtn = document.getElementById(`${prefix}-3d-zoom-in`);
    const zoomOutBtn = document.getElementById(`${prefix}-3d-zoom-out`);
    const resetBtn = document.getElementById(`${prefix}-3d-reset`);

    function syncLockUI(isInteractive) {
      if (canvasWrap) {
        canvasWrap.classList.toggle('is-interactive', isInteractive);
        canvasWrap.classList.toggle('touch-locked', !isInteractive);
      }
      if (lockBtn) {
        lockBtn.classList.toggle('active', isInteractive);
        lockBtn.classList.toggle('is-unlocked', isInteractive);
        lockBtn.setAttribute('aria-pressed', isInteractive ? 'true' : 'false');
        setButtonIconLabel(lockBtn, isInteractive ? 'hand' : 'lock', isInteractive ? 'Khóa xoay' : 'Chạm xoay 3D', 14);
      }
    }

    function syncSpinUI(isRotating) {
      if (spinBtn) {
        spinBtn.setAttribute('aria-pressed', isRotating ? 'true' : 'false');
        setButtonIconLabel(spinBtn, isRotating ? 'pause' : 'play', isRotating ? 'Tạm dừng xoay' : 'Tự xoay', 14);
      }
    }

    if (ctrl) {
      if (typeof ctrl.isInteractive === 'function') syncLockUI(ctrl.isInteractive());
      if (typeof ctrl.isAutoRotating === 'function') syncSpinUI(ctrl.isAutoRotating());
    } else {
      [zoomInBtn, zoomOutBtn, lockBtn, spinBtn, resetBtn].forEach((b) => {
        if (b) b.disabled = true;
      });
    }

    tabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-model');
        tabs.forEach((b) => {
          const match = b === btn;
          b.classList.toggle('active', match);
          b.setAttribute('aria-pressed', match ? 'true' : 'false');
        });
        if (ctrl && typeof ctrl.switchModel === 'function') ctrl.switchModel(key);
        const meta = window.CHAM_3D.MODEL_META && window.CHAM_3D.MODEL_META[key];
        if (meta && infoEl) infoEl.textContent = `${meta.name} — ${meta.desc}`;
      });
    });

    if (zoomInBtn && ctrl) {
      zoomInBtn.addEventListener('click', () => ctrl.zoomIn());
    }
    if (zoomOutBtn && ctrl) {
      zoomOutBtn.addEventListener('click', () => ctrl.zoomOut());
    }
    if (lockBtn && ctrl) {
      lockBtn.addEventListener('click', () => {
        const next = ctrl.setInteractive(!ctrl.isInteractive());
        syncLockUI(next);
      });
    }
    if (spinBtn && ctrl) {
      spinBtn.addEventListener('click', () => {
        const next = ctrl.toggleAutoRotate();
        syncSpinUI(next);
      });
    }
    if (resetBtn && ctrl) {
      resetBtn.addEventListener('click', () => ctrl.resetView());
    }

    return ctrl;
  }

  /* ========================================================================
     3. OFFICIAL CHANNELS
     ======================================================================== */
  function getChannelIconSVG(id) {
    const icons = {
      youtube: '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z"/></svg>',
      spotify: '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M12 0a12 12 0 1 0 12 12A12 12 0 0 0 12 0zm5.5 17.3a.75.75 0 0 1-1.03.25c-2.82-1.72-6.37-2.11-10.56-1.15a.75.75 0 1 1-.33-1.46c4.58-1.05 8.5-.6 11.67 1.33a.75.75 0 0 1 .25 1.03zm1.47-3.26a.94.94 0 0 1-1.29.31c-3.23-1.98-8.15-2.56-11.96-1.4a.94.94 0 0 1-.54-1.8c4.36-1.32 9.78-.68 13.48 1.6a.94.94 0 0 1 .31 1.29zm.13-3.4c-3.87-2.3-10.26-2.51-13.95-1.39a1.12 1.12 0 1 1-.65-2.15c4.24-1.29 11.3-1.04 15.75 1.6a1.12 1.12 0 0 1-1.15 1.94z"/></svg>',
      tiktok: '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.2 6.34 6.34 0 0 0 9.49 21.5a6.34 6.34 0 0 0 6.34-6.34V8.73a8.2 8.2 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-1-.16z"/></svg>',
      facebook: '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M24 12.07C24 5.41 18.63 0 12 0S0 5.41 0 12.07c0 6.02 4.39 11.01 10.13 11.93v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.8-4.69 4.55-4.69 1.32 0 2.7.24 2.7.24v2.97h-1.52c-1.5 0-1.96.93-1.96 1.89v2.26h3.34l-.53 3.49h-2.81V24C19.61 23.08 24 18.09 24 12.07z"/></svg>'
    };
    return icons[id] || '';
  }

  function renderChannelsGridHTML() {
    const channels = (window.CHAM_DATA && window.CHAM_DATA.channels) || [];
    return `
      <div class="channels-grid">
        ${channels.map((ch) => {
          const href = safeUrl(ch.url) || '#';
          return `
            <a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" class="channel-card">
              <div class="channel-head">
                <div class="channel-icon-badge" aria-hidden="true">
                  ${getChannelIconSVG(ch.id)}
                </div>
                <div>
                  <div class="channel-name">${escapeHtml(ch.name)}</div>
                  <div class="channel-handle">${escapeHtml(ch.handle)}</div>
                </div>
              </div>
              <p class="channel-desc">${escapeHtml(ch.desc)}</p>
              <span class="channel-link-cta">Truy cập kênh</span>
            </a>
          `;
        }).join('')}
      </div>
    `;
  }

  /* ========================================================================
     4. EDITORIAL TABLE HELPER (Responsive stacked labeled cards on mobile)
     ======================================================================== */
  function renderEditorialTableHTML(tableData, rowMapper) {
    if (!tableData || !tableData.columns || !tableData.rows || !tableData.rows.length) return '';
    return `
      <div class="editorial-table-wrap" style="margin-top:24px;">
        <table class="editorial-table">
          ${tableData.caption ? `<caption class="sr-only">${escapeHtml(tableData.caption)}</caption>` : ''}
          <thead>
            <tr>
              ${tableData.columns.map((col) => `<th scope="col">${escapeHtml(col)}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${tableData.rows.map((row) => rowMapper(row, tableData.columns)).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  /* ========================================================================
     5. HOME PAGE
     ======================================================================== */
  function openLogoStoryModal() {
    const story = window.CHAM_DATA && window.CHAM_DATA.brand && window.CHAM_DATA.brand.logoStory;
    if (!story) return;

    stopLogoVoice();
    stopSpeech();

    const voiceBarHTML = story.audioSrc
      ? `
        <div class="logo-voice-bar" id="logo-voice-bar">
          <button type="button" class="btn btn-bronze logo-voice-btn" id="logo-voice-btn" aria-pressed="false">
            ${icon('volume', 15)}<span>Nghe đọc</span>
          </button>
          <button type="button" class="mini-action-btn logo-voice-replay" id="logo-voice-replay-btn" title="Nghe lại từ đầu">
            ${icon('rotate', 13)}<span>Nghe lại</span>
          </button>
          <div class="logo-voice-meta">
            <div class="logo-voice-track" aria-hidden="true"><span class="logo-voice-fill" id="logo-voice-fill"></span></div>
            <span class="logo-voice-time" id="logo-voice-time">0:00</span>
          </div>
        </div>
      `
      : '';

    openModal(`
      <div class="logo-story-modal">
        <div class="logo-story-header">
          <img class="logo-story-logo" src="assets/images/cham-logo.png" alt="Biểu trưng CHẠM" width="112" height="109" />
          <div>
            <h2>${escapeHtml(story.title)}</h2>
            <p>${escapeHtml(story.buttonLabel)}</p>
          </div>
        </div>
        ${voiceBarHTML}
        <p class="logo-story-lead">${escapeHtml(story.intro)}</p>
        <div class="logo-story-list">
          ${(story.pillars || []).map((item) => `
            <div class="logo-story-item">
              <strong>${escapeHtml(item.label)}</strong>
              <p>${escapeHtml(item.desc)}</p>
            </div>
          `).join('')}
        </div>
      </div>
    `);

    if (!story.audioSrc) return;

    const audio = new Audio(story.audioSrc);
    audio.preload = 'auto';
    logoVoiceAudio = audio;

    const playBtn = document.getElementById('logo-voice-btn');
    const replayBtn = document.getElementById('logo-voice-replay-btn');
    const fillEl = document.getElementById('logo-voice-fill');
    const timeEl = document.getElementById('logo-voice-time');

    function fmtTime(sec) {
      const s = Number.isFinite(sec) && sec > 0 ? Math.floor(sec) : 0;
      return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    }

    function syncVoiceUI(isPlaying) {
      if (playBtn) {
        playBtn.classList.toggle('is-playing', isPlaying);
        playBtn.setAttribute('aria-pressed', isPlaying ? 'true' : 'false');
        setButtonIconLabel(playBtn, isPlaying ? 'pause' : 'volume', isPlaying ? 'Dừng đọc' : 'Nghe đọc', 15);
      }
    }

    function syncProgress() {
      const cur = audio.currentTime || 0;
      const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
      if (fillEl) fillEl.style.width = dur ? `${Math.min(100, (cur / dur) * 100).toFixed(1)}%` : '0%';
      if (timeEl) timeEl.textContent = dur ? `${fmtTime(cur)} / ${fmtTime(dur)}` : fmtTime(cur);
    }

    audio.addEventListener('play', () => syncVoiceUI(true));
    audio.addEventListener('pause', () => syncVoiceUI(false));
    audio.addEventListener('ended', () => {
      syncVoiceUI(false);
      syncProgress();
    });
    audio.addEventListener('loadedmetadata', syncProgress);
    audio.addEventListener('timeupdate', syncProgress);

    if (playBtn) {
      playBtn.addEventListener('click', () => {
        if (audio.paused) {
          if (audio.ended || (Number.isFinite(audio.duration) && audio.currentTime >= audio.duration - 0.1)) {
            audio.currentTime = 0;
          }
          audio.play().catch(() => syncVoiceUI(false));
        } else {
          audio.pause();
        }
      });
    }

    if (replayBtn) {
      replayBtn.addEventListener('click', () => {
        audio.currentTime = 0;
        syncProgress();
        audio.play().catch(() => syncVoiceUI(false));
      });
    }

    // Auto-play narration immediately when opening Logo Story (user gesture)
    audio.play().catch(() => syncVoiceUI(false));
  }

  function renderHome() {
    const { brand, homeIntro, exploreCards, homeGallery } = window.CHAM_DATA;
    const galleryItems = homeGallery || [];
    const logoStory = brand.logoStory || {};
    const emblemLabel = logoStory.buttonLabel || 'Biểu trưng CHẠM: Sách mở tri thức – Sen vàng di sản – Bến Nhà Rồng lịch sử – Điểm chạm số';

    const poemLinesHTML = String(brand.poem || '')
      .split('\n')
      .map((line, i) => `<span class="hero-poem-line" style="animation-delay:${i * 90}ms">${escapeHtml(line)}</span>`)
      .join('');

    appMain.innerHTML = `
      <!-- 1. SUNLIT DÓ-PAPER HERO -> SINGLE-LOGO SCROLL WELCOME -->
      <section class="opening-edition opening-scroll-stage" id="home-opening-stage">
        <div class="opening-sticky" id="home-opening-sticky">
          <div class="hero-bg-loop" aria-hidden="true">
            <div class="hero-bg-slide hero-bg-slide-1" style="background-image:url('assets/images/hero-bg-1.jpg')"></div>
            <div class="hero-bg-slide hero-bg-slide-2" style="background-image:url('assets/images/hero-bg-2.jpg')"></div>
            <div class="hero-bg-slide hero-bg-slide-3" style="background-image:url('assets/images/hero-bg-3.jpg')"></div>
            <div class="hero-bg-slide hero-bg-slide-4" style="background-image:url('assets/images/hero-bg-4.jpg')"></div>
            <div class="hero-bg-veil"></div>
          </div>
          <div class="opening-welcome-aura" id="hero-welcome-aura" aria-hidden="true"></div>
          <div class="opening-welcome-rings" id="hero-welcome-rings" aria-hidden="true">
            <span class="welcome-ring welcome-ring-outer"></span>
            <span class="welcome-ring welcome-ring-inner"></span>
          </div>
          <div class="container opening-grid" id="hero-opening-grid">
            <div class="opening-copy" id="hero-copy-col">
              ${brand.kicker ? `<p class="opening-kicker">${escapeHtml(brand.kicker)}</p>` : ''}
              <div class="opening-lockup">
                <img class="opening-logo-img" src="assets/images/cham-logo.png" alt="" width="66" height="64" aria-hidden="true" />
                <h1 class="opening-title">${escapeHtml(brand.name)}</h1>
              </div>
              ${brand.slogan ? `<p class="opening-slogan">${escapeHtml(brand.slogan)}</p>` : ''}
              <div class="opening-poem">${poemLinesHTML}</div>
              <div class="opening-actions">
                <a href="#loi-bac" class="btn btn-opening-gold">Khám phá Không gian CHẠM</a>
                <a href="#khong-gian-truong-em" class="btn btn-opening-gold">Không Gian Văn Hóa Trường Em</a>
                <a href="#ban-do-diem-cham" class="btn btn-opening-gold">Mở bản đồ Điểm chạm 3D</a>
                <a href="#ket-noi" class="btn btn-opening-gold">Kết Nối</a>
              </div>
            </div>

            <div class="opening-emblem-stage" id="hero-emblem-col">
              <div class="opening-emblem-slot" id="hero-emblem-slot">
                <button type="button" class="opening-emblem-btn" id="hero-logo-btn" aria-label="Mở bài thuyết minh Biểu trưng CHẠM">
                  <span class="opening-emblem-inner">
                    <span class="emblem-finger-cue" id="hero-finger-cue" aria-hidden="true">Thuyết Minh Logo</span>
                    <span class="emblem-ripple emblem-ripple-1" aria-hidden="true"></span>
                    <span class="emblem-ripple emblem-ripple-2" aria-hidden="true"></span>
                    <img class="opening-logo-hero" src="assets/images/cham-logo.png" alt="Biểu trưng CHẠM" width="640" height="623" />
                    <span class="emblem-sheen" aria-hidden="true"></span>
                  </span>
                </button>
              </div>
              <button type="button" class="opening-emblem-trigger" id="hero-logo-story-btn">${escapeHtml(emblemLabel)}</button>
            </div>
          </div>

          <div class="opening-welcome-copy" id="hero-welcome-copy">
            <p class="welcome-kicker">TỪ ĐIỂM CHẠM SỐ ĐẾN NHỊP THỞ THÀNH PHỐ BÁC</p>
            <h2 class="welcome-greeting" aria-label="Chào Mừng Bạn Đến Với CHẠM">
              <span class="tw-ghost" aria-hidden="true">Chào Mừng Bạn Đến Với CHẠM</span>
              <span class="tw-live" aria-hidden="true"><span id="welcome-greeting-typed"></span><span class="tw-caret is-done" id="welcome-caret"></span></span>
            </h2>
            <p class="welcome-sub">Hành trình khám phá Không gian văn hóa Hồ Chí Minh của tuổi trẻ Thành phố Bác</p>
            <a href="#home-explore-section" class="welcome-scroll-cue" id="welcome-scroll-cue">
              <span>Khám Phá Không Gian CHẠM</span>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
            </a>
          </div>
        </div>
        <div class="opening-flow-runway" id="hero-flow-runway" aria-hidden="true"></div>
      </section>

      <!-- 2. KHÁM PHÁ KHÔNG GIAN CHẠM (2×3 Panoramic Exhibition Plates) -->
      <section class="section-block band-alt" id="home-explore-section">
        <div class="container">
          <div class="section-header">
            <h2 data-typewriter>Khám Phá Không Gian CHẠM</h2>
            <p class="section-lead" data-reveal="up">Năm không gian liên hoàn dẫn dắt học sinh học tập, cảm thụ và vận dụng sáng tạo tư tưởng, văn hóa Hồ Chí Minh trong nhịp sống số của Thành phố Bác.</p>
          </div>

          <div class="chapters-panoramic-grid">
            ${(exploreCards || []).map((c) => `
              <a href="#${escapeHtml(c.id)}" class="chapter-banner-card" data-reveal="scale">
                <div class="chapter-banner-media">
                  <img src="${escapeHtml(c.imgSrc)}" alt="${escapeHtml(c.title)}" loading="lazy" />
                </div>
                <div class="chapter-banner-foot">
                  <div class="chapter-banner-info">
                    <h3>${escapeHtml(c.title)}</h3>
                    <p>${escapeHtml(c.desc)}</p>
                  </div>
                  <span class="link-editorial chapter-banner-cta">${escapeHtml(c.cta)}</span>
                </div>
              </a>
            `).join('')}
          </div>
        </div>
      </section>

      <!-- 3. LỜI NGỎ & GIÁ TRỊ CHẠM (Open 2-Column Magazine Essay) -->
      <section class="section-block">
        <div class="container">
          <div class="manifesto-grid">
            <div class="manifesto-prose" data-reveal="left">
              <h2 data-typewriter>${escapeHtml(homeIntro.title)}</h2>
              ${(homeIntro.paragraphs || []).map((p, i) => `
                <p class="${i === 0 ? 'editorial-dropcap' : ''}">${escapeHtml(p)}</p>
              `).join('')}
              <p class="manifesto-slogan">${escapeHtml(brand.slogan)}</p>
              <div class="manifesto-links">
                <a href="#hoc-tho-van" class="link-editorial">Kho học liệu Ngữ văn 12</a>
                <a href="#khong-gian-truong-em" class="link-editorial">Trường Em</a>
                <a href="#ket-noi" class="link-editorial">Kết nối &amp; Gửi bài</a>
              </div>
            </div>
            <div class="manifesto-aside">
              <div class="editorial-notes-list">
                ${(homeIntro.highlights || []).map((h) => `
                  <div class="editorial-note" data-reveal="right">
                    <strong>${escapeHtml(h.title)}</strong>
                    <p>${escapeHtml(h.desc)}</p>
                  </div>
                `).join('')}
              </div>
              <figure class="manifesto-art-card" id="intro-art-card" data-reveal="scale" role="button" tabindex="0" aria-label="Phóng to tranh minh họa Không gian học tập số CHẠM">
                <img src="assets/images/intro-van-tho-bac.jpg" alt="Không gian học tập số CHẠM – Vần thơ của Bác vần thơ thép, mà vẫn mênh mông, bát ngát tình" loading="lazy" />
              </figure>
            </div>
          </div>
        </div>
      </section>

      <!-- 4. KHÔNG GIAN DI SẢN 3D – DẤU ẤN THÀNH PHỐ BÁC (Asymmetric Photo Mosaic) -->
      <section class="section-block band-alt">
        <div class="container">
          <div class="section-header">
            <h2 data-typewriter>KHÔNG GIAN DI SẢN 3D – DẤU ẤN THÀNH PHỐ BÁC</h2>
            <p class="section-lead" data-reveal="up">Những mô hình thủ công về Bến Nhà Rồng, Nhà thờ Đức Bà, Ủy ban nhân dân Thành phố, Đền Bến Dược và Dinh Độc Lập do chính học sinh Trường THPT Nguyễn Chí Thanh tự tay thực hiện, nay được quét 3D để lưu giữ và tương tác trực tiếp trên không gian số – nơi sự tỉ mỉ của bàn tay gặp gỡ nhịp điệu của công nghệ.</p>
          </div>
          <div class="photo-mosaic">
            ${galleryItems.map((g, idx) => `
              <figure class="mosaic-tile ${escapeHtml(g.cls || '')}" data-reveal="scale" role="button" tabindex="0" data-mosaic-idx="${idx}" aria-label="Xem ảnh ${escapeHtml(g.title)}">
                <img src="${escapeHtml(g.imgSrc)}" alt="${escapeHtml(g.title)}" loading="lazy" />
                <figcaption class="mosaic-overlay">
                  <span class="mosaic-meta">${escapeHtml(g.tag)}</span>
                  <span class="mosaic-title">${escapeHtml(g.title)}</span>
                </figcaption>
              </figure>
            `).join('')}
          </div>
        </div>
      </section>

      <!-- 5. MÔ HÌNH 3D DI SẢN THÀNH PHỐ BÁC (Dark Bronze-Umber Chamber) -->
      <section class="section-block chamber-band">
        <div class="container">
          <div class="chamber-header">
            <h2 data-typewriter>Mô hình 3D di sản Thành phố Bác</h2>
            <p data-reveal="up">Những mô hình thủ công về Bến Nhà Rồng, Nhà thờ Đức Bà, Ủy ban nhân dân Thành phố, Đền Bến Dược và Dinh Độc Lập do chính học sinh Trường THPT Nguyễn Chí Thanh tự tay thực hiện, nay được quét 3D để lưu giữ và tương tác trực tiếp trên không gian số – nơi sự tỉ mỉ của bàn tay gặp gỡ nhịp điệu của công nghệ.</p>
          </div>
          <div data-reveal="up">
            ${render3DViewerHTML('home', ['nharong', 'nhathoducba', 'ubnd', 'denbenduoc', 'dinhdoclap'], 'nharong')}
          </div>
        </div>
      </section>

      <!-- 6. KẾT NỐI CÁC KÊNH CỦA CHẠM (4-Column Hairline Directory) -->
      <section class="section-block">
        <div class="container">
          <div class="section-header">
            <h2 data-typewriter>KẾT NỐI CÁC KÊNH CỦA CHẠM</h2>
            <p class="section-lead" data-reveal="up">Lan tỏa những câu chuyện, giai điệu và dấu ấn sáng tạo của CHẠM trên hành trình kết nối đa nền tảng.</p>
          </div>
          ${renderChannelsGridHTML()}
        </div>
      </section>
    `;

    ['hero-logo-btn', 'hero-logo-story-btn'].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener('click', openLogoStoryModal);
    });

    const welcomeCue = document.getElementById('welcome-scroll-cue');
    if (welcomeCue) {
      welcomeCue.addEventListener('click', (e) => {
        const target = document.getElementById('home-explore-section');
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
      });
    }

    const heroLogoBtn = document.getElementById('hero-logo-btn');
    const canHoverTilt = window.matchMedia && window.matchMedia('(hover: hover)').matches;
    if (heroLogoBtn && canHoverTilt && !prefersReducedMotion()) {
      heroLogoBtn.addEventListener('pointermove', (e) => {
        const rect = heroLogoBtn.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        heroLogoBtn.style.setProperty('--tilt-y', `${(px * 12).toFixed(2)}deg`);
        heroLogoBtn.style.setProperty('--tilt-x', `${(-py * 12).toFixed(2)}deg`);
      });
      heroLogoBtn.addEventListener('pointerleave', () => {
        heroLogoBtn.style.setProperty('--tilt-x', '0deg');
        heroLogoBtn.style.setProperty('--tilt-y', '0deg');
      });
    }

    const introArtCard = document.getElementById('intro-art-card');
    if (introArtCard) {
      const openIntroArt = () =>
        openPhotoLightbox(
          [
            {
              tag: 'Không gian học tập số CHẠM',
              title: '“Vần thơ của Bác vần thơ thép – Mà vẫn mênh mông, bát ngát tình”',
              desc: 'Minh họa không gian học tập Ngữ văn và sáng tạo đa phương tiện của học sinh THPT Thành phố Bác.',
              imgSrc: 'assets/images/intro-van-tho-bac.jpg'
            }
          ],
          0
        );
      introArtCard.addEventListener('click', openIntroArt);
      introArtCard.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openIntroArt();
        }
      });
    }

    appMain.querySelectorAll('.mosaic-tile').forEach((tile) => {
      const idx = Number(tile.getAttribute('data-mosaic-idx'));
      tile.addEventListener('click', () => openPhotoLightbox(galleryItems, idx));
      tile.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openPhotoLightbox(galleryItems, idx);
        }
      });
    });

    wire3DViewer('home', 'nharong');
    initHomeWelcomeScroll();
  }

  function initHomeWelcomeScroll() {
    if (cleanupWelcomeScroll) {
      cleanupWelcomeScroll();
      cleanupWelcomeScroll = null;
    }
    const stage = document.getElementById('home-opening-stage');
    if (!stage) return;

    const sticky = document.getElementById('home-opening-sticky');
    const copyCol = document.getElementById('hero-copy-col');
    const emblemSlot = document.getElementById('hero-emblem-slot');
    const heroLogoBtn = document.getElementById('hero-logo-btn');
    const fingerCue = document.getElementById('hero-finger-cue');
    const storyBtn = document.getElementById('hero-logo-story-btn');
    const welcomeAura = document.getElementById('hero-welcome-aura');
    const welcomeRings = document.getElementById('hero-welcome-rings');
    const welcomeCopy = document.getElementById('hero-welcome-copy');
    const sub = welcomeCopy ? welcomeCopy.querySelector('.welcome-sub') : null;
    const cue = document.getElementById('welcome-scroll-cue');
    const typedEl = document.getElementById('welcome-greeting-typed');
    const caret = document.getElementById('welcome-caret');
    const runway = document.getElementById('hero-flow-runway');
    const exploreSection = document.getElementById('home-explore-section');
    const exploreInner = exploreSection ? exploreSection.querySelector('.container') : null;
    const headerEl = document.querySelector('.site-header');
    const phrase = 'Chào Mừng Bạn Đến Với CHẠM';

    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
    const easeInOutSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;

    function resetBtnInline() {
      if (!heroLogoBtn) return;
      heroLogoBtn.style.position = '';
      heroLogoBtn.style.left = '';
      heroLogoBtn.style.top = '';
      heroLogoBtn.style.width = '';
      heroLogoBtn.style.zIndex = '';
      heroLogoBtn.style.margin = '';
      heroLogoBtn.style.transformOrigin = '';
      heroLogoBtn.style.transform = '';
      heroLogoBtn.style.opacity = '';
      heroLogoBtn.style.pointerEvents = '';
    }

    function resetExploreInline() {
      if (exploreInner) {
        exploreInner.style.transform = '';
        exploreInner.style.opacity = '';
      }
      if (exploreSection) {
        exploreSection.style.transform = '';
        exploreSection.style.opacity = '';
      }
    }

    function resetCopyInline() {
      if (copyCol) {
        copyCol.style.opacity = '';
        copyCol.style.transform = '';
        copyCol.style.pointerEvents = '';
      }
      if (storyBtn) {
        storyBtn.style.opacity = '';
        storyBtn.style.transform = '';
        storyBtn.style.pointerEvents = '';
      }
      if (fingerCue) fingerCue.style.opacity = '';
      if (emblemSlot) {
        emblemSlot.style.minHeight = '';
        emblemSlot.style.width = '';
      }
      if (welcomeAura) {
        welcomeAura.style.opacity = '';
        welcomeAura.style.transform = '';
      }
      if (welcomeRings) {
        welcomeRings.style.opacity = '';
        welcomeRings.style.transform = '';
      }
      if (welcomeCopy) {
        welcomeCopy.style.top = '';
        welcomeCopy.style.opacity = '';
        welcomeCopy.style.transform = '';
        welcomeCopy.style.pointerEvents = '';
      }
      if (sub) sub.style.opacity = '';
      if (cue) {
        cue.style.opacity = '';
        cue.style.pointerEvents = '';
      }
      resetExploreInline();
      stage.classList.remove('is-centered', 'is-mobile-welcome-active');
    }

    if (prefersReducedMotion()) {
      stage.classList.add('is-reduced');
      if (typedEl) typedEl.textContent = phrase;
      if (caret) caret.classList.add('is-done');
      resetBtnInline();
      resetExploreInline();
      return;
    }

    let isStickyDesktop = false;
    let rafId = null;
    let targetP = 0;
    let smoothP = 0;
    let targetApproach = 0;
    let smoothApproach = 0;
    let targetRunBottom = 0;
    let metrics = {
      moveX: 0,
      moveY: 0,
      targetScale: 0.82,
      slotNaturalH: 0,
      btnNaturalW: 0,
      btnNaturalH: 0
    };

    function measure() {
      if (!stage.isConnected || !heroLogoBtn) return;
      isStickyDesktop = window.innerWidth >= 960 && window.innerHeight >= 650;
      stage.classList.toggle('is-flow-mode', !isStickyDesktop);
      resetBtnInline();
      resetCopyInline();

      const btnRect = heroLogoBtn.getBoundingClientRect();
      metrics.btnNaturalW = btnRect.width;
      metrics.btnNaturalH = btnRect.height;

      if (isStickyDesktop && sticky) {
        const stickyRect = sticky.getBoundingClientRect();
        const targetCenterX = stickyRect.left + stickyRect.width / 2;
        const targetCenterY = stickyRect.top + Math.min(stickyRect.height * 0.34, 280);
        metrics.moveX = targetCenterX - (btnRect.left + btnRect.width / 2);
        metrics.moveY = targetCenterY - (btnRect.top + btnRect.height / 2);
        metrics.targetScale = Math.min(0.76, Math.max(0.56, 272 / Math.max(220, btnRect.width)));
        if (welcomeCopy) {
          welcomeCopy.style.top = `${Math.round(targetCenterY - stickyRect.top + (btnRect.height * metrics.targetScale) / 2 + 12)}px`;
        }
      } else if (emblemSlot) {
        const slotRect = emblemSlot.getBoundingClientRect();
        metrics.slotNaturalH = slotRect.height || btnRect.height;
      }
    }

    function readTargets() {
      const headerH = headerEl ? headerEl.getBoundingClientRect().height : 64;
      const vh = Math.max(1, window.innerHeight - headerH);
      if (isStickyDesktop) {
        const stageRect = stage.getBoundingClientRect();
        targetP = clamp01((headerH - stageRect.top) / Math.max(1, stageRect.height - vh));
        targetApproach = targetP;
        targetRunBottom = stageRect.bottom;
      } else if (runway) {
        const runRect = runway.getBoundingClientRect();
        targetP = clamp01((headerH - runRect.top) / Math.max(1, runRect.height - vh));
        targetApproach = clamp01((window.innerHeight - runRect.top) / Math.max(1, vh * 0.72));
        targetRunBottom = runRect.bottom;
      }
    }

    function renderDesktop(p) {
      const copyFade = 1 - easeInOutSine(clamp01(p / 0.24));
      const glide = easeInOutSine(clamp01(p / 0.34));

      if (copyCol) {
        copyCol.style.opacity = copyFade.toFixed(3);
        copyCol.style.transform = `translate3d(0, ${(-22 * (1 - copyFade)).toFixed(1)}px, 0)`;
        copyCol.style.pointerEvents = copyFade < 0.2 ? 'none' : '';
      }
      if (storyBtn) {
        storyBtn.style.opacity = copyFade.toFixed(3);
        storyBtn.style.transform = `translate3d(0, ${(-22 * (1 - copyFade)).toFixed(1)}px, 0)`;
        storyBtn.style.pointerEvents = copyFade < 0.2 ? 'none' : '';
      }
      if (fingerCue) {
        fingerCue.style.opacity = (1 - easeInOutSine(clamp01(p / 0.16))).toFixed(3);
      }

      // Full dissolve out from p=0.74 -> 0.96 so welcome reaches exact opacity 0
      const handoff = easeInOutSine(clamp01((p - 0.74) / 0.22));
      const handoffY = -36 * handoff;
      const handoffOpacity = 1 - handoff;
      const handoffScale = 1 - 0.07 * handoff;

      const auraPresence = easeOutCubic(clamp01((p - 0.14) / 0.18)) * handoffOpacity;
      const auraScale = 0.86 + 0.18 * easeOutCubic(clamp01((p - 0.14) / 0.34)) - 0.06 * handoff;
      if (welcomeAura) {
        welcomeAura.style.opacity = auraPresence.toFixed(3);
        welcomeAura.style.transform = `translate(-50%, -50%) scale(${auraScale.toFixed(3)})`;
      }
      if (welcomeRings) {
        welcomeRings.style.opacity = auraPresence.toFixed(3);
        welcomeRings.style.transform = `translate(-50%, -50%) scale(${auraScale.toFixed(3)})`;
      }

      if (heroLogoBtn) {
        const tx = metrics.moveX * glide;
        const ty = metrics.moveY * glide + handoffY;
        const sc = (1 + (metrics.targetScale - 1) * glide) * handoffScale;
        heroLogoBtn.style.transform =
          glide < 0.001 && handoff < 0.001
            ? ''
            : `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${sc.toFixed(4)})`;
        heroLogoBtn.style.opacity = handoffOpacity.toFixed(3);
        heroLogoBtn.style.pointerEvents = handoffOpacity < 0.15 ? 'none' : '';
      }

      if (welcomeCopy) {
        const welcomeIn = easeOutCubic(clamp01((p - 0.2) / 0.14));
        const welcomeVis = welcomeIn * handoffOpacity;
        const wSlide = (1 - welcomeIn) * 18 + handoffY;
        welcomeCopy.style.opacity = welcomeVis.toFixed(3);
        welcomeCopy.style.transform = `translate3d(-50%, ${wSlide.toFixed(2)}px, 0)`;
        welcomeCopy.style.pointerEvents = welcomeVis > 0.25 ? 'auto' : 'none';
      }

      const typeP = clamp01((p - 0.24) / 0.38);
      if (typedEl) typedEl.textContent = phrase.slice(0, Math.round(typeP * phrase.length));
      if (caret) caret.classList.toggle('is-done', typeP <= 0 || typeP >= 1);

      if (sub) sub.style.opacity = easeOutCubic(clamp01((p - 0.5) / 0.16)).toFixed(3);
      if (cue) {
        const cueOp = easeOutCubic(clamp01((p - 0.58) / 0.12));
        cue.style.opacity = cueOp.toFixed(3);
        cue.style.pointerEvents = cueOp > 0.25 && handoffOpacity > 0.25 ? 'auto' : 'none';
      }

      // Smooth cross-dissolve transition into Section 2 (#home-explore-section)
      if (exploreInner) {
        if (p > 0.05 && p < 0.995) {
          const sec2In = easeOutCubic(clamp01((p - 0.72) / 0.26));
          exploreInner.style.transform = `translate3d(0, ${((1 - sec2In) * 32).toFixed(1)}px, 0)`;
          exploreInner.style.opacity = (0.45 + 0.55 * sec2In).toFixed(3);
        } else {
          resetExploreInline();
        }
      }

      stage.classList.toggle('is-centered', p >= 0.2 && p < 0.94);
    }

    function renderMobile(p, approach) {
      if (!runway || !emblemSlot || !heroLogoBtn) return;
      const headerH = headerEl ? headerEl.getBoundingClientRect().height : 58;
      const vh = Math.max(1, window.innerHeight - headerH);

      if (approach <= 0.02 || targetRunBottom <= headerH) {
        resetBtnInline();
        emblemSlot.style.minHeight = '';
        emblemSlot.style.width = '';
        if (fingerCue) fingerCue.style.opacity = '1';
        if (welcomeAura) {
          welcomeAura.style.opacity = '0';
          welcomeAura.style.transform = '';
        }
        if (welcomeRings) {
          welcomeRings.style.opacity = '0';
          welcomeRings.style.transform = '';
        }
        if (welcomeCopy) {
          welcomeCopy.style.opacity = '0';
          welcomeCopy.style.pointerEvents = 'none';
        }
        if (typedEl) typedEl.textContent = '';
        if (caret) caret.classList.add('is-done');
        stage.classList.remove('is-centered', 'is-mobile-welcome-active');
        return;
      }

      emblemSlot.style.minHeight = `${Math.round(metrics.slotNaturalH || metrics.btnNaturalH)}px`;
      emblemSlot.style.width = '100%';

      const slotRect = emblemSlot.getBoundingClientRect();
      const slotCenterX = slotRect.left + slotRect.width / 2;
      const slotCenterY = slotRect.top + slotRect.height / 2;
      const btnH = metrics.btnNaturalH || heroLogoBtn.getBoundingClientRect().height || 220;
      const btnW = metrics.btnNaturalW || heroLogoBtn.getBoundingClientRect().width || 220;
      const targetX = window.innerWidth / 2;
      const mScale = window.innerWidth <= 350 ? 0.68 : 0.78;
      const targetY = headerH + Math.min(vh * 0.25, (btnH * mScale) / 2 + 26);

      const glide = easeInOutSine(clamp01(approach * 0.62 + clamp01(p / 0.28) * 0.38));
      const handoff = easeInOutSine(clamp01((p - 0.74) / 0.22));
      const handoffY = -30 * handoff;
      const handoffOpacity = 1 - handoff;
      const handoffScale = 1 - 0.06 * handoff;

      const auraPresence = easeOutCubic(clamp01(approach * 0.9)) * handoffOpacity;
      if (welcomeAura) {
        welcomeAura.style.opacity = auraPresence.toFixed(3);
      }
      if (welcomeRings) {
        const ringScale = 0.88 + 0.14 * glide - 0.06 * handoff;
        welcomeRings.style.opacity = auraPresence.toFixed(3);
        welcomeRings.style.transform = `translate(-50%, -50%) scale(${ringScale.toFixed(3)})`;
      }

      const dx = (slotCenterX - targetX) * (1 - glide);
      const curY = (slotCenterY - btnH / 2) * (1 - glide) + (targetY - btnH / 2) * glide + handoffY;
      const sc = (1 + (mScale - 1) * glide) * handoffScale;

      heroLogoBtn.style.position = 'fixed';
      heroLogoBtn.style.left = '50%';
      heroLogoBtn.style.top = '0';
      heroLogoBtn.style.width = `${Math.round(btnW)}px`;
      heroLogoBtn.style.zIndex = '40';
      heroLogoBtn.style.margin = '0';
      heroLogoBtn.style.transformOrigin = 'center center';
      heroLogoBtn.style.transform = `translate3d(calc(-50% + ${dx.toFixed(2)}px), ${curY.toFixed(2)}px, 0) scale(${sc.toFixed(4)})`;
      heroLogoBtn.style.opacity = handoffOpacity.toFixed(3);
      heroLogoBtn.style.pointerEvents = handoffOpacity < 0.15 ? 'none' : '';

      if (fingerCue) fingerCue.style.opacity = (1 - easeInOutSine(clamp01(glide * 1.4))).toFixed(3);

      if (welcomeCopy) {
        const welcomeTop = Math.round(targetY + (btnH * mScale) / 2 + 12);
        const welcomeIn = easeOutCubic(clamp01((p - 0.08) / 0.14));
        const welcomeVis = welcomeIn * handoffOpacity;
        const wSlide = (1 - welcomeIn) * 14 + handoffY;
        welcomeCopy.style.top = `${welcomeTop}px`;
        welcomeCopy.style.opacity = welcomeVis.toFixed(3);
        welcomeCopy.style.transform = `translate3d(-50%, ${wSlide.toFixed(2)}px, 0)`;
        welcomeCopy.style.pointerEvents = welcomeVis > 0.25 ? 'auto' : 'none';
      }

      const typeP = clamp01((p - 0.12) / 0.44);
      if (typedEl) typedEl.textContent = phrase.slice(0, Math.round(typeP * phrase.length));
      if (caret) caret.classList.toggle('is-done', typeP <= 0 || typeP >= 1);

      if (sub) sub.style.opacity = easeOutCubic(clamp01((p - 0.5) / 0.16)).toFixed(3);
      if (cue) {
        const cueOp = easeOutCubic(clamp01((p - 0.58) / 0.14));
        cue.style.opacity = cueOp.toFixed(3);
        cue.style.pointerEvents = cueOp > 0.25 && handoffOpacity > 0.25 ? 'auto' : 'none';
      }

      stage.classList.toggle('is-centered', handoffOpacity > 0.05);
      stage.classList.toggle('is-mobile-welcome-active', handoffOpacity > 0.02);
    }

    function renderFrame() {
      if (isStickyDesktop) renderDesktop(smoothP);
      else renderMobile(smoothP, smoothApproach);
    }

    function tick() {
      rafId = null;
      if (!stage.isConnected) return;
      readTargets();
      const baseLerp = isStickyDesktop ? 0.11 : 0.13;
      const dP = targetP - smoothP;
      const dA = targetApproach - smoothApproach;
      const lerpP = Math.abs(dP) > 0.35 ? 0.22 : baseLerp;
      const lerpA = Math.abs(dA) > 0.35 ? 0.22 : baseLerp;

      if (Math.abs(dP) < 0.0005 && Math.abs(dA) < 0.0005) {
        smoothP = targetP;
        smoothApproach = targetApproach;
        renderFrame();
        return;
      }

      smoothP += dP * lerpP;
      smoothApproach += dA * lerpA;
      renderFrame();
      rafId = requestAnimationFrame(tick);
    }

    function scheduleUpdate() {
      readTargets();
      if (rafId !== null) return;
      rafId = requestAnimationFrame(tick);
    }

    function snapAndRender() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      measure();
      readTargets();
      smoothP = targetP;
      smoothApproach = targetApproach;
      renderFrame();
    }

    snapAndRender();

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', snapAndRender, { passive: true });
    window.addEventListener('load', snapAndRender, { once: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (stage.isConnected) snapAndRender();
      });
    }

    cleanupWelcomeScroll = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', snapAndRender);
      window.removeEventListener('load', snapAndRender);
      resetBtnInline();
      resetCopyInline();
      stage.classList.remove('is-flow-mode', 'is-reduced');
    };
  }

  /* ========================================================================
     6. UNIFIED CONTENT RENDERER
     ======================================================================== */
  function renderUnifiedBandPage(sectionKey, viewerPrefix) {
    const data = window.CHAM_DATA[sectionKey];
    if (!data) return;
    let pending3D = null;
    const lightboxGroups = {};

    const bandsHTML = data.bands.map((band, index) => {
      const altClass = index % 2 === 1 ? 'band-alt' : '';
      let bodyHTML = '';

      if (band.type === 'intro') {
        bodyHTML = `
          <div class="editorial-split">
            <p style="font-size:1.04rem;line-height:1.75;color:var(--ink-secondary);max-width:58ch;">${escapeHtml(band.content.lead)}</p>
            <div class="editorial-notes-list">
              ${(band.content.points || []).map((pt) => `
                <div class="editorial-note"><p>${escapeHtml(pt)}</p></div>
              `).join('')}
            </div>
          </div>
        `;
      } else if (band.type === 'ebook-intro') {
        const summaryTableHTML = band.summaryTable
          ? renderEditorialTableHTML(band.summaryTable, (row, cols) => `
              <tr class="editorial-table-row" data-scroll-to="${escapeHtml(row.bandId)}" role="button" tabindex="0" aria-label="Xem học liệu ${escapeHtml(row.title)}">
                <td data-label="${escapeHtml(cols[0])}"><strong>${escapeHtml(row.title)}</strong></td>
                <td data-label="${escapeHtml(cols[1])}">${escapeHtml(row.year)}</td>
                <td data-label="${escapeHtml(cols[2])}">${escapeHtml(row.genre)}</td>
                <td data-label="${escapeHtml(cols[3])}">${escapeHtml(row.core)}</td>
              </tr>
            `)
          : '';

        bodyHTML = `
          <p style="font-size:1.04rem;line-height:1.75;color:var(--ink-secondary);max-width:66ch;margin-bottom:24px;">${escapeHtml(band.lead)}</p>
          <div class="ebook-callout">
            <div class="ebook-callout-copy">
              <h3>${escapeHtml(band.ebookTitle)}</h3>
              <p>Đọc nhanh 4 chương tổng quan phong cách sáng tác Hồ Chí Minh trước khi đi sâu vào từng tác phẩm.</p>
            </div>
            <button type="button" class="btn btn-bronze" id="open-ebook-btn">${icon('book', 16)}<span>Mở Ebook Ngữ văn 12</span></button>
          </div>
          ${summaryTableHTML}
        `;
      } else if (band.type === 'study-quotes') {
        const sourcesTableHTML = band.sourcesTable
          ? renderEditorialTableHTML(band.sourcesTable, (row, cols) => `
              <tr>
                <td data-label="${escapeHtml(cols[0])}"><strong>${escapeHtml(row.name)}</strong></td>
                <td data-label="${escapeHtml(cols[1])}">${escapeHtml(row.type)}</td>
                <td data-label="${escapeHtml(cols[2])}">${escapeHtml(row.focus)}</td>
              </tr>
            `)
          : '';

        bodyHTML = `
          <div class="quote-list" style="margin-bottom:32px;max-width:72ch;">
            ${(band.quotes || []).map((q) => `
              <div class="quote-item">
                <blockquote>${escapeHtml(q.text)}</blockquote>
                <cite>— ${escapeHtml(q.source)}</cite>
              </div>
            `).join('')}
          </div>
          <div class="editorial-columns-3">
            ${(band.books || []).map((b) => `
              <div class="editorial-entry">
                <span class="card-tag" style="font-style:italic;color:var(--bronze);">${escapeHtml(b.tag)}</span>
                <h3>${escapeHtml(b.title)}</h3>
                <p>${escapeHtml(b.desc)}</p>
              </div>
            `).join('')}
          </div>
          ${sourcesTableHTML}
        `;
      } else if (band.type === 'literature-card') {
        const w = band.work;
        const figHTML = w.imgSrc
          ? `
            <figure style="margin:0;border:1px solid var(--line-strong);border-radius:var(--radius-sm);overflow:hidden;background:var(--paper-alt);">
              <img src="${escapeHtml(w.imgSrc)}" alt="${escapeHtml(w.imgCaption || band.title)}" style="width:100%;aspect-ratio:16/10;object-fit:cover;display:block;" loading="lazy" />
              <figcaption style="padding:9px 14px;font-size:0.8rem;color:var(--ink-muted);border-top:1px solid var(--line-subtle);">${escapeHtml(w.imgCaption || band.title)}</figcaption>
            </figure>
          `
          : '';
        const textHTML = `
          <div style="min-width:0;">
            <p style="font-size:0.84rem;color:var(--bronze-dark);margin-bottom:10px;">${escapeHtml(w.genre)}</p>
            <p style="font-size:1.02rem;line-height:1.72;margin-bottom:18px;color:var(--ink-secondary);max-width:64ch;">${escapeHtml(w.summary)}</p>
            <div class="editorial-notes-list" style="margin-bottom:20px;">
              ${(w.highlights || []).map((h) => `<div class="editorial-note"><p>${escapeHtml(h)}</p></div>`).join('')}
            </div>
            <blockquote style="font-family:var(--font-display);font-style:italic;font-size:1.18rem;line-height:1.62;color:var(--ink-primary);padding-left:16px;border-left:2px solid var(--vermilion);">${escapeHtml(w.quote)}</blockquote>
          </div>
        `;
        bodyHTML = w.imgSrc
          ? `<div class="editorial-split">${textHTML}${figHTML}</div>`
          : `<div style="max-width:72ch;">${textHTML}</div>`;
      } else if (band.type === 'poem-study') {
        const p = band.poem;
        const groupKey = `poem-${band.id}`;
        lightboxGroups[groupKey] = [
          {
            tag: 'Minh họa màu nước trên giấy dó',
            title: p.title,
            desc: p.aiArtLabel || '',
            imgSrc: p.imgSrc || ''
          }
        ];

        bodyHTML = `
          <div class="poem-spread">
            <div class="poem-box">
              <h3>${escapeHtml(p.title)}</h3>
              ${p.phienAm ? `
                <div class="han-nom-grid">
                  <div>
                    <div style="font-size:0.8rem;font-weight:600;color:var(--ink-muted);margin-bottom:6px;">Phiên âm</div>
                    <div class="poem-stanza">${escapeHtml(p.phienAm)}</div>
                  </div>
                  <div>
                    <div style="font-size:0.8rem;font-weight:600;color:var(--ink-muted);margin-bottom:6px;">Dịch thơ</div>
                    <div class="poem-stanza">${escapeHtml(p.text)}</div>
                  </div>
                </div>
              ` : `<div class="poem-stanza" style="margin:14px 0 18px;">${escapeHtml(p.text)}</div>`}
              <p style="font-size:0.94rem;color:var(--ink-secondary);line-height:1.7;">${escapeHtml(p.analysis)}</p>
            </div>
            ${p.imgSrc ? `
              <div class="art-plate" role="button" tabindex="0" data-lightbox-group="${escapeHtml(groupKey)}" data-lightbox-idx="0" aria-label="Phóng to ${escapeHtml(p.title)}">
                <div class="art-thumb">
                  <img class="art-photo" src="${escapeHtml(p.imgSrc)}" alt="${escapeHtml(p.aiArtLabel || p.title)}" loading="lazy" />
                </div>
                <div class="art-body">
                  <h4>${escapeHtml(p.aiArtLabel || p.title)}</h4>
                  <p class="art-caption">Minh họa AI — nhấn để phóng to trên nền giấy dó.</p>
                </div>
              </div>
            ` : ''}
          </div>
        `;
      } else if (band.type === 'gallery') {
        const items = band.items || [];
        const groupKey = `gal-${band.id}`;
        lightboxGroups[groupKey] = items;

        const journeyHTML = band.journeyInfographic
          ? `
            <div class="journey-infographic">
              <div class="journey-infographic-head">
                <h3>${escapeHtml(band.journeyInfographic.title)}</h3>
                <p>${escapeHtml(band.journeyInfographic.subtitle || '')}</p>
              </div>
              <div class="journey-grid">
                ${(band.journeyInfographic.milestones || []).map((m) => `
                  <article class="journey-step">
                    <div class="journey-year">${escapeHtml(m.year)}</div>
                    <div class="journey-place">${escapeHtml(m.place)}</div>
                    <h4>${escapeHtml(m.title)}</h4>
                    <p>${escapeHtml(m.desc)}</p>
                    ${m.significance ? `<p style="margin-top:8px;font-size:0.84rem;color:var(--bronze-dark);"><strong>Ý nghĩa:</strong> ${escapeHtml(m.significance)}</p>` : ''}
                  </article>
                `).join('')}
              </div>
            </div>
          `
          : '';

        const urbanHTML = band.urbanPoster
          ? `
            <div class="urban-poster">
              <div class="urban-poster-head">
                <h3>${escapeHtml(band.urbanPoster.title)}</h3>
                <p>${escapeHtml(band.urbanPoster.subtitle || '')}</p>
              </div>
              <div class="urban-poster-grid">
                ${(band.urbanPoster.items || []).map((u) => `
                  <article class="urban-card">
                    <h4>${escapeHtml(u.title)}</h4>
                    <p class="urban-card-situation">${escapeHtml(u.situation)}</p>
                    <blockquote class="urban-card-quote">${escapeHtml(u.quote)}</blockquote>
                    <p class="urban-card-action"><strong>Hành động:</strong> ${escapeHtml(u.action)}</p>
                  </article>
                `).join('')}
              </div>
            </div>
          `
          : '';

        const citizenHTML = band.citizenInfographic
          ? `
            <div class="citizen-infographic">
              <div class="citizen-infographic-head">
                <h3>${escapeHtml(band.citizenInfographic.title)}</h3>
                <p>${escapeHtml(band.citizenInfographic.subtitle || '')}</p>
              </div>
              <div class="citizen-pillars">
                ${(band.citizenInfographic.pillars || []).map((pl) => `
                  <article class="citizen-pillar">
                    <h4>${escapeHtml(pl.title)}</h4>
                    <p>${escapeHtml(pl.rule)}</p>
                    <p style="margin-top:8px;padding-top:8px;border-top:1px solid var(--line-subtle);font-size:0.82rem;color:var(--bronze-dark);"><strong>Thực hành:</strong> ${escapeHtml(pl.action)}</p>
                  </article>
                `).join('')}
              </div>
            </div>
          `
          : '';

        bodyHTML = `
          <div class="gallery-grid">
            ${items.map((item, idx) => `
              <div class="art-plate" role="button" tabindex="0" data-lightbox-group="${escapeHtml(groupKey)}" data-lightbox-idx="${idx}" aria-label="Xem ảnh ${escapeHtml(item.title)}">
                ${item.imgSrc ? `
                  <div class="art-thumb">
                    <img class="art-photo" src="${escapeHtml(item.imgSrc)}" alt="${escapeHtml(item.title)}" loading="lazy" />
                  </div>
                ` : ''}
                <div class="art-body">
                  <span class="card-tag">${escapeHtml(item.tag)}</span>
                  <h4>${escapeHtml(item.title)}</h4>
                  <p>${escapeHtml(item.desc)}</p>
                </div>
              </div>
            `).join('')}
          </div>
          ${journeyHTML}
          ${urbanHTML}
          ${citizenHTML}
        `;
      } else if (band.type === '3d-viewer') {
        pending3D = { prefix: viewerPrefix, defaultModel: band.defaultModel };
        bodyHTML = render3DViewerHTML(viewerPrefix, band.models || ['nharong'], band.defaultModel);
      } else if (band.type === 'media') {
        const items = band.items || [];
        const categories = [...new Set(items.map((m) => m.category).filter(Boolean))];
        const showFilters = categories.length > 1 && items.length > 3;
        const mediaCoverPool = [
          'assets/images/ben-nha-rong-dem.jpg',
          'assets/images/nha-hat-tphcm.jpg',
          'assets/images/buu-dien-sai-gon.jpg',
          'assets/images/landmark-81.jpg'
        ];

        bodyHTML = `
          ${showFilters ? `
            <div class="media-filters" data-filter-band="${escapeHtml(band.id)}" role="group" aria-label="Lọc nội dung đa phương tiện">
              <button type="button" class="media-filter-btn active" data-filter-cat="all" aria-pressed="true">Tất cả</button>
              ${categories.map((cat) => `
                <button type="button" class="media-filter-btn" data-filter-cat="${escapeHtml(cat)}" aria-pressed="false">${escapeHtml(cat)}</button>
              `).join('')}
            </div>
          ` : ''}
          <div class="media-grid" data-media-grid="${escapeHtml(band.id)}">
            ${items.map((m, idx) => `
              <div class="media-card" data-media-cat="${escapeHtml(m.category || '')}">
                <div class="media-embed-placeholder">
                  <img class="media-cover-img" src="${escapeHtml(m.imgSrc || mediaCoverPool[idx % mediaCoverPool.length])}" alt="${escapeHtml(m.title)}" loading="lazy" />
                  <button type="button" class="play-circle" data-media-idx="${idx}" data-band-id="${escapeHtml(band.id)}" aria-label="Phát ${escapeHtml(m.title)}">${icon('play', 18)}</button>
                  <span style="position:absolute;left:0;right:0;bottom:0;padding:18px 12px 8px;background:linear-gradient(180deg,transparent,rgba(18,12,8,0.82));font-size:0.78rem;color:#F3EAD9;font-variant-numeric:tabular-nums;">${escapeHtml(m.sourceLabel)} • ${escapeHtml(m.duration)}</span>
                </div>
                <div class="media-body">
                  <span class="card-tag">${escapeHtml(m.kind)}</span>
                  <h4>${escapeHtml(m.title)}</h4>
                  <p>${escapeHtml(m.desc)}</p>
                  <button type="button" class="mini-action-btn" style="align-self:flex-start;padding-left:0;color:var(--ink-primary);border-bottom:1px solid var(--line-strong);" data-media-idx="${idx}" data-band-id="${escapeHtml(band.id)}">
                    ${icon('play', 13)}<span>Nghe / Xem nội dung</span>
                  </button>
                </div>
              </div>
            `).join('')}
          </div>
        `;
      } else if (band.type === 'creative') {
        bodyHTML = `
          <div class="editorial-columns-2">
            ${(band.items || []).map((c) => `
              <div class="poem-box">
                <span class="card-tag">${escapeHtml(c.tag)}</span>
                <h4 style="font-family:var(--font-display);font-size:1.36rem;font-weight:500;color:var(--ink-primary);margin-bottom:10px;">${escapeHtml(c.title)}</h4>
                <div class="poem-stanza">${escapeHtml(c.body)}</div>
              </div>
            `).join('')}
          </div>
        `;
      } else if (band.type === 'collection') {
        bodyHTML = `
          <div class="editorial-columns-3">
            ${(band.items || []).map((c) => `
              <div class="editorial-entry">
                <span class="card-tag">${escapeHtml(c.tag)}</span>
                <h3>${escapeHtml(c.title)}</h3>
                <p>${escapeHtml(c.desc)}</p>
              </div>
            `).join('')}
          </div>
        `;
      }

      return `
        <section class="band-section ${altClass}" id="${escapeHtml(band.id)}">
          <div class="container">
            <div class="band-header">
              <div class="band-title-wrap">
                ${band.num ? `<span class="band-badge">${escapeHtml(band.num)}</span>` : ''}
                <div>
                  <h2 class="band-title" data-typewriter>${escapeHtml(band.title)}</h2>
                  <p class="band-subtitle">${escapeHtml(band.subtitle)}</p>
                </div>
              </div>
            </div>
            ${bodyHTML}
          </div>
        </section>
      `;
    }).join('');

    const BAND_SHORT_LABELS = {
      'lb-d1': 'Giới thiệu',
      'lb-d2': 'Học liệu',
      'lb-d3': 'Tư liệu & Ảnh',
      'lb-d4': 'Mô hình 3D',
      'lb-d5': 'Video & Podcast',
      'lb-d6': 'Sáng tác',
      'lb-d7': 'Sưu tầm',
      'hv-d1': 'Tổng quan',
      'hv-d2': 'Tuyên ngôn độc lập',
      'hv-d3': 'Mộ (Chiều tối)',
      'hv-d4': 'Cảnh khuya',
      'hv-d5': 'Va-ren & Phan Bội Châu',
      'hv-d6': 'Ngắm trăng',
      'hv-d7': 'Sưu tầm',
      'th-d1': 'Giới thiệu',
      'th-d2': 'Tài liệu',
      'th-d3': 'Tranh & Poster',
      'th-d4': 'Mô hình 3D',
      'th-d5': 'Video & Podcast',
      'th-d6': 'Sáng tác',
      'th-d7': 'Sưu tầm',
      'te-d1': 'Giới thiệu',
      'te-d2': 'CLB đồng hành',
      'te-d3': 'Hình ảnh',
      'te-d4': 'Mô hình 3D',
      'te-d5': 'Văn nghệ & Podcast',
      'te-d6': 'Sáng tác',
      'te-d7': 'Sưu tầm & CLB'
    };

    appMain.innerHTML = `
      <section class="page-masthead masthead-panoramic">
        <div class="container">
          <div class="breadcrumb"><a href="#home">Trang chủ</a><span>/</span><span>${escapeHtml(data.title)}</span></div>
          ${data.heroBg ? `
            <figure class="masthead-banner-frame">
              <img src="${escapeHtml(data.heroBg)}" alt="${escapeHtml(data.title)}" />
            </figure>
          ` : ''}
          <div class="masthead-copy">
            <h1>${escapeHtml(data.title)}</h1>
            <p>${escapeHtml(data.subtitle)}</p>
          </div>
        </div>
      </section>

      <div class="band-nav-bar">
        <div class="container">
          <div class="band-nav-list">
            ${data.bands.map((b) => {
              const shortLabel = BAND_SHORT_LABELS[b.id] || b.title;
              return `<button type="button" class="band-chip" data-scroll-to="${escapeHtml(b.id)}" title="${escapeHtml(b.title)}" aria-label="${escapeHtml(b.title)}"><span>${escapeHtml(shortLabel)}</span></button>`;
            }).join('')}
          </div>
        </div>
      </div>

      ${bandsHTML}
    `;

    const scrollBehavior = prefersReducedMotion() ? 'auto' : 'smooth';

    // Wire band jumper chips & clickable editorial summaryTable rows
    appMain.querySelectorAll('[data-scroll-to]').forEach((el) => {
      const go = () => {
        const target = document.getElementById(el.getAttribute('data-scroll-to'));
        if (target) target.scrollIntoView({ behavior: scrollBehavior, block: 'start' });
      };
      el.addEventListener('click', go);
      if (el.tagName.toLowerCase() === 'tr') {
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            go();
          }
        });
      }
    });

    // Wire Ebook launcher button
    const ebookBtn = document.getElementById('open-ebook-btn');
    if (ebookBtn) ebookBtn.addEventListener('click', openEbookModal);

    // Wire Art / Photo Lightbox cards
    appMain.querySelectorAll('[data-lightbox-group]').forEach((card) => {
      const groupKey = card.getAttribute('data-lightbox-group');
      const idx = Number(card.getAttribute('data-lightbox-idx'));
      const openCard = () => openPhotoLightbox(lightboxGroups[groupKey] || [], idx);
      card.addEventListener('click', openCard);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openCard();
        }
      });
    });

    // Wire Media Category Filters
    appMain.querySelectorAll('.media-filters').forEach((bar) => {
      const bandId = bar.getAttribute('data-filter-band');
      const grid = appMain.querySelector(`[data-media-grid="${bandId}"]`);
      if (!grid) return;
      const filterBtns = bar.querySelectorAll('.media-filter-btn');
      const cards = grid.querySelectorAll('.media-card');

      filterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const cat = btn.getAttribute('data-filter-cat');
          filterBtns.forEach((b) => {
            const active = b === btn;
            b.classList.toggle('active', active);
            b.setAttribute('aria-pressed', active ? 'true' : 'false');
          });
          cards.forEach((card) => {
            const show = cat === 'all' || card.getAttribute('data-media-cat') === cat;
            card.hidden = !show;
          });
        });
      });
    });

    // Wire Media Player Modal (safe https:// iframe embed OR official channel fallback)
    appMain.querySelectorAll('[data-media-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bandId = btn.getAttribute('data-band-id');
        const idx = Number(btn.getAttribute('data-media-idx'));
        const band = data.bands.find((b) => b.id === bandId);
        const item = band && band.items && band.items[idx];
        if (!item) return;

        const validEmbed = safeUrl(item.embedUrl);
        const playerHTML = validEmbed
          ? `
            <div style="position:relative;padding-top:56.25%;background:#18110C;border:1px solid var(--line-strong);border-radius:var(--radius-sm);overflow:hidden;margin-bottom:16px;">
              <iframe src="${escapeHtml(validEmbed)}" title="${escapeHtml(item.title)}" style="position:absolute;inset:0;width:100%;height:100%;border:0;" loading="lazy" allowfullscreen allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"></iframe>
            </div>
          `
          : `
            <div style="background:#241810;color:#f7ead0;border:1px solid var(--bronze);border-radius:var(--radius-sm);padding:24px;text-align:center;margin-bottom:16px;">
              <p style="font-size:0.9rem;opacity:0.92;margin-bottom:14px;">Phát trực tiếp qua kênh chính thức của dự án CHẠM (${escapeHtml(item.sourceLabel)}).</p>
              <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
                <a href="https://www.youtube.com/@chamtphcm" target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="padding:8px 16px;font-size:0.84rem;">Xem trên YouTube @chamtphcm</a>
                <a href="https://open.spotify.com/user/31vufpgwfbngmwrcby7n62zthgkq" target="_blank" rel="noopener noreferrer" class="btn btn-outline-light" style="padding:8px 16px;font-size:0.84rem;">Nghe trên Spotify</a>
              </div>
            </div>
          `;

        openModal(`
          <span class="card-tag">${escapeHtml(item.kind)} • ${escapeHtml(item.duration)}</span>
          <h2 style="font-family:var(--font-display);font-size:1.75rem;color:var(--crimson);margin-bottom:10px;padding-right:38px;line-height:1.2;">${escapeHtml(item.title)}</h2>
          <p style="margin-bottom:16px;color:var(--ink-secondary);line-height:1.68;">${escapeHtml(item.desc)}</p>
          ${playerHTML}
          <div class="quote-item">
            <strong style="font-size:0.86rem;color:var(--bronze-dark);">Lời dẫn / Tóm tắt nội dung:</strong>
            <p style="margin-top:6px;color:var(--ink-primary);">${escapeHtml(item.transcript)}</p>
          </div>
        `);
      });
    });

    if (pending3D) {
      wire3DViewer(pending3D.prefix, pending3D.defaultModel);
    }
  }

  /* ========================================================================
     7. MAP PAGE (Bản đồ Điểm chạm Thành phố Bác)
     ======================================================================== */
  function renderMapPage() {
    const mapIntro = window.CHAM_DATA && window.CHAM_DATA.mapIntro;

    appMain.innerHTML = `
      <section class="page-masthead masthead-panoramic">
        <div class="container">
          <div class="breadcrumb"><a href="#home">Trang chủ</a><span>/</span><span>3D Địa Danh HCM</span></div>
          <figure class="masthead-banner-frame">
            <img src="assets/images/banner-mo-hinh-3d.jpg" alt="Mô hình 3D – Dấu ấn di sản" />
          </figure>
          <div class="masthead-copy">
            <h1>3D Địa Danh HCM – Bản đồ Điểm chạm Thành phố Bác</h1>
            <p>Khám phá tri thức lịch sử, văn hóa và Không gian văn hóa Hồ Chí Minh tại 5 điểm chạm tiêu biểu trên bản đồ TP.HCM mở rộng (từ 01/07/2025): Phường Xóm Chiếu, Phường Tân Bình, Phường Sài Gòn, Phường Bến Thành và Xã Củ Chi – An Nhơn Tây.</p>
          </div>
        </div>
      </section>

      ${mapIntro ? `
        <section class="band-section">
          <div class="container">
            <div class="band-header">
              <div class="band-title-wrap">
                <span class="band-badge">${escapeHtml(mapIntro.badge)}</span>
                <div>
                  <h2 class="band-title">${escapeHtml(mapIntro.title)}</h2>
                  <p class="band-subtitle">${escapeHtml(mapIntro.subtitle)}</p>
                </div>
              </div>
            </div>
            <div class="editorial-split">
              <p style="font-size:1.04rem;line-height:1.75;color:var(--ink-secondary);max-width:58ch;">${escapeHtml(mapIntro.lead)}</p>
              <div class="editorial-notes-list">
                ${(mapIntro.points || []).map((pt) => `
                  <div class="editorial-note"><p>${escapeHtml(pt)}</p></div>
                `).join('')}
              </div>
            </div>
          </div>
        </section>
      ` : ''}

      <section class="band-section ${mapIntro ? 'band-alt' : ''}">
        <div class="container" id="hcmc-map-mount"></div>
      </section>

      <section class="band-section ${mapIntro ? '' : 'band-alt'}" id="map-3d-preview-wrap">
        <div class="container">
          <div class="band-header">
            <div class="band-title-wrap">
              <span class="band-badge">3D Địa danh</span>
              <div>
                <h2 class="band-title">Mô hình 3D Di tích Điểm chạm</h2>
                <p class="band-subtitle">Chuyển đổi giữa các công trình lịch sử gắn liền với từng điểm chạm trên bản đồ</p>
              </div>
            </div>
          </div>
          ${render3DViewerHTML('map', ['nharong', 'nhathoducba', 'ubnd', 'denbenduoc', 'dinhdoclap'], 'nharong')}
        </div>
      </section>
    `;

    if (window.CHAM_MAP && typeof window.CHAM_MAP.renderMapSection === 'function') {
      window.CHAM_MAP.renderMapSection('hcmc-map-mount');
    }
    window.__map3DController = wire3DViewer('map', 'nharong');
  }

  /* ========================================================================
     8. CONNECT PAGE (5 Sections + Quiz with Progress Bar + Direct DOM Submit)
     ======================================================================== */
  function renderConnectPage() {
    const storedReflections = storageGet('cham_reflections', null) || window.CHAM_DATA.initialReflections || [];
    const storedSubmissions = storageGet('cham_submissions', []);

    appMain.innerHTML = `
      <section class="page-masthead masthead-panoramic">
        <div class="container">
          <div class="breadcrumb"><a href="#home">Trang chủ</a><span>/</span><span>Kết nối &amp; Gửi bài</span></div>
          <figure class="masthead-banner-frame">
            <img src="assets/images/banner-ket-noi.jpg" alt="Kết nối sức mạnh tuổi trẻ" />
          </figure>
          <div class="masthead-copy">
            <h1>Kết nối &amp; Gửi bài</h1>
            <p>Nơi giao lưu cảm nhận, thử sức trò chơi trí tuệ và gửi tác phẩm sáng tạo của học sinh THPT Thành phố Hồ Chí Minh.</p>
          </div>
        </div>
      </section>

      <!-- Phần 1: Giới thiệu -->
      <section class="band-section">
        <div class="container">
          <div class="band-header">
            <div class="band-title-wrap">
              <div>
                <h2 class="band-title">Giới thiệu chuyên mục Kết nối</h2>
                <p class="band-subtitle">Cộng đồng học sinh THPT cùng chung tay xây dựng Không gian văn hóa số</p>
              </div>
            </div>
          </div>
          <p style="font-size:1.02rem;line-height:1.75;color:var(--ink-secondary);max-width:66ch;margin-bottom:28px;">Mỗi bài viết, bức tranh, bản thu âm hay mô hình 3D bạn gửi về đều góp phần làm phong phú thêm Không gian văn hóa Hồ Chí Minh của tuổi trẻ Thành phố Bác. Hãy chia sẻ cảm nghĩ, tham gia thử thách trí tuệ và để lại dấu ấn sáng tạo của riêng bạn.</p>
          ${renderChannelsGridHTML()}
        </div>
      </section>

      <!-- Phần 2: Thư / Cảm nhận / Chia sẻ -->
      <section class="band-section band-alt">
        <div class="container">
          <div class="band-header">
            <div class="band-title-wrap">
              <div>
                <h2 class="band-title">Thư / Cảm nhận / Chia sẻ</h2>
                <p class="band-subtitle">Những dòng tâm tình từ học sinh và thầy cô tham gia dự án CHẠM</p>
              </div>
            </div>
          </div>
          <div class="editorial-columns-3" id="reflections-grid">
            ${storedReflections.map((r) => `
              <div class="editorial-entry">
                <p style="font-family:var(--font-display);font-style:italic;font-size:1.08rem;line-height:1.62;color:var(--ink-primary);margin-bottom:10px;">“${escapeHtml(r.text)}”</p>
                <div style="font-size:0.84rem;color:var(--ink-muted);"><strong style="color:var(--vermilion);font-weight:600;">${escapeHtml(r.author)}</strong> · ${escapeHtml(r.date)}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </section>

      <!-- Phần 3: Trò chơi trí tuệ -->
      <section class="band-section">
        <div class="container">
          <div class="band-header">
            <div class="band-title-wrap">
              <div>
                <h2 class="band-title">Trò chơi trí tuệ: Hành trình theo chân Bác</h2>
                <p class="band-subtitle">Trả lời 5 câu hỏi trắc nghiệm để thử sức hiểu biết lịch sử và văn hóa TP.HCM</p>
              </div>
            </div>
          </div>
          <div class="quiz-box" id="quiz-mount"></div>
        </div>
      </section>

      <!-- Phần 4: Gửi bài -->
      <section class="band-section band-alt">
        <div class="container">
          <div class="band-header">
            <div class="band-title-wrap">
              <div>
                <h2 class="band-title">Gửi bài sáng tác &amp; Chia sẻ cảm nhận</h2>
                <p class="band-subtitle">Đóng góp thơ, văn, tranh vẽ, podcast hoặc cảm nhận cho Không gian CHẠM</p>
              </div>
            </div>
          </div>

          <div class="editorial-split">
            <form class="form-panel form-grid" id="submit-work-form">
              <div class="form-group">
                <label for="sub-name">Họ và tên • Trường / Lớp</label>
                <input class="form-control" id="sub-name" required placeholder="VD: Nguyễn Minh Khang – 12A2, THPT Nguyễn Chí Thanh" />
              </div>
              <div class="form-group">
                <label for="sub-type">Thể loại đóng góp</label>
                <select class="form-control" id="sub-type">
                  <option value="Cảm nhận / Chia sẻ">Thư / Cảm nhận / Chia sẻ</option>
                  <option value="Thơ / Văn sáng tác">Thơ / Văn sáng tác</option>
                  <option value="Tranh vẽ / Poster / AI Art">Tranh vẽ / Poster / AI Art</option>
                  <option value="Video / Podcast / Mô hình 3D">Video / Podcast / Mô hình 3D</option>
                </select>
              </div>
              <div class="form-group">
                <label for="sub-title">Tiêu đề tác phẩm</label>
                <input class="form-control" id="sub-title" required placeholder="Nhập tiêu đề bài viết hoặc tác phẩm..." />
              </div>
              <div class="form-group">
                <label for="sub-content">Nội dung hoặc liên kết Google Drive / YouTube</label>
                <textarea class="form-control" id="sub-content" rows="4" required placeholder="Viết nội dung tác phẩm hoặc dán link chia sẻ..."></textarea>
              </div>
              <button type="submit" class="btn btn-bronze">Gửi bài về Không gian CHẠM</button>
              <p style="font-size:0.8rem;color:var(--ink-muted);margin:0;">Lưu ý: Chế độ trưng bày lưu bài gửi cục bộ trên trình duyệt này (localStorage).</p>
              <div id="sub-feedback" role="status" aria-live="polite" style="font-size:0.88rem;color:var(--bronze-dark);line-height:1.5;"></div>
            </form>

            <div>
              <h3 style="font-family:var(--font-display);font-size:1.38rem;font-weight:500;color:var(--ink-primary);margin-bottom:14px;">Tác phẩm vừa tiếp nhận</h3>
              <div id="submitted-list">
                ${storedSubmissions.length === 0
                  ? '<p id="submitted-empty" style="color:var(--ink-muted);font-size:0.92rem;border-top:1px solid var(--line-strong);padding-top:14px;">Chưa có bài mới trong phiên này. Hãy là người đầu tiên gửi bài!</p>'
                  : storedSubmissions.map((s) => `
                    <div class="submitted-list-entry">
                      <div style="display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:4px;">
                        <strong style="font-family:var(--font-display);font-size:1.12rem;color:var(--ink-primary);">${escapeHtml(s.title)}</strong>
                        <span style="font-size:0.78rem;color:var(--bronze-dark);">${escapeHtml(s.type)}</span>
                      </div>
                      <p style="font-size:0.9rem;color:var(--ink-secondary);margin:0 0 4px;">${escapeHtml(s.content)}</p>
                      <cite style="font-style:normal;font-size:0.82rem;color:var(--ink-muted);">— ${escapeHtml(s.name)}</cite>
                    </div>
                  `).join('')}
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Phần 5: Hậu trường -->
      <section class="band-section">
        <div class="container">
          <div class="band-header">
            <div class="band-title-wrap">
              <div>
                <h2 class="band-title">Hậu trường thực hiện dự án</h2>
                <p class="band-subtitle">Hành trình kiến tạo CHẠM của thầy và trò Trường THPT Nguyễn Chí Thanh</p>
              </div>
            </div>
          </div>
          <div class="editorial-columns-3">
            <div class="editorial-entry">
              <h3>Ý tưởng</h3>
              <p>Nhóm học sinh nòng cốt Trường THPT Nguyễn Chí Thanh kết hợp bản sắc giấy dó – vàng đồng với công nghệ Web 3D và AI để làm mới cách tiếp cận văn hóa Hồ Chí Minh.</p>
            </div>
            <div class="editorial-entry">
              <h3>Sáng tạo nội dung</h3>
              <p>Thu âm podcast, vẽ tranh truyền thống, dựng 5 mô hình 3D di sản (Bến Nhà Rồng, Nhà thờ Đức Bà, UBND Thành phố, Đền Bến Dược, Dinh Độc Lập) và số hóa 5 tác phẩm Ngữ văn 12.</p>
            </div>
            <div class="editorial-entry">
              <h3>Lan tỏa</h3>
              <p>Mở rộng bản đồ 5 điểm chạm tại Xóm Chiếu, Tân Bình, Sài Gòn, Bến Thành, Củ Chi để học sinh toàn Thành phố cùng trải nghiệm và đóng góp.</p>
            </div>
          </div>
        </div>
      </section>
    `;

    mountQuiz();

    const form = document.getElementById('submit-work-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('sub-name').value.trim();
        const type = document.getElementById('sub-type').value;
        const title = document.getElementById('sub-title').value.trim();
        const content = document.getElementById('sub-content').value.trim();
        if (!name || !title || !content) return;

        const item = { name, type, title, content };
        const list = storageGet('cham_submissions', []);
        list.unshift(item);
        storageSet('cham_submissions', list);

        // Update #submitted-list directly without reloading the route
        const submittedList = document.getElementById('submitted-list');
        if (submittedList) {
          const emptyMsg = document.getElementById('submitted-empty');
          if (emptyMsg) emptyMsg.remove();
          const newItem = document.createElement('div');
          newItem.className = 'submitted-list-entry';
          newItem.innerHTML = `
            <div style="display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:4px;">
              <strong style="font-family:var(--font-display);font-size:1.12rem;color:var(--ink-primary);">${escapeHtml(title)}</strong>
              <span style="font-size:0.78rem;color:var(--bronze-dark);">${escapeHtml(type)}</span>
            </div>
            <p style="font-size:0.9rem;color:var(--ink-secondary);margin:0 0 4px;">${escapeHtml(content)}</p>
            <cite style="font-style:normal;font-size:0.82rem;color:var(--ink-muted);">— ${escapeHtml(name)}</cite>
          `;
          submittedList.prepend(newItem);
        }

        // If reflection, persist and prepend directly to #reflections-grid
        if (type === 'Cảm nhận / Chia sẻ') {
          const refObj = { author: name, date: 'Vừa xong', text: `${title}: ${content}` };
          const refs = storageGet('cham_reflections', null) || [...(window.CHAM_DATA.initialReflections || [])];
          refs.unshift(refObj);
          storageSet('cham_reflections', refs);

          const reflectionsGrid = document.getElementById('reflections-grid');
          if (reflectionsGrid) {
            const refCard = document.createElement('div');
            refCard.className = 'editorial-entry';
            refCard.innerHTML = `
              <p style="font-family:var(--font-display);font-style:italic;font-size:1.08rem;line-height:1.62;color:var(--ink-primary);margin-bottom:10px;">“${escapeHtml(refObj.text)}”</p>
              <div style="font-size:0.84rem;color:var(--ink-muted);"><strong style="color:var(--vermilion);font-weight:600;">${escapeHtml(refObj.author)}</strong> · ${escapeHtml(refObj.date)}</div>
            `;
            reflectionsGrid.prepend(refCard);
          }
        }

        const feedback = document.getElementById('sub-feedback');
        if (feedback) {
          feedback.innerHTML = `<span style="display:inline-flex;align-items:center;gap:6px;font-weight:600;color:var(--bronze-deep);">${icon('check', 15)}<span>Đã tiếp nhận bài gửi của bạn.</span></span><br /><span style="color:var(--ink-muted);font-size:0.82rem;">Dữ liệu được lưu tạm trên trình duyệt này (chế độ trưng bày cục bộ).</span>`;
        }
        showToast('Đã tiếp nhận bài gửi cục bộ');
        form.reset();
      });
    }
  }

  function mountQuiz() {
    const mount = document.getElementById('quiz-mount');
    if (!mount) return;
    const qs = (window.CHAM_DATA && window.CHAM_DATA.quizQuestions) || [];
    if (!qs.length) return;
    let idx = 0;
    let score = 0;
    let answered = false;

    function renderProgress(pct) {
      return `
        <div class="quiz-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct)}">
          <div style="width:${Math.min(100, Math.max(0, pct))}%;"></div>
        </div>
      `;
    }

    function renderQ() {
      if (idx >= qs.length) {
        mount.innerHTML = `
          ${renderProgress(100)}
          <div style="text-align:center;padding:18px 0;">
            <span class="card-tag">Kết quả thử thách</span>
            <h3 style="font-family:var(--font-display);font-size:1.7rem;color:var(--crimson);margin:8px 0;">
              Hoàn thành thử thách trí tuệ
            </h3>
            <p style="font-size:1.05rem;margin-bottom:20px;color:var(--ink-secondary);">
              Bạn trả lời đúng <strong style="color:var(--ink-primary);">${score} / ${qs.length}</strong> câu hỏi về Chủ tịch Hồ Chí Minh và Văn hóa TP.HCM.
            </p>
            <button type="button" class="btn btn-bronze" id="quiz-restart">${icon('reset', 15)}<span>Chơi lại từ đầu</span></button>
          </div>
        `;
        const restartBtn = document.getElementById('quiz-restart');
        if (restartBtn) {
          restartBtn.addEventListener('click', () => {
            idx = 0;
            score = 0;
            answered = false;
            renderQ();
          });
        }
        return;
      }

      const q = qs[idx];
      const progressPct = (idx / qs.length) * 100;
      mount.innerHTML = `
        ${renderProgress(progressPct)}
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;gap:8px;flex-wrap:wrap;">
          <span class="card-tag" style="margin:0;">Câu hỏi ${idx + 1} / ${qs.length}</span>
          <span id="quiz-score-label" style="font-size:0.86rem;font-weight:600;color:var(--bronze-dark);font-variant-numeric:tabular-nums;">Điểm: ${score}</span>
        </div>
        <h3 style="font-family:var(--font-display);font-size:1.32rem;color:var(--ink-primary);line-height:1.4;">${escapeHtml(q.q)}</h3>
        <div class="quiz-options">
          ${q.options.map((opt, i) => `
            <button type="button" class="quiz-opt-btn" data-opt="${i}">${String.fromCharCode(65 + i)}. ${escapeHtml(opt)}</button>
          `).join('')}
        </div>
        <div id="quiz-explain" role="status" aria-live="polite" style="display:none;padding:12px 16px;border-radius:var(--radius-sm);background:var(--paper-alt);border-left:2px solid var(--bronze-light);margin-bottom:16px;font-size:0.9rem;color:var(--ink-secondary);"></div>
        <button type="button" class="btn btn-bronze" id="quiz-next" style="display:none;"><span>${idx === qs.length - 1 ? 'Xem kết quả' : 'Câu tiếp theo'}</span>${icon('chevronRight', 15)}</button>
      `;

      const optBtns = mount.querySelectorAll('.quiz-opt-btn');
      const explainEl = document.getElementById('quiz-explain');
      const nextBtn = document.getElementById('quiz-next');

      optBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          if (answered) return;
          answered = true;
          const picked = Number(btn.getAttribute('data-opt'));
          if (picked === q.answer) {
            score++;
            btn.classList.add('correct');
          } else {
            btn.classList.add('wrong');
            if (optBtns[q.answer]) optBtns[q.answer].classList.add('correct');
          }
          const scoreEl = document.getElementById('quiz-score-label');
          if (scoreEl) scoreEl.textContent = `Điểm: ${score}`;
          const barWrap = mount.querySelector('.quiz-progress');
          const barFill = barWrap ? barWrap.firstElementChild : null;
          const nextPct = Math.round(((idx + 1) / qs.length) * 100);
          if (barWrap) barWrap.setAttribute('aria-valuenow', String(nextPct));
          if (barFill) barFill.style.width = `${nextPct}%`;
          optBtns.forEach((b) => { b.disabled = true; });
          if (explainEl) {
            explainEl.style.display = 'block';
            explainEl.innerHTML = `<strong style="color:var(--ink-primary);">Giải thích:</strong> ${escapeHtml(q.explain)}`;
          }
          if (nextBtn) {
            nextBtn.style.display = 'inline-flex';
            nextBtn.focus({ preventScroll: true });
          }
        });
      });

      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          idx++;
          answered = false;
          renderQ();
        });
      }
    }

    renderQ();
  }

  /* ========================================================================
     9. MOBILE DRAWER, READER POPOVER & HEADER CONTROLS
     ======================================================================== */
  function isDrawerOpen() {
    return Boolean(mobileDrawer && mobileDrawer.classList.contains('open'));
  }

  function openMobileDrawer() {
    if (!mobileDrawer || !mobileDrawerBackdrop) return;
    closeReaderPopover();
    lastFocusedEl = document.activeElement;
    mobileDrawer.classList.add('open');
    mobileDrawerBackdrop.classList.add('open');
    mobileDrawer.setAttribute('aria-hidden', 'false');
    mobileDrawerBackdrop.setAttribute('aria-hidden', 'false');
    if (mobileMenuBtn) mobileMenuBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    if (mobileDrawerClose && typeof mobileDrawerClose.focus === 'function') {
      mobileDrawerClose.focus({ preventScroll: true });
    }
  }

  function closeMobileDrawer(restoreFocus) {
    if (!isDrawerOpen()) return;
    mobileDrawer.classList.remove('open');
    if (mobileDrawerBackdrop) mobileDrawerBackdrop.classList.remove('open');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    if (mobileDrawerBackdrop) mobileDrawerBackdrop.setAttribute('aria-hidden', 'true');
    if (mobileMenuBtn) mobileMenuBtn.setAttribute('aria-expanded', 'false');
    if (!modalBackdrop || !modalBackdrop.classList.contains('open')) {
      document.body.style.overflow = '';
    }
    if (restoreFocus && mobileMenuBtn && typeof mobileMenuBtn.focus === 'function') {
      mobileMenuBtn.focus({ preventScroll: true });
    }
  }

  function isReaderPopoverOpen() {
    return Boolean(readerPopover && readerPopover.classList.contains('open'));
  }

  function toggleReaderPopover() {
    if (!readerPopover || !readerToggleBtn) return;
    const next = !isReaderPopoverOpen();
    readerPopover.classList.toggle('open', next);
    readerPopover.setAttribute('aria-hidden', next ? 'false' : 'true');
    readerToggleBtn.setAttribute('aria-expanded', next ? 'true' : 'false');
  }

  function closeReaderPopover() {
    if (!isReaderPopoverOpen()) return;
    readerPopover.classList.remove('open');
    readerPopover.setAttribute('aria-hidden', 'true');
    if (readerToggleBtn) readerToggleBtn.setAttribute('aria-expanded', 'false');
  }

  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => {
      if (isDrawerOpen()) closeMobileDrawer(true);
      else openMobileDrawer();
    });
  }
  if (mobileDrawerClose) mobileDrawerClose.addEventListener('click', () => closeMobileDrawer(true));
  if (mobileDrawerBackdrop) mobileDrawerBackdrop.addEventListener('click', () => closeMobileDrawer(false));
  mobileNavLinks.forEach((link) => {
    link.addEventListener('click', () => closeMobileDrawer(false));
  });

  if (readerToggleBtn) {
    readerToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleReaderPopover();
    });
  }
  document.addEventListener('click', (e) => {
    if (isReaderPopoverOpen() && readerPopover && readerToggleBtn) {
      if (!readerPopover.contains(e.target) && !readerToggleBtn.contains(e.target)) {
        closeReaderPopover();
      }
    }
  });

  // Font Scale Controls (Desktop + Mobile)
  const fontScaleLabel = document.getElementById('font-scale-label');
  let fontScale = parseFloat(storageGetRaw('cham_font_scale', '1'));
  if (Number.isNaN(fontScale) || fontScale < 0.88 || fontScale > 1.2) fontScale = 1;

  function syncFontScaleUI() {
    document.documentElement.style.setProperty('--font-scale', String(fontScale));
    if (fontScaleLabel) fontScaleLabel.textContent = `${Math.round(fontScale * 100)}%`;
  }
  syncFontScaleUI();

  function applyFontScale(next) {
    fontScale = Math.round(Math.min(1.2, Math.max(0.88, next)) * 100) / 100;
    storageSet('cham_font_scale', String(fontScale));
    syncFontScaleUI();
    showToast(`Cỡ chữ: ${Math.round(fontScale * 100)}%`);
  }

  ['font-dec-btn', 'mobile-font-dec-btn'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', () => applyFontScale(fontScale - 0.06));
  });
  ['font-inc-btn', 'mobile-font-inc-btn'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', () => applyFontScale(fontScale + 0.06));
  });

  // Night Mode Controls (Desktop + Mobile)
  if (storageGetRaw('cham_night_mode', '0') === '1') {
    document.body.classList.add('night-mode');
  }
  function toggleNightMode() {
    const isNight = document.body.classList.toggle('night-mode');
    storageSet('cham_night_mode', isNight ? '1' : '0');
    showToast(isNight ? 'Đã bật chế độ đọc đêm' : 'Đã về nền giấy dó');
  }
  ['theme-toggle-btn', 'mobile-theme-toggle-btn'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', toggleNightMode);
  });

  /* ========================================================================
     10. SPEECH, BOOKMARKS & INLINE ACTIONS
     ======================================================================== */
  function stopSpeech() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (activeSpeakBtn) {
      activeSpeakBtn.classList.remove('active');
      activeSpeakBtn.setAttribute('aria-pressed', 'false');
      setButtonIconLabel(activeSpeakBtn, 'volume', 'Nghe đọc', 13);
      activeSpeakBtn = null;
    }
  }

  function toggleSpeak(text, btn) {
    if (!('speechSynthesis' in window)) {
      showToast('Trình duyệt chưa hỗ trợ đọc văn bản');
      return;
    }
    if (activeSpeakBtn === btn) {
      stopLogoVoice();
    stopSpeech();
      return;
    }
    stopLogoVoice();
    stopSpeech();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'vi-VN';
    utter.rate = 0.96;
    utter.onend = () => stopSpeech();
    utter.onerror = () => stopSpeech();
    activeSpeakBtn = btn;
    btn.classList.add('active');
    btn.setAttribute('aria-pressed', 'true');
    setButtonIconLabel(btn, 'pause', 'Dừng đọc', 13);
    window.speechSynthesis.speak(utter);
  }

  function getBookmarks() {
    return storageGet('cham_bookmarks', []);
  }

  function updateBookmarkBadge() {
    const badge = document.getElementById('bookmark-count');
    if (!badge) return;
    const count = getBookmarks().length;
    badge.textContent = String(count);
    badge.hidden = count === 0;
  }

  function toggleBookmark(entry, btn) {
    const list = getBookmarks();
    const idx = list.findIndex((b) => b.id === entry.id);
    if (idx >= 0) {
      list.splice(idx, 1);
      storageSet('cham_bookmarks', list);
      if (btn) {
        btn.classList.remove('active');
        btn.setAttribute('aria-pressed', 'false');
        setButtonIconLabel(btn, 'bookmark', 'Lưu', 13);
      }
      showToast('Đã bỏ khỏi Góc lưu trữ');
    } else {
      list.unshift(entry);
      storageSet('cham_bookmarks', list);
      if (btn) {
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
        setButtonIconLabel(btn, 'bookmarkFilled', 'Đã lưu', 13);
      }
      showToast('Đã lưu vào Góc lưu trữ');
    }
    updateBookmarkBadge();
  }

  function openBookmarksModal() {
    closeReaderPopover();
    closeMobileDrawer(false);
    const list = getBookmarks();
    if (!list.length) {
      openModal(`
        <span class="card-tag">Góc lưu trữ của tôi</span>
        <h2 style="font-family:var(--font-display);font-size:1.75rem;color:var(--crimson);margin-bottom:10px;padding-right:38px;">Chưa có mục nào được lưu</h2>
        <p style="color:var(--ink-muted);">Nhấn nút <strong>Lưu</strong> ở bất kỳ lời dạy của Bác hoặc bài thơ Ngữ văn 12 nào để lưu lại xem khi ôn tập.</p>
      `);
      return;
    }
    openModal(`
      <span class="card-tag">Góc lưu trữ của tôi (${list.length})</span>
      <h2 style="font-family:var(--font-display);font-size:1.75rem;color:var(--crimson);margin-bottom:16px;padding-right:38px;">Lời dạy &amp; Thi phẩm đã lưu</h2>
      <div class="quote-list" id="bookmarks-modal-list">
        ${list.map((b, i) => `
          <div class="bookmark-list-item">
            <div>
              <span class="card-tag" style="margin-bottom:4px;">${escapeHtml(b.kind)}</span>
              <p style="font-family:var(--font-display);font-size:1.08rem;line-height:1.55;margin-bottom:4px;">${escapeHtml(b.text)}</p>
              <cite style="font-size:0.8rem;color:var(--bronze-dark);">${escapeHtml(b.source)}</cite>
            </div>
            <button type="button" class="mini-action-btn" data-bm-rm="${i}" aria-label="Xóa mục đã lưu">${icon('close', 13)}<span>Xóa</span></button>
          </div>
        `).join('')}
      </div>
    `);
    modalContent.querySelectorAll('[data-bm-rm]').forEach((rmBtn) => {
      rmBtn.addEventListener('click', () => {
        const idx = Number(rmBtn.getAttribute('data-bm-rm'));
        const cur = getBookmarks();
        cur.splice(idx, 1);
        storageSet('cham_bookmarks', cur);
        updateBookmarkBadge();
        initCopyQuoteButtons();
        openBookmarksModal();
      });
    });
  }

  ['open-bookmarks-btn', 'mobile-reader-bookmarks-btn'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', openBookmarksModal);
  });
  updateBookmarkBadge();

  function initCopyQuoteButtons() {
    const saved = getBookmarks();

    // Update existing bookmark states in case modal removed items
    appMain.querySelectorAll('.quote-item').forEach((item) => {
      const bq = item.querySelector('blockquote');
      if (!bq) return;
      const cite = item.querySelector('cite');
      const text = bq.textContent.trim();
      const source = cite ? cite.textContent.trim() : 'Trích dẫn CHẠM';
      const id = `q:${text.slice(0, 48)}`;
      const isSaved = saved.some((b) => b.id === id);

      const existingBar = item.querySelector('.quote-actions');
      if (existingBar) {
        const bmBtn = existingBar.querySelector('[data-role="bm"]');
        if (bmBtn) {
          bmBtn.classList.toggle('active', isSaved);
          bmBtn.setAttribute('aria-pressed', isSaved ? 'true' : 'false');
          setButtonIconLabel(bmBtn, isSaved ? 'bookmarkFilled' : 'bookmark', isSaved ? 'Đã lưu' : 'Lưu', 13);
        }
        return;
      }

      const bar = document.createElement('div');
      bar.className = 'quote-actions';

      const speakBtn = document.createElement('button');
      speakBtn.type = 'button';
      speakBtn.className = 'mini-action-btn';
      speakBtn.setAttribute('aria-pressed', 'false');
      setButtonIconLabel(speakBtn, 'volume', 'Nghe đọc', 13);
      speakBtn.addEventListener('click', () => toggleSpeak(`${text} ${source}`, speakBtn));

      const bmBtn = document.createElement('button');
      bmBtn.type = 'button';
      bmBtn.className = `mini-action-btn ${isSaved ? 'active' : ''}`;
      bmBtn.setAttribute('data-role', 'bm');
      bmBtn.setAttribute('aria-pressed', isSaved ? 'true' : 'false');
      setButtonIconLabel(bmBtn, isSaved ? 'bookmarkFilled' : 'bookmark', isSaved ? 'Đã lưu' : 'Lưu', 13);
      bmBtn.addEventListener('click', () => toggleBookmark({ id, kind: 'Lời dạy / Trích dẫn', text, source }, bmBtn));

      const cpBtn = document.createElement('button');
      cpBtn.type = 'button';
      cpBtn.className = 'mini-action-btn';
      setButtonIconLabel(cpBtn, 'copy', 'Sao chép', 13);
      cpBtn.addEventListener('click', () => {
        copyText(`${text}\n${source}`, 'Đã sao chép trích dẫn');
        setButtonIconLabel(cpBtn, 'check', 'Đã chép', 13);
        setTimeout(() => setButtonIconLabel(cpBtn, 'copy', 'Sao chép', 13), 1600);
      });

      bar.append(speakBtn, bmBtn, cpBtn);
      item.appendChild(bar);
    });

    appMain.querySelectorAll('.poem-box').forEach((box) => {
      const titleEl = box.querySelector('h3, h4');
      const title = titleEl ? titleEl.textContent.trim() : 'Thi phẩm';
      const stanzaEl = box.querySelector('.poem-stanza') || box.querySelector('.han-nom-grid');
      const text = stanzaEl ? stanzaEl.textContent.replace(/\s+/g, ' ').trim() : box.textContent.trim();
      const id = `p:${title}`;
      const isSaved = saved.some((b) => b.id === id);

      const existingBar = box.querySelector('.poem-actions');
      if (existingBar) {
        const bmBtn = existingBar.querySelector('[data-role="bm"]');
        if (bmBtn) {
          bmBtn.classList.toggle('active', isSaved);
          bmBtn.setAttribute('aria-pressed', isSaved ? 'true' : 'false');
          setButtonIconLabel(bmBtn, isSaved ? 'bookmarkFilled' : 'bookmark', isSaved ? 'Đã lưu' : 'Lưu', 13);
        }
        return;
      }

      const bar = document.createElement('div');
      bar.className = 'poem-actions';

      const speakBtn = document.createElement('button');
      speakBtn.type = 'button';
      speakBtn.className = 'mini-action-btn';
      speakBtn.setAttribute('aria-pressed', 'false');
      setButtonIconLabel(speakBtn, 'volume', 'Nghe đọc', 13);
      speakBtn.addEventListener('click', () => toggleSpeak(`${title}. ${text}`, speakBtn));

      const bmBtn = document.createElement('button');
      bmBtn.type = 'button';
      bmBtn.className = `mini-action-btn ${isSaved ? 'active' : ''}`;
      bmBtn.setAttribute('data-role', 'bm');
      bmBtn.setAttribute('aria-pressed', isSaved ? 'true' : 'false');
      setButtonIconLabel(bmBtn, isSaved ? 'bookmarkFilled' : 'bookmark', isSaved ? 'Đã lưu' : 'Lưu', 13);
      bmBtn.addEventListener('click', () => toggleBookmark({ id, kind: 'Thi phẩm', text: text.slice(0, 180), source: title }, bmBtn));

      const cpBtn = document.createElement('button');
      cpBtn.type = 'button';
      cpBtn.className = 'mini-action-btn';
      setButtonIconLabel(cpBtn, 'copy', 'Sao chép', 13);
      cpBtn.addEventListener('click', () => {
        copyText(`${title}\n${text}`, 'Đã sao chép bài thơ');
        setButtonIconLabel(cpBtn, 'check', 'Đã chép', 13);
        setTimeout(() => setButtonIconLabel(cpBtn, 'copy', 'Sao chép', 13), 1600);
      });

      bar.append(speakBtn, bmBtn, cpBtn);
      box.appendChild(bar);
    });
  }

  /* ========================================================================
     11. QUICK SEARCH (Ctrl+K) — Accent-Insensitive Vietnamese Normalization
     ======================================================================== */
  function buildSearchIndex() {
    const items = [];
    const data = window.CHAM_DATA || {};
    const sectionMap = [
      { key: 'loiBac', hash: 'loi-bac', label: 'Lời Bác Sáng Đời Ta' },
      { key: 'hocThoVan', hash: 'hoc-tho-van', label: 'Học Thơ Văn Bác Hồ' },
      { key: 'tuHaoTphcm', hash: 'tu-hao-tphcm', label: 'Tự Hào Thành Phố Mang Tên Bác' },
      { key: 'khongGianTruongEm', hash: 'khong-gian-truong-em', label: 'Không Gian Văn Hóa Trường Em' }
    ];

    function push(entry) {
      items.push({
        ...entry,
        _norm: normalizeVi(`${entry.meta || ''} ${entry.title || ''} ${entry.snippet || ''}`)
      });
    }

    // Prioritize interactive 3D heritage models and logo story above long section snippets
    if (data.brand && data.brand.logoStory) {
      const ls = data.brand.logoStory;
      push({
        hash: 'home',
        bandId: null,
        action: 'logo-story',
        meta: 'Biểu trưng CHẠM • Thuyết minh logo',
        title: ls.title,
        snippet: `${ls.buttonLabel} ${ls.intro} ${(ls.pillars || []).map((p) => `${p.label}: ${p.desc}`).join(' ')}`
      });
    }

    const meta3D = (window.CHAM_3D && window.CHAM_3D.MODEL_META) || {};
    ['nharong', 'nhathoducba', 'ubnd', 'denbenduoc', 'dinhdoclap'].forEach((modelKey) => {
      const m = meta3D[modelKey];
      if (!m) return;
      push({
        hash: 'home',
        bandId: null,
        action: '3d-model',
        modelKey,
        meta: 'Mô hình 3D di sản TP.HCM',
        title: m.name,
        snippet: m.desc || ''
      });
    });

    sectionMap.forEach(({ key, hash, label }) => {
      const sec = data[key];
      if (!sec || !sec.bands) return;
      sec.bands.forEach((b) => {
        push({
          hash,
          bandId: b.id,
          meta: b.num ? `${label} • ${b.num}` : label,
          title: b.title,
          snippet: b.subtitle || ''
        });
        if (b.quotes) {
          b.quotes.forEach((q) =>
            push({ hash, bandId: b.id, meta: `${label} • Trích dẫn`, title: q.source, snippet: q.text })
          );
        }
        if (b.books) {
          b.books.forEach((bk) =>
            push({ hash, bandId: b.id, meta: `${label} • ${bk.tag}`, title: bk.title, snippet: bk.desc })
          );
        }
        if (b.summaryTable && b.summaryTable.rows) {
          b.summaryTable.rows.forEach((row) =>
            push({
              hash,
              bandId: row.bandId || b.id,
              meta: `${label} • Tổng hợp tác phẩm`,
              title: `${row.title} (${row.year})`,
              snippet: `${row.genre} — ${row.core}`
            })
          );
        }
        if (b.sourcesTable && b.sourcesTable.rows) {
          b.sourcesTable.rows.forEach((row) =>
            push({
              hash,
              bandId: b.id,
              meta: `${label} • ${row.type}`,
              title: row.name,
              snippet: row.focus
            })
          );
        }
        if (b.journeyInfographic && b.journeyInfographic.milestones) {
          b.journeyInfographic.milestones.forEach((m) =>
            push({
              hash,
              bandId: b.id,
              meta: `${label} • Mốc ${m.year} (${m.place})`,
              title: m.title,
              snippet: `${m.desc} ${m.significance || ''}`
            })
          );
        }
        if (b.urbanPoster && b.urbanPoster.items) {
          b.urbanPoster.items.forEach((u) =>
            push({
              hash,
              bandId: b.id,
              meta: `${label} • ${b.urbanPoster.title}`,
              title: u.title,
              snippet: `${u.situation} ${u.action}`
            })
          );
        }
        if (b.citizenInfographic && b.citizenInfographic.pillars) {
          b.citizenInfographic.pillars.forEach((pl) =>
            push({
              hash,
              bandId: b.id,
              meta: `${label} • ${b.citizenInfographic.title}`,
              title: pl.title,
              snippet: `${pl.rule} ${pl.action}`
            })
          );
        }
        if (b.work) {
          push({
            hash,
            bandId: b.id,
            meta: `${label} • Học liệu văn học`,
            title: b.title,
            snippet: `${b.work.summary || ''} ${b.work.quote || ''}`
          });
        }
        if (b.poem) {
          push({
            hash,
            bandId: b.id,
            meta: `${label} • Thi phẩm`,
            title: b.poem.title,
            snippet: `${b.poem.analysis || ''} ${b.poem.text || ''}`
          });
        }
        if (b.items) {
          b.items.forEach((it) =>
            push({
              hash,
              bandId: b.id,
              meta: `${label} • ${it.tag || it.kind || it.category || ''}`,
              title: it.title,
              snippet: it.desc || it.body || ''
            })
          );
        }
      });
    });

    if (data.mapIntro) {
      push({
        hash: 'ban-do-diem-cham',
        bandId: null,
        meta: 'Bản đồ điểm chạm',
        title: data.mapIntro.title,
        snippet: data.mapIntro.lead
      });
      (data.mapIntro.mapMergerFacts || []).forEach((f) => {
        push({
          hash: 'ban-do-diem-cham',
          bandId: null,
          meta: `Bản đồ • ${f.label}`,
          title: f.value,
          snippet: f.sub || ''
        });
      });
    }

    (data.touchpoints || []).forEach((tp) => {
      push({
        hash: 'ban-do-diem-cham',
        bandId: null,
        meta: 'Bản đồ điểm chạm',
        title: `${tp.name} – ${tp.district}`,
        snippet: `${tp.landmark || ''} ${tp.mergerNote || ''} ${tp.summary || ''}`
      });
    });

    push({
      hash: 'ket-noi',
      bandId: null,
      meta: 'Tương tác',
      title: 'Kết nối, Trò chơi trí tuệ & Gửi bài',
      snippet: 'Thư cảm nhận, 5 câu hỏi trắc nghiệm và gửi tác phẩm cho CHẠM.'
    });

    return items;
  }

  const searchOverlay = document.getElementById('search-overlay');
  const searchInput = document.getElementById('quick-search-input');
  const searchResults = document.getElementById('quick-search-results');
  const openSearchBtn = document.getElementById('open-search-btn');
  const mobileSearchBtn = document.getElementById('mobile-search-btn');
  const closeSearchBtn = document.getElementById('close-search-btn');
  let searchIndex = null;
  let selectedSearchIdx = -1;

  function updateSearchSelection() {
    if (!searchResults) return;
    const btns = searchResults.querySelectorAll('.search-result-item');
    btns.forEach((b, i) => {
      const active = i === selectedSearchIdx;
      b.classList.toggle('is-selected', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
      if (active) b.scrollIntoView({ block: 'nearest' });
    });
  }

  function renderSearchResults(query) {
    if (!searchResults) return;
    if (!searchIndex) searchIndex = buildSearchIndex();
    selectedSearchIdx = -1;
    const normQuery = normalizeVi(query.trim());
    const matches = normQuery
      ? searchIndex.filter((it) => it._norm.includes(normQuery))
      : searchIndex.slice(0, 8);

    if (!matches.length) {
      searchResults.innerHTML = `<div class="search-empty">Không tìm thấy nội dung phù hợp với “${escapeHtml(query)}”.</div>`;
      return;
    }

    const visible = matches.slice(0, 14);
    searchResults.innerHTML = visible
      .map(
        (m, i) => `
          <button type="button" class="search-result-item" data-s-idx="${i}" role="option" aria-selected="false">
            <span class="search-result-meta">${escapeHtml(m.meta)}</span>
            <span class="search-result-title">${escapeHtml(m.title)}</span>
            <span class="search-result-snippet">${escapeHtml((m.snippet || '').slice(0, 115))}${(m.snippet || '').length > 115 ? '…' : ''}</span>
          </button>
        `
      )
      .join('');

    searchResults.querySelectorAll('.search-result-item').forEach((btn, i) => {
      btn.addEventListener('click', () => {
        const picked = visible[i];
        closeSearch();
        if (picked.action === 'logo-story') {
          if ((window.location.hash || '#home') !== '#home') {
            window.location.hash = '#home';
            setTimeout(openLogoStoryModal, 100);
          } else {
            openLogoStoryModal();
          }
          return;
        }
        if (picked.action === '3d-model' && picked.modelKey) {
          const activateHomeModel = () => {
            const shell = document.getElementById('home-3d-shell');
            if (shell) {
              shell.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
            }
            const tabBtn = document.querySelector(`#home-3d-tabs .viewer-tab-btn[data-model="${picked.modelKey}"]`);
            if (tabBtn) tabBtn.click();
            const meta = window.CHAM_3D && window.CHAM_3D.MODEL_META && window.CHAM_3D.MODEL_META[picked.modelKey];
            const infoEl = document.getElementById('home-3d-info-text');
            if (meta && infoEl) infoEl.textContent = `${meta.name} — ${meta.desc}`;
          };
          if ((window.location.hash || '#home') !== '#home') {
            window.location.hash = '#home';
            setTimeout(activateHomeModel, 160);
          } else {
            activateHomeModel();
          }
          return;
        }
        const targetHash = `#${picked.hash}`;
        const alreadyOnPage = (window.location.hash || '#home') === targetHash;
        window.location.hash = targetHash;
        if (picked.bandId) {
          setTimeout(() => {
            const target = document.getElementById(picked.bandId);
            if (target) {
              target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
            }
          }, alreadyOnPage ? 40 : 140);
        }
      });
    });
  }

  function openSearch() {
    if (!searchOverlay) return;
    closeMobileDrawer(false);
    closeReaderPopover();
    searchOverlay.classList.add('open');
    searchOverlay.setAttribute('aria-hidden', 'false');
    renderSearchResults(searchInput ? searchInput.value : '');
    setTimeout(() => searchInput && searchInput.focus(), 40);
  }

  function closeSearch() {
    if (!searchOverlay || !searchOverlay.classList.contains('open')) return;
    searchOverlay.classList.remove('open');
    searchOverlay.setAttribute('aria-hidden', 'true');
  }

  if (openSearchBtn) openSearchBtn.addEventListener('click', openSearch);
  if (mobileSearchBtn) mobileSearchBtn.addEventListener('click', openSearch);
  if (closeSearchBtn) closeSearchBtn.addEventListener('click', closeSearch);
  if (searchOverlay) {
    searchOverlay.addEventListener('click', (e) => {
      if (e.target === searchOverlay) closeSearch();
    });
  }
  if (searchInput) {
    searchInput.addEventListener('input', (e) => renderSearchResults(e.target.value));
    searchInput.addEventListener('keydown', (e) => {
      if (!searchResults) return;
      const btns = searchResults.querySelectorAll('.search-result-item');
      if (!btns.length) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectedSearchIdx = (selectedSearchIdx + 1) % btns.length;
        updateSearchSelection();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectedSearchIdx = selectedSearchIdx <= 0 ? btns.length - 1 : selectedSearchIdx - 1;
        updateSearchSelection();
      } else if (e.key === 'Enter' && selectedSearchIdx >= 0) {
        e.preventDefault();
        btns[selectedSearchIdx].click();
      }
    });
  }

  // Global keyboard shortcuts (Ctrl+K, Escape, Lightbox Left/Right)
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSearch();
      return;
    }
    if (e.key === 'Escape') {
      if (searchOverlay && searchOverlay.classList.contains('open')) closeSearch();
      else if (modalBackdrop && modalBackdrop.classList.contains('open')) closeModal();
      else if (isDrawerOpen()) closeMobileDrawer(true);
      else if (isReaderPopoverOpen()) closeReaderPopover();
      return;
    }
    if (modalBackdrop && modalBackdrop.classList.contains('open') && activeLightboxNav) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        activeLightboxNav.prev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        activeLightboxNav.next();
      }
    }
  });

  /* ========================================================================
     12. SCROLL PROGRESS, BAND SCROLL-SPY & SAFE SCROLL REVEAL
     ======================================================================== */
  function initBandScrollSpy() {
    if (bandSpyObserver) {
      bandSpyObserver.disconnect();
      bandSpyObserver = null;
    }
    const chips = appMain.querySelectorAll('.band-chip[data-scroll-to]');
    const sections = appMain.querySelectorAll('.band-section[id]');
    if (!chips.length || !sections.length || !('IntersectionObserver' in window)) return;

    bandSpyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            chips.forEach((c) => {
              const active = c.getAttribute('data-scroll-to') === id;
              c.classList.toggle('active', active);
              c.setAttribute('aria-current', active ? 'true' : 'false');
              if (active) {
                c.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', inline: 'nearest', block: 'nearest' });
              }
            });
          }
        });
      },
      { rootMargin: '-120px 0px -55% 0px', threshold: 0 }
    );
    sections.forEach((sec) => bandSpyObserver.observe(sec));
  }

  function initScrollReveal() {
    cleanupScrollReveal();
    const reduced = prefersReducedMotion();
    const siteFooter = document.querySelector('.site-footer');

    // Auto-annotate BOTH large blocks and small elements across #app-main & footer
    // (strictly skipping Hero #home-opening-stage / .opening-edition & .page-masthead)
    function isInsideStaticTop(el) {
      return Boolean(el.closest('#home-opening-stage, .opening-edition, .page-masthead'));
    }

    function tagReveal(root, selector, kind) {
      if (!root) return;
      root.querySelectorAll(selector).forEach((el) => {
        if (isInsideStaticTop(el)) return;
        if (!el.hasAttribute('data-reveal')) {
          el.setAttribute('data-reveal', kind);
        }
      });
    }

    // Large structural blocks
    tagReveal(
      appMain,
      '.section-header, .chapter-banner-card, .manifesto-prose, .manifesto-art-card, .mosaic-tile, .viewer-3d-shell, .channel-card, .band-header, .art-plate, .media-card, .poem-box, .quiz-box, .form-panel, .map-board, .touchpoint-detail-card, .editorial-table-wrap, .journey-step, .urban-card, .citizen-pillar, .ebook-callout',
      'up'
    );
    tagReveal(siteFooter, '.footer-grid > div', 'up');

    // Smaller content details (subtle directional entrance/exit)
    tagReveal(
      appMain,
      '.section-lead, .manifesto-prose p, .manifesto-slogan, .manifesto-links a, .editorial-note, .editorial-entry, .quote-item, .chapter-banner-info h3, .chapter-banner-info p, .chapter-banner-cta, .channel-head, .channel-desc, .channel-link-cta, .band-subtitle, .map-merger-item',
      'up'
    );
    tagReveal(siteFooter, '.footer-links li, .footer-bottom span', 'up');

    appMain.querySelectorAll('.band-title').forEach((el) => {
      if (!el.hasAttribute('data-typewriter')) {
        el.setAttribute('data-typewriter', '');
      }
    });

    const twTargets = appMain.querySelectorAll('[data-typewriter]');
    const revealTargets = Array.from(document.querySelectorAll('#app-main [data-reveal], .site-footer [data-reveal]')).filter(
      (el) => !isInsideStaticTop(el)
    );

    // Prepare zero-CLS typewriter markup
    const twItems = [];
    twTargets.forEach((heading) => {
      const fullText = (heading.getAttribute('data-tw-text') || heading.textContent || '').trim();
      if (!fullText) return;
      heading.setAttribute('data-tw-text', fullText);
      heading.setAttribute('aria-label', fullText);
      heading.innerHTML = `<span class="tw-wrap"><span class="tw-ghost" aria-hidden="true">${escapeHtml(fullText)}</span><span class="tw-live" aria-hidden="true"><span class="tw-text"></span><span class="tw-caret"></span></span></span>`;
      const textEl = heading.querySelector('.tw-text');
      const caretEl = heading.querySelector('.tw-caret');
      twItems.push({ el: heading, textEl, caretEl, fullText, timers: new Set(), active: false });
    });

    function stopTypewriterItem(item) {
      item.timers.forEach((t) => {
        clearTimeout(t);
        typewriterTimers.delete(t);
      });
      item.timers.clear();
      item.active = false;
      item.el.dataset.twActive = '0';
      if (item.textEl) item.textEl.textContent = '';
      if (item.caretEl) item.caretEl.classList.remove('is-done');
    }

    function runTypewriter(item) {
      if (item.active || !item.textEl) return;
      stopTypewriterItem(item);
      item.active = true;
      item.el.dataset.twActive = '1';
      if (reduced) {
        item.textEl.textContent = item.fullText;
        if (item.caretEl) item.caretEl.classList.add('is-done');
        return;
      }
      const speed = Math.max(11, Math.min(24, Math.floor(720 / Math.max(1, item.fullText.length))));
      let pos = 0;
      const step = (prevTimer) => {
        if (prevTimer) {
          item.timers.delete(prevTimer);
          typewriterTimers.delete(prevTimer);
        }
        if (!item.el.isConnected || !item.active) return;
        pos++;
        item.textEl.textContent = item.fullText.slice(0, pos);
        if (pos < item.fullText.length) {
          let nextTimer = null;
          nextTimer = setTimeout(() => step(nextTimer), speed);
          item.timers.add(nextTimer);
          typewriterTimers.add(nextTimer);
        } else if (item.caretEl) {
          let doneTimer = null;
          doneTimer = setTimeout(() => {
            item.timers.delete(doneTimer);
            typewriterTimers.delete(doneTimer);
            if (item.active && item.caretEl) item.caretEl.classList.add('is-done');
          }, 500);
          item.timers.add(doneTimer);
          typewriterTimers.add(doneTimer);
        }
      };
      step(null);
    }

    if (reduced) {
      document.body.classList.remove('has-reveal-motion');
      twItems.forEach((it) => runTypewriter(it));
      revealTargets.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    document.body.classList.add('has-reveal-motion');

    // Stagger sibling reveal delays (capped at 250ms for crisp bidirectional feel)
    revealTargets.forEach((el, idx) => {
      const parent = el.parentElement;
      const sibIndex = parent
        ? Array.from(parent.children).filter((ch) => ch.hasAttribute && ch.hasAttribute('data-reveal')).indexOf(el)
        : idx;
      const delayIdx = sibIndex >= 0 ? sibIndex : idx;
      el.style.setProperty('--reveal-delay', `${Math.min(250, (delayIdx % 6) * 50)}ms`);
    });

    const vh = window.innerHeight || document.documentElement.clientHeight || 800;

    // Initial viewport pass so elements already visible render immediately
    twItems.forEach((it) => {
      const rect = it.el.getBoundingClientRect();
      if (rect.top < vh && rect.bottom > 0) {
        it.active = true;
        it.el.dataset.twActive = '1';
        if (it.textEl) it.textEl.textContent = it.fullText;
        if (it.caretEl) it.caretEl.classList.add('is-done');
      }
    });
    revealTargets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh && rect.bottom > 0) {
        el.classList.add('is-revealed');
        el.removeAttribute('data-reveal-from');
      } else {
        el.dataset.revealFrom = rect.top < 0 ? 'top' : 'bottom';
      }
    });

    if ('IntersectionObserver' in window) {
      twObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const match = twItems.find((it) => it.el === entry.target);
            if (!match) return;
            if (entry.isIntersecting) {
              runTypewriter(match);
            } else {
              stopTypewriterItem(match);
            }
          });
        },
        { threshold: 0.15, rootMargin: '0px 0px -2% 0px' }
      );
      twItems.forEach((it) => twObserver.observe(it.el));

      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const el = entry.target;
            if (entry.isIntersecting) {
              el.classList.add('is-revealed');
              el.removeAttribute('data-reveal-from');
            } else {
              el.classList.remove('is-revealed');
              el.dataset.revealFrom = entry.boundingClientRect.top < 0 ? 'top' : 'bottom';
            }
          });
        },
        { threshold: 0.04, rootMargin: '0px 0px -2% 0px' }
      );
      revealTargets.forEach((el) => revealObserver.observe(el));
    } else {
      twItems.forEach((it) => runTypewriter(it));
      revealTargets.forEach((el) => el.classList.add('is-revealed'));
    }

    // Light throttled scroll safety sweep ensures elements currently in view always stay revealed
    let scrollRaf = null;
    function checkVisibleOnScroll() {
      scrollRaf = null;
      const curVh = window.innerHeight || vh;
      revealTargets.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < curVh * 0.98 && rect.bottom > curVh * 0.02) {
          el.classList.add('is-revealed');
          el.removeAttribute('data-reveal-from');
        }
      });
    }
    function onScrollCheck() {
      if (scrollRaf !== null) return;
      scrollRaf = requestAnimationFrame(checkVisibleOnScroll);
    }
    window.addEventListener('scroll', onScrollCheck, { passive: true });
    revealScrollCleanup = () => {
      if (scrollRaf !== null) {
        cancelAnimationFrame(scrollRaf);
        scrollRaf = null;
      }
      window.removeEventListener('scroll', onScrollCheck);
    };

    revealSweepTimer = setTimeout(checkVisibleOnScroll, 1000);
  }

  const progressBar = document.getElementById('reading-progress');
  const siteHeader = document.querySelector('.site-header');
  const backToTopBtn = document.getElementById('back-to-top-btn');

  window.addEventListener(
    'scroll',
    () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      if (progressBar) progressBar.style.width = `${pct}%`;
      if (siteHeader) siteHeader.classList.toggle('scrolled', scrollTop > 16);
      if (backToTopBtn) backToTopBtn.classList.toggle('show', scrollTop > 280);
    },
    { passive: true }
  );

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    });
  }

  /* ========================================================================
     13. ROUTER
     ======================================================================== */
  function syncNavState(hash) {
    const targetHref = `#${hash}`;
    navLinks.forEach((link) => {
      const active = link.getAttribute('href') === targetHref;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    mobileNavLinks.forEach((link) => {
      const active = link.getAttribute('href') === targetHref;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  function route() {
    const hash = (window.location.hash || '#home').replace('#', '') || 'home';
    syncNavState(hash);
    closeMobileDrawer(false);
    closeReaderPopover();
    closeModal();
    cleanupActive3D();
    cleanupScrollReveal();
    if (cleanupWelcomeScroll) {
      cleanupWelcomeScroll();
      cleanupWelcomeScroll = null;
    }
    stopLogoVoice();
    stopSpeech();

    try {
      window.scrollTo({ top: 0, behavior: 'instant' });
    } catch (_) {
      window.scrollTo(0, 0);
    }

    if (!prefersReducedMotion()) {
      appMain.classList.remove('page-enter');
      void appMain.offsetWidth;
      appMain.classList.add('page-enter');
    }

    if (hash === 'loi-bac') renderUnifiedBandPage('loiBac', 'lb');
    else if (hash === 'hoc-tho-van') renderUnifiedBandPage('hocThoVan', 'hv');
    else if (hash === 'tu-hao-tphcm') renderUnifiedBandPage('tuHaoTphcm', 'th');
    else if (hash === 'khong-gian-truong-em') renderUnifiedBandPage('khongGianTruongEm', 'te');
    else if (hash === 'ban-do-diem-cham') renderMapPage();
    else if (hash === 'ket-noi') renderConnectPage();
    else renderHome();

    initScrollReveal();
    initCopyQuoteButtons();
    initBandScrollSpy();
  }

  window.addEventListener('hashchange', route);
  window.addEventListener('DOMContentLoaded', route);
})();
