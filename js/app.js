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
  let heroSlideTimer = null;
  let bandSpyObserver = null;
  let toastTimer = null;
  let revealSweepTimer = null;
  let revealObserver = null;
  let activeSpeakBtn = null;
  let lastFocusedEl = null;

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

  function stopHeroSlideshow() {
    if (heroSlideTimer) {
      clearInterval(heroSlideTimer);
      heroSlideTimer = null;
    }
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
  const HERO_SLIDES = [
    { src: 'assets/images/ben-nha-rong-dem.jpg', caption: 'Bến Nhà Rồng về đêm – Nơi khởi nguồn hành trình 1911' },
    { src: 'assets/images/tuong-dai-bac-hcm.jpg', caption: 'Tượng đài Chủ tịch Hồ Chí Minh – Trung tâm TP.HCM' },
    { src: 'assets/images/landmark-81.jpg', caption: 'Đường chân trời Thành phố mang tên Bác bên sông Sài Gòn' },
    { src: 'assets/images/tuyen-ngon-1945.jpg', caption: 'Quảng trường Ba Đình – Ngày Độc lập 2/9/1945' }
  ];

  function renderHome() {
    const { brand, homeIntro, exploreCards, homeGallery } = window.CHAM_DATA;
    const galleryItems = homeGallery || [];
    const firstSlide = HERO_SLIDES[0];
    const secondSlide = HERO_SLIDES[1] || firstSlide;

    appMain.innerHTML = `
      <!-- 1. SUNLIT DÓ-PAPER OPENING SPREAD -->
      <section class="opening-edition">
        <div class="container opening-grid">
          <div class="opening-copy">
            <div class="opening-lockup">
              <img class="opening-logo-img" src="assets/images/cham-logo.png" alt="Biểu trưng CHẠM" width="84" height="75" />
              <h1 class="opening-title">${escapeHtml(brand.name)}</h1>
            </div>
            <p class="opening-lead">${escapeHtml(brand.subtitle)}</p>
            <div class="opening-poem">${escapeHtml(brand.poem)}</div>
            <div class="opening-actions">
              <a href="#loi-bac" class="btn btn-primary">Khám phá Không gian CHẠM</a>
              <a href="#ban-do-diem-cham" class="link-editorial">Mở bản đồ Điểm chạm 3D</a>
            </div>
            <div class="opening-credit">Khởi xướng từ Trường THPT Nguyễn Chí Thanh • TP. Hồ Chí Minh</div>
          </div>

          <div class="opening-stage">
            <div class="opening-plates">
              <figure class="opening-plate-main">
                <img id="hero-main-img" src="${escapeHtml(firstSlide.src)}" alt="${escapeHtml(firstSlide.caption)}" />
              </figure>
              <button type="button" class="opening-plate-side" id="hero-side-plate" aria-label="Xem ảnh tiếp theo: ${escapeHtml(secondSlide.caption)}">
                <img id="hero-side-img" src="${escapeHtml(secondSlide.src)}" alt="${escapeHtml(secondSlide.caption)}" />
              </button>
            </div>
            <div class="opening-caption-bar">
              <span class="opening-slide-label" id="hero-slide-label">${escapeHtml(firstSlide.caption)}</span>
              <div class="opening-slide-controls">
                <button type="button" class="opening-slide-btn" id="hero-slide-prev" aria-label="Ảnh trước">${icon('chevronLeft', 15)}</button>
                <span class="opening-slide-counter" id="hero-slide-counter">1 / ${HERO_SLIDES.length}</span>
                <button type="button" class="opening-slide-btn" id="hero-slide-next" aria-label="Ảnh tiếp theo">${icon('chevronRight', 15)}</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 2. BỐN PHÂN KHU TRỌNG TÂM (Asymmetric 2×2 Open Editorial Catalog) -->
      <section class="section-block band-alt">
        <div class="container">
          <div class="section-header">
            <h2>Bốn phân khu trọng tâm</h2>
            <p class="section-lead">Kết nối tư tưởng Hồ Chí Minh, kho học liệu Ngữ văn 12, bản sắc Thành phố mang tên Bác và bản đồ điểm chạm 3D.</p>
          </div>

          <div class="chapters-grid">
            ${(exploreCards || []).map((c) => `
              <a href="#${escapeHtml(c.id)}" class="chapter-item">
                <div class="chapter-media">
                  <img src="${escapeHtml(c.imgSrc)}" alt="${escapeHtml(c.title)}" loading="lazy" />
                </div>
                <div class="chapter-body">
                  <h3>${escapeHtml(c.title)}</h3>
                  <p>${escapeHtml(c.desc)}</p>
                  <span class="link-editorial">${escapeHtml(c.cta)}</span>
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
            <div class="manifesto-prose">
              <h2>${escapeHtml(homeIntro.title)}</h2>
              ${(homeIntro.paragraphs || []).map((p, i) => `
                <p class="${i === 0 ? 'editorial-dropcap' : ''}">${escapeHtml(p)}</p>
              `).join('')}
              <p class="manifesto-slogan">${escapeHtml(brand.slogan)}</p>
              <div class="manifesto-links">
                <a href="#hoc-tho-van" class="link-editorial">Kho học liệu Ngữ văn 12</a>
                <a href="#khong-gian-truong-em" class="link-editorial">Không gian trường em</a>
                <a href="#ket-noi" class="link-editorial">Kết nối &amp; Gửi bài</a>
              </div>
            </div>
            <div class="editorial-notes-list">
              ${(homeIntro.highlights || []).map((h) => `
                <div class="editorial-note">
                  <strong>${escapeHtml(h.title)}</strong>
                  <p>${escapeHtml(h.desc)}</p>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </section>

      <!-- 4. KHOẢNH KHẮC DI SẢN & THÀNH PHỐ BÁC (Asymmetric Photo Mosaic) -->
      <section class="section-block band-alt">
        <div class="container">
          <div class="section-header">
            <h2>Khoảnh khắc di sản &amp; Thành phố Bác</h2>
            <p class="section-lead">Tư liệu ảnh về những công trình lịch sử, kiến trúc di sản và diện mạo hiện đại của Thành phố Hồ Chí Minh.</p>
          </div>
          <div class="photo-mosaic">
            ${galleryItems.map((g, idx) => `
              <figure class="mosaic-tile ${escapeHtml(g.cls || '')}" role="button" tabindex="0" data-mosaic-idx="${idx}" aria-label="Xem ảnh ${escapeHtml(g.title)}">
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

      <!-- 5. MÔ HÌNH 3D BẾN NHÀ RỒNG (Dark Bronze-Umber Chamber) -->
      <section class="section-block chamber-band">
        <div class="container">
          <div class="chamber-header">
            <h2>Mô hình 3D Bến Nhà Rồng</h2>
            <p>Không gian trưng bày mô hình 3D tương tác – nơi khởi nguồn hành trình tìm đường cứu nước (5/6/1911), cùng Lăng Bác và Chợ Bến Thành.</p>
          </div>
          ${render3DViewerHTML('home', ['nharong', 'langbac', 'benthanh'], 'nharong')}
        </div>
      </section>

      <!-- 6. KÊNH CHÍNH THỨC CỦA CHẠM (4-Column Hairline Directory) -->
      <section class="section-block">
        <div class="container">
          <div class="section-header">
            <h2>Kênh chính thức của CHẠM</h2>
            <p class="section-lead">Theo dõi, lắng nghe podcast và xem video sáng tạo của dự án CHẠM trên các nền tảng chính thức.</p>
          </div>
          ${renderChannelsGridHTML()}
        </div>
      </section>
    `;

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

    // Opening Exhibition Plates Switcher (respects prefers-reduced-motion & pauses on hover)
    stopHeroSlideshow();
    let slideIdx = 0;
    let slidePaused = false;
    const reduced = prefersReducedMotion();
    const stageEl = appMain.querySelector('.opening-stage');
    const mainImg = document.getElementById('hero-main-img');
    const sideBtn = document.getElementById('hero-side-plate');
    const sideImg = document.getElementById('hero-side-img');
    const labelEl = document.getElementById('hero-slide-label');
    const counterEl = document.getElementById('hero-slide-counter');
    const prevBtn = document.getElementById('hero-slide-prev');
    const nextBtn = document.getElementById('hero-slide-next');

    function setSlide(i) {
      slideIdx = ((i % HERO_SLIDES.length) + HERO_SLIDES.length) % HERO_SLIDES.length;
      const nextIdx = (slideIdx + 1) % HERO_SLIDES.length;
      const cur = HERO_SLIDES[slideIdx];
      const nxt = HERO_SLIDES[nextIdx];
      if (mainImg) {
        mainImg.src = cur.src;
        mainImg.alt = cur.caption;
      }
      if (sideImg) {
        sideImg.src = nxt.src;
        sideImg.alt = nxt.caption;
      }
      if (sideBtn) {
        sideBtn.setAttribute('aria-label', `Xem ảnh tiếp theo: ${nxt.caption}`);
      }
      if (labelEl) labelEl.textContent = cur.caption;
      if (counterEl) counterEl.textContent = `${slideIdx + 1} / ${HERO_SLIDES.length}`;
    }

    function restartTimer() {
      stopHeroSlideshow();
      if (reduced) return;
      heroSlideTimer = setInterval(() => {
        if (!labelEl || !labelEl.isConnected) {
          stopHeroSlideshow();
          return;
        }
        if (!slidePaused) setSlide(slideIdx + 1);
      }, 6000);
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        setSlide(slideIdx - 1);
        restartTimer();
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        setSlide(slideIdx + 1);
        restartTimer();
      });
    }
    if (sideBtn) {
      sideBtn.addEventListener('click', () => {
        setSlide(slideIdx + 1);
        restartTimer();
      });
    }
    if (stageEl) {
      stageEl.addEventListener('mouseenter', () => { slidePaused = true; });
      stageEl.addEventListener('mouseleave', () => { slidePaused = false; });
    }

    restartTimer();
  }

  /* ========================================================================
     6. UNIFIED 7-BAND RENDERER (Dải 1 -> Dải 7)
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
                <span class="band-badge">${escapeHtml(band.num)}</span>
                <div>
                  <h2 class="band-title">${escapeHtml(band.title)}</h2>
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
      <section class="page-masthead">
        <div class="container masthead-grid ${data.heroBg ? '' : 'no-media'}">
          <div class="masthead-copy">
            <div class="breadcrumb"><a href="#home">Trang chủ</a><span>/</span><span>${escapeHtml(data.title)}</span></div>
            <h1>${escapeHtml(data.title)}</h1>
            <p>${escapeHtml(data.subtitle)}</p>
          </div>
          ${data.heroBg ? `
            <figure class="masthead-figure">
              <img src="${escapeHtml(data.heroBg)}" alt="${escapeHtml(data.title)}" />
            </figure>
          ` : ''}
        </div>
      </section>

      <div class="band-nav-bar">
        <div class="container">
          <div class="band-nav-list">
            ${data.bands.map((b) => {
              const shortLabel = BAND_SHORT_LABELS[b.id] || b.title;
              return `<button type="button" class="band-chip" data-scroll-to="${escapeHtml(b.id)}" title="${escapeHtml(b.title)}" aria-label="${escapeHtml(`${b.num}: ${b.title}`)}"><span class="band-chip-num">${escapeHtml(b.num)}</span><span>${escapeHtml(shortLabel)}</span></button>`;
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
      <section class="page-masthead">
        <div class="container masthead-grid">
          <div class="masthead-copy">
            <div class="breadcrumb"><a href="#home">Trang chủ</a><span>/</span><span>Điểm chạm Thành phố Bác</span></div>
            <h1>Bản đồ Điểm chạm Thành phố Bác</h1>
            <p>Khám phá tri thức lịch sử, văn hóa và Không gian văn hóa Hồ Chí Minh tại 5 điểm chạm tiêu biểu trên bản đồ TP.HCM mở rộng (từ 01/07/2025): Phường Xóm Chiếu, Phường Tân Bình, Phường Sài Gòn, Phường Bến Thành và Xã Củ Chi – An Nhơn Tây.</p>
          </div>
          <figure class="masthead-figure">
            <img src="assets/images/ben-thanh.jpg" alt="Chợ Bến Thành – Điểm chạm Thành phố Bác" />
          </figure>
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
          ${render3DViewerHTML('map', ['nharong', 'benthanh', 'langbac'], 'nharong')}
        </div>
      </section>
    `;

    if (window.CHAM_MAP && typeof window.CHAM_MAP.renderMapSection === 'function') {
      window.CHAM_MAP.renderMapSection('hcmc-map-mount');
    }
    window.__map3DController = wire3DViewer('map', 'nharong');
  }

  /* ========================================================================
     8. CONNECT PAGE (5 Dải + Quiz with Progress Bar + Direct DOM Submit)
     ======================================================================== */
  function renderConnectPage() {
    const storedReflections = storageGet('cham_reflections', null) || window.CHAM_DATA.initialReflections || [];
    const storedSubmissions = storageGet('cham_submissions', []);

    appMain.innerHTML = `
      <section class="page-masthead">
        <div class="container masthead-grid">
          <div class="masthead-copy">
            <div class="breadcrumb"><a href="#home">Trang chủ</a><span>/</span><span>Kết nối &amp; Gửi bài</span></div>
            <h1>Kết nối &amp; Gửi bài</h1>
            <p>Nơi giao lưu cảm nhận, thử sức trò chơi trí tuệ và gửi tác phẩm sáng tạo của học sinh THPT Thành phố Hồ Chí Minh.</p>
          </div>
          <figure class="masthead-figure">
            <img src="assets/images/buu-dien-sai-gon.jpg" alt="Bưu điện Trung tâm Sài Gòn" />
          </figure>
        </div>
      </section>

      <!-- Dải 1: Giới thiệu -->
      <section class="band-section">
        <div class="container">
          <div class="band-header">
            <div class="band-title-wrap">
              <span class="band-badge">Dải 1</span>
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

      <!-- Dải 2: Thư / Cảm nhận / Chia sẻ -->
      <section class="band-section band-alt">
        <div class="container">
          <div class="band-header">
            <div class="band-title-wrap">
              <span class="band-badge">Dải 2</span>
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

      <!-- Dải 3: Trò chơi trí tuệ -->
      <section class="band-section">
        <div class="container">
          <div class="band-header">
            <div class="band-title-wrap">
              <span class="band-badge">Dải 3</span>
              <div>
                <h2 class="band-title">Trò chơi trí tuệ: Hành trình theo chân Bác</h2>
                <p class="band-subtitle">Trả lời 5 câu hỏi trắc nghiệm để thử sức hiểu biết lịch sử và văn hóa TP.HCM</p>
              </div>
            </div>
          </div>
          <div class="quiz-box" id="quiz-mount"></div>
        </div>
      </section>

      <!-- Dải 4: Gửi bài -->
      <section class="band-section band-alt">
        <div class="container">
          <div class="band-header">
            <div class="band-title-wrap">
              <span class="band-badge">Dải 4</span>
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

      <!-- Dải 5: Hậu trường -->
      <section class="band-section">
        <div class="container">
          <div class="band-header">
            <div class="band-title-wrap">
              <span class="band-badge">Dải 5</span>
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
              <p>Thu âm podcast, vẽ tranh truyền thống, dựng mô hình 3D Bến Nhà Rồng – Lăng Bác – Chợ Bến Thành và số hóa 5 tác phẩm Ngữ văn 12.</p>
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
    showToast(isNight ? 'Đã bật chế độ đọc đêm' : 'Đã về nền giấy gió');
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
      stopSpeech();
      return;
    }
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
      { key: 'loiBac', hash: 'loi-bac', label: 'Lời Bác sáng đời ta' },
      { key: 'hocThoVan', hash: 'hoc-tho-van', label: 'Học thơ văn Bác Hồ' },
      { key: 'tuHaoTphcm', hash: 'tu-hao-tphcm', label: 'Tự hào TP mang tên Bác' },
      { key: 'khongGianTruongEm', hash: 'khong-gian-truong-em', label: 'Không gian trường em' }
    ];

    function push(entry) {
      items.push({
        ...entry,
        _norm: normalizeVi(`${entry.meta || ''} ${entry.title || ''} ${entry.snippet || ''}`)
      });
    }

    sectionMap.forEach(({ key, hash, label }) => {
      const sec = data[key];
      if (!sec || !sec.bands) return;
      sec.bands.forEach((b) => {
        push({
          hash,
          bandId: b.id,
          meta: `${label} • ${b.num}`,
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
    // Elements render immediately visible at opacity: 1 for crisp fast scrolling.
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
    stopHeroSlideshow();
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
