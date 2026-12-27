/* ==========================================================================
   CHẠM - Interactive 3D WebGL Models (Three.js)
   Models: Bến Nhà Rồng (nharong), Lăng Bác (langbac), Chợ Bến Thành (benthanh)
   ========================================================================== */

window.CHAM_3D = (function () {
  const MODEL_META = {
    nharong: {
      name: 'Bến Nhà Rồng (1863)',
      desc: 'Kiến trúc giao thoa Á – Âu bên sông Sài Gòn với mái ngói đỏ và cặp rồng vàng chầu nguyệt trên nóc mái.'
    },
    langbac: {
      name: 'Lăng Chủ tịch Hồ Chí Minh',
      desc: 'Công trình trang nghiêm với hệ cột đá granite vững chãi, bậc tam cấp và quảng trường Ba Đình lịch sử.'
    },
    benthanh: {
      name: 'Chợ Bến Thành & Không gian số',
      desc: 'Mô hình 3D học sinh tái hiện tháp đồng hồ cửa Nam Chợ Bến Thành kết nối vòng tròn chuyển đổi số.'
    }
  };

  function createBenNhaRong(THREE) {
    const group = new THREE.Group();

    const matWall = new THREE.MeshStandardMaterial({ color: 0xf4e4c1, roughness: 0.7 });
    const matTrim = new THREE.MeshStandardMaterial({ color: 0xc8963e, roughness: 0.45, metalness: 0.25 });
    const matRoof = new THREE.MeshStandardMaterial({ color: 0x8c1d18, roughness: 0.6 });
    const matPier = new THREE.MeshStandardMaterial({ color: 0xb8a384, roughness: 0.85 });
    const matWater = new THREE.MeshStandardMaterial({
      color: 0x1b4965,
      roughness: 0.25,
      metalness: 0.35
    });
    const matGold = new THREE.MeshStandardMaterial({ color: 0xe5c158, roughness: 0.3, metalness: 0.7 });

    // Water base
    const water = new THREE.Mesh(new THREE.BoxGeometry(11, 0.2, 8), matWater);
    water.position.y = -0.6;
    group.add(water);

    // Pier platform
    const pier = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.55, 5.2), matPier);
    pier.position.set(0, -0.25, -0.2);
    group.add(pier);

    // Steps
    for (let i = 0; i < 3; i++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(3.2 - i * 0.2, 0.14, 0.4), matTrim);
      step.position.set(0, 0.05 + i * 0.12, 2.0 - i * 0.22);
      group.add(step);
    }

    // Main 2-story building body
    const body = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.1, 3.0), matWall);
    body.position.set(0, 1.15, -0.2);
    group.add(body);

    // Veranda pillars (front & back)
    for (let x = -2.2; x <= 2.2; x += 0.88) {
      const pFront = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 2.05, 10), matWall);
      pFront.position.set(x, 1.12, 1.42);
      group.add(pFront);
    }

    // Mid-floor cornice
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 3.4), matTrim);
    cornice.position.set(0, 1.15, -0.2);
    group.add(cornice);

    // Pitched Roof
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.85, 1.25, 4), matRoof);
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.25, 1, 0.82);
    roof.position.set(0, 2.78, -0.2);
    group.add(roof);

    // Roof ridge
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.16, 0.18), matGold);
    ridge.position.set(0, 3.35, -0.2);
    group.add(ridge);

    // Twin Dragons (stylized curved crests) + Pearl
    const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 16), matGold);
    pearl.position.set(0, 3.6, -0.2);
    group.add(pearl);

    [-1, 1].forEach((dir) => {
      const dragon = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.08, 8, 16, Math.PI * 1.15), matGold);
      dragon.position.set(dir * 0.72, 3.48, -0.2);
      dragon.rotation.z = dir === -1 ? 0.3 : -0.3;
      group.add(dragon);
    });

    return group;
  }

  function createLangBac(THREE) {
    const group = new THREE.Group();

    const matGrass = new THREE.MeshStandardMaterial({ color: 0x3b6e3b, roughness: 0.9 });
    const matGranite = new THREE.MeshStandardMaterial({ color: 0x7d746b, roughness: 0.65 });
    const matMarble = new THREE.MeshStandardMaterial({ color: 0xd9cbb8, roughness: 0.5 });
    const matCrimson = new THREE.MeshStandardMaterial({ color: 0x8c1d18, roughness: 0.5 });
    const matGold = new THREE.MeshStandardMaterial({ color: 0xe5c158, roughness: 0.3, metalness: 0.7 });

    // Plaza base
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(10, 0.25, 8), matGranite);
    plaza.position.y = -0.5;
    group.add(plaza);

    // Lawn strips
    [-3.6, 3.6].forEach((x) => {
      const lawn = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.28, 7), matGrass);
      lawn.position.set(x, -0.48, 0);
      group.add(lawn);
    });

    // Stepped podium
    const base1 = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.45, 4.8), matMarble);
    base1.position.y = -0.15;
    group.add(base1);

    const base2 = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.4, 3.9), matGranite);
    base2.position.y = 0.25;
    group.add(base2);

    // Central chamber
    const core = new THREE.Mesh(new THREE.BoxGeometry(3.3, 1.85, 2.7), matGranite);
    core.position.y = 1.35;
    group.add(core);

    // Colonnade pillars
    for (let x = -1.9; x <= 1.9; x += 0.76) {
      [-1.55, 1.55].forEach((z) => {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.85, 0.24), matMarble);
        col.position.set(x, 1.35, z);
        group.add(col);
      });
    }

    // Frieze + Inscription strip
    const frieze = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.32, 3.6), matCrimson);
    frieze.position.y = 2.42;
    group.add(frieze);

    const goldSign = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, 0.08), matGold);
    goldSign.position.set(0, 2.42, 1.82);
    group.add(goldSign);

    // Tiered roof
    const roof1 = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.26, 4.0), matGranite);
    roof1.position.y = 2.7;
    group.add(roof1);

    const roof2 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.26, 3.0), matGranite);
    roof2.position.y = 2.95;
    group.add(roof2);

    return group;
  }

  function createBenThanh(THREE) {
    const group = new THREE.Group();

    const matFloor = new THREE.MeshStandardMaterial({ color: 0xe6d6b8, roughness: 0.8 });
    const matWall = new THREE.MeshStandardMaterial({ color: 0xf6e6c2, roughness: 0.65 });
    const matRoof = new THREE.MeshStandardMaterial({ color: 0xa62620, roughness: 0.6 });
    const matGold = new THREE.MeshStandardMaterial({ color: 0xe5c158, roughness: 0.3, metalness: 0.7 });
    const matCyan = new THREE.MeshStandardMaterial({
      color: 0x00b4d8,
      emissive: 0x007799,
      emissiveIntensity: 0.6,
      roughness: 0.2
    });

    // Digital ring plaza
    const plaza = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.8, 0.25, 36), matFloor);
    plaza.position.y = -0.4;
    group.add(plaza);

    const digitalRing = new THREE.Mesh(new THREE.TorusGeometry(4.1, 0.06, 12, 48), matCyan);
    digitalRing.rotation.x = Math.PI / 2;
    digitalRing.position.y = -0.25;
    group.add(digitalRing);

    // Market main hall
    const hall = new THREE.Mesh(new THREE.BoxGeometry(5.4, 1.35, 3.2), matWall);
    hall.position.set(0, 0.4, -0.3);
    group.add(hall);

    const hallRoof = new THREE.Mesh(new THREE.ConeGeometry(3.7, 0.9, 4), matRoof);
    hallRoof.rotation.y = Math.PI / 4;
    hallRoof.scale.set(1.25, 1, 0.8);
    hallRoof.position.set(0, 1.5, -0.3);
    group.add(hallRoof);

    // South Gate Clocktower
    const tower = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.75, 1.15), matWall);
    tower.position.set(0, 1.1, 1.55);
    group.add(tower);

    const towerRoof = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.95, 4), matRoof);
    towerRoof.rotation.y = Math.PI / 4;
    towerRoof.position.set(0, 2.95, 1.55);
    group.add(towerRoof);

    // Clock face
    const clock = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 24), matGold);
    clock.rotation.x = Math.PI / 2;
    clock.position.set(0, 1.85, 2.14);
    group.add(clock);

    return group;
  }

  function mountViewer(containerId, initialModelKey) {
    const container = document.getElementById(containerId);
    if (!container) return null;

    if (typeof THREE === 'undefined') {
      container.innerHTML = `
        <div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;color:#f6dfad;">
          <div style="font-size:2.4rem;margin-bottom:8px;">🏛️</div>
          <strong style="font-size:1.1rem;margin-bottom:6px;">${MODEL_META[initialModelKey]?.name || 'Mô hình 3D'}</strong>
          <p style="max-width:440px;font-size:0.9rem;opacity:0.85;">Trình duyệt đang ở chế độ ngoại tuyến không tải được thư viện WebGL Three.js. Vui lòng kết nối Internet để xoay mô hình 3D tương tác.</p>
        </div>`;
      return null;
    }

    container.innerHTML = '';
    const width = container.clientWidth || 720;
    const height = container.clientHeight || 410;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(6.2, 4.3, 7.2);
    camera.lookAt(0, 1.1, 0);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch (err) {
      container.innerHTML = `
        <div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;color:#f6dfad;">
          <strong style="font-size:1.1rem;margin-bottom:6px;">${MODEL_META[initialModelKey]?.name || 'Mô hình 3D'}</strong>
          <p style="max-width:440px;font-size:0.9rem;opacity:0.85;">Thiết bị hiện không hỗ trợ WebGL để hiển thị mô hình 3D tương tác.</p>
        </div>`;
      return null;
    }

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.style.touchAction = 'none';
    container.appendChild(renderer.domElement);

    // Warm bronze & daylight lighting
    const ambient = new THREE.AmbientLight(0xfff1d6, 0.85);
    scene.add(ambient);

    const sun = new THREE.DirectionalLight(0xffdfb0, 1.25);
    sun.position.set(6, 10, 7);
    scene.add(sun);

    const rim = new THREE.DirectionalLight(0x00b4d8, 0.35);
    rim.position.set(-6, 4, -5);
    scene.add(rim);

    let currentGroup = null;
    let autoRotate = true;
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let rotY = 0.35;
    let rotX = 0.08;
    let zoom = 1;

    function loadModel(key) {
      if (currentGroup) scene.remove(currentGroup);
      if (key === 'langbac') currentGroup = createLangBac(THREE);
      else if (key === 'benthanh') currentGroup = createBenThanh(THREE);
      else currentGroup = createBenNhaRong(THREE);
      scene.add(currentGroup);
    }

    loadModel(initialModelKey || 'nharong');

    // Pointer / Touch drag to orbit (tracked for clean disposal)
    const dom = renderer.domElement;
    const onPointerDown = (e) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onPointerUp = () => {
      isDragging = false;
    };
    const onPointerMove = (e) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      rotY += dx * 0.01;
      rotX = Math.max(-0.35, Math.min(0.65, rotX + dy * 0.008));
    };
    const onWheel = (e) => {
      e.preventDefault();
      zoom = Math.max(0.65, Math.min(1.6, zoom + (e.deltaY > 0 ? 0.07 : -0.07)));
      camera.position.set(6.2 * zoom, 4.3 * zoom, 7.2 * zoom);
      camera.lookAt(0, 1.1, 0);
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('wheel', onWheel, { passive: false });

    let animId = null;
    let disposed = false;

    function dispose() {
      if (disposed) return;
      disposed = true;
      if (animId !== null) cancelAnimationFrame(animId);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      if (currentGroup) scene.remove(currentGroup);
      renderer.dispose();
    }

    function animate() {
      if (disposed) return;
      if (!container.isConnected) {
        dispose();
        return;
      }
      animId = requestAnimationFrame(animate);
      if (currentGroup) {
        if (autoRotate && !isDragging) rotY += 0.0045;
        currentGroup.rotation.y = rotY;
        currentGroup.rotation.x = rotX;
      }
      renderer.render(scene, camera);
    }

    const onResize = () => {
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
    };
    window.addEventListener('resize', onResize);
    animate();

    return {
      switchModel(key) {
        loadModel(key);
      },
      toggleAutoRotate() {
        autoRotate = !autoRotate;
        return autoRotate;
      },
      resetView() {
        rotY = 0.35;
        rotX = 0.08;
        zoom = 1;
        camera.position.set(6.2, 4.3, 7.2);
        camera.lookAt(0, 1.1, 0);
      },
      dispose
    };
  }

  return {
    MODEL_META,
    mountViewer
  };
})();
