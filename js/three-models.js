/* ==========================================================================
   CHẠM - Interactive 3D WebGL Models (Three.js)
   Models: Bến Nhà Rồng (nharong), Lăng Bác (langbac), Chợ Bến Thành (benthanh)
   ========================================================================== */

window.CHAM_3D = (function () {
  const MODEL_META = {
    nharong: {
      name: 'Bến Nhà Rồng (1863)',
      desc: 'Kiến trúc giao thoa Á – Âu soi bóng bên sông Sài Gòn, nổi bật với hàng hiên vòm, mái ngói đỏ hai tầng và cặp rồng vàng chầu nguyệt trên nóc.'
    },
    langbac: {
      name: 'Lăng Chủ tịch Hồ Chí Minh',
      desc: 'Công trình tưởng niệm trang nghiêm giữa Quảng trường Ba Đình, dựng bằng đá granite và cẩm thạch vững chãi với hàng cột đối xứng và dòng chữ dát đồng vàng.'
    },
    benthanh: {
      name: 'Chợ Bến Thành & Vòng tròn di sản',
      desc: 'Ngôi chợ bốn cánh lợp ngói đất nung với tháp đồng hồ cửa Nam biểu tượng, đặt trên nền quảng trường đồng vàng kết nối nhịp sống văn hóa hôm nay.'
    }
  };

  const DEFAULT_ROT_Y = 0.42;
  const DEFAULT_ROT_X = 0.1;
  const MIN_ROT_X = -0.32;
  const MAX_ROT_X = 0.68;
  const MIN_ZOOM = 0.68;
  const MAX_ZOOM = 1.55;
  const BASE_CAM = { x: 6.4, y: 4.2, z: 7.4 };
  const LOOK_AT_Y = 1.15;

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getFallbackSVG() {
    return `<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="margin-bottom:10px;opacity:0.9;"><path d="M3 21h18"/><path d="M5 21V9"/><path d="M9 21V9"/><path d="M15 21V9"/><path d="M19 21V9"/><path d="M2 9l10-6 10 6"/><path d="M4 9h16"/></svg>`;
  }

  function isTouchFirstDevice() {
    const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    return Boolean(coarse || window.innerWidth < 768);
  }

  function prefersReducedMotion() {
    return Boolean(
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function disposeGroup(group) {
    if (!group) return;
    const geometries = new Set();
    const materials = new Set();
    group.traverse((obj) => {
      if (obj.geometry) geometries.add(obj.geometry);
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach((m) => materials.add(m));
        else materials.add(obj.material);
      }
    });
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
  }

  /* ------------------------------------------------------------------------
     Bến Nhà Rồng (1863) — 2-story colonial-Asian house with double-eaved
     terracotta roof, arched veranda colonnade, gold twin dragons & pier
     ------------------------------------------------------------------------ */
  function createBenNhaRong(THREE) {
    const group = new THREE.Group();

    const matWater = new THREE.MeshStandardMaterial({
      color: 0x6c93a0,
      roughness: 0.28,
      metalness: 0.22
    });
    const matWaterRim = new THREE.MeshStandardMaterial({
      color: 0x8cb3bf,
      roughness: 0.4,
      metalness: 0.1
    });
    const matPier = new THREE.MeshStandardMaterial({ color: 0xb9a88e, roughness: 0.86 });
    const matStoneDark = new THREE.MeshStandardMaterial({ color: 0x7e7262, roughness: 0.82 });
    const matWall = new THREE.MeshStandardMaterial({ color: 0xf3e4c3, roughness: 0.72 });
    const matTrim = new THREE.MeshStandardMaterial({ color: 0xc29342, roughness: 0.48, metalness: 0.22 });
    const matWindow = new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.42, metalness: 0.15 });
    const matRoof = new THREE.MeshStandardMaterial({ color: 0x8e2a20, roughness: 0.62 });
    const matRoofDark = new THREE.MeshStandardMaterial({ color: 0x6d1f18, roughness: 0.66 });
    const matGold = new THREE.MeshStandardMaterial({ color: 0xd9b25f, roughness: 0.28, metalness: 0.72 });

    // Calm river water base
    const water = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.22, 8.6), matWater);
    water.position.y = -0.64;
    group.add(water);

    // Subtle reflective quay water stripe
    const shimmer = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.04, 0.26), matWaterRim);
    shimmer.position.set(0, -0.52, 3.1);
    group.add(shimmer);

    // Stone pier quay platform
    const pier = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.56, 5.4), matPier);
    pier.position.set(0, -0.26, -0.25);
    group.add(pier);

    const pierCoping = new THREE.Mesh(new THREE.BoxGeometry(7.96, 0.1, 5.56), matStoneDark);
    pierCoping.position.set(0, 0.02, -0.25);
    group.add(pierCoping);

    // Stepped ceremonial entrance
    for (let i = 0; i < 4; i++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(2.9 - i * 0.18, 0.1, 0.34), matTrim);
      step.position.set(0, 0.08 + i * 0.085, 2.38 - i * 0.2);
      group.add(step);
    }

    // Quay mooring bollards
    [-3.45, -2.1, 2.1, 3.45].forEach((bx) => {
      const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.28, 10), matStoneDark);
      bollard.position.set(bx, 0.2, 2.3);
      group.add(bollard);
    });

    // Recessed core 2-story building body
    const core = new THREE.Mesh(new THREE.BoxGeometry(5.1, 2.15, 2.7), matWall);
    core.position.set(0, 1.28, -0.3);
    group.add(core);

    // Front & back veranda floor plinths + colonnade pillars + arch hints
    [-1, 1].forEach((side) => {
      const zCol = -0.3 + side * 1.62;
      const zWin = -0.3 + side * 1.36;

      // Arched bays & pillars
      for (let i = 0; i < 5; i++) {
        const xLeft = -2.35 + i * 0.94;
        const xMid = xLeft + 0.47;

        // Ground & upper dark shuttered windows
        const winG = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.72, 0.06), matWindow);
        winG.position.set(xMid, 0.72, zWin);
        group.add(winG);

        const winU = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.68, 0.06), matWindow);
        winU.position.set(xMid, 1.76, zWin);
        group.add(winU);

        // Arch lintel over each bay (ground & upper)
        const archG = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.055, 8, 14, Math.PI), matTrim);
        archG.position.set(xMid, 0.92, zCol);
        group.add(archG);

        const archU = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.055, 8, 14, Math.PI), matTrim);
        archU.position.set(xMid, 1.94, zCol);
        group.add(archU);
      }

      // Square colonnade pilasters + bases
      for (let i = 0; i < 6; i++) {
        const px = -2.35 + i * 0.94;
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.15, 0.16), matWall);
        pillar.position.set(px, 1.28, zCol);
        group.add(pillar);

        const base = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.22), matTrim);
        base.position.set(px, 0.24, zCol);
        group.add(base);
      }

      // Upper veranda balustrade rail
      const rail = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.07, 0.1), matTrim);
      rail.position.set(0, 1.56, zCol);
      group.add(rail);
    });

    // Lower double-eaved wrap-around veranda roof skirt
    const lowerEave = new THREE.Mesh(new THREE.BoxGeometry(6.3, 0.16, 4.15), matRoofDark);
    lowerEave.position.set(0, 1.32, -0.3);
    group.add(lowerEave);

    const midCornice = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.11, 3.65), matTrim);
    midCornice.position.set(0, 1.24, -0.3);
    group.add(midCornice);

    // Upper cornice under main roof
    const upperCornice = new THREE.Mesh(new THREE.BoxGeometry(5.75, 0.14, 3.8), matTrim);
    upperCornice.position.set(0, 2.38, -0.3);
    group.add(upperCornice);

    // Upper double-eaved pitched terracotta roof
    const mainRoofLower = new THREE.Mesh(new THREE.ConeGeometry(4.25, 0.72, 4), matRoofDark);
    mainRoofLower.rotation.y = Math.PI / 4;
    mainRoofLower.scale.set(1.22, 1, 0.78);
    mainRoofLower.position.set(0, 2.74, -0.3);
    group.add(mainRoofLower);

    const mainRoofUpper = new THREE.Mesh(new THREE.ConeGeometry(3.5, 1.08, 4), matRoof);
    mainRoofUpper.rotation.y = Math.PI / 4;
    mainRoofUpper.scale.set(1.22, 1, 0.78);
    mainRoofUpper.position.set(0, 3.16, -0.3);
    group.add(mainRoofUpper);

    // Roof ridge beam + upturned bronze finials
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.14, 0.18), matGold);
    ridge.position.set(0, 3.64, -0.3);
    group.add(ridge);

    [-1.4, 1.4].forEach((rx) => {
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.28, 6), matGold);
      finial.position.set(rx, 3.74, -0.3);
      finial.rotation.z = rx < 0 ? 0.35 : -0.35;
      group.add(finial);
    });

    // Twin dragons facing the central pearl
    const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 16), matGold);
    pearl.position.set(0, 3.92, -0.3);
    group.add(pearl);

    const pearlBase = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.12, 10), matGold);
    pearlBase.position.set(0, 3.76, -0.3);
    group.add(pearlBase);

    [-1, 1].forEach((dir) => {
      const dragonBody = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.068, 8, 18, Math.PI * 1.18),
        matGold
      );
      dragonBody.position.set(dir * 0.68, 3.84, -0.3);
      dragonBody.rotation.z = dir === -1 ? 0.32 : Math.PI - 0.32;
      group.add(dragonBody);

      const dragonHead = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), matGold);
      dragonHead.position.set(dir * 0.36, 3.94, -0.3);
      group.add(dragonHead);
    });

    return group;
  }

  /* ------------------------------------------------------------------------
     Lăng Chủ tịch Hồ Chí Minh — Stepped granite podium, symmetric colonnade,
     deep crimson frieze with bronze-gold plaque, lawns & flag mast
     ------------------------------------------------------------------------ */
  function createLangBac(THREE) {
    const group = new THREE.Group();

    const matPlaza = new THREE.MeshStandardMaterial({ color: 0xb7aa98, roughness: 0.84 });
    const matLawn = new THREE.MeshStandardMaterial({ color: 0x4f6d48, roughness: 0.92 });
    const matHedge = new THREE.MeshStandardMaterial({ color: 0x3b5636, roughness: 0.9 });
    const matGranite = new THREE.MeshStandardMaterial({ color: 0x776e64, roughness: 0.66 });
    const matMarble = new THREE.MeshStandardMaterial({ color: 0xded2be, roughness: 0.5 });
    const matCrimson = new THREE.MeshStandardMaterial({ color: 0x781915, roughness: 0.52 });
    const matGold = new THREE.MeshStandardMaterial({ color: 0xd9b25f, roughness: 0.28, metalness: 0.72 });
    const matFlag = new THREE.MeshStandardMaterial({ color: 0x9e1f1a, roughness: 0.65, side: THREE.DoubleSide });

    // Ba Đình plaza stone base
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(11.2, 0.24, 8.8), matPlaza);
    plaza.position.y = -0.58;
    group.add(plaza);

    // Manicured side lawns with stone curbing & trimmed hedges
    [-4.1, 4.1].forEach((x) => {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.08, 7.6), matMarble);
      curb.position.set(x, -0.44, 0);
      group.add(curb);

      const lawn = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.12, 7.36), matLawn);
      lawn.position.set(x, -0.4, 0);
      group.add(lawn);

      const hedge = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 6.4), matHedge);
      hedge.position.set(x + (x < 0 ? -0.78 : 0.78), -0.22, -0.1);
      group.add(hedge);
    });

    // Grand stepped granite podium (3 broad tiers)
    const tier1 = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.28, 5.2), matMarble);
    tier1.position.y = -0.32;
    group.add(tier1);

    const tier2 = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.28, 4.5), matGranite);
    tier2.position.y = -0.04;
    group.add(tier2);

    const tier3 = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.28, 3.9), matMarble);
    tier3.position.y = 0.24;
    group.add(tier3);

    // Front ceremonial stairs
    for (let i = 0; i < 4; i++) {
      const stair = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.09, 0.28), matGranite);
      stair.position.set(0, -0.38 + i * 0.15, 2.75 - i * 0.22);
      group.add(stair);
    }

    // Inner sanctuary chamber
    const core = new THREE.Mesh(new THREE.BoxGeometry(3.35, 1.9, 2.55), matGranite);
    core.position.y = 1.32;
    group.add(core);

    // Recessed bronze doorway portal
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.3, 0.08), matCrimson);
    door.position.set(0, 1.02, 1.29);
    group.add(door);

    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.06, 1.4, 0.06), matGold);
    doorFrame.position.set(0, 1.04, 1.27);
    group.add(doorFrame);

    // Symmetric colonnade around all 4 sides
    const colXs = [-1.95, -1.17, -0.39, 0.39, 1.17, 1.95];
    colXs.forEach((x) => {
      [-1.55, 1.55].forEach((z) => {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.92, 0.22), matMarble);
        col.position.set(x, 1.32, z);
        group.add(col);

        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.09, 0.29), matGranite);
        cap.position.set(x, 2.26, z);
        group.add(cap);
      });
    });

    [-0.78, 0, 0.78].forEach((z) => {
      [-1.95, 1.95].forEach((x) => {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.92, 0.22), matMarble);
        col.position.set(x, 1.32, z);
        group.add(col);

        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.09, 0.29), matGranite);
        cap.position.set(x, 2.26, z);
        group.add(cap);
      });
    });

    // Deep crimson frieze + raised bronze-gold plaque
    const frieze = new THREE.Mesh(new THREE.BoxGeometry(4.55, 0.38, 3.62), matCrimson);
    frieze.position.y = 2.48;
    group.add(frieze);

    const plaqueFrame = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.2, 0.06), matGold);
    plaqueFrame.position.set(0, 2.48, 1.83);
    group.add(plaqueFrame);

    const plaqueInner = new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.13, 0.07), matCrimson);
    plaqueInner.position.set(0, 2.48, 1.835);
    group.add(plaqueInner);

    // Lettering bars suggesting raised inscription
    for (let i = -3; i <= 3; i++) {
      const glyph = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.08), matGold);
      glyph.position.set(i * 0.31, 2.48, 1.845);
      group.add(glyph);
    }

    // Tiered granite roof coping
    const roof1 = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.24, 4.15), matGranite);
    roof1.position.y = 2.78;
    group.add(roof1);

    const roof2 = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.22, 3.45), matMarble);
    roof2.position.y = 3.0;
    group.add(roof2);

    const roof3 = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.2, 2.75), matGranite);
    roof3.position.y = 3.2;
    group.add(roof3);

    // Subtle red flag mast on front-right lawn edge
    const mastX = 3.55;
    const mastZ = 2.75;
    const mastBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.28, 12), matMarble);
    mastBase.position.set(mastX, -0.32, mastZ);
    group.add(mastBase);

    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.048, 4.15, 10), matMarble);
    mast.position.set(mastX, 1.85, mastZ);
    group.add(mast);

    const mastBall = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), matGold);
    mastBall.position.set(mastX, 3.96, mastZ);
    group.add(mastBall);

    const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.62), matFlag);
    flag.position.set(mastX + 0.49, 3.56, mastZ);
    group.add(flag);

    const star = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.015, 5), matGold);
    star.rotation.x = Math.PI / 2;
    star.position.set(mastX + 0.49, 3.56, mastZ + 0.008);
    group.add(star);

    return group;
  }

  /* ------------------------------------------------------------------------
     Chợ Bến Thành — Cruciform four-wing hall, terracotta roofs, taller South
     Gate clocktower with dark dial & gold hands, matte bronze/sage plaza ring
     ------------------------------------------------------------------------ */
  function createBenThanh(THREE) {
    const group = new THREE.Group();

    const matPlaza = new THREE.MeshStandardMaterial({ color: 0xe2d5be, roughness: 0.85 });
    const matSageRing = new THREE.MeshStandardMaterial({ color: 0x6f8472, roughness: 0.78 });
    const matBronzeRing = new THREE.MeshStandardMaterial({ color: 0x9b7231, roughness: 0.46, metalness: 0.48 });
    const matWall = new THREE.MeshStandardMaterial({ color: 0xf4e5c3, roughness: 0.68 });
    const matTrim = new THREE.MeshStandardMaterial({ color: 0xc29342, roughness: 0.48, metalness: 0.2 });
    const matRoof = new THREE.MeshStandardMaterial({ color: 0x993224, roughness: 0.64 });
    const matRoofDark = new THREE.MeshStandardMaterial({ color: 0x74241a, roughness: 0.68 });
    const matDial = new THREE.MeshStandardMaterial({ color: 0x26211c, roughness: 0.45 });
    const matGold = new THREE.MeshStandardMaterial({ color: 0xd9b25f, roughness: 0.28, metalness: 0.72 });
    const matDoor = new THREE.MeshStandardMaterial({ color: 0x453122, roughness: 0.7 });

    // Circular heritage plaza plinth
    const plaza = new THREE.Mesh(new THREE.CylinderGeometry(4.85, 5.05, 0.28, 48), matPlaza);
    plaza.position.y = -0.42;
    group.add(plaza);

    // Subtle matte sage outer band + bronze heritage ring (no neon glow)
    const sageRing = new THREE.Mesh(new THREE.TorusGeometry(4.52, 0.085, 10, 64), matSageRing);
    sageRing.rotation.x = Math.PI / 2;
    sageRing.position.y = -0.26;
    group.add(sageRing);

    const bronzeRing = new THREE.Mesh(new THREE.TorusGeometry(4.12, 0.055, 10, 64), matBronzeRing);
    bronzeRing.rotation.x = Math.PI / 2;
    bronzeRing.position.y = -0.25;
    group.add(bronzeRing);

    // Four-wing cruciform market hall (E-W hall + N-S cross wing)
    const hallEW = new THREE.Mesh(new THREE.BoxGeometry(5.8, 1.32, 2.55), matWall);
    hallEW.position.set(0, 0.36, -0.35);
    group.add(hallEW);

    const hallNS = new THREE.Mesh(new THREE.BoxGeometry(2.65, 1.36, 4.35), matWall);
    hallNS.position.set(0, 0.38, -0.35);
    group.add(hallNS);

    // Side wing cornice bands
    const corniceEW = new THREE.Mesh(new THREE.BoxGeometry(5.96, 0.1, 2.7), matTrim);
    corniceEW.position.set(0, 1.02, -0.35);
    group.add(corniceEW);

    const corniceNS = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.1, 4.5), matTrim);
    corniceNS.position.set(0, 1.04, -0.35);
    group.add(corniceNS);

    // Side arched entrance recesses (East, West, North)
    [-2.92, 2.92].forEach((x) => {
      const gate = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.78, 1.0), matDoor);
      gate.position.set(x, 0.14, -0.35);
      group.add(gate);
    });

    const northGate = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.78, 0.1), matDoor);
    northGate.position.set(0, 0.14, -2.53);
    group.add(northGate);

    // Terracotta roofs over the four wings
    const roofEW = new THREE.Mesh(new THREE.ConeGeometry(3.4, 0.86, 4), matRoof);
    roofEW.rotation.y = Math.PI / 4;
    roofEW.scale.set(1.28, 1, 0.58);
    roofEW.position.set(0, 1.48, -0.35);
    group.add(roofEW);

    const roofNS = new THREE.Mesh(new THREE.ConeGeometry(2.6, 0.86, 4), matRoofDark);
    roofNS.rotation.y = Math.PI / 4;
    roofNS.scale.set(0.76, 1, 1.24);
    roofNS.position.set(0, 1.49, -0.35);
    group.add(roofNS);

    // Central louvered lantern dome cap
    const lantern = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.42, 1.45), matWall);
    lantern.position.set(0, 1.88, -0.35);
    group.add(lantern);

    const lanternRoof = new THREE.Mesh(new THREE.ConeGeometry(1.18, 0.56, 4), matRoof);
    lanternRoof.rotation.y = Math.PI / 4;
    lanternRoof.position.set(0, 2.36, -0.35);
    group.add(lanternRoof);

    // Iconic South Gate Clocktower
    const towerZ = 1.98;
    const towerLower = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.45, 1.15), matWall);
    towerLower.position.set(0, 0.42, towerZ);
    group.add(towerLower);

    const southArch = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.92, 0.12), matDoor);
    southArch.position.set(0, 0.18, towerZ + 0.54);
    group.add(southArch);

    const towerBand1 = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.12, 1.3), matTrim);
    towerBand1.position.set(0, 1.16, towerZ);
    group.add(towerBand1);

    const towerUpper = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.05, 1.12), matWall);
    towerUpper.position.set(0, 2.22, towerZ);
    group.add(towerUpper);

    const towerBand2 = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.13, 1.3), matTrim);
    towerBand2.position.set(0, 3.24, towerZ);
    group.add(towerBand2);

    const towerRoof = new THREE.Mesh(new THREE.ConeGeometry(1.02, 1.05, 4), matRoof);
    towerRoof.rotation.y = Math.PI / 4;
    towerRoof.position.set(0, 3.82, towerZ);
    group.add(towerRoof);

    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.045, 0.42, 8), matGold);
    spire.position.set(0, 4.46, towerZ);
    group.add(spire);

    // Dark clock dial with bronze bezel and gold hands
    const clockZ = towerZ + 0.58;
    const clockY = 2.42;

    const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.045, 10, 28), matGold);
    bezel.position.set(0, clockY, clockZ);
    group.add(bezel);

    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.05, 28), matDial);
    dial.rotation.x = Math.PI / 2;
    dial.position.set(0, clockY, clockZ - 0.015);
    group.add(dial);

    // Subtle hour ticks (12, 3, 6, 9)
    [0, Math.PI / 2, Math.PI, Math.PI * 1.5].forEach((angle) => {
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.08, 0.03), matGold);
      tick.position.set(
        Math.sin(angle) * 0.25,
        clockY + Math.cos(angle) * 0.25,
        clockZ + 0.015
      );
      tick.rotation.z = -angle;
      group.add(tick);
    });

    // Hour & minute gold hands (~10:10 iconic watchmaker pose)
    const handHour = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.16, 0.03), matGold);
    handHour.position.set(-0.05, clockY + 0.04, clockZ + 0.025);
    handHour.rotation.z = 0.9;
    group.add(handHour);

    const handMin = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.22, 0.03), matGold);
    handMin.position.set(0.06, clockY + 0.07, clockZ + 0.03);
    handMin.rotation.z = -0.68;
    group.add(handMin);

    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), matGold);
    pin.position.set(0, clockY, clockZ + 0.035);
    group.add(pin);

    return group;
  }

  function renderFallback(container, modelKey, message) {
    const title = escapeHtml((MODEL_META[modelKey] && MODEL_META[modelKey].name) || 'Mô hình 3D');
    container.innerHTML = `
      <div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;color:#f6dfad;">
        ${getFallbackSVG()}
        <strong style="font-size:1.08rem;margin-bottom:6px;">${title}</strong>
        <p style="max-width:440px;font-size:0.9rem;line-height:1.6;opacity:0.86;margin:0;">${escapeHtml(message)}</p>
      </div>`;
  }

  function mountViewer(containerId, initialModelKey) {
    const container = document.getElementById(containerId);
    if (!container) return null;

    if (typeof THREE === 'undefined') {
      renderFallback(
        container,
        initialModelKey,
        'Trình duyệt đang ở chế độ ngoại tuyến nên chưa tải được thư viện WebGL Three.js. Vui lòng kết nối Internet để xoay mô hình 3D tương tác.'
      );
      return null;
    }

    container.innerHTML = '';
    const width = container.clientWidth || 720;
    const height = container.clientHeight || 410;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(BASE_CAM.x, BASE_CAM.y, BASE_CAM.z);
    camera.lookAt(0, LOOK_AT_Y, 0);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch (err) {
      renderFallback(
        container,
        initialModelKey,
        'Thiết bị hiện không hỗ trợ WebGL để hiển thị mô hình 3D tương tác.'
      );
      return null;
    }

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    if (THREE.SRGBColorSpace) {
      renderer.outputColorSpace = THREE.SRGBColorSpace;
    }

    const dom = renderer.domElement;
    dom.setAttribute('role', 'img');
    dom.setAttribute(
      'aria-label',
      `Mô hình 3D ${(MODEL_META[initialModelKey] && MODEL_META[initialModelKey].name) || 'di tích lịch sử'}`
    );
    dom.style.display = 'block';
    dom.style.width = '100%';
    dom.style.height = '100%';

    container.appendChild(dom);

    // Warm bronze & soft studio daylight lighting (zero harsh neon cyan)
    const hemi = new THREE.HemisphereLight(0xf7efe0, 0x7a6244, 0.78);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffe6bd, 1.18);
    keyLight.position.set(6.5, 10.5, 7.2);
    scene.add(keyLight);

    const fillBounce = new THREE.DirectionalLight(0xe6dcc8, 0.42);
    fillBounce.position.set(-5.5, 3.8, 5.2);
    scene.add(fillBounce);

    const softRim = new THREE.DirectionalLight(0xc2d0d6, 0.34);
    softRim.position.set(-6.0, 5.5, -6.5);
    scene.add(softRim);

    const reducedMotion = prefersReducedMotion();
    let currentGroup = null;
    let currentModelKey = initialModelKey || 'nharong';
    let autoRotate = !reducedMotion;
    let interactive = !isTouchFirstDevice();
    let isDragging = false;
    let activePointerId = null;
    let prevX = 0;
    let prevY = 0;

    let rotY = DEFAULT_ROT_Y;
    let rotX = DEFAULT_ROT_X;
    let zoom = 1;
    let targetRotY = DEFAULT_ROT_Y;
    let targetRotX = DEFAULT_ROT_X;
    let targetZoom = 1;

    function syncTouchAction() {
      dom.style.touchAction = interactive ? 'none' : 'pan-y';
      dom.style.cursor = interactive ? (isDragging ? 'grabbing' : 'grab') : 'default';
    }
    syncTouchAction();

    function loadModel(key) {
      const nextKey = MODEL_META[key] ? key : 'nharong';
      if (currentGroup) {
        scene.remove(currentGroup);
        disposeGroup(currentGroup);
        currentGroup = null;
      }
      currentModelKey = nextKey;
      if (nextKey === 'langbac') currentGroup = createLangBac(THREE);
      else if (nextKey === 'benthanh') currentGroup = createBenThanh(THREE);
      else currentGroup = createBenNhaRong(THREE);

      currentGroup.rotation.y = rotY;
      currentGroup.rotation.x = rotX;
      scene.add(currentGroup);
      dom.setAttribute('aria-label', `Mô hình 3D ${MODEL_META[nextKey].name}`);
    }

    loadModel(currentModelKey);

    // Drag-to-orbit only (no wheel hijacking to prevent page scroll-traps)
    const onPointerDown = (e) => {
      if (!interactive) return;
      isDragging = true;
      activePointerId = e.pointerId;
      prevX = e.clientX;
      prevY = e.clientY;
      if (typeof dom.setPointerCapture === 'function') {
        try {
          dom.setPointerCapture(e.pointerId);
        } catch (_) {
          // Ignore if capture is unavailable for synthetic pointers
        }
      }
      syncTouchAction();
    };

    const onPointerMove = (e) => {
      if (!interactive || !isDragging) return;
      if (activePointerId !== null && e.pointerId !== activePointerId) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      targetRotY += dx * 0.0095;
      targetRotX = Math.max(MIN_ROT_X, Math.min(MAX_ROT_X, targetRotX + dy * 0.0075));
    };

    const onPointerUp = (e) => {
      if (activePointerId !== null && e && e.pointerId !== activePointerId) return;
      isDragging = false;
      activePointerId = null;
      syncTouchAction();
    };

    const onContextLost = (e) => {
      e.preventDefault();
      if (animId !== null) {
        cancelAnimationFrame(animId);
        animId = null;
      }
      renderFallback(
        container,
        currentModelKey,
        'Bối cảnh WebGL tạm thời bị gián đoạn. Vui lòng tải lại trang để xem lại mô hình 3D.'
      );
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    dom.addEventListener('webglcontextlost', onContextLost);

    let animId = null;
    let disposed = false;
    let resizeObserver = null;

    function updateSize() {
      if (disposed) return;
      if (!container.isConnected) {
        dispose();
        return;
      }
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    }

    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(updateSize);
      resizeObserver.observe(container);
    }
    window.addEventListener('resize', updateSize);

    function dispose() {
      if (disposed) return;
      disposed = true;
      if (animId !== null) {
        cancelAnimationFrame(animId);
        animId = null;
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
        resizeObserver = null;
      }
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      dom.removeEventListener('webglcontextlost', onContextLost);
      window.removeEventListener('resize', updateSize);
      if (currentGroup) {
        scene.remove(currentGroup);
        disposeGroup(currentGroup);
        currentGroup = null;
      }
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    }

    function animate() {
      if (disposed) return;
      if (!container.isConnected) {
        dispose();
        return;
      }
      animId = requestAnimationFrame(animate);

      if (autoRotate && !isDragging) {
        targetRotY += 0.0038;
      }

      const damping = reducedMotion ? 1 : 0.12;
      rotY += (targetRotY - rotY) * damping;
      rotX += (targetRotX - rotX) * damping;
      zoom += (targetZoom - zoom) * damping;

      if (currentGroup) {
        currentGroup.rotation.y = rotY;
        currentGroup.rotation.x = rotX;
      }

      camera.position.set(BASE_CAM.x * zoom, BASE_CAM.y * zoom, BASE_CAM.z * zoom);
      camera.lookAt(0, LOOK_AT_Y, 0);

      renderer.render(scene, camera);
    }

    animate();

    return {
      switchModel(key) {
        loadModel(key);
      },
      toggleAutoRotate() {
        autoRotate = !autoRotate;
        return autoRotate;
      },
      isAutoRotating() {
        return autoRotate;
      },
      zoomIn() {
        targetZoom = Math.max(MIN_ZOOM, +(targetZoom - 0.14).toFixed(3));
        return targetZoom;
      },
      zoomOut() {
        targetZoom = Math.min(MAX_ZOOM, +(targetZoom + 0.14).toFixed(3));
        return targetZoom;
      },
      setInteractive(enabled) {
        interactive = Boolean(enabled);
        if (!interactive) {
          isDragging = false;
          activePointerId = null;
        }
        syncTouchAction();
        return interactive;
      },
      isInteractive() {
        return interactive;
      },
      resetView() {
        targetRotY = DEFAULT_ROT_Y;
        targetRotX = DEFAULT_ROT_X;
        targetZoom = 1;
        if (reducedMotion) {
          rotY = targetRotY;
          rotX = targetRotX;
          zoom = targetZoom;
        }
      },
      dispose
    };
  }

  return {
    MODEL_META,
    mountViewer
  };
})();
