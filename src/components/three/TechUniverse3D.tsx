import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { SkillCategory, SkillItem } from '../../types/portfolio';
import {
  applyStudioEnvironment,
  createConfiguredRenderer,
  detectSoftwareGl,
  disposeSceneResources,
  isWebGLAvailable,
  scheduleAfterDraw,
} from '../../lib/webgl';
import { useAppContext } from '../../context/ThemeContext';
import { soundEngine } from '../../lib/audio';
import { Pause, Play, RotateCcw } from 'lucide-react';

interface TechUniverse3DProps {
  skills: SkillItem[];
  activeCategory: SkillCategory | 'All';
  selectedSkill: SkillItem | null;
  onSelectSkill: (skill: SkillItem) => void;
}

interface OrbitSpec {
  order: string;
  radius: number;
  color: number;
  hex: string;
  tiltX: number;
  tiltZ: number;
  speed: number;
  label: string;
}

const ORBIT_SPECS: Record<SkillCategory, OrbitSpec> = {
  Frontend: {
    order: '01',
    radius: 3.45,
    color: 0xb5f36b,
    hex: '#B5F36B',
    tiltX: 0.06,
    tiltZ: -0.04,
    speed: 0.16,
    label: 'Client & Interface',
  },
  Backend: {
    order: '02',
    radius: 5.45,
    color: 0x38bdf8,
    hex: '#38BDF8',
    tiltX: -0.05,
    tiltZ: 0.05,
    speed: 0.11,
    label: 'Runtime & APIs',
  },
  Database: {
    order: '03',
    radius: 7.45,
    color: 0xfbbf24,
    hex: '#FBBF24',
    tiltX: 0.04,
    tiltZ: 0.03,
    speed: 0.078,
    label: 'Data & Persistence',
  },
  'DevOps & Tools': {
    order: '04',
    radius: 9.45,
    color: 0xa78bfa,
    hex: '#A78BFA',
    tiltX: -0.04,
    tiltZ: -0.05,
    speed: 0.054,
    label: 'Infra & Delivery',
  },
};

function createLabelTexture(
  title: string,
  accentHex: string,
  isCore = false,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 280;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 280, 64);

  ctx.fillStyle = isCore ? 'rgba(11, 16, 13, 0.94)' : 'rgba(10, 14, 12, 0.88)';
  ctx.fillRect(4, 4, 272, 56);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = isCore ? 2.5 : 1.75;
  ctx.strokeRect(4, 4, 272, 56);

  ctx.fillStyle = '#F4F7F1';
  ctx.font = isCore
    ? '700 20px "JetBrains Mono", monospace'
    : '600 20px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 140, 33);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createOrbitLineLoop(radius: number, color: number, opacity: number): THREE.LineLoop {
  const segments = 96;
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(theta) * radius, 0, Math.sin(theta) * radius));
  }
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  const mat = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity,
  });
  return new THREE.LineLoop(geo, mat);
}

