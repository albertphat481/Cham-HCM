/* ==========================================================================
   CHẠM - Bản đồ Điểm chạm Thành phố Bác (Interactive SVG Map)
   ========================================================================== */

window.CHAM_MAP = (function () {
  function renderMapSection(mountId) {
    const root = document.getElementById(mountId);
    if (!root) return;

    const points = window.CHAM_DATA.touchpoints;
    let activeId = points[0].id;

    function getActive() {
      return points.find((p) => p.id === activeId) || points[0];
    }

    function render() {
      const active = getActive();

      root.innerHTML = `
        <div class="map-layout">
          <div class="map-board">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
              <span class="card-tag" style="margin:0;">Bản đồ tương tác TP. Hồ Chí Minh</span>
              <span style="font-size:0.82rem;color:var(--ink-muted);">Nhấp vào từng điểm chạm để khám phá tri thức</span>
            </div>
            <div class="map-svg-wrap">
              <svg viewBox="0 0 540 440" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bản đồ điểm chạm Thành phố Hồ Chí Minh">
                <defs>
                  <linearGradient id="paperMapGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#f9f0dc"/>
                    <stop offset="100%" stop-color="#ead7b0"/>
                  </linearGradient>
                  <linearGradient id="riverGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#7ec4cf"/>
                    <stop offset="100%" stop-color="#3b8ea5"/>
                  </linearGradient>
                </defs>

                <!-- Background -->
                <rect width="540" height="440" fill="url(#paperMapGrad)"/>

                <!-- Stylized HCMC Silhouette -->
                <path d="M90,75 C140,45 215,58 245,105 C280,158 345,165 395,215 C430,250 422,315 390,360 C360,402 290,415 245,375 C215,348 228,312 195,275 C160,235 120,210 98,165 C80,130 68,90 90,75 Z"
                      fill="#fffaf0" stroke="#c8963e" stroke-width="2.5" opacity="0.92"/>

                <!-- Saigon River -->
                <path d="M105,68 C165,115 215,148 258,190 C295,225 342,248 362,295 C382,340 405,382 435,418"
                      fill="none" stroke="url(#riverGrad)" stroke-width="11" stroke-linecap="round" opacity="0.65"/>
                <text x="368" y="388" font-size="11" fill="#2c6e80" font-style="italic" font-weight="600">Sông Sài Gòn</text>

                <!-- Connecting network lines between touchpoints -->
                <polyline points="${points.map((p) => `${p.coords.x},${p.coords.y}`).join(' ')}"
                          fill="none" stroke="#c8963e" stroke-width="1.6" stroke-dasharray="5 5" opacity="0.65"/>

                <!-- Compass Rose -->
                <g transform="translate(475, 55)">
                  <circle cx="0" cy="0" r="22" fill="#fffdf8" stroke="#c8963e" stroke-width="1.2"/>
                  <polygon points="0,-16 4,-2 0,2 -4,-2" fill="#8c1d18"/>
                  <polygon points="0,16 4,2 0,-2 -4,2" fill="#c8963e"/>
                  <text x="-4" y="-25" font-size="10" font-weight="700" fill="#5e3d0c">B</text>
                </g>

                <!-- Touchpoint Pins -->
                ${points.map((p) => {
                  const isActive = p.id === activeId;
                  const pillW = Math.max(72, p.name.length * 8.6 + 22);
                  return `
                    <g class="map-pin ${isActive ? 'active' : ''}" data-tp-id="${p.id}" role="button" tabindex="0" aria-label="Điểm chạm ${p.name}" transform="translate(${p.coords.x}, ${p.coords.y})">
                      <circle class="pin-ring" cx="0" cy="0" r="${isActive ? 16 : 12}" fill="none" stroke="${isActive ? '#0b8ea8' : '#a8792a'}" stroke-width="2.2" opacity="${isActive ? 0.9 : 0.45}"/>
                      <circle class="pin-core" cx="0" cy="0" r="9" fill="${isActive ? '#821b17' : '#a8792a'}" stroke="#fbf5e6" stroke-width="2.2"/>
                      <rect x="13" y="-12" width="${pillW}" height="24" rx="4" fill="${isActive ? '#4a3008' : '#fcf8ee'}" stroke="#a8792a" stroke-width="1.2"/>
                      <text x="23" y="4" font-size="11.5" font-weight="700" fill="${isActive ? '#f9ebc7' : '#46372e'}">${p.name}</text>
                    </g>
                  `;
                }).join('')}
              </svg>
            </div>
          </div>

          <div class="touchpoint-detail-card">
            <div class="touchpoint-pills">
              ${points.map((p, idx) => `
                <button class="tp-pill ${p.id === activeId ? 'active' : ''}" data-tp-id="${p.id}">
                  0${idx + 1}. ${p.name}
                </button>
              `).join('')}
            </div>

            <span class="card-tag">${active.badge}</span>
            <h3 style="font-family:var(--font-serif);font-size:1.65rem;color:var(--crimson);margin-bottom:4px;">
              Phường / Địa bàn ${active.name}
            </h3>
            <p style="font-size:0.86rem;color:var(--bronze-dark);font-weight:600;margin-bottom:14px;">
              ${active.district}
            </p>
            ${active.imgSrc ? `
              <div class="tp-photo-banner">
                <img src="${active.imgSrc}" alt="${active.name}" loading="lazy" />
              </div>
            ` : ''}
            <p style="margin-bottom:18px;color:var(--ink-secondary);">${active.summary}</p>

            <div class="quote-list" style="margin-bottom:20px;">
              ${active.knowledge.map((item) => `
                <div class="quote-item" style="padding:12px 16px;">
                  <p style="font-size:0.9rem;color:var(--ink-primary);">${item}</p>
                </div>
              `).join('')}
            </div>

            <button class="btn btn-bronze" id="map-open-3d-btn" data-model="${active.modelKey}">
              Xem mô hình 3D gắn với ${active.name} →
            </button>
          </div>
        </div>
      `;

      root.querySelectorAll('[data-tp-id]').forEach((el) => {
        const activate = () => {
          activeId = el.getAttribute('data-tp-id');
          render();
        };
        el.addEventListener('click', activate);
        if (el.tagName.toLowerCase() === 'g') {
          el.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              activate();
            }
          });
        }
      });

      const btn3d = root.querySelector('#map-open-3d-btn');
      if (btn3d) {
        btn3d.addEventListener('click', () => {
          const model = btn3d.getAttribute('data-model');
          const viewerEl = document.getElementById('map-3d-preview-wrap');
          if (viewerEl) {
            viewerEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            if (window.__map3DController) {
              window.__map3DController.switchModel(model);
              document.querySelectorAll('#map-3d-tabs .viewer-tab-btn').forEach((b) => {
                b.classList.toggle('active', b.getAttribute('data-model') === model);
              });
              const meta = window.CHAM_3D.MODEL_META[model];
              const infoEl = document.getElementById('map-3d-info-text');
              if (meta && infoEl) infoEl.textContent = `${meta.name} — ${meta.desc}`;
            }
          }
        });
      }
    }

    render();
  }

  return { renderMapSection };
})();
