import * as THREE from 'three';

export interface CyberTerminalInstance {
  group: THREE.Group;
  materials: Array<THREE.MeshStandardMaterial | THREE.MeshBasicMaterial | THREE.MeshPhysicalMaterial>;
  screenLight: THREE.PointLight;
  updateScreen: (
    elapsed: number,
    phase: 'init' | 'approach' | 'hacking' | 'complete',
    hackProgress01: number,
  ) => void;
  setOpacity: (opacity: number) => void;
  dispose: () => void;
}

const CODE_LINES = [
  '> ssh -i ~/.keys/root_node 10.42.0.19',
  'HANDSHAKE OK [TLS_1.3 / AES-256-GCM]',
  '> mount --ro /vault/identities',
  'SCANNING HASHES: 0x9F4A -> 0x00FF66',
  '> decrypt --target="ADITYA_RAJ_SHAH"',
  'BYPASSING PERIMETER FIREWALL... [OK]',
  'EXTRACTING PROFILE BANNER PAYLOAD...',
  'VERIFIED NODE: NCIT // KATHMANDU',
];

export function createCyberTerminal(maxAnisotropy: number): CyberTerminalInstance {
  const group = new THREE.Group();
  group.name = 'CyberTerminalDesk';

  const chassisMat = new THREE.MeshStandardMaterial({
    color: 0x0a0e0c,
    roughness: 0.38,
    metalness: 0.8,
    transparent: true,
    opacity: 1,
  });

  const deckMat = new THREE.MeshStandardMaterial({
    color: 0x0e1411,
    roughness: 0.45,
    metalness: 0.5,
    transparent: true,
    opacity: 1,
  });

  const trimNeonMat = new THREE.MeshStandardMaterial({
    color: 0x00ff66,
    emissive: 0x00ff66,
    emissiveIntensity: 1.1,
    roughness: 0.2,
    metalness: 0.1,
    transparent: true,
    opacity: 0.95,
  });

  const keycapMat = new THREE.MeshStandardMaterial({
    color: 0x141a17,
    roughness: 0.65,
    metalness: 0.2,
    transparent: true,
    opacity: 1,
  });

  // 1. Sleek, low-profile aerodynamic base foot
  const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.02, 24), chassisMat);
  baseRing.position.set(0, 0.01, 0.02);
  baseRing.castShadow = true;
  baseRing.receiveShadow = true;
  group.add(baseRing);

  const baseNeonRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.3, 0.005, 8, 32),
    trimNeonMat,
  );
  baseNeonRim.rotation.x = Math.PI / 2;
  baseNeonRim.position.set(0, 0.012, 0.02);
  group.add(baseNeonRim);

  // 2. Streamlined angled titanium console pillar with neon conduit
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.065, 0.85, 16), chassisMat);
  pillar.position.set(0, 0.44, -0.06);
  pillar.rotation.x = 0.09;
  pillar.castShadow = true;
  group.add(pillar);

  const pillarNeonConduit = new THREE.Mesh(
    new THREE.BoxGeometry(0.008, 0.8, 0.01),
    trimNeonMat,
  );
  pillarNeonConduit.position.set(0, 0.44, 0.005);
  pillarNeonConduit.rotation.x = 0.09;
  group.add(pillarNeonConduit);

  // 3. Ultra-thin floating console deck surface (keyboard height y = 0.86)
  const deskSlab = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.02, 0.42), deckMat);
  deskSlab.position.set(0, 0.85, 0.06);
  deskSlab.castShadow = true;
  deskSlab.receiveShadow = true;
  group.add(deskSlab);

  // Front neon edge accent
  const frontRail = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.006, 0.008), trimNeonMat);
  frontRail.position.set(0, 0.85, 0.268);
  group.add(frontRail);

  // 4. Low-profile tactile keyboard slab (z = +0.16, y = 0.87)
  const keyboardBase = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.014, 0.14), chassisMat);
  keyboardBase.position.set(0, 0.868, 0.16);
  keyboardBase.rotation.x = 0.06;
  keyboardBase.castShadow = true;
  group.add(keyboardBase);

  const keyGrid = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.008, 0.11), keycapMat);
  keyGrid.position.set(0, 0.878, 0.16);
  keyGrid.rotation.x = 0.06;
  group.add(keyGrid);

  const keyBacklight = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.003, 0.12), trimNeonMat);
  keyBacklight.position.set(0, 0.874, 0.16);
  keyBacklight.rotation.x = 0.06;
  group.add(keyBacklight);

  // 5. Sleek floating display mount & bezel-less terminal screen
  const monitorNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.28, 12), chassisMat);
  monitorNeck.position.set(0, 0.98, -0.12);
  monitorNeck.rotation.x = -0.14;
  group.add(monitorNeck);

  const monitorGroup = new THREE.Group();
  monitorGroup.position.set(0, 1.22, -0.08);
  monitorGroup.rotation.x = -0.14; // Tilted toward standing hacker
  group.add(monitorGroup);

  // Sleek minimalist bezel-less backplate
  const monitorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.42, 0.016), chassisMat);
  monitorFrame.castShadow = true;
  monitorGroup.add(monitorFrame);

  // Ultra-fine neon perimeter glow
  const monitorRim = new THREE.Mesh(new THREE.BoxGeometry(0.726, 0.426, 0.006), trimNeonMat);
  monitorRim.position.set(0, 0, -0.004);
  monitorGroup.add(monitorRim);

  // 6. Live CanvasTexture holographic terminal screen
  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 512;
  screenCanvas.height = 300;
  const screenTex = new THREE.CanvasTexture(screenCanvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  screenTex.anisotropy = maxAnisotropy;

  const screenMat = new THREE.MeshBasicMaterial({
    map: screenTex,
    transparent: true,
    opacity: 1,
  });

  const screenPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.4), screenMat);
  screenPlane.position.set(0, 0, 0.01);
  monitorGroup.add(screenPlane);

  // Screen bounce illumination onto hacker's hands & visor
  const screenLight = new THREE.PointLight(0x00ff66, 1.25, 2.8);
  screenLight.position.set(0, 1.2, 0.16);
  group.add(screenLight);

  let lastDrawTime = -1;

  const updateScreen = (
    elapsed: number,
    phase: 'init' | 'approach' | 'hacking' | 'complete',
    hackProgress01: number,
  ) => {
    // Throttle canvas redraws to ~18fps
    if (elapsed - lastDrawTime < 0.055 && phase !== 'complete') return;
    lastDrawTime = elapsed;

    const ctx = screenCanvas.getContext('2d');
    if (!ctx) return;

    const w = screenCanvas.width;
    const h = screenCanvas.height;

    ctx.fillStyle = '#020704';
    ctx.fillRect(0, 0, w, h);

    // Subtle scanline grid
    ctx.fillStyle = 'rgba(0, 255, 102, 0.04)';
    for (let y = 0; y < h; y += 6) {
      ctx.fillRect(0, y, w, 1);
    }

    // Header bar
    ctx.fillStyle = '#071A0F';
    ctx.fillRect(0, 0, w, 32);
    ctx.fillStyle = '#00FF66';
    ctx.font = '700 14px "JetBrains Mono", monospace';
    ctx.fillText('SYS // ROOT_TERM v4.2', 16, 21);
    ctx.textAlign = 'right';
    ctx.fillStyle = phase === 'complete' ? '#00FF66' : '#6EE7B7';
    ctx.fillText(
      phase === 'hacking' ? 'INTRUSION ACTIVE' : phase === 'complete' ? 'ACCESS GRANTED' : 'STANDBY',
      w - 16,
      21,
    );
    ctx.textAlign = 'left';

    const cursorVisible = Math.floor(elapsed * 3.5) % 2 === 0;

    if (phase === 'init' || phase === 'approach') {
      ctx.fillStyle = '#00FF66';
      ctx.font = '600 15px "JetBrains Mono", monospace';
      ctx.fillText('> INITIALIZING SYSTEM...', 20, 74);
      if (elapsed > 0.65) {
        ctx.fillText('> CONNECTING TO NETWORK...', 20, 104);
      }
      if (elapsed > 1.35) {
        ctx.fillText('> SEARCHING FOR IDENTITY...', 20, 134);
      }
      if (cursorVisible) {
        ctx.fillRect(20, 158, 12, 18);
      }
    } else {
      // Scrolling cyber intrusion lines
      ctx.font = '500 13px "JetBrains Mono", monospace';
      const activeLines = Math.min(
        CODE_LINES.length,
        2 + Math.floor(hackProgress01 * CODE_LINES.length),
      );
      for (let i = 0; i < activeLines; i++) {
        const isLast = i === activeLines - 1;
        ctx.fillStyle = isLast ? '#00FF66' : 'rgba(110, 231, 183, 0.78)';
        const line = CODE_LINES[i];
        ctx.fillText(line + (isLast && cursorVisible && phase === 'hacking' ? '_' : ''), 18, 66 + i * 22);
      }

      // Progress bar at bottom
      const pct = Math.min(100, Math.round(hackProgress01 * 100));
      const barX = 18;
      const barY = h - 46;
      const barW = w - 36;
      ctx.strokeStyle = 'rgba(0, 255, 102, 0.5)';
      ctx.lineWidth = 2;
      ctx.strokeRect(barX, barY, barW, 18);

      ctx.fillStyle = '#00FF66';
      ctx.fillRect(barX + 3, barY + 3, ((barW - 6) * pct) / 100, 12);

      ctx.font = '700 13px "JetBrains Mono", monospace';
      ctx.fillText(
        pct >= 100 ? 'IDENTITY LOCATED // ACCESS GRANTED' : `DECRYPTING IDENTITY... ${pct}%`,
        barX,
        barY - 10,
      );
    }

    // Animated scan sweep line during hacking
    if (phase === 'hacking') {
      const sweepY = ((elapsed * 140) % (h - 32)) + 32;
      const grad = ctx.createLinearGradient(0, sweepY - 12, 0, sweepY + 12);
      grad.addColorStop(0, 'rgba(0, 255, 102, 0)');
      grad.addColorStop(0.5, 'rgba(0, 255, 102, 0.22)');
      grad.addColorStop(1, 'rgba(0, 255, 102, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, sweepY - 12, w, 24);
    }

    screenTex.needsUpdate = true;
  };

  const materials: Array<THREE.MeshStandardMaterial | THREE.MeshBasicMaterial | THREE.MeshPhysicalMaterial> = [
    chassisMat,
    deckMat,
    trimNeonMat,
    keycapMat,
    screenMat,
  ];

  const setOpacity = (opacity: number) => {
    chassisMat.opacity = opacity;
    deckMat.opacity = opacity;
    trimNeonMat.opacity = 0.95 * opacity;
    keycapMat.opacity = opacity;
    screenMat.opacity = opacity;
    screenLight.intensity = 1.25 * opacity;
  };

  const dispose = () => {
    screenTex.dispose();
  };

  return {
    group,
    materials,
    screenLight,
    updateScreen,
    setOpacity,
    dispose,
  };
}
