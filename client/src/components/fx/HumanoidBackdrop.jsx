import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

function createStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x07060e);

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

function makeBeveledPlate(points2D, depth = 0.14, bevelSize = 0.03) {
  const shape = new THREE.Shape();
  shape.moveTo(points2D[0][0], points2D[0][1]);
  for (let i = 1; i < points2D.length; i++) {
    shape.lineTo(points2D[i][0], points2D[i][1]);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevelSize,
    bevelSize,
    bevelSegments: 1, // Razor-sharp chamfered edge!
  });
  geo.center();
  return geo;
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
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.environment = createStudioEnvironment(renderer);

    const camera = new THREE.PerspectiveCamera(
      34,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.set(0, 0.42, 7.2);

    // Subtle moody rim lighting so the black stealth robot peers from behind the nebulae
    const ambient = new THREE.AmbientLight(0x475569, 0.28);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xe2e8f0, 1.05);
    keyLight.position.set(-2.8, 6, 4.5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x64748b, 0.35);
    fillLight.position.set(4, 2, 2.5);
    scene.add(fillLight);

    const rimLeft = new THREE.PointLight(0xc084fc, 18, 20);
    rimLeft.position.set(-4.2, 2.4, 1.4);
    scene.add(rimLeft);

    const rimRight = new THREE.PointLight(0x38bdf8, 16, 20);
    rimRight.position.set(4.2, 2.0, 1.4);
    scene.add(rimRight);

    // Deep Stealth Obsidian Black Armor + Carbon Mechanical Skeleton
    const ceramicMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b0d14,
      metalness: 0.85,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.07,
      flatShading: true,
    });

    const ceramicSubMat = new THREE.MeshPhysicalMaterial({
      color: 0x131622,
      metalness: 0.88,
      roughness: 0.24,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
      flatShading: true,
    });

    const carbonMat = new THREE.MeshStandardMaterial({
      color: 0x0b0d14,
      metalness: 0.86,
      roughness: 0.34,
      flatShading: true,
    });

    const titaniumMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      metalness: 0.95,
      roughness: 0.2,
      flatShading: true,
    });

    const visorSlitMat = new THREE.MeshBasicMaterial({
      color: 0xf472b6,
    });

    // Root Humanoid
    const robot = new THREE.Group();
    robot.position.set(0, -0.42, 0);
    scene.add(robot);

    const upperBody = new THREE.Group();
    robot.add(upperBody);

    // =========================================================
    // 1. ANGULAR EXPOSED CARBON INNER CORE
    // =========================================================
    const innerCorePoints = [
      new THREE.Vector2(0.01, -1.52),
      new THREE.Vector2(0.42, -1.42),
      new THREE.Vector2(0.36, -0.78),
      new THREE.Vector2(0.55, 0.08),
      new THREE.Vector2(0.76, 0.78),
      new THREE.Vector2(0.28, 1.06),
    ];
    const innerCoreGeo = new THREE.LatheGeometry(innerCorePoints, 8);
    innerCoreGeo.scale(1.06, 1.0, 0.6);
    const innerCore = new THREE.Mesh(innerCoreGeo, carbonMat);
    upperBody.add(innerCore);

    // Exposed angular titanium pistons along waist
    for (const side of [-1, 1]) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.024, 1.08, 6), titaniumMat);
      strut.position.set(side * 0.42, -0.32, 0.16);
      strut.rotation.z = side * -0.15;
      upperBody.add(strut);
    }

    // =========================================================
    // 2. RAZOR-SHARP CHISELED CERAMIC CHEST & CHEVRON AB PLATES
    // =========================================================
    // Sharp V-Collar Armor
    const collarGeo = makeBeveledPlate(
      [
        [-0.78, 0.12],
        [-0.22, 0.22],
        [0, 0.02],
        [0.22, 0.22],
        [0.78, 0.12],
        [0.52, -0.14],
        [0, -0.22],
        [-0.52, -0.14],
      ],
      0.14,
      0.025
    );
    const collar = new THREE.Mesh(collarGeo, ceramicSubMat);
    collar.position.set(0, 0.88, 0.28);
    collar.rotation.x = 0.18;
    upperBody.add(collar);

    // Sharp Angular Left & Right Chest Armor Plates
    const chestPlateGeo = makeBeveledPlate(
      [
        [-0.36, 0.26],
        [0.24, 0.34],
        [0.42, -0.02],
        [0.16, -0.34],
        [-0.32, -0.22],
      ],
      0.2,
      0.035
    );
    for (const side of [-1, 1]) {
      const chest = new THREE.Mesh(chestPlateGeo, ceramicMat);
      chest.scale.x = side;
      chest.position.set(side * 0.42, 0.48, 0.32);
      chest.rotation.y = side * -0.32;
      chest.rotation.z = side * 0.1;
      upperBody.add(chest);

      // Sharp angled rib fins
      const ribGeo = makeBeveledPlate(
        [
          [-0.14, 0.3],
          [0.14, 0.18],
          [0.08, -0.32],
          [-0.16, -0.18],
        ],
        0.12,
        0.02
      );
      const rib = new THREE.Mesh(ribGeo, ceramicSubMat);
      rib.scale.x = side;
      rib.position.set(side * 0.52, -0.06, 0.18);
      rib.rotation.y = side * -0.48;
      rib.rotation.z = side * -0.18;
      upperBody.add(rib);
    }

    // Center Sharp Diamond Sternum Core
    const sternumGeo = makeBeveledPlate(
      [
        [0, 0.34],
        [0.17, 0.08],
        [0, -0.32],
        [-0.17, 0.08],
      ],
      0.16,
      0.025
    );
    const sternum = new THREE.Mesh(sternumGeo, ceramicMat);
    sternum.position.set(0, 0.42, 0.46);
    upperBody.add(sternum);

    // Sharp V-Chevron Segmented Abdominal Plates
    const abChevrons = [
      { y: -0.06, s: 1.0, z: 0.36 },
      { y: -0.38, s: 0.86, z: 0.33 },
      { y: -0.7, s: 0.72, z: 0.3 },
    ];
    const chevronGeo = makeBeveledPlate(
      [
        [-0.36, 0.12],
        [0, 0.02],
        [0.36, 0.12],
        [0.28, -0.08],
        [0, -0.2],
        [-0.28, -0.08],
      ],
      0.13,
      0.02
    );
    for (const ab of abChevrons) {
      const plate = new THREE.Mesh(chevronGeo, ceramicMat);
      plate.scale.set(ab.s, ab.s, 1);
      plate.position.set(0, ab.y, ab.z);
      upperBody.add(plate);
    }

    // Sharp V-Pointed Pelvis Armor
    const pelvisGeo = makeBeveledPlate(
      [
        [-0.38, 0.24],
        [0.38, 0.24],
        [0.24, -0.1],
        [0, -0.34],
        [-0.24, -0.1],
      ],
      0.2,
      0.03
    );
    const pelvis = new THREE.Mesh(pelvisGeo, ceramicMat);
    pelvis.position.set(0, -1.16, 0.22);
    upperBody.add(pelvis);

    for (const side of [-1, 1]) {
      const thighArmor = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.78, 6), ceramicMat);
      thighArmor.position.set(side * 0.46, -1.48, 0.08);
      thighArmor.rotation.z = side * 0.1;
      robot.add(thighArmor);
    }

    // =========================================================
    // 3. EXPOSED ANGULAR CARBON NECK + HYDRAULICS
    // =========================================================
    const neckCore = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.18, 0.56, 8), carbonMat);
    neckCore.position.set(0, 1.24, 0.02);
    upperBody.add(neckCore);

    for (const side of [-1, 1]) {
      const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.024, 0.54, 6), titaniumMat);
      piston.position.set(side * 0.13, 1.22, 0.12);
      piston.rotation.z = side * 0.18;
      upperBody.add(piston);
    }

    // =========================================================
    // 4. RAZOR-SHARP V-CHIN STEALTH ANDROID HEAD (Tracks Mouse!)
    // =========================================================
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.84, 0.05);
    upperBody.add(headGroup);

    // Sharp Faceted Aerodynamic Cranium (8-sided sharp Lathe profile + pointed chin!)
    const headProfile = [
      new THREE.Vector2(0.01, -0.54), // razor-pointed chin tip!
      new THREE.Vector2(0.11, -0.44),
      new THREE.Vector2(0.29, -0.2),
      new THREE.Vector2(0.41, 0.06),
      new THREE.Vector2(0.45, 0.26),
      new THREE.Vector2(0.36, 0.48),
      new THREE.Vector2(0.18, 0.59),
      new THREE.Vector2(0.01, 0.62),
    ];
    const skullGeo = new THREE.LatheGeometry(headProfile, 10);
    skullGeo.scale(0.88, 1.05, 1.12);
    const skull = new THREE.Mesh(skullGeo, ceramicMat);
    headGroup.add(skull);

    // Sharp Chiseled Brow Crest (V-shaped angular brow ridge over the visor)
    const browGeo = makeBeveledPlate(
      [
        [-0.36, 0.12],
        [0, 0.04],
        [0.36, 0.12],
        [0.32, 0.01],
        [0, -0.09],
        [-0.32, 0.01],
      ],
      0.08,
      0.018
    );
    const brow = new THREE.Mesh(browGeo, ceramicMat);
    brow.position.set(0, 0.16, 0.42);
    brow.rotation.x = 0.22;
    headGroup.add(brow);

    // Sharp V-Angled Glowing Visor Slit
    const vSlitLeft = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.022, 0.03), visorSlitMat);
    vSlitLeft.position.set(-0.14, 0.04, 0.44);
    vSlitLeft.rotation.z = -0.14;
    vSlitLeft.rotation.y = -0.34;
    headGroup.add(vSlitLeft);

    const vSlitRight = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.022, 0.03), visorSlitMat);
    vSlitRight.position.set(0.14, 0.04, 0.44);
    vSlitRight.rotation.z = 0.14;
    vSlitRight.rotation.y = 0.34;
    headGroup.add(vSlitRight);

    // Sharp Dark Recessed Visor Backing
    const slitBack = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.055, 0.05), carbonMat);
    slitBack.position.set(0, 0.05, 0.41);
    headGroup.add(slitBack);

    // Sharp Pointed Chin Guard Plate
    const chinGuardGeo = makeBeveledPlate(
      [
        [-0.18, 0.14],
        [0.18, 0.14],
        [0.1, -0.12],
        [0, -0.24],
        [-0.1, -0.12],
      ],
      0.08,
      0.015
    );
    const chinGuard = new THREE.Mesh(chinGuardGeo, ceramicSubMat);
    chinGuard.position.set(0, -0.26, 0.36);
    chinGuard.rotation.x = -0.3;
    headGroup.add(chinGuard);

    // Sharp Swept-Back Cyber Ear Fins & Hexagonal Ear Pods
    for (const side of [-1, 1]) {
      const earHex = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 6), ceramicSubMat);
      earHex.rotation.z = Math.PI / 2;
      earHex.position.set(side * 0.4, 0.04, -0.02);
      headGroup.add(earHex);

      const earCore = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.095, 6), carbonMat);
      earCore.rotation.z = Math.PI / 2;
      earCore.position.set(side * 0.41, 0.04, -0.02);
      headGroup.add(earCore);

      // Swept-back sharp cyber fin on each side of helmet
      const finGeo = makeBeveledPlate(
        [
          [0, 0],
          [0.05, 0.32],
          [-0.08, 0.14],
          [-0.04, -0.06],
        ],
        0.03,
        0.008
      );
      const fin = new THREE.Mesh(finGeo, ceramicMat);
      fin.position.set(side * 0.44, 0.22, -0.08);
      fin.rotation.y = side * 0.35;
      fin.rotation.z = side * -0.18;
      headGroup.add(fin);
    }

    // =========================================================
    // 5. SHARP WINGED SHOULDER PAULDRONS & FACETED ARMS
    // =========================================================
    const armGroups = [];
    const pauldronGeo = makeBeveledPlate(
      [
        [-0.28, 0.18],
        [0.14, 0.28],
        [0.42, 0.06], // razor-pointed outer shoulder tip!
        [0.24, -0.22],
        [-0.22, -0.14],
      ],
      0.26,
      0.03
    );

    for (const side of [-1, 1]) {
      const armRoot = new THREE.Group();
      armRoot.position.set(side * 0.94, 0.74, 0.02);
      upperBody.add(armRoot);

      // Exposed Angular Shoulder Joint
      const shoulderJoint = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 1), carbonMat);
      armRoot.add(shoulderJoint);

      // Razor-Sharp Winged Ceramic Pauldron
      const pauldron = new THREE.Mesh(pauldronGeo, ceramicMat);
      pauldron.scale.x = side;
      pauldron.position.set(side * 0.14, 0.1, 0.04);
      pauldron.rotation.z = side * -0.25;
      pauldron.rotation.y = side * -0.18;
      armRoot.add(pauldron);

      // Faceted Hexagonal Bicep Armor over dark inner core
      const upperInner = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.085, 0.92, 6), carbonMat);
      upperInner.position.set(side * 0.25, -0.45, 0.02);
      upperInner.rotation.z = side * 0.18;
      armRoot.add(upperInner);

      const bicepArmor = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.68, 6), ceramicMat);
      bicepArmor.position.set(side * 0.26, -0.44, 0.04);
      bicepArmor.rotation.z = side * 0.18;
      armRoot.add(bicepArmor);

      // Mechanical Elbow Joint
      const elbow = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), carbonMat);
      elbow.position.set(side * 0.35, -0.95, 0.04);
      armRoot.add(elbow);

      const elbowPin = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.26, 6), titaniumMat);
      elbowPin.rotation.z = Math.PI / 2;
      elbowPin.position.set(side * 0.35, -0.95, 0.04);
      armRoot.add(elbowPin);

      // Sharp Tapered Faceted Forearm Blade-Armor
      const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.085, 0.86, 6), ceramicMat);
      forearm.position.set(side * 0.45, -1.48, 0.08);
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

    // Sync rim lights & V-visor glow with active site theme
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
      className="pointer-events-none fixed inset-0 z-[1] opacity-45 [mask-image:radial-gradient(ellipse_68%_78%_at_50%_46%,black_32%,transparent_96%)]"
    />
  );
}
