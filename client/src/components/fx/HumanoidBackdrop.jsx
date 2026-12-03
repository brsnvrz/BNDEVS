import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

function createStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x05050a);

  // Studio softbox reflection panels (gives glossy obsidian clearcoat mirror highlights!)
  const panelGeo = new THREE.PlaneGeometry(14, 6);
  const topMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  const topPanel = new THREE.Mesh(panelGeo, topMat);
  topPanel.position.set(0, 9, 4);
  topPanel.rotation.x = Math.PI / 2.2;
  envScene.add(topPanel);

  const leftMat = new THREE.MeshBasicMaterial({ color: 0xd8b4fe, side: THREE.DoubleSide });
  const leftPanel = new THREE.Mesh(new THREE.PlaneGeometry(8, 12), leftMat);
  leftPanel.position.set(-10, 2, 4);
  leftPanel.rotation.y = Math.PI / 2.4;
  envScene.add(leftPanel);

  const rightMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, side: THREE.DoubleSide });
  const rightPanel = new THREE.Mesh(new THREE.PlaneGeometry(8, 12), rightMat);
  rightPanel.position.set(10, 2, 4);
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
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.environment = createStudioEnvironment(renderer);

    const camera = new THREE.PerspectiveCamera(
      36,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.set(0, 0.45, 7.6);

    // Studio Lighting
    const ambient = new THREE.AmbientLight(0x9ca3af, 0.45);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(1.5, 6, 5);
    scene.add(keyLight);

    const rimLeft = new THREE.PointLight(0xc084fc, 16, 18);
    rimLeft.position.set(-4.5, 2.4, 2.5);
    scene.add(rimLeft);

    const rimRight = new THREE.PointLight(0x38bdf8, 14, 18);
    rimRight.position.set(4.5, 2.2, 2.5);
    scene.add(rimRight);

    const underFill = new THREE.PointLight(0xf472b6, 6, 14);
    underFill.position.set(0, -2.5, 3);
    scene.add(underFill);

    // PBR Materials (Glossy Piano-Black Obsidian + Dark Titanium Joints + Glowing Eyes)
    const obsidianMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b0c12,
      metalness: 0.78,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      reflectivity: 1.0,
    });

    const visorMat = new THREE.MeshPhysicalMaterial({
      color: 0x040508,
      metalness: 0.92,
      roughness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      reflectivity: 1.0,
    });

    const jointMat = new THREE.MeshStandardMaterial({
      color: 0x1d202b,
      metalness: 0.88,
      roughness: 0.34,
    });

    const chromeRingMat = new THREE.MeshStandardMaterial({
      color: 0xa1a1aa,
      metalness: 0.96,
      roughness: 0.14,
    });

    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });

    // Root Humanoid Group
    const robot = new THREE.Group();
    robot.position.set(0, -0.35, 0);
    scene.add(robot);

    const upperBody = new THREE.Group();
    robot.add(upperBody);

    // 1. Sculpted Seamless Obsidian Torso (Lathe profile)
    const torsoPoints = [
      new THREE.Vector2(0.01, -1.25),
      new THREE.Vector2(0.42, -1.2),
      new THREE.Vector2(0.56, -0.82),
      new THREE.Vector2(0.74, -0.1),
      new THREE.Vector2(0.95, 0.55),
      new THREE.Vector2(0.88, 0.9),
      new THREE.Vector2(0.42, 1.08),
      new THREE.Vector2(0.24, 1.12),
    ];
    const torsoGeo = new THREE.LatheGeometry(torsoPoints, 48);
    torsoGeo.scale(1.12, 1.0, 0.64);
    const torso = new THREE.Mesh(torsoGeo, obsidianMat);
    upperBody.add(torso);

    // Subtle collarbone ridge
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.045, 16, 36), chromeRingMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 1.11, 0.04);
    upperBody.add(collar);

    // Pelvis / Hip mechanical base
    const hipBase = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.38, 0.4, 24), jointMat);
    hipBase.position.set(0, -1.42, 0);
    robot.add(hipBase);

    for (const side of [-1, 1]) {
      const hipBall = new THREE.Mesh(new THREE.SphereGeometry(0.26, 24, 24), obsidianMat);
      hipBall.position.set(side * 0.48, -1.62, 0);
      robot.add(hipBall);

      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.8, 12, 24), obsidianMat);
      thigh.position.set(side * 0.52, -2.15, 0.04);
      robot.add(thigh);
    }

    // 2. Articulated Neck + Hydraulic Pistons
    const neckCol = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.21, 0.42, 24), jointMat);
    neckCol.position.set(0, 1.3, 0);
    upperBody.add(neckCol);

    for (const side of [-1, 1]) {
      const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.38, 12), chromeRingMat);
      piston.position.set(side * 0.14, 1.28, 0.1);
      piston.rotation.z = side * 0.15;
      upperBody.add(piston);
    }

    // 3. Mouse-Tracking 3D Head Group
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.82, 0.04);
    upperBody.add(headGroup);

    // Aerodynamic Sculpted Helmet
    const craniumGeo = new THREE.SphereGeometry(0.52, 48, 48);
    craniumGeo.scale(0.86, 1.12, 0.94);
    const cranium = new THREE.Mesh(craniumGeo, obsidianMat);
    headGroup.add(cranium);

    // Glossy Reflective Faceplate Visor
    const visorGeo = new THREE.SphereGeometry(0.495, 48, 48, -Math.PI * 0.36, Math.PI * 0.72, Math.PI * 0.22, Math.PI * 0.56);
    visorGeo.scale(0.85, 1.08, 0.96);
    const visor = new THREE.Mesh(visorGeo, visorMat);
    visor.position.set(0, -0.02, 0.04);
    headGroup.add(visor);

    // Subtle Chrome Jaw / Chin Trim
    const chinTrim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.015, 12, 32, Math.PI), chromeRingMat);
    chinTrim.position.set(0, -0.35, 0.24);
    chinTrim.rotation.x = Math.PI * 0.62;
    chinTrim.rotation.z = Math.PI;
    headGroup.add(chinTrim);

    // Dual Subtle Glowing Cyber Eyes inside Visor
    const eyesGroup = new THREE.Group();
    headGroup.add(eyesGroup);
    const leftEye = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.06, 8, 16), eyeMat);
    leftEye.rotation.z = Math.PI / 2;
    leftEye.position.set(-0.15, 0.03, 0.45);
    eyesGroup.add(leftEye);

    const rightEye = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.06, 8, 16), eyeMat);
    rightEye.rotation.z = Math.PI / 2;
    rightEye.position.set(0.15, 0.03, 0.45);
    eyesGroup.add(rightEye);

    // 4. Sculpted Arms & Forward-Posed Hands (Morph / Optimus silhouette)
    const armGroups = [];
    for (const side of [-1, 1]) {
      const armRoot = new THREE.Group();
      armRoot.position.set(side * 1.12, 0.72, 0.02);
      upperBody.add(armRoot);

      // Deltoid Shoulder Dome
      const shoulder = new THREE.Mesh(new THREE.CapsuleGeometry(0.27, 0.52, 16, 32), obsidianMat);
      shoulder.rotation.z = side * -0.42;
      shoulder.position.set(side * 0.18, -0.18, 0.05);
      armRoot.add(shoulder);

      // Elbow Joint Ring
      const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.18, 24, 24), jointMat);
      elbow.position.set(side * 0.44, -0.68, 0.18);
      armRoot.add(elbow);

      const elbowRing = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.02, 12, 24), chromeRingMat);
      elbowRing.position.set(side * 0.44, -0.68, 0.18);
      elbowRing.rotation.x = Math.PI / 2;
      armRoot.add(elbowRing);

      // Forearm reaching forward slightly
      const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.56, 16, 28), obsidianMat);
      forearm.position.set(side * 0.42, -0.66, 0.62);
      forearm.rotation.x = Math.PI / 2.25;
      forearm.rotation.z = side * 0.16;
      armRoot.add(forearm);

      // Stylized Sculpted Hand / Fist
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.19, 24, 24), obsidianMat);
      hand.scale.set(0.95, 1.05, 1.1);
      hand.position.set(side * 0.36, -0.58, 1.02);
      armRoot.add(hand);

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

    // Sync rim lights with active theme
    function syncThemeLights() {
      const styles = getComputedStyle(document.documentElement);
      const parseRgb = (v, fallback) => {
        const parts = (v || '').split(',').map((n) => Number(n.trim()));
        if (parts.length === 3 && parts.every((n) => !Number.isNaN(n))) {
          return new THREE.Color(parts[0] / 255, parts[1] / 255, parts[2] / 255);
        }
        return new THREE.Color(fallback);
      };
      rimLeft.color.copy(parseRgb(styles.getPropertyValue('--a1'), 0xc084fc));
      rimRight.color.copy(parseRgb(styles.getPropertyValue('--a3'), 0x38bdf8));
      underFill.color.copy(parseRgb(styles.getPropertyValue('--a2'), 0xf472b6));
    }

    let animId;
    let frame = 0;
    const clock = new THREE.Clock();

    function animate() {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      frame++;

      if (frame % 40 === 0) syncThemeLights();

      // Smooth Head Mouse Tracking (yaw left/right, pitch up/down)
      const desiredYaw = THREE.MathUtils.clamp(target.x * 0.62, -0.62, 0.62);
      const desiredPitch = THREE.MathUtils.clamp(-target.y * 0.38, -0.34, 0.34);

      headGroup.rotation.y += (desiredYaw - headGroup.rotation.y) * 0.085;
      headGroup.rotation.x += (desiredPitch - headGroup.rotation.x) * 0.085;
      headGroup.rotation.z += (-target.x * 0.09 - headGroup.rotation.z) * 0.06;

      // Subtle upper-body follow-through & breathing
      upperBody.rotation.y += (desiredYaw * 0.24 - upperBody.rotation.y) * 0.045;
      upperBody.position.y = Math.sin(t * 1.45) * 0.055;

      // Subtle arm breathing sway
      for (const { armRoot, side } of armGroups) {
        armRoot.rotation.x = Math.sin(t * 1.45 + side) * 0.04;
      }

      // Natural eye blink every ~4s
      const blinkCycle = t % 4.2;
      const isBlink = blinkCycle > 4.05;
      eyesGroup.scale.y = isBlink ? 0.12 : 1;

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
      className="pointer-events-none fixed inset-0 z-[3] opacity-75 [mask-image:radial-gradient(ellipse_75%_80%_at_50%_50%,black_45%,transparent_100%)]"
    />
  );
}