export function TechUniverse3D({
  skills,
  activeCategory,
  selectedSkill,
  onSelectSkill,
}: TechUniverse3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const { theme, prefersReducedMotion } = useAppContext();
  const [hoveredText, setHoveredText] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const [webglReady] = useState(() => isWebGLAvailable());

  const activeCategoryRef = useRef(activeCategory);
  activeCategoryRef.current = activeCategory;
  const selectedIdRef = useRef(selectedSkill?.id ?? null);
  selectedIdRef.current = selectedSkill?.id ?? null;
  const onSelectRef = useRef(onSelectSkill);
  onSelectRef.current = onSelectSkill;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const resetCameraFnRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !webglReady) return;

    const isDark = theme === 'dark';
    const isSoftwareGl = detectSoftwareGl();
    const bgHex = isDark ? 0x050807 : 0xedf1e8;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.017);

    const w = container.clientWidth || 900;
    const h = container.clientHeight || 540;
    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 140);
    const defaultCamPos = new THREE.Vector3(0, 10.2, 16.5);
    camera.position.copy(defaultCamPos);

    const renderer = createConfiguredRenderer(container, isSoftwareGl, false);
    const envTex = applyStudioEnvironment(renderer, scene);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 6.5;
    controls.maxDistance = 28;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.target.set(0, 0, 0);

    resetCameraFnRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.set(0, 0, 0);
      controls.update();
    };

    // Studio & Solar Lighting
    scene.add(new THREE.HemisphereLight(isDark ? 0xb5f36b : 0xffffff, 0x0c110e, 0.65));

    const sunLight = new THREE.PointLight(0xb5f36b, 14, 34, 1.3);
    sunLight.position.set(0, 0.4, 0);
    scene.add(sunLight);

    const keyDir = new THREE.DirectionalLight(0xffffff, 1.15);
    keyDir.position.set(8, 14, 10);
    scene.add(keyDir);

    // Subtle deep-space starfield particles
    const starCount = 320;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 16 + Math.random() * 24;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = (Math.random() - 0.5) * 18;
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: isDark ? 0x92a896 : 0x526052,
      size: 0.08,
      transparent: true,
      opacity: isDark ? 0.55 : 0.35,
    });
    scene.add(new THREE.Points(starGeo, starMat));

    // Central Engineering Core Star (ADITYA.DEV CORE)
    const sunGroup = new THREE.Group();
    scene.add(sunGroup);

    const sunCoreMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0xb5f36b : 0x477d23,
      emissive: isDark ? 0x74b836 : 0x3b6e1d,
      emissiveIntensity: 0.95,
      roughness: 0.22,
      metalness: 0.45,
    });
    const sunCore = new THREE.Mesh(new THREE.SphereGeometry(1.05, 32, 24), sunCoreMat);
    sunGroup.add(sunCore);

    const sunCorona = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.28, 1),
      new THREE.MeshBasicMaterial({
        color: isDark ? 0xb5f36b : 0x477d23,
        wireframe: true,
        transparent: true,
        opacity: 0.26,
      }),
    );
    sunGroup.add(sunCorona);

    const gyro1 = new THREE.Mesh(
      new THREE.TorusGeometry(1.52, 0.015, 8, 64),
      new THREE.MeshBasicMaterial({
        color: isDark ? 0xb5f36b : 0x477d23,
        transparent: true,
        opacity: 0.45,
      }),
    );
    gyro1.rotation.x = Math.PI * 0.36;
    const gyro2 = new THREE.Mesh(
      new THREE.TorusGeometry(1.72, 0.012, 8, 64),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.3,
      }),
    );
    gyro2.rotation.y = Math.PI * 0.4;
    sunGroup.add(gyro1, gyro2);

    const textures: THREE.CanvasTexture[] = [];
    const coreLabelTex = createLabelTexture('CORE · FULL-STACK', '#B5F36B', true);
    textures.push(coreLabelTex);
    const coreLabel = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: coreLabelTex, transparent: true }),
    );
    coreLabel.scale.set(1.9, 0.44, 1);
    coreLabel.position.set(0, 1.85, 0);
    sunGroup.add(coreLabel);

    // Organize skills into logical orbital layers
    const categoryBuckets: Record<SkillCategory, SkillItem[]> = {
      Frontend: [],
      Backend: [],
      Database: [],
      'DevOps & Tools': [],
    };
    skills.forEach((s) => categoryBuckets[s.category].push(s));

    const orbitTrackEntries: Array<{
      category: SkillCategory;
      lineMat: THREE.LineBasicMaterial;
      ribbonMat: THREE.MeshBasicMaterial;
    }> = [];

    const clickableNodes: THREE.Mesh[] = [];
    const planetEntries: Array<{
      skill: SkillItem;
      planetGroup: THREE.Group;
      coreMesh: THREE.Mesh;
      planetMat: THREE.MeshStandardMaterial;
      ringMat?: THREE.MeshBasicMaterial;
      haloMesh: THREE.Mesh;
      haloMat: THREE.MeshBasicMaterial;
      moonPivot?: THREE.Group;
      spriteMat: THREE.SpriteMaterial;
      radius: number;
      angle: number;
      speed: number;
    }> = [];

    (Object.keys(ORBIT_SPECS) as SkillCategory[]).forEach((cat) => {
      const spec = ORBIT_SPECS[cat];
      const items = categoryBuckets[cat];

      const orbitPlane = new THREE.Group();
      orbitPlane.rotation.set(spec.tiltX, 0, spec.tiltZ);
      scene.add(orbitPlane);

      const lineLoop = createOrbitLineLoop(spec.radius, spec.color, isDark ? 0.34 : 0.45);
      const lineMat = lineLoop.material as THREE.LineBasicMaterial;
      orbitPlane.add(lineLoop);

      const ribbonMat = new THREE.MeshBasicMaterial({
        color: spec.color,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.08,
      });
      const ribbon = new THREE.Mesh(
        new THREE.RingGeometry(spec.radius - 0.07, spec.radius + 0.07, 96),
        ribbonMat,
      );
      ribbon.rotation.x = -Math.PI / 2;
      orbitPlane.add(ribbon);

      orbitTrackEntries.push({ category: cat, lineMat, ribbonMat });

      items.forEach((skill, idx) => {
        const angle = (idx / Math.max(items.length, 1)) * Math.PI * 2 + Number(spec.order) * 0.55;
        const isComfortable = skill.status === 'comfortable';
        const isLearning = skill.status === 'learning';

        const radiusSize = isComfortable ? 0.36 : isLearning ? 0.28 : 0.22;

        const planetGroup = new THREE.Group();
        planetGroup.position.set(Math.cos(angle) * spec.radius, 0, Math.sin(angle) * spec.radius);
        orbitPlane.add(planetGroup);

        const planetMat = new THREE.MeshStandardMaterial({
          color: spec.color,
          emissive: spec.color,
          emissiveIntensity: isComfortable ? 0.28 : isLearning ? 0.2 : 0.14,
          roughness: isComfortable ? 0.32 : 0.48,
          metalness: isComfortable ? 0.45 : 0.25,
          transparent: true,
          opacity: 1,
        });

        const coreGeo =
          skill.status === 'exploring'
            ? new THREE.OctahedronGeometry(radiusSize, 0)
            : new THREE.SphereGeometry(radiusSize, 24, 18);

        const coreMesh = new THREE.Mesh(coreGeo, planetMat);
        coreMesh.userData.skill = skill;
        clickableNodes.push(coreMesh);
        planetGroup.add(coreMesh);

        let ringMat: THREE.MeshBasicMaterial | undefined;
        let moonPivot: THREE.Group | undefined;

        if (isComfortable) {
          // Planetary equatorial ring signifying production-ready core stack
          ringMat = new THREE.MeshBasicMaterial({
            color: spec.color,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.52,
          });
          const planetRing = new THREE.Mesh(
            new THREE.RingGeometry(radiusSize * 1.38, radiusSize * 1.66, 40),
            ringMat,
          );
          planetRing.rotation.x = Math.PI * 0.4;
          planetRing.rotation.y = 0.25;
          planetGroup.add(planetRing);
        } else if (isLearning) {
          // Outer wireframe shell + single orbiting moon signifying active growth
          const shell = new THREE.Mesh(
            new THREE.IcosahedronGeometry(radiusSize * 1.28, 0),
            new THREE.MeshBasicMaterial({
              color: spec.color,
              wireframe: true,
              transparent: true,
              opacity: 0.35,
            }),
          );
          planetGroup.add(shell);

          moonPivot = new THREE.Group();
          const moon = new THREE.Mesh(
            new THREE.SphereGeometry(0.065, 10, 8),
            new THREE.MeshBasicMaterial({ color: 0xf4f7f1 }),
          );
          moon.position.set(radiusSize * 1.75, 0.05, 0);
          moonPivot.add(moon);
          planetGroup.add(moonPivot);
        }

        // Selection reticle halo around active planet
        const haloMat = new THREE.MeshBasicMaterial({
          color: 0xffffff,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0,
        });
        const haloMesh = new THREE.Mesh(
          new THREE.RingGeometry(radiusSize * 1.82, radiusSize * 1.96, 40),
          haloMat,
        );
        haloMesh.rotation.x = -Math.PI / 2;
        planetGroup.add(haloMesh);

        const tex = createLabelTexture(skill.name, spec.hex, false);
        textures.push(tex);
        const spriteMat = new THREE.SpriteMaterial({
          map: tex,
          transparent: true,
          opacity: 0.96,
        });
        const sprite = new THREE.Sprite(spriteMat);
        sprite.scale.set(1.5, 0.34, 1);
        sprite.position.set(0, radiusSize + 0.42, 0);
        planetGroup.add(sprite);

        planetEntries.push({
          skill,
          planetGroup,
          coreMesh,
          planetMat,
          ringMat,
          haloMesh,
          haloMat,
          moonPivot,
          spriteMat,
          radius: spec.radius,
          angle,
          speed: spec.speed,
        });
      });
    });

    // Pointer Picking
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let lastHover = 0;

    const getHitSkill = (clientX: number, clientY: number): SkillItem | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(clickableNodes, false);
      return hits.length > 0 ? (hits[0].object.userData.skill as SkillItem) : null;
    };

    const handlePointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHover < 45) return;
      lastHover = now;
      const skill = getHitSkill(e.clientX, e.clientY);
      if (skill) {
        const spec = ORBIT_SPECS[skill.category];
        const tierLabel =
          skill.status === 'comfortable'
            ? 'Comfortable using'
            : skill.status === 'learning'
              ? 'Currently learning'
              : 'Exploring';
        setHoveredText(`Orbit ${spec.order} · ${skill.name} · ${tierLabel}`);
        renderer.domElement.style.cursor = 'pointer';
      } else {
        setHoveredText(null);
        renderer.domElement.style.cursor = 'grab';
      }
    };

    let downPos = { x: 0, y: 0 };
    const handlePointerDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
    };
    const handlePointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return;
      const skill = getHitSkill(e.clientX, e.clientY);
      if (skill) {
        soundEngine.playSelect();
        onSelectRef.current(skill);
      }
    };

    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const activeCat = activeCategoryRef.current;
      const selectedId = selectedIdRef.current;
      const isPaused = pausedRef.current || prefersReducedMotion;

      if (!isPaused) {
        sunCore.rotation.y += delta * 0.24;
        sunCorona.rotation.y -= delta * 0.18;
        gyro1.rotation.z += delta * 0.35;
        gyro2.rotation.x -= delta * 0.28;
      }

      for (const track of orbitTrackEntries) {
        const isTrackActive = activeCat === 'All' || activeCat === track.category;
        track.lineMat.opacity = isTrackActive ? (isDark ? 0.42 : 0.55) : 0.1;
        track.ribbonMat.opacity = isTrackActive ? 0.09 : 0.02;
      }

      for (const entry of planetEntries) {
        const matchesFilter = activeCat === 'All' || entry.skill.category === activeCat;
        const isSelected = entry.skill.id === selectedId;

        if (!isPaused) {
          entry.angle += delta * entry.speed;
          entry.planetGroup.position.set(
            Math.cos(entry.angle) * entry.radius,
            0,
            Math.sin(entry.angle) * entry.radius,
          );
          entry.coreMesh.rotation.y += delta * 0.55;
          if (entry.moonPivot) {
            entry.moonPivot.rotation.y += delta * 1.4;
          }
        }

        const targetScale = isSelected ? 1.32 : matchesFilter ? 1 : 0.72;
        entry.coreMesh.scale.setScalar(
          THREE.MathUtils.damp(entry.coreMesh.scale.x, targetScale, 8, delta),
        );
        entry.planetMat.opacity = matchesFilter ? 1 : 0.24;
        entry.spriteMat.opacity = isSelected ? 1 : matchesFilter ? 0.92 : 0.22;
        if (entry.ringMat) {
          entry.ringMat.opacity = matchesFilter ? (isSelected ? 0.85 : 0.52) : 0.12;
        }
        entry.haloMat.opacity = THREE.MathUtils.damp(
          entry.haloMat.opacity,
          isSelected ? 0.9 : 0,
          10,
          delta,
        );
        if (isSelected) {
          entry.haloMesh.rotation.z += delta * 0.8;
        }
      }

      controls.update();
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
      const nw = container.clientWidth || 900;
      const nh = container.clientHeight || 540;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      controls.dispose();
      envTex.dispose();
      textures.forEach((t) => t.dispose());
      disposeSceneResources(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [skills, theme, prefersReducedMotion, webglReady]);

  if (!webglReady) return null;

  return (
    <div className="relative w-full h-[460px] sm:h-[540px] rounded-2xl overflow-hidden border border-[#E4E8E0] dark:border-[#202824] bg-[#EDF1E8] dark:bg-[#050807]">
      <div
        ref={mountRef}
        className="w-full h-full"
        aria-label="Interactive 3D technical stack solar system"
      />

      {/* Top-Left Telemetry Readout */}
      <div className="absolute top-4 left-4 z-10 pointer-events-none max-w-[calc(100%-10rem)]">
        <div className="px-3 py-1.5 rounded-lg bg-white/95 dark:bg-[#101414]/95 border border-[#E4E8E0] dark:border-[#202824] text-xs font-mono text-[#111612] dark:text-[#F4F7F1] truncate">
          {hoveredText ??
            'Ringed Planet: Comfortable · Moon Orbit: Learning · Probe: Exploring'}
        </div>
      </div>

      {/* Top-Right Orbit Controls */}
      <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/95 dark:bg-[#101414]/95 border border-[#E4E8E0] dark:border-[#202824] text-xs font-mono text-[#111612] dark:text-[#F4F7F1] hover:border-[#477D23] dark:hover:border-[#B5F36B] transition-colors cursor-pointer"
          aria-label={paused ? 'Resume orbital motion' : 'Pause orbital motion'}
        >
          {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">{paused ? 'Resume' : 'Pause'}</span>
        </button>
        <button
          type="button"
          onClick={() => resetCameraFnRef.current?.()}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/95 dark:bg-[#101414]/95 border border-[#E4E8E0] dark:border-[#202824] text-xs font-mono text-[#111612] dark:text-[#F4F7F1] hover:border-[#477D23] dark:hover:border-[#B5F36B] transition-colors cursor-pointer"
          aria-label="Reset camera view"
          title="Reset camera view"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Bottom Orbital Layer Legend */}
      <div className="absolute bottom-4 left-4 right-4 z-10 pointer-events-none flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-3 px-3 py-1.5 rounded-lg bg-white/95 dark:bg-[#101414]/95 border border-[#E4E8E0] dark:border-[#202824] font-mono text-[11px] text-[#525C52] dark:text-[#929B91]">
          {(Object.keys(ORBIT_SPECS) as SkillCategory[]).map((cat) => {
            const spec = ORBIT_SPECS[cat];
            const isActive = activeCategory === 'All' || activeCategory === cat;
            return (
              <span
                key={cat}
                className={`inline-flex items-center gap-1.5 transition-opacity ${
                  isActive ? 'opacity-100' : 'opacity-35'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: spec.hex }}
                />
                <span>
                  {spec.order} {cat}
                </span>
              </span>
            );
          })}
        </div>
        <div className="hidden sm:block px-3 py-1.5 rounded-lg bg-white/95 dark:bg-[#101414]/95 border border-[#E4E8E0] dark:border-[#202824] font-mono text-[11px] text-[#525C52] dark:text-[#929B91]">
          Drag to orbit · Scroll to zoom · Click planet to inspect
        </div>
      </div>
    </div>
  );
}
