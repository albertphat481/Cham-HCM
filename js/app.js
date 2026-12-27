/* ==========================================================================
   CHẠM - Main Application Router, 7-Band Renderer & Interactive Modules
   ========================================================================== */

(function () {
  const appMain = document.getElementById('app-main');
  const navLinks = document.querySelectorAll('.nav-link');
  const navMenu = document.getElementById('nav-menu');
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');

  let active3DController = null;

  /* Safe helpers */
  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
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
      // Ignore quota / private browsing errors
    }
  }

  function cleanupActive3D() {
    if (active3DController && typeof active3DController.dispose === 'function') {
      active3DController.dispose();
    }
    active3DController = null;
    window.__map3DController = null;
  }

  /* ========================================================================
     1. ARTWORK SVG GENERATOR (Tranh vẽ, Poster, Infographic, Tranh AI)
     ======================================================================== */
  function getArtSVG(artType) {
    const arts = {
      portrait: `
        <svg viewBox="0 0 280 170" xmlns="http://www.w3.org/2000/svg">
          <rect width="280" height="170" rx="10" fill="#f7ebd2"/>
          <circle cx="140" cy="78" r="56" fill="#e5c158" opacity="0.32"/>
          <path d="M90,155 C95,120 185,120 190,155" fill="#8b5e1a" opacity="0.85"/>
          <circle cx="140" cy="72" r="26" fill="#f4d8b8" stroke="#8b5e1a" stroke-width="2"/>
          <path d="M116,66 C118,45 162,45 164,66" fill="#e8e2d5" stroke="#8b5e1a" stroke-width="1.5"/>
          <path d="M126,86 Q140,104 154,86" fill="#e8e2d5"/>
          <circle cx="131" cy="70" r="2.2" fill="#4a3b32"/>
          <circle cx="149" cy="70" r="2.2" fill="#4a3b32"/>
          <path d="M133,80 Q140,85 147,80" fill="none" stroke="#8c1d18" stroke-width="1.8"/>
          <path d="M40,145 Q65,115 90,145 Q65,135 40,145 Z" fill="#8c1d18" opacity="0.8"/>
          <path d="M190,145 Q215,115 240,145 Q215,135 190,145 Z" fill="#8c1d18" opacity="0.8"/>
          <text x="140" y="22" text-anchor="middle" font-size="10" font-weight="700" fill="#8c1d18">TRANH MÀU NƯỚC HỌC SINH NCT</text>
        </svg>`,
      harbor: `
        <svg viewBox="0 0 280 170" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="skyH" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#f3c677"/>
              <stop offset="100%" stop-color="#d48c46"/>
            </linearGradient>
          </defs>
          <rect width="280" height="170" rx="10" fill="url(#skyH)"/>
          <circle cx="220" cy="48" r="22" fill="#fff3c4" opacity="0.75"/>
          <rect x="0" y="122" width="280" height="48" fill="#2b5876" opacity="0.85"/>
          <rect x="65" y="76" width="110" height="46" fill="#faf0d7" stroke="#5e3d0c" stroke-width="1.5"/>
          <polygon points="55,76 120,48 185,76" fill="#8c1d18"/>
          <circle cx="112" cy="44" r="4" fill="#e5c158"/>
          <circle cx="128" cy="44" r="4" fill="#e5c158"/>
          <path d="M185,122 L245,122 L255,108 L195,108 Z" fill="#3a2618"/>
          <rect x="212" y="88" width="8" height="20" fill="#8c1d18"/>
          <text x="140" y="20" text-anchor="middle" font-size="10" font-weight="700" fill="#5e3d0c">BẾN NHÀ RỒNG • SÀI GÒN</text>
        </svg>`,
      'infographic-journey': `
        <svg viewBox="0 0 280 170" xmlns="http://www.w3.org/2000/svg">
          <rect width="280" height="170" rx="10" fill="#fff8ea" stroke="#c8963e" stroke-width="2"/>
          <text x="140" y="24" text-anchor="middle" font-size="10.5" font-weight="700" fill="#8c1d18">HÀNH TRÌNH TÌM ĐƯỜNG CỨU NƯỚC</text>
          <line x1="28" y1="88" x2="252" y2="88" stroke="#c8963e" stroke-width="3"/>
          ${[
            { x: 42, y: '1911', lbl: 'Nhà Rồng' },
            { x: 106, y: '1920', lbl: 'Luận cương' },
            { x: 172, y: '1930', lbl: 'Lập Đảng' },
            { x: 236, y: '1941', lbl: 'Pác Bó' }
          ].map((n, idx) => `
            <circle cx="${n.x}" cy="88" r="14" fill="${idx % 2 === 0 ? '#8c1d18' : '#8b5e1a'}"/>
            <text x="${n.x}" y="92" text-anchor="middle" font-size="8.5" font-weight="700" fill="#fff">${n.y}</text>
            <text x="${n.x}" y="118" text-anchor="middle" font-size="8.5" font-weight="600" fill="#4a3b32">${n.lbl}</text>
          `).join('')}
          <text x="140" y="150" text-anchor="middle" font-size="8.5" fill="#786557">30 năm bôn ba tìm chân lý độc lập dân tộc</text>
        </svg>`,
      'ai-fire': `
        <svg viewBox="0 0 280 170" xmlns="http://www.w3.org/2000/svg">
          <rect width="280" height="170" rx="10" fill="#23192d"/>
          <path d="M0,120 Q80,75 150,115 T280,105 L280,170 L0,170 Z" fill="#18121e"/>
          <circle cx="140" cy="128" r="34" fill="#ff7b00" opacity="0.28"/>
          <path d="M126,142 Q140,95 154,142 Z" fill="#ff4d00"/>
          <path d="M133,142 Q140,110 147,142 Z" fill="#ffd166"/>
          <circle cx="52" cy="40" r="12" fill="#f7e3af" opacity="0.8"/>
          <text x="140" y="22" text-anchor="middle" font-size="10" font-weight="700" fill="#ffd166">AI ART • MỘ (CHIỀU TỐI)</text>
        </svg>`,
      'ai-moon': `
        <svg viewBox="0 0 280 170" xmlns="http://www.w3.org/2000/svg">
          <rect width="280" height="170" rx="10" fill="#132238"/>
          <circle cx="205" cy="46" r="20" fill="#fff3b0"/>
          <path d="M0,130 Q70,115 140,132 T280,125 L280,170 L0,170 Z" fill="#0d1b2a"/>
          <path d="M35,132 L50,62 L65,132 Z" fill="#1b3a4b"/>
          <path d="M75,132 L95,52 L115,132 Z" fill="#1b3a4b"/>
          <path d="M0,150 Q140,138 280,152" fill="none" stroke="#7ec4cf" stroke-width="2" opacity="0.65"/>
          <text x="110" y="24" text-anchor="middle" font-size="10" font-weight="700" fill="#fff3b0">AI ART • CẢNH KHUYA</text>
        </svg>`,
      'ai-window': `
        <svg viewBox="0 0 280 170" xmlns="http://www.w3.org/2000/svg">
          <rect width="280" height="170" rx="10" fill="#1b1b2f"/>
          <rect x="85" y="26" width="110" height="118" rx="6" fill="#2c3e50" stroke="#c8963e" stroke-width="2"/>
          <circle cx="140" cy="65" r="22" fill="#fefae0"/>
          <line x1="112" y1="26" x2="112" y2="144" stroke="#111" stroke-width="4"/>
          <line x1="140" y1="26" x2="140" y2="144" stroke="#111" stroke-width="4"/>
          <line x1="168" y1="26" x2="168" y2="144" stroke="#111" stroke-width="4"/>
          <text x="140" y="162" text-anchor="middle" font-size="9.5" font-weight="700" fill="#e5c158">AI ART • NGẮM TRĂNG</text>
        </svg>`,
      'poster-urban': `
        <svg viewBox="0 0 280 170" xmlns="http://www.w3.org/2000/svg">
          <rect width="280" height="170" rx="10" fill="#fdf3dc" stroke="#8c1d18" stroke-width="2"/>
          <text x="140" y="24" text-anchor="middle" font-size="10" font-weight="700" fill="#8c1d18">POSTER: BỐN ĐIỂM NGHẼN ĐÔ THỊ</text>
          ${[
            { x: 20, y: 40, t: '1. Giao thông', c: '#c8963e' },
            { x: 145, y: 40, t: '2. Ngập nước', c: '#2c6e80' },
            { x: 20, y: 102, t: '3. Môi trường', c: '#3b6e3b' },
            { x: 145, y: 102, t: '4. An toàn số', c: '#8c1d18' }
          ].map((b) => `
            <rect x="${b.x}" y="${b.y}" width="115" height="50" rx="8" fill="${b.c}" opacity="0.9"/>
            <text x="${b.x + 57}" y="${b.y + 30}" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">${b.t}</text>
          `).join('')}
        </svg>`,
      'infographic-citizen': `
        <svg viewBox="0 0 280 170" xmlns="http://www.w3.org/2000/svg">
          <rect width="280" height="170" rx="10" fill="#eef8fa" stroke="#00b4d8" stroke-width="2"/>
          <text x="140" y="24" text-anchor="middle" font-size="10" font-weight="700" fill="#1b4965">INFOGRAPHIC: CÔNG DÂN SỐ VĂN MINH</text>
          <circle cx="140" cy="92" r="32" fill="#00b4d8" opacity="0.2" stroke="#00b4d8" stroke-width="2"/>
          <text x="140" y="96" text-anchor="middle" font-size="10" font-weight="700" fill="#1b4965">CHẠM SỐ</text>
          <text x="48" y="64" font-size="8.5" font-weight="600" fill="#4a3b32">✓ Trung thực</text>
          <text x="190" y="64" font-size="8.5" font-weight="600" fill="#4a3b32">✓ Tôn trọng</text>
          <text x="42" y="132" font-size="8.5" font-weight="600" fill="#4a3b32">✓ An toàn</text>
          <text x="190" y="132" font-size="8.5" font-weight="600" fill="#4a3b32">✓ Sáng tạo</text>
        </svg>`
    };
    return arts[artType] || arts.harbor;
  }

  /* ========================================================================
     2. MODALS (Lightbox, Ebook Reader, Media Player)
     ======================================================================== */
  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalContent = document.getElementById('modal-content');
  const modalCloseBtn = document.getElementById('modal-close-btn');

  function openModal(html) {
    modalContent.innerHTML = html;
    modalBackdrop.classList.add('open');
  }

  function closeModal() {
    modalBackdrop.classList.remove('open');
  }

  modalCloseBtn.addEventListener('click', closeModal);
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  function openEbookModal() {
    const d1 = window.CHAM_DATA.hocThoVan.bands[0];
    let chapIdx = 0;

    function renderEbook() {
      const chap = d1.ebookChapters[chapIdx];
      openModal(`
        <span class="card-tag">Ebook Học liệu số Ngữ văn 12</span>
        <h2 style="font-family:var(--font-serif);color:var(--crimson);margin-bottom:14px;">${d1.ebookTitle}</h2>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:18px;">
          ${d1.ebookChapters.map((c, i) => `
            <button class="tp-pill ${i === chapIdx ? 'active' : ''}" data-ebook-chap="${i}">
              Chương ${i + 1}
            </button>
          `).join('')}
        </div>
        <div class="paper-card" style="background:var(--paper-bg);">
          <h3>${chap.title}</h3>
          <p style="font-size:1rem;line-height:1.8;">${chap.body}</p>
        </div>
        <div style="display:flex;justify-content:space-between;margin-top:18px;">
          <button class="btn btn-outline-bronze" id="eb-prev" ${chapIdx === 0 ? 'disabled style="opacity:0.4"' : ''}>← Chương trước</button>
          <button class="btn btn-bronze" id="eb-next" ${chapIdx === d1.ebookChapters.length - 1 ? 'disabled style="opacity:0.4"' : ''}>Chương tiếp →</button>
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
     3. REUSABLE 3D VIEWER HTML & MOUNT HELPER
     ======================================================================== */
  function render3DViewerHTML(prefix, modelKeys, defaultKey) {
    const meta = window.CHAM_3D.MODEL_META[defaultKey];
    return `
      <div class="viewer-3d-shell" id="${prefix}-3d-shell">
        <div class="viewer-3d-toolbar">
          <div class="viewer-3d-tabs" id="${prefix}-3d-tabs">
            ${modelKeys.map((k) => `
              <button class="viewer-tab-btn ${k === defaultKey ? 'active' : ''}" data-model="${k}">
                ${window.CHAM_3D.MODEL_META[k].name}
              </button>
            `).join('')}
          </div>
          <div class="viewer-3d-controls">
            <button class="viewer-ctrl-btn" id="${prefix}-3d-spin">⏯ Tự xoay</button>
            <button class="viewer-ctrl-btn" id="${prefix}-3d-reset">↺ Đặt lại góc</button>
          </div>
        </div>
        <div class="viewer-3d-canvas-wrap" id="${prefix}-3d-canvas"></div>
        <div class="viewer-3d-info">
          <span id="${prefix}-3d-info-text">${meta.name} — ${meta.desc}</span>
          <span style="opacity:0.75;font-size:0.8rem;">Kéo chuột để xoay • Cuộn để thu phóng</span>
        </div>
      </div>
    `;
  }

  function wire3DViewer(prefix, defaultKey) {
    cleanupActive3D();
    stopHeroSlideshow();
    stopSpeech();
    const ctrl = window.CHAM_3D.mountViewer(`${prefix}-3d-canvas`, defaultKey);
    active3DController = ctrl;
    const tabs = document.querySelectorAll(`#${prefix}-3d-tabs .viewer-tab-btn`);
    const infoEl = document.getElementById(`${prefix}-3d-info-text`);

    tabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-model');
        tabs.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        if (ctrl) ctrl.switchModel(key);
        const meta = window.CHAM_3D.MODEL_META[key];
        if (meta && infoEl) infoEl.textContent = `${meta.name} — ${meta.desc}`;
      });
    });

    const spinBtn = document.getElementById(`${prefix}-3d-spin`);
    if (spinBtn && ctrl) {
      spinBtn.addEventListener('click', () => {
        const on = ctrl.toggleAutoRotate();
        spinBtn.textContent = on ? '⏯ Tự xoay' : '▶ Tiếp tục xoay';
      });
    }

    const resetBtn = document.getElementById(`${prefix}-3d-reset`);
    if (resetBtn && ctrl) {
      resetBtn.addEventListener('click', () => ctrl.resetView());
    }

    return ctrl;
  }

  /* ========================================================================
     4. RENDER PAGES & OFFICIAL CHANNELS
     ======================================================================== */
  function getChannelIconSVG(id) {
    const icons = {
      youtube: `<svg viewBox="0 0 24 24"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z"/></svg>`,
      spotify: `<svg viewBox="0 0 24 24"><path d="M12 0a12 12 0 1 0 12 12A12 12 0 0 0 12 0zm5.5 17.3a.75.75 0 0 1-1.03.25c-2.82-1.72-6.37-2.11-10.56-1.15a.75.75 0 1 1-.33-1.46c4.58-1.05 8.5-.6 11.67 1.33a.75.75 0 0 1 .25 1.03zm1.47-3.26a.94.94 0 0 1-1.29.31c-3.23-1.98-8.15-2.56-11.96-1.4a.94.94 0 0 1-.54-1.8c4.36-1.32 9.78-.68 13.48 1.6a.94.94 0 0 1 .31 1.29zm.13-3.4c-3.87-2.3-10.26-2.51-13.95-1.39a1.12 1.12 0 1 1-.65-2.15c4.24-1.29 11.3-1.04 15.75 1.6a1.12 1.12 0 0 1-1.15 1.94z"/></svg>`,
      tiktok: `<svg viewBox="0 0 24 24"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.2 6.34 6.34 0 0 0 9.49 21.5a6.34 6.34 0 0 0 6.34-6.34V8.73a8.2 8.2 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-1-.16z"/></svg>`,
      facebook: `<svg viewBox="0 0 24 24"><path d="M24 12.07C24 5.41 18.63 0 12 0S0 5.41 0 12.07c0 6.02 4.39 11.01 10.13 11.93v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.8-4.69 4.55-4.69 1.32 0 2.7.24 2.7.24v2.97h-1.52c-1.5 0-1.96.93-1.96 1.89v2.26h3.34l-.53 3.49h-2.81V24C19.61 23.08 24 18.09 24 12.07z"/></svg>`
    };
    return icons[id] || '';
  }

  function renderChannelsGridHTML() {
    const channels = window.CHAM_DATA.channels || [];
    return `
      <div class="channels-grid">
        ${channels.map((ch) => `
          <a href="${ch.url}" target="_blank" rel="noopener noreferrer" class="channel-card">
            <div class="channel-head">
              <div class="channel-icon-badge" style="background:${ch.color};">
                ${getChannelIconSVG(ch.id)}
              </div>
              <div>
                <div class="channel-name">${ch.name}</div>
                <div class="channel-handle">${ch.handle}</div>
              </div>
            </div>
            <p class="channel-desc">${ch.desc}</p>
            <span class="channel-link-cta">Truy cập kênh →</span>
          </a>
        `).join('')}
      </div>
    `;
  }

  const HERO_SLIDES = [
    { src: 'assets/images/ben-nha-rong-dem.jpg', caption: 'Tư liệu: Bến Nhà Rồng về đêm – Nơi khởi nguồn hành trình 1911' },
    { src: 'assets/images/tuong-dai-bac-hcm.jpg', caption: 'Tư liệu: Tượng đài Chủ tịch Hồ Chí Minh – Trung tâm TP.HCM' },
    { src: 'assets/images/landmark-81.jpg', caption: 'Tư liệu: Đường chân trời Thành phố mang tên Bác bên sông Sài Gòn' },
    { src: 'assets/images/tuyen-ngon-1945.jpg', caption: 'Tư liệu: Quảng trường Ba Đình – Ngày Độc lập 2/9/1945' }
  ];
  let heroSlideTimer = null;

  function stopHeroSlideshow() {
    if (heroSlideTimer) {
      clearInterval(heroSlideTimer);
      heroSlideTimer = null;
    }
  }

  function renderHome() {
    const { brand, homeIntro, exploreCards } = window.CHAM_DATA;
    const logoSvg = document.getElementById('header-logo-svg').outerHTML;

    appMain.innerHTML = `
      <!-- HERO COVER -->
      <section class="hero-banner">
        ${HERO_SLIDES.map((s, i) => `
          <img class="hero-bg-photo ${i === 0 ? 'active' : ''}" src="${s.src}" alt="${s.caption}" />
        `).join('')}
        <svg class="hero-bg-art" viewBox="0 0 1200 420" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <g stroke="#e5c158" stroke-width="1" fill="none" opacity="0.55">
            <path d="M0,330 L120,250 L240,295 L380,210 L520,285 L700,200 L860,275 L1040,190 L1200,260"/>
            <circle cx="120" cy="250" r="4" fill="#00b4d8"/>
            <circle cx="380" cy="210" r="5" fill="#e5c158"/>
            <circle cx="700" cy="200" r="4" fill="#00b4d8"/>
            <circle cx="1040" cy="190" r="5" fill="#e5c158"/>
          </g>
        </svg>

        <div class="container hero-grid">
          <div>
            <div class="hero-kicker">Dự án sáng tạo • Trường THPT Nguyễn Chí Thanh – TP.HCM</div>
            <h1 class="hero-title">${brand.name}</h1>
            <p class="hero-subtitle">${brand.subtitle}</p>
            <div class="hero-slogan-line">${brand.slogan}</div>
            <div class="hero-poem">${brand.poem}</div>
            <div class="hero-actions">
              <a href="#loi-bac" class="btn btn-primary">Khám phá Không gian CHẠM</a>
              <a href="#ban-do-diem-cham" class="btn btn-outline-light">Bản đồ Điểm chạm 3D</a>
            </div>
            <div class="hero-slide-caption">
              <span id="hero-slide-label">${HERO_SLIDES[0].caption}</span>
              <span class="hero-slide-nav">
                <button type="button" class="hero-slide-arrow" id="hero-slide-prev" aria-label="Ảnh trước">‹</button>
                <span class="hero-slide-dots">
                  ${HERO_SLIDES.map((_, i) => `<button type="button" class="hero-slide-dot ${i === 0 ? 'active' : ''}" data-slide="${i}" aria-label="Ảnh bìa ${i + 1}"></button>`).join('')}
                </span>
                <button type="button" class="hero-slide-arrow" id="hero-slide-next" aria-label="Ảnh tiếp theo">›</button>
              </span>
            </div>
          </div>

          <div class="hero-emblem-frame">
            <div class="hero-emblem-inner">
              <div class="hero-emblem-svg">${logoSvg}</div>
              <p class="hero-emblem-caption">
                Biểu trưng <strong>CHẠM</strong>: Hoa sen vàng đồng – Mạch số kết nối – Bến Nhà Rồng lịch sử
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- KHÁM PHÁ KHÔNG GIAN CHẠM -->
      <section class="section-block">
        <div class="container">
          <div class="section-header-center">
            <h2 class="ornament-title">KHÁM PHÁ KHÔNG GIAN CHẠM</h2>
            <p class="section-lead">Bốn không gian trọng tâm kết nối tư tưởng Hồ Chí Minh, văn học Ngữ văn 12, bản sắc TP.HCM và bản đồ điểm chạm 3D.</p>
          </div>

          <div class="explore-grid">
            ${exploreCards.map((c, idx) => `
              <a href="#${c.id}" class="explore-card">
                <div class="explore-card-media">
                  <img src="${c.imgSrc}" alt="${c.title}" loading="lazy" />
                </div>
                <div class="explore-card-body">
                  <span class="explore-num">0${idx + 1}</span>
                  <h3>${c.title}</h3>
                  <p>${c.desc}</p>
                  <span class="card-cta">${c.cta}</span>
                </div>
              </a>
            `).join('')}
          </div>
        </div>
      </section>

      <!-- BÀI GIỚI THIỆU WEBSITE -->
      <section class="section-block" style="padding-top:0;">
        <div class="container">
          <div class="intro-scroll-box">
            <div class="intro-columns">
              <div>
                <span class="card-tag">Lời ngỏ từ Ban biên tập học sinh</span>
                <h2 style="font-family:var(--font-serif);font-size:1.8rem;color:var(--crimson);margin-bottom:14px;">
                  ${homeIntro.title}
                </h2>
                ${homeIntro.paragraphs.map((p, i) => `<p class="${i === 0 ? 'editorial-dropcap' : ''}" style="margin-bottom:14px;color:var(--ink-secondary);max-width:66ch;">${p}</p>`).join('')}
                <div style="margin-top:20px;display:flex;gap:12px;flex-wrap:wrap;">
                  <a href="#hoc-tho-van" class="btn btn-bronze">Kho học liệu Ngữ văn 12</a>
                  <a href="#ket-noi" class="btn btn-outline-bronze">Kết nối &amp; Gửi bài</a>
                </div>
              </div>
              <div class="intro-highlights">
                ${homeIntro.highlights.map((h) => `
                  <div class="highlight-pill">
                    <strong>${h.title}</strong>
                    <span>${h.desc}</span>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- THIẾT KẾ 3D BẾN NHÀ RỒNG TRÊN TRANG CHỦ -->
      <!-- KHOẢNH KHẮC DI SẢN & THÀNH PHỐ BÁC (PHOTO MOSAIC) -->
      <section class="section-block" style="padding-top:0;">
        <div class="container">
          <div class="section-header-center" style="margin-bottom:30px;">
            <h2 class="ornament-title">KHOẢNH KHẮC DI SẢN &amp; THÀNH PHỐ BÁC</h2>
            <p class="section-lead">Bộ sưu tập ảnh thật về những công trình lịch sử, kiến trúc di sản và diện mạo hiện đại của Thành phố Hồ Chí Minh.</p>
          </div>
          <div class="photo-mosaic">
            ${(window.CHAM_DATA.homeGallery || []).map((g) => `
              <figure class="mosaic-tile ${g.cls || ''}" data-mosaic-title="${escapeHtml(g.title)}" data-mosaic-desc="${escapeHtml(g.desc)}" data-mosaic-img="${g.imgSrc}">
                <img src="${g.imgSrc}" alt="${escapeHtml(g.title)}" loading="lazy" />
                <figcaption class="mosaic-overlay">
                  <span class="mosaic-tag">${escapeHtml(g.tag)}</span>
                  <span class="mosaic-title">${escapeHtml(g.title)}</span>
                </figcaption>
              </figure>
            `).join('')}
          </div>
        </div>
      </section>

      <!-- MÔ HÌNH 3D BẾN NHÀ RỒNG TRÊN TRANG CHỦ -->
      <section class="section-block band-alt">
        <div class="container">
          <div class="section-header-center" style="margin-bottom:28px;">
            <h2 class="ornament-title">MÔ HÌNH 3D BẾN NHÀ RỒNG</h2>
            <p class="section-lead">Trải nghiệm không gian 3D tương tác trực tiếp ngay trên Trang chủ – nơi khởi nguồn hành trình tìm đường cứu nước (5/6/1911).</p>
          </div>
          ${render3DViewerHTML('home', ['nharong', 'langbac', 'benthanh'], 'nharong')}
        </div>
      </section>

      <!-- KÊNH TRUYỀN THÔNG CHÍNH THỨC CỦA CHẠM -->
      <section class="section-block">
        <div class="container">
          <div class="section-header-center" style="margin-bottom:32px;">
            <h2 class="ornament-title">KẾT NỐI CÁC KÊNH CỦA CHẠM</h2>
            <p class="section-lead">Theo dõi, lắng nghe podcast và xem video sáng tạo của dự án CHẠM trên các nền tảng chính thức.</p>
          </div>
          ${renderChannelsGridHTML()}
        </div>
      </section>
    `;

    const galleryItems = window.CHAM_DATA.homeGallery || [];
    function openMosaicLightbox(startIdx) {
      let idx = (startIdx + galleryItems.length) % galleryItems.length;
      const g = galleryItems[idx];
      if (!g) return;
      openModal(`
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:8px;padding-right:38px;">
          <span class="card-tag" style="margin:0;">${escapeHtml(g.tag)}</span>
          <span style="font-size:0.8rem;font-weight:600;color:var(--ink-muted);">${idx + 1} / ${galleryItems.length}</span>
        </div>
        <h2 style="font-family:var(--font-display);font-size:1.85rem;color:var(--crimson);margin-bottom:14px;">${escapeHtml(g.title)}</h2>
        <div style="border-radius:4px;overflow:hidden;margin-bottom:14px;background:var(--paper-alt);border:1px solid var(--paper-border-strong);">
          <img src="${g.imgSrc}" alt="${escapeHtml(g.title)}" style="width:100%;max-height:460px;object-fit:contain;display:block;margin:0 auto;" />
        </div>
        <p style="color:var(--ink-secondary);margin-bottom:18px;">${escapeHtml(g.desc)}</p>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
          <button type="button" class="btn btn-outline-bronze" id="lb-prev">‹ Ảnh trước</button>
          <button type="button" class="mini-action-btn" id="lb-copy-link">Sao chép liên kết trang</button>
          <button type="button" class="btn btn-bronze" id="lb-next">Ảnh tiếp ›</button>
        </div>
      `);
      const prevEl = modalContent.querySelector('#lb-prev');
      const nextEl = modalContent.querySelector('#lb-next');
      const copyEl = modalContent.querySelector('#lb-copy-link');
      if (prevEl) prevEl.addEventListener('click', () => openMosaicLightbox(idx - 1));
      if (nextEl) nextEl.addEventListener('click', () => openMosaicLightbox(idx + 1));
      if (copyEl) copyEl.addEventListener('click', () => copyText(window.location.href, 'Đã sao chép liên kết'));
    }

    appMain.querySelectorAll('.mosaic-tile').forEach((tile, i) => {
      tile.setAttribute('role', 'button');
      tile.setAttribute('tabindex', '0');
      tile.addEventListener('click', () => openMosaicLightbox(i));
      tile.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openMosaicLightbox(i);
        }
      });
    });

    wire3DViewer('home', 'nharong');

    // Start Hero Slideshow
    stopHeroSlideshow();
    let slideIdx = 0;
    let slidePaused = false;
    const heroEl = appMain.querySelector('.hero-banner');
    const imgs = appMain.querySelectorAll('.hero-bg-photo');
    const dots = appMain.querySelectorAll('.hero-slide-dot');
    const labelEl = document.getElementById('hero-slide-label');
    const prevBtn = document.getElementById('hero-slide-prev');
    const nextBtn = document.getElementById('hero-slide-next');

    function setSlide(i) {
      slideIdx = (i + HERO_SLIDES.length) % HERO_SLIDES.length;
      imgs.forEach((im, idx) => {
        im.classList.remove('active');
        if (idx === slideIdx) {
          void im.offsetWidth;
          im.classList.add('active');
        }
      });
      dots.forEach((dt, idx) => {
        dt.classList.remove('active');
        if (idx === slideIdx) {
          void dt.offsetWidth;
          dt.classList.add('active');
        }
      });
      if (labelEl) labelEl.textContent = HERO_SLIDES[slideIdx].caption;
    }

    function restartTimer() {
      stopHeroSlideshow();
      heroSlideTimer = setInterval(() => {
        if (!labelEl || !labelEl.isConnected) {
          stopHeroSlideshow();
          return;
        }
        if (!slidePaused) setSlide(slideIdx + 1);
      }, 5500);
    }

    dots.forEach((dt) => {
      dt.addEventListener('click', () => {
        setSlide(Number(dt.getAttribute('data-slide')));
        restartTimer();
      });
    });

    if (prevBtn) prevBtn.addEventListener('click', () => { setSlide(slideIdx - 1); restartTimer(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { setSlide(slideIdx + 1); restartTimer(); });
    if (heroEl) {
      heroEl.addEventListener('mouseenter', () => { slidePaused = true; });
      heroEl.addEventListener('mouseleave', () => { slidePaused = false; });
    }

    restartTimer();
  }

  /* ========================================================================
     UNIFIED 7-BAND RENDERER (Dải 1 -> Dải 7)
     ======================================================================== */
  function renderUnifiedBandPage(sectionKey, viewerPrefix) {
    const data = window.CHAM_DATA[sectionKey];
    let pending3D = null;

    const bandsHTML = data.bands.map((band, index) => {
      const altClass = index % 2 === 1 ? 'band-alt' : '';
      let bodyHTML = '';

      if (band.type === 'intro') {
        bodyHTML = `
          <div class="paper-card">
            <p style="font-size:1.02rem;margin-bottom:14px;">${band.content.lead}</p>
            <div class="cards-grid-2">
              ${band.content.points.map((pt) => `
                <div class="highlight-pill"><span>${pt}</span></div>
              `).join('')}
            </div>
          </div>
        `;
      } else if (band.type === 'ebook-intro') {
        bodyHTML = `
          <div class="paper-card">
            <p style="font-size:1.02rem;margin-bottom:18px;">${band.lead}</p>
            <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;padding:18px;border-radius:4px;background:var(--paper-alt);border:1px solid var(--paper-border-strong);">
              <div>
                <span class="card-tag" style="margin-bottom:4px;">Ebook Tương tác</span>
                <h3 style="margin:0;">${band.ebookTitle}</h3>
              </div>
              <button class="btn btn-bronze" id="open-ebook-btn">Mở Ebook Ngữ văn 12 →</button>
            </div>
          </div>
        `;
      } else if (band.type === 'study-quotes') {
        bodyHTML = `
          <div class="quote-list" style="margin-bottom:24px;">
            ${band.quotes.map((q) => `
              <div class="quote-item">
                <blockquote>${q.text}</blockquote>
                <cite>— ${q.source}</cite>
              </div>
            `).join('')}
          </div>
          <div class="cards-grid-3">
            ${band.books.map((b) => `
              <div class="paper-card">
                <span class="card-tag">${b.tag}</span>
                <h3>${b.title}</h3>
                <p>${b.desc}</p>
              </div>
            `).join('')}
          </div>
        `;
      } else if (band.type === 'literature-card') {
        const w = band.work;
        bodyHTML = `
          <div class="paper-card">
            <span class="card-tag">${w.genre}</span>
            ${w.imgSrc ? `
              <figure style="margin:12px 0 18px;border:1px solid var(--paper-border-strong);border-radius:4px;overflow:hidden;background:var(--paper-alt);">
                <img src="${w.imgSrc}" alt="${band.title}" style="width:100%;max-height:300px;object-fit:cover;filter:sepia(14%) contrast(1.04);" loading="lazy" />
                <figcaption style="padding:8px 14px;font-size:0.8rem;color:var(--ink-muted);border-top:1px solid var(--paper-border);">${w.imgCaption || band.title}</figcaption>
              </figure>
            ` : ''}
            <p style="font-size:1rem;margin-bottom:16px;">${w.summary}</p>
            <div class="quote-list" style="margin-bottom:16px;">
              ${w.highlights.map((h) => `<div class="quote-item"><p>${h}</p></div>`).join('')}
            </div>
            <div class="highlight-pill"><strong>Điểm nhấn tư tưởng:</strong> <span>${w.quote}</span></div>
          </div>
        `;
      } else if (band.type === 'poem-study') {
        const p = band.poem;
        bodyHTML = `
          <div class="cards-grid-2">
            <div class="poem-box">
              <span class="card-tag">Thi phẩm Ngữ văn 12</span>
              <h4>${p.title}</h4>
              ${p.phienAm ? `
                <div class="han-nom-grid">
                  <div>
                    <h5>Phiên âm</h5>
                    <div style="white-space:pre-line;font-style:italic;">${p.phienAm}</div>
                  </div>
                  <div>
                    <h5>Dịch thơ</h5>
                    <div style="white-space:pre-line;">${p.text}</div>
                  </div>
                </div>
              ` : `<div class="poem-stanza">${p.text}</div>`}
              <p style="font-family:var(--font-sans);font-size:0.92rem;color:var(--ink-secondary);">${p.analysis}</p>
            </div>
            <div class="art-card" data-art-title="${p.title}" data-art-desc="${p.aiArtLabel}" ${p.imgSrc ? `data-art-img="${p.imgSrc}"` : `data-art-type="${p.title.includes('Mộ') ? 'ai-fire' : p.title.includes('Cảnh') ? 'ai-moon' : 'ai-window'}"`}>
              <div class="art-thumb" style="height:240px;padding:0;">
                ${p.imgSrc
                  ? `<img class="art-photo" src="${p.imgSrc}" alt="${p.aiArtLabel}" loading="lazy" />`
                  : getArtSVG(p.title.includes('Mộ') ? 'ai-fire' : p.title.includes('Cảnh') ? 'ai-moon' : 'ai-window')}
              </div>
              <div class="art-body">
                <h4>${p.aiArtLabel}</h4>
                <p>Nhấp để xem ảnh tư liệu cỡ lớn kèm phân tích.</p>
              </div>
            </div>
          </div>
        `;
      } else if (band.type === 'gallery') {
        bodyHTML = `
          <div class="gallery-grid">
            ${band.items.map((item) => `
              <div class="art-card" data-art-title="${item.title}" data-art-desc="${item.desc}" ${item.imgSrc ? `data-art-img="${item.imgSrc}"` : `data-art-type="${item.artType}"`}>
                <div class="art-thumb" ${item.imgSrc ? 'style="padding:0;"' : ''}>
                  ${item.imgSrc ? `<img class="art-photo" src="${item.imgSrc}" alt="${item.title}" loading="lazy" />` : getArtSVG(item.artType)}
                </div>
                <div class="art-body">
                  <span class="card-tag">${item.tag}</span>
                  <h4>${item.title}</h4>
                  <p>${item.desc}</p>
                </div>
              </div>
            `).join('')}
          </div>
          ${band.timeline ? `
            <div class="timeline-grid">
              ${band.timeline.map((t) => `
                <div class="timeline-step">
                  <div class="timeline-year">${t.year}</div>
                  <strong style="display:block;font-size:0.94rem;color:var(--bronze-deep);margin-bottom:4px;">${t.title}</strong>
                  <p style="font-size:0.84rem;color:var(--ink-muted);">${t.desc}</p>
                </div>
              `).join('')}
            </div>
          ` : ''}
        `;
      } else if (band.type === '3d-viewer') {
        pending3D = { prefix: viewerPrefix, defaultModel: band.defaultModel };
        bodyHTML = render3DViewerHTML(viewerPrefix, band.models, band.defaultModel);
      } else if (band.type === 'media') {
        const mediaCoverPool = [
          'assets/images/ben-nha-rong-dem.jpg',
          'assets/images/nha-hat-tphcm.jpg',
          'assets/images/buu-dien-sai-gon.jpg',
          'assets/images/landmark-81.jpg'
        ];
        bodyHTML = `
          <div class="cards-grid-3">
            ${band.items.map((m, idx) => `
              <div class="media-card">
                <div class="media-embed-placeholder">
                  <img class="media-cover-img" src="${m.imgSrc || mediaCoverPool[idx % mediaCoverPool.length]}" alt="${escapeHtml(m.title)}" loading="lazy" />
                  <button class="play-circle" data-media-idx="${idx}" data-band-id="${band.id}" aria-label="Phát ${escapeHtml(m.title)}">▶</button>
                  <strong style="font-size:0.86rem;">${m.sourceLabel} • ${m.duration}</strong>
                </div>
                <div class="media-body">
                  <span class="card-tag">${m.kind}</span>
                  <h4>${m.title}</h4>
                  <p>${m.desc}</p>
                  <button class="btn btn-outline-bronze" style="padding:7px 14px;font-size:0.82rem;" data-media-idx="${idx}" data-band-id="${band.id}">
                    Nghe / Xem nội dung
                  </button>
                </div>
              </div>
            `).join('')}
          </div>
        `;
      } else if (band.type === 'creative') {
        bodyHTML = `
          <div class="cards-grid-2">
            ${band.items.map((c) => `
              <div class="poem-box">
                <span class="card-tag">${c.tag}</span>
                <h4>${c.title}</h4>
                <div class="poem-stanza" style="margin-bottom:0;">${c.body}</div>
              </div>
            `).join('')}
          </div>
        `;
      } else if (band.type === 'collection') {
        bodyHTML = `
          <div class="cards-grid-3">
            ${band.items.map((c) => `
              <div class="paper-card">
                <span class="card-tag">${c.tag}</span>
                <h3>${c.title}</h3>
                <p>${c.desc}</p>
              </div>
            `).join('')}
          </div>
        `;
      }

      return `
        <section class="band-section ${altClass}" id="${band.id}">
          <div class="container">
            <div class="band-header">
              <div class="band-title-wrap">
                <span class="band-badge">${band.num}</span>
                <div>
                  <h2 class="band-title">${band.title}</h2>
                  <p class="band-subtitle">${band.subtitle}</p>
                </div>
              </div>
            </div>
            ${bodyHTML}
          </div>
        </section>
      `;
    }).join('');

    appMain.innerHTML = `
      <section class="page-hero-strip">
        ${data.heroBg ? `<img class="page-hero-bg" src="${data.heroBg}" alt="${escapeHtml(data.title)}" />` : ''}
        <div class="container">
          <div class="breadcrumb">Trang chủ / ${data.title}</div>
          <h1>${data.title}</h1>
          <p>${data.subtitle}</p>
        </div>
      </section>

      <div class="band-nav-bar">
        <div class="container">
          <div class="band-nav-list">
            ${data.bands.map((b) => `
              <button class="band-chip" data-scroll-to="${b.id}">${b.num}: ${b.title}</button>
            `).join('')}
          </div>
        </div>
      </div>

      ${bandsHTML}
    `;

    // Wire band jumper chips
    appMain.querySelectorAll('[data-scroll-to]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.getAttribute('data-scroll-to'));
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    // Wire Ebook button
    const ebookBtn = document.getElementById('open-ebook-btn');
    if (ebookBtn) ebookBtn.addEventListener('click', openEbookModal);

    // Wire Art Lightbox
    appMain.querySelectorAll('.art-card').forEach((card) => {
      card.addEventListener('click', () => {
        const title = card.getAttribute('data-art-title');
        const desc = card.getAttribute('data-art-desc');
        const img = card.getAttribute('data-art-img');
        const type = card.getAttribute('data-art-type');
        openModal(`
          <span class="card-tag">Tư liệu triển lãm CHẠM</span>
          <h2 style="font-family:var(--font-serif);color:var(--crimson);margin-bottom:14px;">${title}</h2>
          <div style="border-radius:4px;overflow:hidden;margin-bottom:16px;background:var(--paper-alt);border:1px solid var(--paper-border-strong);${img ? '' : 'padding:16px;'}">
            ${img ? `<img src="${img}" alt="${title}" style="width:100%;max-height:460px;object-fit:contain;display:block;margin:0 auto;" />` : getArtSVG(type)}
          </div>
          <p style="color:var(--ink-secondary);">${desc}</p>
        `);
      });
    });

    // Wire Media Player Modal
    appMain.querySelectorAll('[data-media-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bandId = btn.getAttribute('data-band-id');
        const idx = Number(btn.getAttribute('data-media-idx'));
        const band = data.bands.find((b) => b.id === bandId);
        const item = band?.items[idx];
        if (!item) return;
        openModal(`
          <span class="card-tag">${item.kind} • ${item.duration}</span>
          <h2 style="font-family:var(--font-serif);color:var(--crimson);margin-bottom:10px;">${item.title}</h2>
          <p style="margin-bottom:16px;color:var(--ink-secondary);">${item.desc}</p>
          <div style="background:#241810;color:#f7ead0;border:1px solid var(--bronze);border-radius:6px;padding:24px;text-align:center;margin-bottom:16px;">
            <p style="font-size:0.9rem;opacity:0.92;margin-bottom:14px;">Phát trực tiếp qua kênh chính thức của dự án CHẠM (${item.sourceLabel}).</p>
            <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
              <a href="https://www.youtube.com/@chamtphcm" target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="padding:8px 16px;font-size:0.84rem;">Xem trên YouTube @chamtphcm</a>
              <a href="https://open.spotify.com/user/31vufpgwfbngmwrcby7n62zthgkq" target="_blank" rel="noopener noreferrer" class="btn btn-outline-light" style="padding:8px 16px;font-size:0.84rem;">Nghe trên Spotify</a>
            </div>
          </div>
          <div class="quote-item">
            <strong>Lời dẫn / Tóm tắt nội dung:</strong>
            <p style="margin-top:6px;">${item.transcript}</p>
          </div>
        `);
      });
    });

    // Mount 3D if present in this section
    if (pending3D) {
      wire3DViewer(pending3D.prefix, pending3D.defaultModel);
    }
  }

  /* ========================================================================
     5. RENDER BẢN ĐỒ ĐIỂM CHẠM THÀNH PHỐ BÁC
     ======================================================================== */
  function renderMapPage() {
    appMain.innerHTML = `
      <section class="page-hero-strip">
        <img class="page-hero-bg" src="assets/images/ben-thanh.jpg" alt="Bản đồ Điểm chạm TP.HCM" />
        <div class="container">
          <div class="breadcrumb">Trang chủ / Điểm chạm Thành phố Bác</div>
          <h1>Bản đồ Điểm chạm Thành phố Bác</h1>
          <p>Khám phá tri thức lịch sử, văn hóa và Không gian văn hóa Hồ Chí Minh tại 5 địa bàn tiêu biểu: Xóm Chiếu, Tân Bình, Sài Gòn, Bến Thành và Củ Chi.</p>
        </div>
      </section>

      <section class="band-section">
        <div class="container" id="hcmc-map-mount"></div>
      </section>

      <section class="band-section band-alt" id="map-3d-preview-wrap">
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

    window.CHAM_MAP.renderMapSection('hcmc-map-mount');
    window.__map3DController = wire3DViewer('map', 'nharong');
  }

  /* ========================================================================
     6. RENDER KẾT NỐI VÀ GỬI BÀI (5 DẢI + QUIZ + FORM)
     ======================================================================== */
  function renderConnectPage() {
    const storedReflections = storageGet('cham_reflections', null) || window.CHAM_DATA.initialReflections;
    const storedSubmissions = storageGet('cham_submissions', []);

    appMain.innerHTML = `
      <section class="page-hero-strip">
        <img class="page-hero-bg" src="assets/images/buu-dien-sai-gon.jpg" alt="Kết nối & Gửi bài" />
        <div class="container">
          <div class="breadcrumb">Trang chủ / Kết nối & Gửi bài</div>
          <h1>Kết nối & Gửi bài</h1>
          <p>Nơi giao lưu cảm nhận, thử sức trò chơi trí tuệ và gửi tác phẩm sáng tạo của học sinh THPT Thành phố Hồ Chí Minh.</p>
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
          <div class="paper-card" style="margin-bottom:22px;">
            <p>Mỗi bài viết, bức tranh, bản thu âm hay mô hình 3D bạn gửi về đều góp phần làm phong phú thêm Không gian văn hóa Hồ Chí Minh của tuổi trẻ Thành phố Bác. Hãy chia sẻ cảm nghĩ, tham gia thử thách trí tuệ và để lại dấu ấn sáng tạo của riêng bạn!</p>
          </div>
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
          <div class="cards-grid-3" id="reflections-grid">
            ${storedReflections.map((r) => `
              <div class="paper-card">
                <span class="card-tag">${escapeHtml(r.date)}</span>
                <p style="margin-bottom:12px;font-style:italic;">“${escapeHtml(r.text)}”</p>
                <strong style="font-size:0.86rem;color:var(--crimson);">— ${escapeHtml(r.author)}</strong>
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
                <p class="band-subtitle">Trả lời 5 câu hỏi trắc nghiệm để nhận huy hiệu Công dân số CHẠM</p>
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
                <h2 class="band-title">Gửi bài sáng tác & Chia sẻ cảm nhận</h2>
                <p class="band-subtitle">Đóng góp thơ, văn, tranh vẽ, podcast hoặc cảm nhận cho Không gian CHẠM</p>
              </div>
            </div>
          </div>

          <div class="cards-grid-2">
            <form class="paper-card form-grid" id="submit-work-form">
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
              <button type="submit" class="btn btn-bronze">Gửi bài về Không gian CHẠM →</button>
              <div id="sub-feedback" style="font-size:0.9rem;color:#2d7a47;font-weight:600;"></div>
            </form>

            <div class="paper-card">
              <span class="card-tag">Danh sách bài mới gửi</span>
              <h3>Tác phẩm vừa tiếp nhận</h3>
              <div id="submitted-list" class="quote-list" style="margin-top:12px;">
                ${storedSubmissions.length === 0
                  ? '<p style="color:var(--ink-muted);">Chưa có bài mới trong phiên này. Hãy là người đầu tiên gửi bài!</p>'
                  : storedSubmissions.map((s) => `
                    <div class="quote-item">
                      <strong style="color:var(--crimson);">${escapeHtml(s.title)}</strong> <span class="card-tag">${escapeHtml(s.type)}</span>
                      <p style="font-size:0.88rem;margin:4px 0;">${escapeHtml(s.content)}</p>
                      <cite>— ${escapeHtml(s.name)}</cite>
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
          <div class="cards-grid-3">
            <div class="paper-card">
              <span class="card-tag">Bước 1 • Ý tưởng</span>
              <h3>Khởi xướng từ THPT Nguyễn Chí Thanh</h3>
              <p>Nhóm học sinh nòng cốt lên ý tưởng kết hợp bản sắc giấy gió – vàng đồng với công nghệ Web 3D và AI để làm mới cách tiếp cận văn hóa Hồ Chí Minh.</p>
            </div>
            <div class="paper-card">
              <span class="card-tag">Bước 2 • Sáng tạo nội dung</span>
              <h3>Biên soạn học liệu & Sáng tác</h3>
              <p>Thu âm podcast, vẽ tranh truyền thống, dựng mô hình 3D Bến Nhà Rồng – Lăng Bác – Chợ Bến Thành và số hóa 5 tác phẩm Ngữ văn 12.</p>
            </div>
            <div class="paper-card">
              <span class="card-tag">Bước 3 • Lan tỏa</span>
              <h3>Kết nối học sinh TP.HCM</h3>
              <p>Mở rộng bản đồ 5 điểm chạm tại Xóm Chiếu, Tân Bình, Sài Gòn, Bến Thành, Củ Chi để học sinh toàn Thành phố cùng trải nghiệm và đóng góp.</p>
            </div>
          </div>
        </div>
      </section>
    `;

    mountQuiz();

    const form = document.getElementById('submit-work-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('sub-name').value.trim();
      const type = document.getElementById('sub-type').value;
      const title = document.getElementById('sub-title').value.trim();
      const content = document.getElementById('sub-content').value.trim();

      const item = { name, type, title, content };
      const list = storageGet('cham_submissions', []);
      list.unshift(item);
      storageSet('cham_submissions', list);

      if (type === 'Cảm nhận / Chia sẻ') {
        const refs = storageGet('cham_reflections', null) || [...window.CHAM_DATA.initialReflections];
        refs.unshift({ author: name, date: 'Vừa xong', text: `${title}: ${content}` });
        storageSet('cham_reflections', refs);
      }

      document.getElementById('sub-feedback').textContent = '✓ Đã tiếp nhận bài gửi của bạn! Cảm ơn bạn đã đóng góp cho CHẠM.';
      showToast('Đã tiếp nhận bài gửi của bạn');
      form.reset();
      setTimeout(() => renderConnectPage(), 900);
    });
  }

  function mountQuiz() {
    const mount = document.getElementById('quiz-mount');
    if (!mount) return;
    const qs = window.CHAM_DATA.quizQuestions;
    let idx = 0;
    let score = 0;
    let answered = false;

    function renderQ() {
      if (idx >= qs.length) {
        mount.innerHTML = `
          <div style="text-align:center;padding:22px 0;">
            <span class="card-tag">Kết quả thử thách</span>
            <h3 style="font-family:var(--font-serif);font-size:1.55rem;color:var(--crimson);margin:8px 0;">
              Hoàn thành thử thách trí tuệ
            </h3>
            <p style="font-size:1.05rem;margin-bottom:18px;">
              Bạn trả lời đúng <strong>${score} / ${qs.length}</strong> câu hỏi về Chủ tịch Hồ Chí Minh và Văn hóa TP.HCM.
            </p>
            <button class="btn btn-bronze" id="quiz-restart">Chơi lại từ đầu</button>
          </div>
        `;
        document.getElementById('quiz-restart').addEventListener('click', () => {
          idx = 0; score = 0; answered = false; renderQ();
        });
        return;
      }

      const q = qs[idx];
      mount.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <span class="card-tag" style="margin:0;">Câu hỏi ${idx + 1} / ${qs.length}</span>
          <span style="font-size:0.88rem;font-weight:600;color:var(--bronze-dark);">Điểm: ${score}</span>
        </div>
        <h3 style="font-family:var(--font-serif);font-size:1.2rem;color:var(--ink-primary);">${q.q}</h3>
        <div class="quiz-options">
          ${q.options.map((opt, i) => `
            <button class="quiz-opt-btn" data-opt="${i}">${String.fromCharCode(65 + i)}. ${opt}</button>
          `).join('')}
        </div>
        <div id="quiz-explain" style="display:none;padding:12px 16px;border-radius:8px;background:var(--paper-alt);margin-bottom:14px;font-size:0.9rem;"></div>
        <button class="btn btn-bronze" id="quiz-next" style="display:none;">Câu tiếp theo →</button>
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
            optBtns[q.answer].classList.add('correct');
          }
          optBtns.forEach((b) => (b.disabled = true));
          explainEl.style.display = 'block';
          explainEl.innerHTML = `<strong>Giải thích:</strong> ${q.explain}`;
          nextBtn.style.display = 'inline-flex';
        });
      });

      nextBtn.addEventListener('click', () => {
        idx++;
        answered = false;
        renderQ();
      });
    }

    renderQ();
  }

  /* ========================================================================
     7. ROUTING
     ======================================================================== */
  function route() {
    const hash = (window.location.hash || '#home').replace('#', '');
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${hash}`);
    });
    navMenu.classList.remove('open');

    cleanupActive3D();
    stopHeroSlideshow();
    stopSpeech();

    try {
      window.scrollTo({ top: 0, behavior: 'instant' });
    } catch (_) {
      window.scrollTo(0, 0);
    }

    appMain.classList.remove('page-enter');
    void appMain.offsetWidth;
    appMain.classList.add('page-enter');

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

  /* ========================================================================
     8. EXTENSIONS: TOAST, SPEECH READER, BOOKMARKS, COPY QUOTE,
        SCROLL PROGRESS, BAND SPY, FONT SCALER, NIGHT MODE & SEARCH (Ctrl+K)
     ======================================================================== */
  let toastTimer = null;
  function showToast(message) {
    const el = document.getElementById('toast-msg');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  /* Vietnamese Speech Synthesis reader */
  let activeSpeakBtn = null;
  function stopSpeech() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (activeSpeakBtn) {
      activeSpeakBtn.classList.remove('active');
      activeSpeakBtn.textContent = 'Nghe đọc';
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
    btn.textContent = 'Dừng đọc';
    window.speechSynthesis.speak(utter);
  }

  /* Bookmarks ("Góc lưu trữ của tôi") */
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
        btn.textContent = 'Lưu';
      }
      showToast('Đã bỏ khỏi Góc lưu trữ');
    } else {
      list.unshift(entry);
      storageSet('cham_bookmarks', list);
      if (btn) {
        btn.classList.add('active');
        btn.textContent = 'Đã lưu';
      }
      showToast('Đã lưu vào Góc lưu trữ');
    }
    updateBookmarkBadge();
  }

  function openBookmarksModal() {
    const list = getBookmarks();
    if (!list.length) {
      openModal(`
        <span class="card-tag">Góc lưu trữ của tôi</span>
        <h2 style="font-family:var(--font-display);font-size:1.8rem;color:var(--crimson);margin-bottom:10px;">Chưa có mục nào được lưu</h2>
        <p style="color:var(--ink-muted);">Nhấn nút <strong>Lưu</strong> ở bất kỳ lời dạy của Bác hoặc bài thơ Ngữ văn 12 nào để lưu lại xem khi ôn tập.</p>
      `);
      return;
    }
    openModal(`
      <span class="card-tag">Góc lưu trữ của tôi (${list.length})</span>
      <h2 style="font-family:var(--font-display);font-size:1.8rem;color:var(--crimson);margin-bottom:16px;">Lời dạy &amp; Thi phẩm đã lưu</h2>
      <div class="quote-list" id="bookmarks-modal-list">
        ${list.map((b, i) => `
          <div class="bookmark-list-item">
            <div>
              <span class="card-tag" style="margin-bottom:4px;">${escapeHtml(b.kind)}</span>
              <p style="font-family:var(--font-display);font-size:1.08rem;line-height:1.55;margin-bottom:4px;">${escapeHtml(b.text)}</p>
              <cite style="font-size:0.8rem;color:var(--bronze-dark);">${escapeHtml(b.source)}</cite>
            </div>
            <button type="button" class="mini-action-btn" data-bm-rm="${i}">Xóa</button>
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

  const openBookmarksBtn = document.getElementById('open-bookmarks-btn');
  if (openBookmarksBtn) openBookmarksBtn.addEventListener('click', openBookmarksModal);
  updateBookmarkBadge();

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

  function initCopyQuoteButtons() {
    const saved = getBookmarks();

    // Quotes: Nghe đọc + Lưu + Sao chép
    appMain.querySelectorAll('.quote-item').forEach((item) => {
      const bq = item.querySelector('blockquote');
      if (!bq || item.querySelector('.quote-actions')) return;
      const cite = item.querySelector('cite');
      const text = bq.textContent.trim();
      const source = cite ? cite.textContent.trim() : 'Trích dẫn CHẠM';
      const id = `q:${text.slice(0, 48)}`;
      const isSaved = saved.some((b) => b.id === id);

      const bar = document.createElement('div');
      bar.className = 'quote-actions';

      const speakBtn = document.createElement('button');
      speakBtn.type = 'button';
      speakBtn.className = 'mini-action-btn';
      speakBtn.textContent = 'Nghe đọc';
      speakBtn.addEventListener('click', () => toggleSpeak(`${text} ${source}`, speakBtn));

      const bmBtn = document.createElement('button');
      bmBtn.type = 'button';
      bmBtn.className = `mini-action-btn ${isSaved ? 'active' : ''}`;
      bmBtn.textContent = isSaved ? 'Đã lưu' : 'Lưu';
      bmBtn.addEventListener('click', () => toggleBookmark({ id, kind: 'Lời dạy / Trích dẫn', text, source }, bmBtn));

      const cpBtn = document.createElement('button');
      cpBtn.type = 'button';
      cpBtn.className = 'mini-action-btn';
      cpBtn.textContent = 'Sao chép';
      cpBtn.addEventListener('click', () => copyText(`${text}\n${source}`, 'Đã sao chép trích dẫn'));

      bar.append(speakBtn, bmBtn, cpBtn);
      item.appendChild(bar);
    });

    // Poems: Nghe đọc + Lưu + Sao chép
    appMain.querySelectorAll('.poem-box').forEach((box) => {
      if (box.querySelector('.poem-actions')) return;
      const titleEl = box.querySelector('h4');
      const title = titleEl ? titleEl.textContent.trim() : 'Thi phẩm';
      const stanzaEl = box.querySelector('.poem-stanza') || box.querySelector('.han-nom-grid');
      const text = stanzaEl ? stanzaEl.textContent.replace(/\s+/g, ' ').trim() : box.textContent.trim();
      const id = `p:${title}`;
      const isSaved = saved.some((b) => b.id === id);

      const bar = document.createElement('div');
      bar.className = 'poem-actions';

      const speakBtn = document.createElement('button');
      speakBtn.type = 'button';
      speakBtn.className = 'mini-action-btn';
      speakBtn.textContent = 'Nghe đọc';
      speakBtn.addEventListener('click', () => toggleSpeak(`${title}. ${text}`, speakBtn));

      const bmBtn = document.createElement('button');
      bmBtn.type = 'button';
      bmBtn.className = `mini-action-btn ${isSaved ? 'active' : ''}`;
      bmBtn.textContent = isSaved ? 'Đã lưu' : 'Lưu';
      bmBtn.addEventListener('click', () => toggleBookmark({ id, kind: 'Thi phẩm', text: text.slice(0, 180), source: title }, bmBtn));

      const cpBtn = document.createElement('button');
      cpBtn.type = 'button';
      cpBtn.className = 'mini-action-btn';
      cpBtn.textContent = 'Sao chép';
      cpBtn.addEventListener('click', () => copyText(`${title}\n${text}`, 'Đã sao chép bài thơ'));

      bar.append(speakBtn, bmBtn, cpBtn);
      box.appendChild(bar);
    });
  }

  let bandSpyObserver = null;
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
              if (active) c.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
            });
          }
        });
      },
      { rootMargin: '-120px 0px -55% 0px', threshold: 0 }
    );
    sections.forEach((sec) => bandSpyObserver.observe(sec));
  }

  // Scroll progress bar + Header shadow + Back-to-top visibility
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
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Font size controls & Night reading mode
  let fontScale = parseFloat(storageGetRaw('cham_font_scale', '1'));
  if (Number.isNaN(fontScale) || fontScale < 0.88 || fontScale > 1.2) fontScale = 1;
  document.documentElement.style.setProperty('--font-scale', String(fontScale));

  const applyFontScale = (next) => {
    fontScale = Math.round(Math.min(1.2, Math.max(0.88, next)) * 100) / 100;
    document.documentElement.style.setProperty('--font-scale', String(fontScale));
    storageSet('cham_font_scale', String(fontScale));
    showToast(`Cỡ chữ: ${Math.round(fontScale * 100)}%`);
  };

  const fontDecBtn = document.getElementById('font-dec-btn');
  const fontIncBtn = document.getElementById('font-inc-btn');
  if (fontDecBtn) fontDecBtn.addEventListener('click', () => applyFontScale(fontScale - 0.06));
  if (fontIncBtn) fontIncBtn.addEventListener('click', () => applyFontScale(fontScale + 0.06));

  const themeToggleBtn = document.getElementById('theme-toggle-btn');
  if (storageGetRaw('cham_night_mode', '0') === '1') {
    document.body.classList.add('night-mode');
  }
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const isNight = document.body.classList.toggle('night-mode');
      storageSet('cham_night_mode', isNight ? '1' : '0');
      showToast(isNight ? 'Đã bật chế độ đọc đêm' : 'Đã về nền giấy gió');
    });
  }

  // Quick Search Index & Overlay (Ctrl+K)
  function buildSearchIndex() {
    const items = [];
    const data = window.CHAM_DATA || {};
    const sectionMap = [
      { key: 'loiBac', hash: 'loi-bac', label: 'Lời Bác sáng đời ta' },
      { key: 'hocThoVan', hash: 'hoc-tho-van', label: 'Học thơ văn Bác Hồ' },
      { key: 'tuHaoTphcm', hash: 'tu-hao-tphcm', label: 'Tự hào TP mang tên Bác' },
      { key: 'khongGianTruongEm', hash: 'khong-gian-truong-em', label: 'Không gian trường em' }
    ];

    sectionMap.forEach(({ key, hash, label }) => {
      const sec = data[key];
      if (!sec || !sec.bands) return;
      sec.bands.forEach((b) => {
        items.push({
          hash,
          bandId: b.id,
          meta: `${label} • ${b.num}`,
          title: b.title,
          snippet: b.subtitle || ''
        });
        if (b.quotes) {
          b.quotes.forEach((q) =>
            items.push({ hash, bandId: b.id, meta: `${label} • Trích dẫn`, title: q.source, snippet: q.text })
          );
        }
        if (b.books) {
          b.books.forEach((bk) =>
            items.push({ hash, bandId: b.id, meta: `${label} • ${bk.tag}`, title: bk.title, snippet: bk.desc })
          );
        }
        if (b.poem) {
          items.push({ hash, bandId: b.id, meta: `${label} • Thi phẩm`, title: b.poem.title, snippet: b.poem.analysis });
        }
        if (b.items) {
          b.items.forEach((it) =>
            items.push({ hash, bandId: b.id, meta: `${label} • ${it.tag || it.kind || ''}`, title: it.title, snippet: it.desc || it.body || '' })
          );
        }
      });
    });

    (data.touchpoints || []).forEach((tp) => {
      items.push({
        hash: 'ban-do-diem-cham',
        bandId: null,
        meta: 'Bản đồ điểm chạm',
        title: `${tp.name} – ${tp.district}`,
        snippet: tp.summary
      });
    });

    items.push({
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
  const closeSearchBtn = document.getElementById('close-search-btn');
  let searchIndex = null;

  let selectedSearchIdx = -1;

  function updateSearchSelection() {
    if (!searchResults) return;
    const btns = searchResults.querySelectorAll('.search-result-item');
    btns.forEach((b, i) => {
      const active = i === selectedSearchIdx;
      b.classList.toggle('is-selected', active);
      if (active) b.scrollIntoView({ block: 'nearest' });
    });
  }

  function renderSearchResults(query) {
    if (!searchResults) return;
    if (!searchIndex) searchIndex = buildSearchIndex();
    selectedSearchIdx = -1;
    const q = query.trim().toLowerCase();
    const matches = q
      ? searchIndex.filter(
          (it) =>
            it.title.toLowerCase().includes(q) ||
            it.snippet.toLowerCase().includes(q) ||
            it.meta.toLowerCase().includes(q)
        )
      : searchIndex.slice(0, 8);

    if (!matches.length) {
      searchResults.innerHTML = `<div class="search-empty">Không tìm thấy nội dung phù hợp với “${escapeHtml(query)}”.</div>`;
      return;
    }

    searchResults.innerHTML = matches
      .slice(0, 12)
      .map(
        (m, i) => `
      <button type="button" class="search-result-item" data-s-idx="${i}">
        <span class="search-result-meta">${escapeHtml(m.meta)}</span>
        <span class="search-result-title">${escapeHtml(m.title)}</span>
        <span class="search-result-snippet">${escapeHtml((m.snippet || '').slice(0, 110))}${(m.snippet || '').length > 110 ? '…' : ''}</span>
      </button>`
      )
      .join('');

    searchResults.querySelectorAll('.search-result-item').forEach((btn, i) => {
      btn.addEventListener('click', () => {
        const picked = matches[i];
        closeSearch();
        window.location.hash = `#${picked.hash}`;
        if (picked.bandId) {
          setTimeout(() => {
            const target = document.getElementById(picked.bandId);
            if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 120);
        }
      });
    });
  }

  function openSearch() {
    if (!searchOverlay) return;
    searchOverlay.classList.add('open');
    renderSearchResults(searchInput ? searchInput.value : '');
    setTimeout(() => searchInput && searchInput.focus(), 40);
  }

  function closeSearch() {
    if (!searchOverlay) return;
    searchOverlay.classList.remove('open');
  }

  if (openSearchBtn) openSearchBtn.addEventListener('click', openSearch);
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

  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSearch();
    } else if (e.key === 'Escape') {
      closeSearch();
      closeModal();
    }
  });

  function initScrollReveal() {
    const targets = appMain.querySelectorAll(
      '.explore-card, .intro-scroll-box, .paper-card, .art-card, .media-card, .channel-card, .timeline-step, .quote-item, .poem-box'
    );
    if (!('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
    );

    targets.forEach((el, idx) => {
      el.classList.add('reveal');
      el.style.transitionDelay = `${(idx % 4) * 55}ms`;
      observer.observe(el);
    });
  }

  mobileMenuBtn.addEventListener('click', () => {
    navMenu.classList.toggle('open');
  });

  window.addEventListener('hashchange', route);
  window.addEventListener('DOMContentLoaded', route);
})();
