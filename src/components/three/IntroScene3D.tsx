import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import gsap from 'gsap';
import { motion } from 'motion/react';
import {
  applyStudioEnvironment,
  createConfiguredRenderer,
  detectSoftwareGl,
  disposeSceneResources,
  isWebGLAvailable,
  scheduleAfterDraw,
} from '../../lib/webgl';
import { siteConfig } from '../../config/site';
import { introConfig } from '../../config/intro';
import { useAppContext } from '../../context/ThemeContext';
import { soundEngine } from '../../lib/audio';
import { createHackerCharacterRig, type HackerRigInstance } from './hackerCharacterRig';
import { createCyberTerminal } from './cyberTerminalMesh';
import { ArrowRight, GripVertical, Terminal, User, Volume2, VolumeX } from 'lucide-react';
import { usePortfolioData } from '../../context/PortfolioDataContext';
import { formatVisitorDigits, useVisitorCounter } from '../../hooks/useVisitorCounter';

interface IntroScene3DProps {
  onComplete: () => void;
}

const _handWorldPos = new THREE.Vector3();
const _targetCardPos = new THREE.Vector3();
const _prevCardPos = new THREE.Vector3();
const _tempColor = new THREE.Color();

const BINARY_ROW_A =
  '0101010101 10101001 01101100 0101010101 11001010 0101010101 10010110 0101010101 ';
const BINARY_ROW_B =
  '1010011010 0101010101 00110101 1010101010 01011001 0101010101 11010010 0101010101 ';

