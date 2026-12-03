import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

function createStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x090812);

  const topPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 8),
    new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
  );
  topPanel.position.set(0, 10, 5);
  topPanel.rotation.x = Math.PI / 2.2;
  envScene.add(topPanel);

  const leftPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 14),
    new THREE.MeshBasicMaterial({ color: 0xe9d5ff, side: THREE.DoubleSide })
  );
  leftPanel.position.set(-11, 2, 4);
  leftPanel.rotation.y = Math.PI / 2.4;
  envScene.add(leftPanel);

  const rightPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 14),
    new THREE.MeshBasicMaterial({ color: 0xbae6fd, side: THREE.DoubleSide })
  );
  rightPanel.position.set(11, 2, 4);
  rightPanel.rotation.y = -Math.PI / 2.4;
  envScene.add(rightPanel);

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return rt.texture;
}

export default function HumanoidBackdrop() {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.environment = createStudioEnvironment(renderer);

    const camera = new THREE.PerspectiveCamera(
      34,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.set(0, 0.4, 7.2);

    // Studio Lighting (Sculpts pearl-white ceramic + dark carbon crevices)
    const ambient = new THREE.AmbientLight(0xcbd5e1, 0.45);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.9);
    keyLight.position.set(-2.5, 5.5, 5.5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x94a3b8, 0.65);
    fillLight.position.set(3.5, 2, 3);
    scene.add(fillLight);

    const rimLeft = new THREE.PointLight(0xc084fc, 14, 18);
    rimLeft.position.set(-4.2, 2.2, 1.8);
    scene.add(rimLeft);

    const rimRight = new THREE.PointLight(0x38bdf8, 13, 18);
    rimRight.position.set(4.2, 2.0, 1.8);
    scene.add(rimRight);

    // Materials: Pearl-White Ceramic Armor + Exposed Dark Carbon Mechanical Skeleton
    const ceramicMat = new THREE.MeshPhysicalMaterial({
      color: 0xeef2f7,
      metalness: 0.16,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.09,
      reflectivity: 0.95,
    });

    const ceramicSubMat = new THREE.MeshPhysicalMaterial({
      color: 0xdbe2ec,
      metalness: 0.22,
      roughness: 0.24,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14,
    });

    const carbonMat = new THREE.MeshStandardMaterial({
      color: 0x0e1017,
      metalness: 0.84,
      roughness: 0.36,
    });

    const titaniumMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      metalness: 0.94,
      roughness: 0.22,
    });

    const visorSlitMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
    });

    // Root Humanoid
    const robot = new THREE.Group();
    robot.position.set(0, -0.42, 0);
    scene.add(robot);

    const upperBody = new THREE.Group();
    robot.add(upperBody);

    // =========================================================
    // 1. INNER EXPOSED CARBON MECHANICAL CORE (Torso & Waist)
    // =========================================================
    const innerCorePoints = [
      new THREE.Vector2(0.01, -1.5),
      new THREE.Vector2(0.46, -1.42),
      new THREE.Vector2(0.41, -0.75),
      new THREE.Vector2(0.56, 0.05),
      new THREE.Vector2(0.76, 0.72),
      new THREE.Vector2(0.32, 1.04),
    ];
    const innerCoreGeo = new THREE.LatheGeometry(innerCorePoints, 36);
    innerCoreGeo.scale(1.06, 1.0, 0.62);
    const innerCore = new THREE.Mesh(innerCoreGeo, carbonMat);
    upperBody.add(innerCore);

    // Exposed mechanical waist cables / ribs
    for (const side of [-1, 1]) {
      const cable1 = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 1.05, 12), titaniumMat);
      cable1.position.set(side * 0.42, -0.32, 0.16);
      cable1.rotation.z = side * -0.14;
      upperBody.add(cable1);

      const cable2 = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.95, 12), carbonMat);
      cable2.position.set(side * 0.5, -0.25, 0.05);
      cable2.rotation.z = side * -0.18;
      upperBody.add(cable2);
    }

    // =========================================================
    // 2. SEGMENTED PEARL-WHITE CERAMIC CHEST & ABDOMEN PLATES
    // =========================================================
    // Upper Collar / Clavicle Armor
    const clavicle = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.95, 16, 28), ceramicMat);
    clavicle.rotation.z = Math.PI / 2;
    clavicle.scale.set(1, 0.85, 0.82);
    clavicle.position.set(0, 0.86, 0.24);
    upperBody.add(clavicle);

    // Sculpted Left & Right Chest Armor Plates
    for (const side of [-1, 1]) {
      const chestPlate = new THREE.Mesh(new THREE.SphereGeometry(0.46, 36, 36), ceramicMat);
      chestPlate.scale.set(1.05, 0.96, 0.78);
      chestPlate.position.set(side * 0.34, 0.48, 0.25);
      chestPlate.rotation.y = side * -0.24;
      chestPlate.rotation.z = side * 0.08;
      upperBody.add(chestPlate);

      // Side Rib Ceramic Plates
      const ribPlate = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.42, 12, 24), ceramicSubMat);
      ribPlate.position.set(side * 0.52, -0.02, 0.18);
      ribPlate.rotation.z = side * -0.22;
      ribPlate.rotation.y = side * -0.35;
      upperBody.add(ribPlate);
    }

    // Center Sternum Plate
    const sternum = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.52, 0.18), ceramicSubMat);
    sternum.position.set(0, 0.42, 0.44);
    sternum.rotation.x = 0.08;
    upperBody.add(sternum);

    // Segmented White Ceramic Abdominal Plates (3 stacked sculpted plates)
    const abSpecs = [
      { y: -0.06, w: 0.46, h: 0.24, z: 0.34 },
      { y: -0.38, w: 0.4, h: 0.25, z: 0.31 },
      { y: -0.72, w: 0.34, h: 0.26, z: 0.28 },
    ];
    for (const ab of abSpecs) {
      const plate = new THREE.Mesh(new THREE.SphereGeometry(0.28, 28, 28), ceramicMat);
      plate.scale.set(ab.w / 0.28, ab.h / 0.28, 0.45);
      plate.position.set(0, ab.y, ab.z);
      upperBody.add(plate);
    }

    // White Ceramic Pelvis / Hip Armor Plates
    const pelvisFront = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.18, 0.44, 24), ceramicMat);
    pelvisFront.scale.set(1.15, 1, 0.65);
    pelvisFront.position.set(0, -1.16, 0.16);
    upperBody.add(pelvisFront);

    for (const side of [-1, 1]) {
      const hipPlate = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 0.55, 14, 24), ceramicMat);
      hipPlate.position.set(side * 0.46, -1.38, 0.08);
      hipPlate.rotation.z = side * 0.12;
      robot.add(hipPlate);
    }

    // =========================================================
    // 3. EXPOSED MECHANICAL CARBON NECK WITH CABLES
    // =========================================================
    const neckCore = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.19, 0.54, 24), carbonMat);
    neckCore.position.set(0, 1.24, 0.02);
    upperBody.add(neckCore);

    for (const side of [-1, 1]) {
      const tendon1 = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.026, 0.52, 12), titaniumMat);
      tendon1.position.set(side * 0.12, 1.22, 0.11);
      tendon1.rotation.z = side * 0.16;
      upperBody.add(tendon1);

      const tendon2 = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.48, 12), carbonMat);
      tendon2.position.set(side * 0.16, 1.2, -0.02);
      tendon2.rotation.z = side * 0.1;
      upperBody.add(tendon2);
    }

    // =========================================================
    // 4. SLEEK PEARL-WHITE FACELESS HEAD (Tracks Mouse!)
    // =========================================================
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.82, 0.04);
    upperBody.add(headGroup);

    // Sculpted Tapered Android Skull (Lathe profile for exact sleek jawline!)
    const headProfile = [
      new THREE.Vector2(0.01, -0.48),
      new THREE.Vector2(0.16, -0.45),
      new THREE.Vector2(0.31, -0.26),
      new THREE.Vector2(0.41, 0.0),
      new THREE.Vector2(0.45, 0.22),
      new THREE.Vector2(0.4, 0.42),
      new THREE.Vector2(0.24, 0.54),
      new THREE.Vector2(0.01, 0.58),
    ];
    const skullGeo = new THREE.LatheGeometry(headProfile, 48);
    skullGeo.scale(0.92, 1.04, 1.06);
    const skull = new THREE.Mesh(skullGeo, ceramicMat);
    headGroup.add(skull);

    // Razor-Thin Curved Horizontal Visor Slit (iconic sleek android look!)
    const slitGeo = new THREE.TorusGeometry(0.425, 0.014, 12, 40, Math.PI * 0.52);
    const slit = new THREE.Mesh(slitGeo, carbonMat);
    slit.rotation.x = Math.PI / 2;
    slit.rotation.z = Math.PI * 0.24;
    slit.position.set(0, 0.06, 0.04);
    headGroup.add(slit);

    // Subtle Inner Glowing Scanner Line inside Visor Slit
    const glowSlitGeo = new THREE.TorusGeometry(0.43, 0.006, 10, 40, Math.PI * 0.46);
    const glowSlit = new THREE.Mesh(glowSlitGeo, visorSlitMat);
    glowSlit.rotation.x = Math.PI / 2;
    glowSlit.rotation.z = Math.PI * 0.27;
    glowSlit.position.set(0, 0.06, 0.045);
    headGroup.add(glowSlit);

    // Subtle Cheek Seam Lines (dark mechanical vents on lower jaw)
    for (const side of [-1, 1]) {
      const cheekSeam = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.14, 0.03), carbonMat);
      cheekSeam.position.set(side * 0.24, -0.2, 0.34);
      cheekSeam.rotation.z = side * -0.45;
      cheekSeam.rotation.y = side * 0.5;
      headGroup.add(cheekSeam);

      // Circular Cyber Ear Audio Discs (like the reference image!)
      const earOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 28), ceramicSubMat);
      earOuter.rotation.z = Math.PI / 2;
      earOuter.position.set(side * 0.42, 0.04, -0.02);
      headGroup.add(earOuter);

      const earInner = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.095, 24), carbonMat);
      earInner.rotation.z = Math.PI / 2;
      earInner.position.set(side * 0.43, 0.04, -0.02);
      headGroup.add(earInner);

      const earRing = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.012, 12, 28), titaniumMat);
      earRing.rotation.y = Math.PI / 2;
      earRing.position.set(side * 0.475, 0.04, -0.02);
      headGroup.add(earRing);
    }

    // =========================================================
    // 5. SLEEK DOWNWARD-RESTING ARTICULATED CERAMIC ARMS
    // =========================================================
    const armGroups = [];
    for (const side of [-1, 1]) {
      const armRoot = new THREE.Group();
      armRoot.position.set(side * 0.92, 0.72, 0.02);
      upperBody.add(armRoot);

      // Exposed Dark Mechanical Shoulder Joint
      const shoulderJoint = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 24), carbonMat);
      armRoot.add(shoulderJoint);

      // Sculpted Pearl-White Shoulder Pauldron Cap
      const pauldron = new THREE.Mesh(
        new THREE.SphereGeometry(0.29, 32, 32, 0, Math.PI * 2, 0, Math.PI * 0.62),
        ceramicMat
      );
      pauldron.scale.set(1.05, 1.15, 1.0);
      pauldron.position.set(side * 0.08, 0.04, 0.02);
      pauldron.rotation.z = side * -0.45;
      armRoot.add(pauldron);

      // Upper Arm Inner Carbon Shaft + Ceramic Bicep Armor
      const upperInner = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.095, 0.9, 18), carbonMat);
      upperInner.position.set(side * 0.24, -0.45, 0.02);
      upperInner.rotation.z = side * 0.18;
      armRoot.add(upperInner);

      const bicepArmor = new THREE.Mesh(new THREE.CapsuleGeometry(0.155, 0.52, 14, 28), ceramicMat);
      bicepArmor.position.set(side * 0.25, -0.44, 0.04);
      bicepArmor.rotation.z = side * 0.18;
      armRoot.add(bicepArmor);

      // Exposed Mechanical Elbow Joint
      const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 20), carbonMat);
      elbow.position.set(side * 0.34, -0.95, 0.04);
      armRoot.add(elbow);

      const elbowPin = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.26, 16), titaniumMat);
      elbowPin.rotation.z = Math.PI / 2;
      elbowPin.position.set(side * 0.34, -0.95, 0.04);
      armRoot.add(elbowPin);

      // Tapered White Ceramic Forearm
      const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.135, 0.68, 14, 24), ceramicMat);
      forearm.position.set(side * 0.44, -1.48, 0.08);
      forearm.rotation.z = side * 0.16;
      forearm.rotation.x = -0.08;
      armRoot.add(forearm);

      armGroups.push({ armRoot, side });
    }

    // Mouse Tracking State
    const target = { x: 0, y: 0 };
    function onMouseMove(e) {
      target.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.y = -(e.clientY / window.innerHeight) * 2 + 1;
    }

    function onResize() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('resize', onResize);

    // Sync rim lights & visor glow with active site theme
    function syncThemeLights() {
      const styles = getComputedStyle(document.documentElement);
      const parseRgb = (v, fallback) => {
        const parts = (v || '').split(',').map((n) => Number(n.trim()));
        if (parts.length === 3 && parts.every((n) => !Number.isNaN(n))) {
          return new THREE.Color(parts[0] / 255, parts[1] / 255, parts[2] / 255);
        }
        return new THREE.Color(fallback);
      };
      const c1 = parseRgb(styles.getPropertyValue('--a1'), 0xc084fc);
      const c2 = parseRgb(styles.getPropertyValue('--a2'), 0xf472b6);
      const c3 = parseRgb(styles.getPropertyValue('--a3'), 0x38bdf8);
      rimLeft.color.copy(c1);
      rimRight.color.copy(c3);
      visorSlitMat.color.copy(c2);
    }

    let animId;
    let frame = 0;
    const clock = new THREE.Clock();

    function animate() {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      frame++;

      if (frame % 35 === 0) syncThemeLights();

      // Smooth 3D Head Tracking toward Mouse Cursor
      const desiredYaw = THREE.MathUtils.clamp(target.x * 0.65, -0.65, 0.65);
      const desiredPitch = THREE.MathUtils.clamp(-target.y * 0.38, -0.34, 0.34);

      headGroup.rotation.y += (desiredYaw - headGroup.rotation.y) * 0.085;
      headGroup.rotation.x += (desiredPitch - headGroup.rotation.x) * 0.085;
      headGroup.rotation.z += (-target.x * 0.1 - headGroup.rotation.z) * 0.06;

      // Subtle upper torso & shoulder breathing follow-through
      upperBody.rotation.y += (desiredYaw * 0.22 - upperBody.rotation.y) * 0.045;
      upperBody.position.y = Math.sin(t * 1.35) * 0.045;

      for (const { armRoot, side } of armGroups) {
        armRoot.rotation.z = Math.sin(t * 1.35) * side * 0.025;
      }

      renderer.render(scene, camera);
    }

    syncThemeLights();
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[3] opacity-65 [mask-image:radial-gradient(ellipse_75%_85%_at_50%_48%,black_45%,transparent_100%)]"
    />
  );
}
