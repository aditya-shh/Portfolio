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
    color: 0x0c100e,
    roughness: 0.42,
    metalness: 0.72,
    transparent: true,
    opacity: 1,
  });

  const deckMat = new THREE.MeshStandardMaterial({
    color: 0x111714,
    roughness: 0.58,
    metalness: 0.36,
    transparent: true,
    opacity: 1,
  });

  const trimNeonMat = new THREE.MeshStandardMaterial({
    color: 0x00ff66,
    emissive: 0x00ff66,
    emissiveIntensity: 0.9,
    roughness: 0.25,
    metalness: 0.2,
    transparent: true,
    opacity: 0.9,
  });

  const keycapMat = new THREE.MeshStandardMaterial({
    color: 0x171d1a,
    roughness: 0.7,
    metalness: 0.15,
    transparent: true,
    opacity: 1,
  });

  // 1. Floor-grounded heavy base plate (bottom at y = 0)
  const basePlate = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.04, 0.48), chassisMat);
  basePlate.position.set(0, 0.02, 0.02);
  basePlate.castShadow = true;
  basePlate.receiveShadow = true;
  group.add(basePlate);

  // 2. Angled dual-strut pedestal column
  const column = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.84, 0.12), chassisMat);
  column.position.set(0, 0.45, -0.1);
  column.rotation.x = 0.08;
  column.castShadow = true;
  group.add(column);

  // 3. Cantilevered console desk surface (keyboard height y = 0.86)
  const deskSlab = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.036, 0.52), deckMat);
  deskSlab.position.set(0, 0.85, 0.06);
  deskSlab.castShadow = true;
  deskSlab.receiveShadow = true;
  group.add(deskSlab);

  // 4. Front neon edge accent rail
  const frontRail = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.012, 0.012), trimNeonMat);
  frontRail.position.set(0, 0.85, 0.322);
  group.add(frontRail);

  // 5. Tilted mechanical keyboard slab & backlit strip (sits at z = +0.18, y = 0.88)
  const keyboardBase = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.02, 0.16), chassisMat);
  keyboardBase.position.set(0, 0.878, 0.18);
  keyboardBase.rotation.x = 0.06;
  keyboardBase.castShadow = true;
  group.add(keyboardBase);

  const keyGrid = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.012, 0.125), keycapMat);
  keyGrid.position.set(0, 0.892, 0.18);
  keyGrid.rotation.x = 0.06;
  group.add(keyGrid);

  const keyBacklight = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.004, 0.132), trimNeonMat);
  keyBacklight.position.set(0, 0.886, 0.18);
  keyBacklight.rotation.x = 0.06;
  group.add(keyBacklight);

  // 6. Monitor neck + outer metallic bezel
  const monitorNeck = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.3, 0.05), chassisMat);
  monitorNeck.position.set(0, 1.0, -0.14);
  monitorNeck.rotation.x = -0.14;
  group.add(monitorNeck);

  const monitorGroup = new THREE.Group();
  monitorGroup.position.set(0, 1.24, -0.09);
  monitorGroup.rotation.x = -0.14; // Tilted slightly upward toward standing hacker + camera
  group.add(monitorGroup);

  const monitorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.46, 0.028), chassisMat);
  monitorFrame.castShadow = true;
  monitorGroup.add(monitorFrame);

  const monitorRim = new THREE.Mesh(new THREE.BoxGeometry(0.79, 0.47, 0.012), trimNeonMat);
  monitorRim.position.set(0, 0, -0.006);
  monitorGroup.add(monitorRim);

  // 7. Live CanvasTexture holographic terminal screen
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

  const screenPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.73, 0.41), screenMat);
  screenPlane.position.set(0, 0, 0.016);
  monitorGroup.add(screenPlane);

  // Screen bounce illumination onto hacker's hands & hoodie
  const screenLight = new THREE.PointLight(0x00ff66, 1.15, 2.6);
  screenLight.position.set(0, 1.22, 0.18);
  group.add(screenLight);

  let lastDrawTime = -1;

  const updateScreen = (
    elapsed: number,
    phase: 'init' | 'approach' | 'hacking' | 'complete',
    hackProgress01: number,
  ) => {
    // Throttle canvas redraws to ~18fps to stay fast on software/mobile GPUs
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
    trimNeonMat.opacity = 0.9 * opacity;
    keycapMat.opacity = opacity;
    screenMat.opacity = opacity;
    screenLight.intensity = 1.15 * opacity;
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