function createBinaryGlyphTexture(digit: '0' | '1'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 64, 64);
  ctx.shadowColor = '#00FF66';
  ctx.shadowBlur = 10;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 42px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(digit, 32, 32);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRoundedCardGeometry(
  width: number,
  height: number,
  depth: number,
  radius: number,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  shape.moveTo(-hw + radius, -hh);
  shape.lineTo(hw - radius, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + radius);
  shape.lineTo(hw, hh - radius);
  shape.quadraticCurveTo(hw, hh, hw - radius, hh);
  shape.lineTo(-hw + radius, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - radius);
  shape.lineTo(-hw, -hh + radius);
  shape.quadraticCurveTo(-hw, -hh, -hw + radius, -hh);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

function drawIdentityCardTexture(
  canvas: HTMLCanvasElement,
  photoImg: HTMLImageElement | null,
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Dark obsidian holographic glass background
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#070E0A');
  grad.addColorStop(0.55, '#030604');
  grad.addColorStop(1, '#09140E');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle circuit grid lines
  ctx.strokeStyle = 'rgba(0, 255, 102, 0.07)';
  ctx.lineWidth = 1;
  for (let x = 40; x < w; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 40; y < h; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Neon green border outline
  ctx.strokeStyle = 'rgba(0, 255, 102, 0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, w - 36, h - 36);

  // Corner alignment brackets
  ctx.strokeStyle = '#00FF66';
  ctx.lineWidth = 4;
  const bracket = 34;
  const pad = 18;
  ctx.beginPath();
  ctx.moveTo(pad, pad + bracket);
  ctx.lineTo(pad, pad);
  ctx.lineTo(pad + bracket, pad);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(w - pad - bracket, pad);
  ctx.lineTo(w - pad, pad);
  ctx.lineTo(w - pad, pad + bracket);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(pad, h - pad - bracket);
  ctx.lineTo(pad, h - pad);
  ctx.lineTo(pad + bracket, h - pad);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(w - pad - bracket, h - pad);
  ctx.lineTo(w - pad, h - pad);
  ctx.lineTo(w - pad, h - pad - bracket);
  ctx.stroke();

  // Header
  ctx.fillStyle = '#00FF66';
  ctx.font = '600 24px "JetBrains Mono", monospace';
  ctx.fillText(introConfig.card.badge, 52, 72);

  ctx.fillStyle = '#8FA195';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText('IDENTITY // NODE_01', w - 52, 70);
  ctx.textAlign = 'left';

  // Left replaceable portrait slot
  const px = 54;
  const py = 112;
  const pw = 250;
  const ph = 320;

  ctx.fillStyle = '#0B120E';
  ctx.fillRect(px, py, pw, ph);
  ctx.strokeStyle = 'rgba(0, 255, 102, 0.48)';
  ctx.lineWidth = 2;
  ctx.strokeRect(px, py, pw, ph);

  if (photoImg && photoImg.complete && photoImg.naturalWidth > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(px + 2, py + 2, pw - 4, ph - 4);
    ctx.clip();
    const scale = Math.max(
      (pw - 4) / photoImg.naturalWidth,
      (ph - 4) / photoImg.naturalHeight,
    );
    const dw = photoImg.naturalWidth * scale;
    const dh = photoImg.naturalHeight * scale;
    const offsetY = Math.min(0, (ph - dh) * 0.28);
    ctx.drawImage(photoImg, px + (pw - dw) / 2, py + offsetY, dw, dh);
    ctx.restore();

    // Glowing neon border around photo
    ctx.strokeStyle = '#00FF66';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(px + 2, py + 2, pw - 4, ph - 4);

    // Cyber corner brackets
    ctx.strokeStyle = '#00FF66';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(px, py + 18);
    ctx.lineTo(px, py);
    ctx.lineTo(px + 18, py);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(px + pw - 18, py);
    ctx.lineTo(px + pw, py);
    ctx.lineTo(px + pw, py + 18);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(px, py + ph - 18);
    ctx.lineTo(px, py + ph);
    ctx.lineTo(px + 18, py + ph);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(px + pw - 18, py + ph);
    ctx.lineTo(px + pw, py + ph);
    ctx.lineTo(px + pw, py + ph - 18);
    ctx.stroke();
  } else {
    ctx.fillStyle = 'rgba(0, 255, 102, 0.14)';
    ctx.beginPath();
    ctx.arc(px + pw / 2, py + 112, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(px + pw / 2, py + 252, 76, Math.PI, 0);
    ctx.fill();

    ctx.fillStyle = '#8FA195';
    ctx.font = '500 16px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(introConfig.card.placeholderLabel, px + pw / 2, py + ph - 26);
    ctx.textAlign = 'left';
  }

  // Right identity typography block
  const tx = 348;
  ctx.fillStyle = 'rgba(0, 255, 102, 0.16)';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText('0101010101 10101001 0101010101', tx, 198);
  ctx.fillText('1010011010 01010101 1101001010', tx, 224);

  ctx.fillStyle = '#8FA195';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText('KATHMANDU, NEPAL · NCIT', tx, 165);

  ctx.fillStyle = '#F4F7F1';
  ctx.font = '700 44px "Space Grotesk", sans-serif';
  ctx.fillText(introConfig.card.fullName, tx, 232);

  ctx.fillStyle = '#00FF66';
  ctx.fillRect(tx, 258, 120, 4);

  ctx.fillStyle = '#F4F7F1';
  ctx.font = '600 24px "Space Grotesk", sans-serif';
  ctx.fillText(introConfig.card.rolePrimary, tx, 314);

  ctx.fillStyle = '#00FF66';
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillText(introConfig.card.roleSecondary, tx, 358);

  // Bottom signature strip
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(54, h - 98, w - 108, 2);
  ctx.fillStyle = '#8FA195';
  ctx.font = '500 16px "JetBrains Mono", monospace';
  ctx.fillText(siteConfig.website.replace('https://', ''), 54, h - 58);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#00FF66';
  ctx.fillText(siteConfig.signature, w - 54, h - 58);
  ctx.textAlign = 'left';
}

function IntroTerminalWelcomeBanner({
  visible,
  assignedNumber,
  loading,
}: {
  visible: boolean;
  assignedNumber: number | null;
  loading: boolean;
}) {
  const fullWelcomeText =
    assignedNumber !== null
      ? `WELCOME! YOU ARE VISITOR #${formatVisitorDigits(assignedNumber, 6)}`
      : loading
        ? 'SYNCING VISITOR SESSION...'
        : 'WELCOME TO MY PORTFOLIO';

  const [typedLength, setTypedLength] = useState(0);

  useEffect(() => {
    if (!visible) {
      setTypedLength(0);
      return;
    }
    setTypedLength(0);
    const id = window.setInterval(() => {
      setTypedLength((prev) => {
        if (prev >= fullWelcomeText.length) {
          window.clearInterval(id);
          return prev;
        }
        return prev + 1;
      });
    }, 24);
    return () => window.clearInterval(id);
  }, [visible, fullWelcomeText]);

  if (!visible) return null;

  return (
    <div className="absolute bottom-5 left-5 z-30 pointer-events-auto max-w-[calc(100vw-2.5rem)] sm:max-w-md">
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-xl border border-[#00FF41]/55 bg-[#050907]/95 backdrop-blur-md px-4 py-3 shadow-xl shadow-[#00FF41]/15 intro-neon-outline font-mono text-[11px] sm:text-xs leading-relaxed intro-glitch-active"
      >
        <div className="text-[#9CA3AF]">
          <span className="text-[#6BFF91]">root@aditya:~$</span> echo &quot;Welcome to my portfolio&quot;
        </div>
        <div className="mt-1.5 font-bold tracking-wider text-[#00FF41]">
          {fullWelcomeText.slice(0, typedLength)}
        </div>
        <div className="mt-1.5 text-[#9CA3AF]">
          <span className="text-[#6BFF91]">root@aditya:~$</span>{' '}
          <span className="inline-block w-2 h-3.5 bg-[#00FF41] align-middle terminal-cursor-blink" />
        </div>
      </motion.div>
    </div>
  );
}

export function IntroScene3D({ onComplete }: IntroScene3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasMountRef = useRef<HTMLDivElement>(null);
  const fallbackRainCanvasRef = useRef<HTMLCanvasElement>(null);

  const { setIntroTransitioning, soundEnabled, toggleSound } = useAppContext();
  const [photoFailed, setPhotoFailed] = useState(false);
  const [useLightweightMode] = useState(
    () => typeof window !== 'undefined' && (window.innerWidth < 768 || !isWebGLAvailable()),
  );

  // Terminal HUD + Identity Card choreography states
  const [terminalVisible, setTerminalVisible] = useState(true);
  const [terminalLines, setTerminalLines] = useState<string[]>([introConfig.terminal.initLines[0]]);
  const [hackProgress, setHackProgress] = useState<number | null>(null);

  const [overlayPhase, setOverlayPhase] = useState<
    'hidden' | 'centerReady' | 'hanging' | 'settled' | 'exiting'
  >(() => (useLightweightMode ? 'hidden' : 'centerReady'));
  const [glitchActive, setGlitchActive] = useState(false);
  const [revealVisible, setRevealVisible] = useState(false);

  const {
    assignedNumber,
    count: globalVisitorCount,
    loading: visitorLoading,
  } = useVisitorCounter();
  const displayVisitorNumber = assignedNumber ?? globalVisitorCount;

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const setTransitioningRef = useRef(setIntroTransitioning);
  setTransitioningRef.current = setIntroTransitioning;

  const { profile } = usePortfolioData();

  const candidatePhoto =
    profile?.profile_image_url ||
    siteConfig.assets.photoUrl ||
    '/images/profile/aditya.png' ||
    '/images/profile/aditya.jpg';

  const activePhotoSrc = !photoFailed ? candidatePhoto : '/images/profile/aditya.png';

  // Desktop 3D Cyberpunk Opening: Init -> Hacker Enters -> System Hack -> Banner Discovery -> Physical Heist -> Reveal -> Activation
  useEffect(() => {
    if (useLightweightMode) return;
    const container = canvasMountRef.current;
    const rootDom = containerRef.current;
    if (!container || !rootDom) return;

    const isSoftwareGl = detectSoftwareGl();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);
    scene.fog = new THREE.FogExp2(0x000000, 0.088);

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 50);
    const baseCamZ = 4.25;
    camera.position.set(-1.1, 1.08, 3.85);
    camera.lookAt(-0.45, 1.1, 0.85);

    const renderer = createConfiguredRenderer(container, isSoftwareGl, false);
    const envTex = applyStudioEnvironment(renderer, scene);

    // 3-Point Cyberpunk Lighting + Volumetric Rim Cone
    scene.add(new THREE.HemisphereLight(0x1e3826, 0x020302, 0.45));

    const keyLight = new THREE.DirectionalLight(0xe4f5e9, 1.05);
    keyLight.position.set(2.4, 4.4, 3.4);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 14;
    keyLight.shadow.camera.left = -3.4;
    keyLight.shadow.camera.right = 3.4;
    keyLight.shadow.camera.top = 3.4;
    keyLight.shadow.camera.bottom = -1;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    // Neon green rim light sculpting hooded silhouette
    const rimLight = new THREE.SpotLight(0x00ff66, 16, 13, Math.PI * 0.36, 0.65, 1.2);
    rimLight.position.set(-2.3, 3.3, -1.6);
    rimLight.target.position.set(-0.2, 1.25, 0.9);
    scene.add(rimLight, rimLight.target);

    const secondaryRim = new THREE.DirectionalLight(0x10b981, 0.9);
    secondaryRim.position.set(2.4, 2.5, -2.2);
    scene.add(secondaryRim);

    // Subtle volumetric spotlight cone mesh
    const coneMat = new THREE.MeshBasicMaterial({
      color: 0x00ff66,
      transparent: true,
      opacity: 0.045,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const volCone = new THREE.Mesh(new THREE.ConeGeometry(1.9, 4.2, 24, 1, true), coneMat);
    volCone.position.set(-0.25, 2.1, 0.85);
    volCone.rotation.z = -0.14;
    scene.add(volCone);

    // Grounded Dark Reflective Floor + Subtle Grid
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(26, 26),
      new THREE.MeshStandardMaterial({
        color: 0x030504,
        roughness: 0.34,
        metalness: 0.42,
      }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const gridHelper = new THREE.GridHelper(20, 32, 0x0d331d, 0x06140c);
    gridHelper.position.y = 0.004;
    const gridMat = gridHelper.material as THREE.Material;
    gridMat.transparent = true;
    gridMat.opacity = 0.38;
    scene.add(gridHelper);

    // 3D Matrix Binary Digital Rain
    const rainCount = introConfig.rain.desktopCount;
    const tex0 = createBinaryGlyphTexture('0');
    const tex1 = createBinaryGlyphTexture('1');
    const digitGeo = new THREE.PlaneGeometry(0.135, 0.135);

    const mat0 = new THREE.MeshBasicMaterial({
      map: tex0,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const mat1 = new THREE.MeshBasicMaterial({
      map: tex1,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const half = Math.floor(rainCount / 2);
    const mesh0 = new THREE.InstancedMesh(digitGeo, mat0, half);
    const mesh1 = new THREE.InstancedMesh(digitGeo, mat1, rainCount - half);
    mesh0.frustumCulled = false;
    mesh1.frustumCulled = false;
    scene.add(mesh0, mesh1);

    const rainSeeds = Array.from({ length: rainCount }, (_, i) => {
      const z = -6.4 + Math.random() * 7.6;
      const depthNorm = (z + 6.4) / 7.6;
      const scale = 0.5 + depthNorm * 0.92;
      return {
        x: (Math.random() - 0.5) * 11.5,
        y: Math.random() * 6.5 - 0.2,
        z,
        scale,
        speed:
          introConfig.rain.minSpeed +
          Math.random() * (introConfig.rain.maxSpeed - introConfig.rain.minSpeed),
        isBright: i % 4 === 0,
        alpha: 0.25 + depthNorm * 0.65,
      };
    });

    let idx0 = 0;
    let idx1 = 0;
    for (let i = 0; i < rainSeeds.length; i++) {
      const s = rainSeeds[i];
      _tempColor
        .set(s.isBright ? introConfig.rain.highlightColor : introConfig.rain.primaryColor)
        .multiplyScalar(s.alpha);
      if (i % 2 === 0 && idx0 < mesh0.count) {
        mesh0.setColorAt(idx0++, _tempColor);
      } else if (idx1 < mesh1.count) {
        mesh1.setColorAt(idx1++, _tempColor);
      }
    }
    if (mesh0.instanceColor) mesh0.instanceColor.needsUpdate = true;
    if (mesh1.instanceColor) mesh1.instanceColor.needsUpdate = true;

    // Floating Atmospheric Green Dust Particles
    const dustCount = 160;
    const dustPositions = new Float32Array(dustCount * 3);
    const dustSpeeds = new Float32Array(dustCount);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 7.5;
      dustPositions[i * 3 + 1] = 0.2 + Math.random() * 3.4;
      dustPositions[i * 3 + 2] = -2.2 + Math.random() * 4.5;
      dustSpeeds[i] = 0.08 + Math.random() * 0.14;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0x00ff66,
      size: 0.024,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // Energy Trail & Reveal Sparkle Particles (emitted along hand/banner path during drag)
    const trailCount = 48;
    const trailPositions = new Float32Array(trailCount * 3);
    const trailVelocities = new Float32Array(trailCount * 3);
    const trailLife = new Float32Array(trailCount);
    for (let i = 0; i < trailCount; i++) {
      trailLife[i] = 0;
      trailPositions[i * 3 + 1] = -10;
    }
    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
    const trailMat = new THREE.PointsMaterial({
      color: 0x00ff66,
      size: 0.042,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const trailPoints = new THREE.Points(trailGeo, trailMat);
    trailPoints.frustumCulled = false;
    scene.add(trailPoints);
    let trailCursor = 0;

    // 3D Cyber Terminal Desk Workstation (angled 3/4 toward hacker & camera)
    const cyberTerminal = createCyberTerminal(renderer.capabilities.getMaxAnisotropy());
    const termX = -0.88;
    const termZ = 0.88;
    const termYaw = 1.107; // Faces (+0.89, +0.45) directly toward hacker at (-0.32, 1.16)
    cyberTerminal.group.position.set(termX, 0, termZ);
    cyberTerminal.group.rotation.y = termYaw;
    scene.add(cyberTerminal.group);

    // Top-Right Floating Holographic Profile Banner
    const initialBannerX = 1.04;
    const initialBannerY = 2.04;
    const initialBannerZ = 1.22;

    const cardGroup = new THREE.Group();
    cardGroup.position.set(initialBannerX, initialBannerY, initialBannerZ);
    cardGroup.rotation.set(0.05, -0.22, -0.14);
    scene.add(cardGroup);

    const cardWidth = 0.86;
    const cardHeight = 0.52;
    const cardBodyGeo = createRoundedCardGeometry(cardWidth, cardHeight, 0.016, 0.028);
    const cardGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0a120d,
      roughness: 0.14,
      metalness: 0.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      transparent: true,
      opacity: 0.94,
    });
    const cardBodyMesh = new THREE.Mesh(cardBodyGeo, cardGlassMat);
    cardBodyMesh.castShadow = !isSoftwareGl;
    cardGroup.add(cardBodyMesh);

    const rimEdgeMat = new THREE.MeshStandardMaterial({
      color: 0x00ff66,
      emissive: 0x00ff66,
      emissiveIntensity: 0.65,
      roughness: 0.24,
      metalness: 0.85,
      transparent: true,
      opacity: 0.85,
    });
    const bezelTop = new THREE.Mesh(
      new THREE.BoxGeometry(cardWidth * 0.94, 0.008, 0.022),
      rimEdgeMat,
    );
    bezelTop.position.set(0, cardHeight / 2 + 0.002, 0);
    const bezelBottom = new THREE.Mesh(
      new THREE.BoxGeometry(cardWidth * 0.94, 0.008, 0.022),
      rimEdgeMat,
    );
    bezelBottom.position.set(0, -cardHeight / 2 - 0.002, 0);
    cardGroup.add(bezelTop, bezelBottom);

    const tetherMat = new THREE.MeshBasicMaterial({
      color: 0x00ff66,
      transparent: true,
      opacity: 0.72,
    });
    const tetherMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 1.35, 6), tetherMat);
    tetherMesh.position.set(initialBannerX + 0.24, initialBannerY + 0.9, initialBannerZ);
    scene.add(tetherMesh);

    const cardCanvas = document.createElement('canvas');
    cardCanvas.width = 1024;
    cardCanvas.height = 620;
    drawIdentityCardTexture(cardCanvas, null);

    const cardTex = new THREE.CanvasTexture(cardCanvas);
    cardTex.colorSpace = THREE.SRGBColorSpace;
    cardTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const cardFaceMat = new THREE.MeshBasicMaterial({
      map: cardTex,
      transparent: true,
      opacity: 0.98,
    });
    const cardFaceMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(cardWidth - 0.02, cardHeight - 0.02),
      cardFaceMat,
    );
    cardFaceMesh.position.set(0, 0, 0.013);
    cardGroup.add(cardFaceMesh);

    const tryLoadImage = (src: string) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        drawIdentityCardTexture(cardCanvas, img);
        cardTex.needsUpdate = true;
      };
      img.onerror = () => {
        if (src !== '/images/profile/aditya.png') {
          tryLoadImage('/images/profile/aditya.png');
        }
      };
      img.src = src;
      if (img.complete && img.naturalWidth > 0) {
        drawIdentityCardTexture(cardCanvas, img);
        cardTex.needsUpdate = true;
      }
    };

    if (activePhotoSrc) {
      tryLoadImage(activePhotoSrc);
    } else {
      tryLoadImage('/images/profile/aditya.png');
    }

    const cardGlowLight = new THREE.PointLight(0x00ff66, 0.95, 3.2);
    cardGlowLight.position.set(0, 0, 0.25);
    cardGroup.add(cardGlowLight);

    // Rigged Humanoid Hacker Character
    const activeRig: HackerRigInstance = createHackerCharacterRig();
    const startCharX = -2.42;
    const startCharZ = 1.48;
    activeRig.group.position.set(startCharX, 0, startCharZ);
    activeRig.group.rotation.y = 1.38;
    scene.add(activeRig.group);

    let customGlbMixer: THREE.AnimationMixer | null = null;
    let customGlbRoot: THREE.Group | null = null;
    let customLeftHandBone: THREE.Object3D | null = null;
    let customGlbActions: Partial<
      Record<keyof HackerRigInstance['actions'], THREE.AnimationAction>
    > = {};

    if (introConfig.character.hasCustomGlb) {
      const loader = new GLTFLoader();
      loader.load(
        introConfig.character.glbUrl,
        (gltf) => {
          customGlbRoot = gltf.scene;
          customGlbRoot.position.copy(activeRig.group.position);
          customGlbRoot.rotation.copy(activeRig.group.rotation);
          customGlbRoot.traverse((obj) => {
            if ((obj as THREE.Mesh).isMesh) {
              obj.castShadow = !isSoftwareGl;
            }
          });
          customGlbMixer = new THREE.AnimationMixer(customGlbRoot);
          const names = introConfig.character.clipNames;
          const mapClip = (
            key: keyof HackerRigInstance['actions'],
            clipName: string,
            once = false,
          ) => {
            const clip = THREE.AnimationClip.findByName(gltf.animations, clipName);
            if (!clip || !customGlbMixer) return;
            const act = customGlbMixer.clipAction(clip);
            if (once) {
              act.setLoop(THREE.LoopOnce, 1);
              act.clampWhenFinished = true;
            }
            customGlbActions[key] = act;
          };
          mapClip('idle', names.idle);
          mapClip('walk', names.walk);
          mapClip('type', names.type);
          mapClip('reach', names.reach, true);
          mapClip('grab', names.grab, true);
          mapClip('pull', names.pull, true);
          mapClip('release', names.release, true);
          mapClip('stepAside', names.stepAside, true);

          customLeftHandBone =
            customGlbRoot.getObjectByName(introConfig.character.leftHandBoneName) ?? null;

          scene.remove(activeRig.group);
          scene.add(customGlbRoot);
        },
        undefined,
        () => {},
      );
    }

    const animState = {
      rainOpacity: 0,
      dustOpacity: 0,
      terminalOpacity: 0,
      terminalPhase: 'init' as 'init' | 'approach' | 'hacking' | 'complete',
      hackProgress01: 0,
      charX: startCharX,
      charZ: startCharZ,
      charYaw: 1.38,
      charOpacity: 0,
      cardOpacity: 0,
      tetherOpacity: 0,
      gripBlend: 0,
      cardSwayWeight: 1,
      cardFreeX: initialBannerX,
      cardFreeY: initialBannerY,
      cardFreeZ: initialBannerZ,
      cardFreeYaw: -0.22,
      cardFreeTiltZ: -0.14,
      cardScale: 1,
      trailEmission: 0,
      shakeStrength: 0,
      camX: -1.1,
      camY: 1.08,
      camZ: 3.85,
      lookX: -0.45,
      lookY: 1.1,
      lookZ: 0.85,
    };

    let currentActionName: keyof HackerRigInstance['actions'] = 'idle';
    const playRigAction = (nextName: keyof HackerRigInstance['actions'], fadeSec = 0.22) => {
      if (currentActionName === nextName) return;
      const prevAction = customGlbMixer
        ? customGlbActions[currentActionName]
        : activeRig.actions[currentActionName];
      const nextAction = customGlbMixer
        ? customGlbActions[nextName]
        : activeRig.actions[nextName];
      if (!nextAction) return;
      nextAction.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).play();
      if (prevAction && prevAction !== nextAction) {
        prevAction.crossFadeTo(nextAction, fadeSec, true);
      }
      currentActionName = nextName;
    };

    activeRig.actions.idle.play();

    // Master 7-Scene GSAP Choreography
    const gsCtx = gsap.context(() => {
      const T = introConfig.timeline;
      const tl = gsap.timeline({
        onComplete: () => {
          onCompleteRef.current();
        },
      });

      // SCENE 1 (0 - 1.95s): System Initialization
      tl.call(() => soundEngine.startAmbientDrone(), [], 0.05);
      tl.to(animState, { rainOpacity: 1, dustOpacity: 0.45, terminalOpacity: 1, duration: 0.9, ease: 'power2.out' }, 0.0);
      tl.call(
        () => {
          setTerminalLines([
            introConfig.terminal.initLines[0],
            introConfig.terminal.initLines[1],
          ]);
          soundEngine.playKeystroke();
        },
        [],
        0.65,
      );
      tl.call(
        () => {
          setTerminalLines([...introConfig.terminal.initLines]);
          soundEngine.playKeystroke();
        },
        [],
        1.3,
      );

      // SCENE 2 (1.95 - 4.05s): Hacker Enters from Left & Walks to 3D Computer Terminal
      tl.call(
        () => {
          animState.terminalPhase = 'approach';
          playRigAction('walk', 0.18);
          soundEngine.playFootstep();
        },
        [],
        T.walkStart,
      );
      tl.to(animState, { charOpacity: 1, duration: 0.35, ease: 'power2.out' }, T.walkStart);
      tl.to(
        animState,
        {
          charX: -0.32,
          charZ: 1.16,
          duration: 1.65,
          ease: 'power2.inOut',
        },
        T.walkStart,
      );
      // Turn smoothly toward the 3D terminal screen & keyboard
      tl.to(
        animState,
        {
          charYaw: -2.034,
          duration: 0.48,
          ease: 'power2.inOut',
        },
        T.walkStart + 1.5,
      );
      // Low-angle tracking camera follows hacker to workstation
      tl.to(
        animState,
        {
          camX: 0.48,
          camY: 1.38,
          camZ: 3.35,
          lookX: -0.54,
          lookY: 1.18,
          lookZ: 0.95,
          duration: 2.0,
          ease: 'power2.inOut',
        },
        T.walkStart,
      );
      tl.call(() => soundEngine.playFootstep(), [], T.walkStart + 0.55);
      tl.call(() => soundEngine.playFootstep(), [], T.walkStart + 1.1);

      // SCENE 3 (4.05 - 6.05s): System Hacking & Rapid Typing on 3D Keyboard
      tl.call(
        () => {
          animState.terminalPhase = 'hacking';
          playRigAction('type', 0.2);
          setTerminalLines([introConfig.terminal.hackLines[0]]);
          setHackProgress(12);
        },
        [],
        T.hackStart,
      );
      tl.to(
        animState,
        {
          hackProgress01: 1,
          duration: 1.85,
          ease: 'power1.inOut',
        },
        T.hackStart + 0.05,
      );

      // Keystroke bursts & HUD hacking milestones
      for (let k = 0; k < 10; k++) {
        tl.call(() => soundEngine.playKeystroke(), [], T.hackStart + 0.14 + k * 0.16);
      }
      tl.call(
        () => {
          setTerminalLines([
            introConfig.terminal.hackLines[0],
            introConfig.terminal.hackLines[1],
          ]);
          setHackProgress(48);
        },
        [],
        T.hackStart + 0.62,
      );
      tl.call(
        () => {
          setTerminalLines([
            introConfig.terminal.hackLines[0],
            introConfig.terminal.hackLines[1],
            introConfig.terminal.hackLines[2],
          ]);
          setHackProgress(84);
          soundEngine.playSelect();
        },
        [],
        T.hackStart + 1.25,
      );
      tl.call(
        () => {
          animState.terminalPhase = 'complete';
          setTerminalLines([...introConfig.terminal.hackLines]);
          setHackProgress(100);
          soundEngine.playSelect();
        },
        [],
        T.hackStart + 1.8,
      );

      // SCENE 4 (6.05 - 7.05s): Profile Banner Discovered in Top-Right + Hacker Turns Toward It
      tl.call(
        () => {
          setTerminalVisible(false);
          playRigAction('walk', 0.22);
        },
        [],
        T.discoveryStart,
      );
      tl.to(
        animState,
        {
          cardOpacity: 1,
          tetherOpacity: 0.72,
          terminalOpacity: 0.26,
          duration: 0.65,
          ease: 'power2.out',
        },
        T.discoveryStart,
      );
      tl.to(
        animState,
        {
          charX: 0.24,
          charZ: 0.86,
          charYaw: 0.42,
          camX: 0,
          camY: 1.5,
          camZ: baseCamZ,
          lookX: 0,
          lookY: 1.46,
          lookZ: 0.95,
          duration: 0.95,
          ease: 'power2.inOut',
        },
        T.discoveryStart,
      );

      // SCENE 5 (7.05 - 9.42s): The Identity Heist (Reach -> Physical Grab -> Synchronized Pull + Trail + Shake -> Release)
      tl.call(
        () => {
          playRigAction('reach', 0.16);
          soundEngine.playSelect();
        },
        [],
        T.reachStart,
      );

      tl.call(
        () => {
          playRigAction('grab', 0.12);
          soundEngine.playGrab();
          animState.shakeStrength = 0.022;
        },
        [],
        T.grabStart,
      );
      // Physical contact recoil + tether snap
      tl.to(animState, { cardScale: 0.96, duration: 0.08, ease: 'power2.out' }, T.grabStart);
      tl.to(animState, { cardScale: 1.01, duration: 0.12, ease: 'power2.out' }, T.grabStart + 0.08);
      tl.to(
        animState,
        {
          gripBlend: 1,
          cardSwayWeight: 0,
          tetherOpacity: 0,
          duration: 0.18,
          ease: 'power2.out',
        },
        T.grabStart + 0.06,
      );

      // Pull diagonally to center with energy trail & subtle camera shake
      tl.call(
        () => {
          playRigAction('pull', 0.16);
          animState.trailEmission = 1;
          animState.shakeStrength = 0.014;
        },
        [],
        T.pullStart,
      );
      tl.to(
        animState,
        {
          charX: -0.44,
          charZ: 0.82,
          charYaw: 0.08,
          camX: 0,
          camY: 1.4,
          camZ: 3.58,
          lookX: 0,
          lookY: 1.38,
          lookZ: 1.6,
          duration: T.releaseStart - T.pullStart,
          ease: 'power2.inOut',
        },
        T.pullStart,
      );

      // Release at Dead-Center -> Spring Bounce
      tl.call(
        () => {
          animState.trailEmission = 0;
          animState.shakeStrength = 0.018;
          animState.cardFreeX = cardGroup.position.x;
          animState.cardFreeY = cardGroup.position.y;
          animState.cardFreeZ = cardGroup.position.z;
          animState.cardFreeYaw = cardGroup.rotation.y;
          animState.cardFreeTiltZ = cardGroup.rotation.z;
          playRigAction('release', 0.22);
          setOverlayPhase('settled');
        },
        [],
        T.releaseStart,
      );
      tl.to(
        animState,
        {
          gripBlend: 0,
          cardFreeX: 0,
          cardFreeY: 1.38,
          cardFreeZ: 1.84,
          cardFreeYaw: 0,
          cardFreeTiltZ: 0,
          duration: 0.42,
          ease: 'power3.out',
        },
        T.releaseStart,
      );
      tl.to(animState, { cardScale: 1.045, duration: 0.18, ease: 'power2.out' }, T.releaseStart);
      tl.to(
        animState,
        {
          cardScale: 1,
          cardOpacity: 0.16,
          duration: 0.46,
          ease: 'sine.inOut',
        },
        T.releaseStart + 0.18,
      );

      // SCENE 6 (9.48 - 11.95s): Glitch Distortion & Identity Reveal
      tl.call(
        () => {
          setGlitchActive(true);
          soundEngine.playGlitchBurst();
          soundEngine.playRevealChord();
        },
        [],
        T.glitchStart,
      );
      tl.call(() => setRevealVisible(true), [], T.textRevealStart);
      tl.call(() => setGlitchActive(false), [], T.glitchStart + 0.44);

      // SCENE 7 (11.95 - 13.65s): Hacker Steps Aside & Portfolio Activates
      tl.call(() => playRigAction('stepAside', 0.22), [], T.stepAsideStart);
      tl.to(
        animState,
        {
          charX: -1.04,
          charZ: -0.32,
          charOpacity: 0,
          terminalOpacity: 0,
          duration: 1.0,
          ease: 'power2.in',
        },
        T.stepAsideStart,
      );

      tl.call(
        () => {
          setOverlayPhase('exiting');
          setTransitioningRef.current(true);
          soundEngine.playTransitionSweep();
        },
        [],
        T.transitionStart,
      );
      tl.to(
        animState,
        {
          rainOpacity: 0,
          dustOpacity: 0,
          cardOpacity: 0,
          camZ: 2.9,
          duration: 0.92,
          ease: 'power2.inOut',
        },
        T.transitionStart,
      );
      tl.to(
        rootDom,
        {
          opacity: 0,
          duration: 0.72,
          ease: 'power2.inOut',
        },
        T.transitionStart + 0.36,
      );
    });

    // Render Loop
    const _dummy = new THREE.Object3D();
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (customGlbMixer) {
        customGlbMixer.update(delta);
      } else {
        activeRig.mixer.update(delta);
      }

      const charRoot = customGlbRoot ?? activeRig.group;
      charRoot.position.set(animState.charX, 0, animState.charZ);
      charRoot.rotation.y = animState.charYaw;

      if (!customGlbRoot) {
        activeRig.materials.forEach((m) => {
          m.opacity = animState.charOpacity;
        });
      }
      charRoot.updateMatrixWorld(true);

      // 3D Terminal Screen & Opacity Update
      cyberTerminal.setOpacity(animState.terminalOpacity);
      if (animState.terminalOpacity > 0.02) {
        cyberTerminal.updateScreen(elapsed, animState.terminalPhase, animState.hackProgress01);
      }

      // Binary Rain Stream Motion
      mat0.opacity = 0.85 * animState.rainOpacity;
      mat1.opacity = 0.85 * animState.rainOpacity;
      let i0 = 0;
      let i1 = 0;
      for (let i = 0; i < rainSeeds.length; i++) {
        const s = rainSeeds[i];
        s.y -= s.speed * delta;
        if (s.y < 0.05) s.y = 6.2;
        _dummy.position.set(s.x, s.y, s.z);
        _dummy.scale.setScalar(s.scale);
        _dummy.updateMatrix();
        if (i % 2 === 0 && i0 < mesh0.count) {
          mesh0.setMatrixAt(i0++, _dummy.matrix);
        } else if (i1 < mesh1.count) {
          mesh1.setMatrixAt(i1++, _dummy.matrix);
        }
      }
      mesh0.instanceMatrix.needsUpdate = true;
      mesh1.instanceMatrix.needsUpdate = true;

      // Atmospheric Floating Dust
      dustMat.opacity = animState.dustOpacity;
      const dustAttr = dustGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < dustCount; i++) {
        let y = dustPositions[i * 3 + 1] + dustSpeeds[i] * delta;
        if (y > 3.6) y = 0.2;
        dustPositions[i * 3 + 1] = y;
      }
      dustAttr.needsUpdate = true;

      // Synchronized Left-Hand-to-Banner Attachment & Physical Tilt Response
      const handSocket = customLeftHandBone ?? activeRig.leftHandSocket;
      handSocket.getWorldPosition(_handWorldPos);

      const swayZ = Math.sin(elapsed * 1.9) * 0.028 * animState.cardSwayWeight;
      const swayY = Math.sin(elapsed * 1.5) * 0.015 * animState.cardSwayWeight;

      const freeX = animState.cardFreeX;
      const freeY = animState.cardFreeY + swayY;
      const freeZ = animState.cardFreeZ;

      const grippedCenterX = _handWorldPos.x + 0.41;
      const grippedCenterY = _handWorldPos.y + 0.02;
      const grippedCenterZ = _handWorldPos.z + 0.03;

      _targetCardPos.set(
        THREE.MathUtils.lerp(freeX, grippedCenterX, animState.gripBlend),
        THREE.MathUtils.lerp(freeY, grippedCenterY, animState.gripBlend),
        THREE.MathUtils.lerp(freeZ, grippedCenterZ, animState.gripBlend),
      );

      _prevCardPos.copy(cardGroup.position);
      cardGroup.position.lerp(_targetCardPos, Math.min(1, delta * 22));
      cardGroup.scale.setScalar(animState.cardScale);

      const vx = (cardGroup.position.x - _prevCardPos.x) / Math.max(delta, 0.008);
      const vy = (cardGroup.position.y - _prevCardPos.y) / Math.max(delta, 0.008);

      const targetYaw =
        animState.gripBlend > 0.35
          ? THREE.MathUtils.clamp((cardGroup.position.x / initialBannerX) * -0.22, -0.24, 0.04)
          : animState.cardFreeYaw;
      const targetTiltZ =
        animState.gripBlend > 0.35
          ? THREE.MathUtils.clamp(vx * 0.055 - vy * 0.03, -0.16, 0.12)
          : animState.cardFreeTiltZ + swayZ;

      cardGroup.rotation.y = THREE.MathUtils.damp(cardGroup.rotation.y, targetYaw, 10, delta);
      cardGroup.rotation.z = THREE.MathUtils.damp(cardGroup.rotation.z, targetTiltZ, 10, delta);
      cardGroup.rotation.x = THREE.MathUtils.damp(
        cardGroup.rotation.x,
        animState.gripBlend * 0.04,
        10,
        delta,
      );

      // Emit Neon Green Energy Trail Particles Along Banner Drag Path
      if (animState.trailEmission > 0.2) {
        const idx = trailCursor % trailCount;
        trailCursor++;
        trailPositions[idx * 3] = cardGroup.position.x + (Math.random() - 0.5) * 0.35;
        trailPositions[idx * 3 + 1] = cardGroup.position.y + (Math.random() - 0.5) * 0.2;
        trailPositions[idx * 3 + 2] = cardGroup.position.z - 0.03;
        trailVelocities[idx * 3] = (Math.random() - 0.5) * 0.25;
        trailVelocities[idx * 3 + 1] = 0.12 + Math.random() * 0.2;
        trailVelocities[idx * 3 + 2] = -0.15;
        trailLife[idx] = 1.0;
      }

      const trailAttr = trailGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < trailCount; i++) {
        if (trailLife[i] > 0) {
          trailLife[i] -= delta * 1.45;
          trailPositions[i * 3] += trailVelocities[i * 3] * delta;
          trailPositions[i * 3 + 1] += trailVelocities[i * 3 + 1] * delta;
          trailPositions[i * 3 + 2] += trailVelocities[i * 3 + 2] * delta;
          if (trailLife[i] <= 0) {
            trailPositions[i * 3 + 1] = -10;
          }
        }
      }
      trailAttr.needsUpdate = true;

      cardGlassMat.opacity = 0.94 * animState.cardOpacity;
      cardFaceMat.opacity = 0.98 * animState.cardOpacity;
      rimEdgeMat.opacity = 0.85 * animState.cardOpacity;
      cardGlowLight.intensity = 0.95 * animState.cardOpacity;
      tetherMat.opacity = animState.tetherOpacity;
      tetherMesh.visible = animState.tetherOpacity > 0.02;
      coneMat.opacity = 0.045 * animState.rainOpacity;

      // Subtle Damped Camera Shake During Grab & Drag
      animState.shakeStrength = THREE.MathUtils.damp(animState.shakeStrength, 0, 5.5, delta);
      const sx = Math.sin(elapsed * 42) * animState.shakeStrength;
      const sy = Math.cos(elapsed * 37) * animState.shakeStrength * 0.7;

      camera.position.set(animState.camX + sx, animState.camY + sy, animState.camZ);
      camera.lookAt(animState.lookX, animState.lookY, animState.lookZ);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, tick, (id) => {
          frameId = id;
        });
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    const handleResize = () => {
      if (!container) return;
      const nw = container.clientWidth || window.innerWidth;
      const nh = container.clientHeight || window.innerHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', handleResize);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        soundEngine.stopAmbientDrone();
        setTransitioningRef.current(true);
        onCompleteRef.current();
      }
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      disposed = true;
      gsCtx.revert();
      soundEngine.stopAmbientDrone();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKey);
      tex0.dispose();
      tex1.dispose();
      cardTex.dispose();
      cyberTerminal.dispose();
      activeRig.textures.forEach((t) => t.dispose());
      envTex.dispose();
      disposeSceneResources(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [useLightweightMode, activePhotoSrc]);

  // Lightweight Mobile & Non-WebGL 2D Matrix Rain + Terminal + Smooth Banner Drag/Reveal Fallback
  useEffect(() => {
    if (!useLightweightMode) return;
    const canvas = fallbackRainCanvasRef.current;
    const rootDom = containerRef.current;
    if (!canvas || !rootDom) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const columns = Math.floor(canvas.width / 22);
    const drops = Array.from({ length: columns }, () => Math.random() * -40);
    let raf = 0;

    const render2D = () => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#00FF66';
      ctx.font = '14px "JetBrains Mono", monospace';
      for (let i = 0; i < drops.length; i++) {
        const text = Math.random() > 0.5 ? '1' : '0';
        ctx.fillText(text, i * 22, drops[i] * 20);
        if (drops[i] * 20 > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i] += 0.55;
      }
      raf = requestAnimationFrame(render2D);
    };
    render2D();

    const tInit2 = window.setTimeout(() => {
      setTerminalLines([introConfig.terminal.initLines[0], introConfig.terminal.initLines[1]]);
    }, 450);
    const tHack = window.setTimeout(() => {
      setTerminalLines([introConfig.terminal.hackLines[0], introConfig.terminal.hackLines[3]]);
      setHackProgress(100);
    }, 1050);
    const tHang = window.setTimeout(() => {
      setTerminalVisible(false);
      setOverlayPhase('hanging');
    }, 1750);
    const tSettle = window.setTimeout(() => {
      setOverlayPhase('settled');
      setGlitchActive(true);
      soundEngine.playGlitchBurst();
      soundEngine.playRevealChord();
    }, 2400);
    const tReveal = window.setTimeout(() => {
      setRevealVisible(true);
    }, 2520);
    const tClearGlitch = window.setTimeout(() => {
      setGlitchActive(false);
    }, 2950);
    const tExit = window.setTimeout(() => {
      setOverlayPhase('exiting');
      setTransitioningRef.current(true);
      soundEngine.playTransitionSweep();
    }, 4900);
    const tDone = window.setTimeout(() => {
      onCompleteRef.current();
    }, 5550);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        soundEngine.stopAmbientDrone();
        setTransitioningRef.current(true);
        onCompleteRef.current();
      }
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      cancelAnimationFrame(raf);
      soundEngine.stopAmbientDrone();
      window.clearTimeout(tInit2);
      window.clearTimeout(tHack);
      window.clearTimeout(tHang);
      window.clearTimeout(tSettle);
      window.clearTimeout(tReveal);
      window.clearTimeout(tClearGlitch);
      window.clearTimeout(tExit);
      window.clearTimeout(tDone);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', handleKey);
    };
  }, [useLightweightMode]);

  const handleSkip = () => {
    soundEngine.stopAmbientDrone();
    setIntroTransitioning(true);
    onComplete();
  };

  const bannerVariants = {
    hidden: {
      opacity: 0,
      x: 180,
      y: -150,
      rotate: -8,
      scale: 0.7,
    },
    centerReady: {
      opacity: 0,
      x: 0,
      y: 8,
      rotate: 0,
      scale: 0.95,
    },
    hanging: {
      opacity: 1,
      x: 130,
      y: -120,
      rotate: -6,
      scale: 0.78,
    },
    settled: {
      opacity: 1,
      x: 0,
      y: 0,
      rotate: 0,
      scale: 1,
    },
    exiting: {
      opacity: 0,
      x: 0,
      y: -10,
      rotate: 0,
      scale: 1.04,
    },
  };

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label="Cinematic hacker portfolio introduction"
      className="fixed inset-0 z-50 bg-[#000000] text-[#F4F7F1] flex flex-col justify-between overflow-hidden"
    >
      {/* WebGL 3D Canvas OR Lightweight 2D Fallback */}
      {!useLightweightMode ? (
        <div ref={canvasMountRef} className="absolute inset-0 w-full h-full pointer-events-none" />
      ) : (
        <canvas
          ref={fallbackRainCanvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
        />
      )}

      {/* Terminal Welcome Banner triggers strictly after hacker character arrival */}
      <IntroTerminalWelcomeBanner
        visible={revealVisible}
        assignedNumber={displayVisitorNumber}
        loading={visitorLoading}
      />

      {/* Top Minimal Brand + Scene 1/3 Terminal Typing HUD */}
      <div className="relative z-20 flex items-start justify-between px-5 sm:px-8 pt-5">
        <div className="space-y-3">
          <span className="font-mono text-xs text-[#8FA195]">{siteConfig.brand}</span>

          {/* Minimal Terminal Overlay during System Initialization & Hacking */}
          {terminalVisible && (
            <div className="max-w-[330px] rounded-lg border border-[#00FF66]/30 bg-[#050A07] px-3.5 py-2.5 font-mono text-[11px] leading-relaxed text-[#00FF66]">
              <div className="flex items-center gap-1.5 text-[10px] text-[#8FA195] mb-1.5">
                <Terminal className="w-3 h-3 text-[#00FF66]" />
                <span>SYS_TERM // ROOT</span>
              </div>
              {terminalLines.map((line, i) => (
                <div key={line} className="truncate">
                  <span className="text-[#8FA195] mr-1">&gt;</span>
                  <span>{line}</span>
                  {i === terminalLines.length - 1 && (
                    <span className="inline-block w-1.5 h-3 bg-[#00FF66] ml-1 align-middle" />
                  )}
                </div>
              ))}
              {hackProgress !== null && (
                <div className="mt-2 pt-1.5 border-t border-[#00FF66]/20">
                  <div className="flex justify-between text-[10px] text-[#8FA195] mb-1">
                    <span>DECRYPTING</span>
                    <span className="text-[#00FF66] tabular-nums">{hackProgress}%</span>
                  </div>
                  <div className="h-1 w-full bg-[#0D1A12] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#00FF66] transition-all duration-300"
                      style={{ width: `${hackProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={toggleSound}
          aria-pressed={soundEnabled}
          aria-label={soundEnabled ? 'Turn sound off' : 'Turn sound on'}
          className="inline-flex items-center gap-1.5 px-3 min-h-[38px] text-[11px] font-mono font-semibold bg-[#050A07]/90 border border-[#00FF66]/45 text-[#00FF66] rounded-lg hover:bg-[#00FF66]/15 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#00FF66]"
        >
          {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          <span>{soundEnabled ? 'Sound ON' : 'Sound OFF'}</span>
        </button>
      </div>

      {/* Centered Identity Reveal Banner (Settles with soft spring bounce, triggers glitch, shows binary behind name) */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-4 pointer-events-none">
        <motion.div
          initial={useLightweightMode ? 'hidden' : 'centerReady'}
          animate={overlayPhase}
          variants={bannerVariants}
          transition={
            overlayPhase === 'settled'
              ? {
                  type: 'spring',
                  stiffness: 185,
                  damping: 20,
                  mass: 0.85,
                  opacity: { duration: 0.36, ease: [0.16, 1, 0.3, 1] },
                }
              : { duration: 0.55, ease: [0.16, 1, 0.3, 1] }
          }
          className={`relative w-full max-w-[620px] rounded-2xl border border-[#00FF66]/55 bg-[#050A07]/95 p-5 sm:p-7 intro-neon-outline overflow-hidden ${
            glitchActive ? 'intro-glitch-active' : ''
          }`}
        >
          {/* Glitch Scanline Overlay */}
          {glitchActive && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-transparent via-[#00FF66]/35 to-transparent intro-glitch-scan z-20"
            />
          )}

          {/* Header Bar */}
          <div className="relative z-10 flex items-center justify-between pb-3 mb-5 border-b border-[#14261B] font-mono text-[11px]">
            <span className="inline-flex items-center gap-1.5 text-[#00FF66] font-semibold">
              <GripVertical className="w-3.5 h-3.5 opacity-80" />
              <span>{introConfig.card.badge}</span>
            </span>
            <span className="text-[#8FA195]">IDENTITY // ACQUIRED</span>
          </div>

          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
            {/* Replaceable Portrait Slot */}
            <div className="sm:col-span-4">
              <div className="aspect-[4/5] max-w-[160px] sm:max-w-none mx-auto rounded-xl border-2 border-[#00FF66]/60 bg-[#09120D] overflow-hidden flex items-center justify-center relative shadow-lg shadow-[#00FF66]/20">
                {activePhotoSrc ? (
                  <>
                    <img
                      src={activePhotoSrc}
                      alt={siteConfig.name}
                      referrerPolicy="no-referrer"
                      onError={() => {
                        if (activePhotoSrc !== '/images/profile/aditya.png') {
                          const el = document.getElementById('intro-portrait-img') as HTMLImageElement;
                          if (el) el.src = '/images/profile/aditya.png';
                        } else {
                          setPhotoFailed(true);
                        }
                      }}
                      id="intro-portrait-img"
                      className="w-full h-full object-cover object-top"
                    />
                  </>
                ) : (
                  <div className="text-center p-3 space-y-2">
                    <User className="w-9 h-9 mx-auto text-[#00FF66]/75" />
                    <div className="font-mono text-[10px] text-[#8FA195]">
                      {introConfig.card.placeholderLabel}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Identity Typography Block with Animated Binary Digits Behind Name */}
            <div className="sm:col-span-8 relative text-center sm:text-left py-2">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-2 -top-1 bottom-2 overflow-hidden select-none opacity-25 flex flex-col justify-start gap-1 font-mono text-[11px] leading-tight text-[#00FF66]"
                style={{
                  maskImage:
                    'linear-gradient(90deg, transparent 0%, black 18%, black 82%, transparent 100%)',
                  WebkitMaskImage:
                    'linear-gradient(90deg, transparent 0%, black 18%, black 82%, transparent 100%)',
                }}
              >
                <div className="whitespace-nowrap intro-binary-scroll">
                  {BINARY_ROW_A}
                  {BINARY_ROW_A}
                </div>
                <div className="whitespace-nowrap intro-binary-scroll-reverse text-[#10B981]">
                  {BINARY_ROW_B}
                  {BINARY_ROW_B}
                </div>
                <div className="whitespace-nowrap intro-binary-scroll">
                  {BINARY_ROW_A}
                  {BINARY_ROW_A}
                </div>
              </div>

              <div className="relative z-10 space-y-2.5">
                <motion.h2
                  initial={{ opacity: 0, y: 12 }}
                  animate={revealVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                  transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                  className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F7F1]"
                >
                  {introConfig.card.fullName}
                </motion.h2>

                <motion.div
                  initial={{ opacity: 0, scaleX: 0 }}
                  animate={revealVisible ? { opacity: 1, scaleX: 1 } : { opacity: 0, scaleX: 0 }}
                  transition={{ duration: 0.38, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                  className="w-16 h-0.5 bg-[#00FF66] mx-auto sm:mx-0 origin-left"
                  aria-hidden="true"
                />

                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={revealVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                  transition={{ duration: 0.42, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="font-display text-sm sm:text-base font-semibold tracking-wide text-[#F4F7F1]"
                >
                  {introConfig.card.rolePrimary}
                </motion.p>

                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={revealVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                  transition={{ duration: 0.42, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className="font-mono text-xs sm:text-sm tracking-wider text-[#00FF66]"
                >
                  {introConfig.card.roleSecondary}
                </motion.p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom Bar: Small SKIP INTRO Bottom-Right */}
      <div className="relative z-20 flex items-center justify-end px-5 sm:px-8 pb-5">
        <button
          type="button"
          onClick={handleSkip}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-mono font-semibold bg-[#070C09] border border-[#00FF66]/45 text-[#00FF66] rounded-md hover:bg-[#00FF66] hover:text-[#040806] transition-colors cursor-pointer whitespace-nowrap"
        >
          <span>SKIP INTRO</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}

export default IntroScene3D;
