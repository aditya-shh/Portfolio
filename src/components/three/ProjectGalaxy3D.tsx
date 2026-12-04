import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Link } from 'react-router-dom';
import type { ProjectItem } from '../../types/portfolio';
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
import { ArrowUpRight, ChevronDown, ChevronUp, ExternalLink, Github, RotateCcw } from 'lucide-react';

interface ProjectGalaxy3DProps {
  projects: ProjectItem[];
}

function createRealisticPlanetTextures(
  baseColor: string,
  secondaryColor: string,
  hasClouds: boolean,
): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const width = 512;
  const height = 256;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = width;
  albedoCanvas.height = height;
  const ctx = albedoCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d')!;

  // Base ocean / crust gradient
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, baseColor);
  grad.addColorStop(0.5, '#101814');
  grad.addColorStop(1, baseColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  bCtx.fillStyle = '#404040';
  bCtx.fillRect(0, 0, width, height);

  // Deterministic pseudo-noise terrain patches and bands
  let seed = baseColor.charCodeAt(1) * 13 + secondaryColor.charCodeAt(2) * 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 42; i++) {
    const cx = rand() * width;
    const cy = 24 + rand() * (height - 48);
    const rx = 20 + rand() * 55;
    const ry = 10 + rand() * 28;

    ctx.fillStyle = secondaryColor;
    ctx.globalAlpha = 0.28 + rand() * 0.35;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();

    bCtx.fillStyle = '#B8B8B8';
    bCtx.globalAlpha = 0.35;
    bCtx.beginPath();
    bCtx.ellipse(cx, cy, rx * 0.85, ry * 0.85, 0, 0, Math.PI * 2);
    bCtx.fill();
  }

  if (hasClouds) {
    ctx.fillStyle = '#F4F7F1';
    for (let i = 0; i < 18; i++) {
      ctx.globalAlpha = 0.14 + rand() * 0.16;
      const y = 20 + rand() * (height - 40);
      ctx.fillRect(rand() * width * 0.4, y, 80 + rand() * 140, 6 + rand() * 10);
    }
  }

  ctx.globalAlpha = 1;
  bCtx.globalAlpha = 1;

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = THREE.RepeatWrapping;

  return { map, bump };
}

export function ProjectGalaxy3D({ projects }: ProjectGalaxy3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const { theme, prefersReducedMotion } = useAppContext();
  const [selectedSlug, setSelectedSlug] = useState<string | null>(projects[0]?.slug ?? null);
  const [hoveredTitle, setHoveredTitle] = useState<string | null>(null);
  const [dockOpen, setDockOpen] = useState(true);
  const [webglReady] = useState(() => isWebGLAvailable());

  const selectedSlugRef = useRef<string | null>(selectedSlug);
  selectedSlugRef.current = selectedSlug;
  const resetFlagRef = useRef(false);

  const selectedProject = projects.find((p) => p.slug === selectedSlug) ?? null;

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !webglReady) return;

    const isDark = theme === 'dark';
    const isSoftwareGl = detectSoftwareGl();
    const bgHex = isDark ? 0x050706 : 0xeef2ea;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.015);

    const w = container.clientWidth || 900;
    const h = container.clientHeight || 580;
    const camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 160);
    camera.position.set(0, 10.5, 21.5);

    const renderer = createConfiguredRenderer(container, isSoftwareGl, false);
    const envTex = applyStudioEnvironment(renderer, scene);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.055;
    controls.minDistance = 4.2;
    controls.maxDistance = 38;
    controls.maxPolarAngle = Math.PI * 0.48;

    let userControlling = false;
    let flyToActive = false;
    controls.addEventListener('start', () => {
      userControlling = true;
      flyToActive = false;
    });
    controls.addEventListener('end', () => {
      userControlling = false;
    });

    // Realistic astronomical lighting
    scene.add(new THREE.HemisphereLight(isDark ? 0xa3b8a0 : 0xffffff, 0x0b0f0c, 0.42));
    const sunLight = new THREE.PointLight(0xfff5df, 4.2, 55, 1.1);
    sunLight.position.set(0, 0.5, 0);
    scene.add(sunLight);

    const rimDir = new THREE.DirectionalLight(0xcbe8ba, 0.75);
    rimDir.position.set(-14, 10, -10);
    scene.add(rimDir);

    // Central Solar Core
    const sunCore = new THREE.Mesh(
      new THREE.SphereGeometry(1.22, 36, 36),
      new THREE.MeshStandardMaterial({
        color: 0xf4e3b2,
        emissive: 0xc29e4a,
        emissiveIntensity: 1.1,
        roughness: 0.4,
      }),
    );
    const sunCorona = new THREE.Mesh(
      new THREE.SphereGeometry(1.48, 28, 28),
      new THREE.MeshBasicMaterial({
        color: isDark ? 0xb5f36b : 0x477d23,
        transparent: true,
        opacity: 0.12,
        depthWrite: false,
      }),
    );
    scene.add(sunCore, sunCorona);

    // Realistic Starfield (InstancedMesh)
    const starCount = isSoftwareGl ? 180 : 520;
    const starGeo = new THREE.SphereGeometry(0.045, 6, 6);
    const starMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const stars = new THREE.InstancedMesh(starGeo, starMat, starCount);
    const _dummy = new THREE.Object3D();
    const _col = new THREE.Color();
    for (let i = 0; i < starCount; i++) {
      const r = 22 + Math.random() * 44;
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI * 0.8;
      _dummy.position.set(
        r * Math.cos(theta) * Math.cos(phi),
        r * Math.sin(phi),
        r * Math.sin(theta) * Math.cos(phi),
      );
      _dummy.scale.setScalar(0.45 + Math.random() * 0.9);
      _dummy.updateMatrix();
      stars.setMatrixAt(i, _dummy.matrix);
      _col.setHex(i % 7 === 0 ? 0xcfe8b5 : i % 3 === 0 ? 0xd9e4f5 : 0x8e998e);
      stars.setColorAt(i, _col);
    }
    stars.instanceMatrix.needsUpdate = true;
    if (stars.instanceColor) stars.instanceColor.needsUpdate = true;
    stars.computeBoundingSphere();
    scene.add(stars);

    const disposables: THREE.Texture[] = [];
    const clickableMeshes: THREE.Mesh[] = [];

    const planetEntries = projects.map((proj) => {
      // Subtle orbital track
      const orbitRing = new THREE.Mesh(
        new THREE.RingGeometry(proj.planet.orbitRadius - 0.018, proj.planet.orbitRadius + 0.018, 96),
        new THREE.MeshBasicMaterial({
          color: isDark ? 0x263329 : 0xc4cec0,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.45,
        }),
      );
      orbitRing.rotation.x = Math.PI / 2;
      scene.add(orbitRing);

      const planetGroup = new THREE.Group();
      const { map, bump } = createRealisticPlanetTextures(
        proj.planet.baseColor,
        proj.planet.secondaryColor,
        proj.planet.hasClouds,
      );
      map.anisotropy = renderer.capabilities.getMaxAnisotropy();
      disposables.push(map, bump);

      const surfaceMesh = new THREE.Mesh(
        new THREE.SphereGeometry(proj.planet.size, 40, 40),
        new THREE.MeshStandardMaterial({
          map,
          bumpMap: bump,
          bumpScale: 0.035,
          roughness: 0.72,
          metalness: 0.08,
        }),
      );
      surfaceMesh.rotation.z = 0.16; // axial tilt
      surfaceMesh.userData.projectSlug = proj.slug;
      surfaceMesh.userData.projectTitle = proj.title;
      clickableMeshes.push(surfaceMesh);
      planetGroup.add(surfaceMesh);

      // Subtle atmospheric scatter rim
      const atmoMesh = new THREE.Mesh(
        new THREE.SphereGeometry(proj.planet.size * 1.07, 32, 32),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(proj.planet.atmosphereColor),
          transparent: true,
          opacity: 0.14,
          side: THREE.BackSide,
          depthWrite: false,
        }),
      );
      planetGroup.add(atmoMesh);

      if (proj.planet.hasRing) {
        const ringMesh = new THREE.Mesh(
          new THREE.RingGeometry(proj.planet.size * 1.32, proj.planet.size * 1.88, 64),
          new THREE.MeshStandardMaterial({
            color: new THREE.Color(proj.planet.secondaryColor),
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.48,
            roughness: 0.65,
          }),
        );
        ringMesh.rotation.x = Math.PI * 0.42;
        ringMesh.rotation.y = 0.22;
        planetGroup.add(ringMesh);
      }

      const angle = proj.planet.initialAngle;
      planetGroup.position.set(
        Math.cos(angle) * proj.planet.orbitRadius,
        0,
        Math.sin(angle) * proj.planet.orbitRadius,
      );
      scene.add(planetGroup);

      return { proj, planetGroup, surfaceMesh, angle };
    });

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let lastHoverCheck = 0;

    const updateMouse = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const handlePointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 50) return;
      lastHoverCheck = now;
      updateMouse(e.clientX, e.clientY);
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        setHoveredTitle(hits[0].object.userData.projectTitle as string);
        renderer.domElement.style.cursor = 'pointer';
      } else {
        setHoveredTitle(null);
        renderer.domElement.style.cursor = 'grab';
      }
    };

    let downPos = { x: 0, y: 0 };
    const handlePointerDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
    };
    const handlePointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return;
      updateMouse(e.clientX, e.clientY);
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        soundEngine.playSelect();
        setSelectedSlug(hits[0].object.userData.projectSlug as string);
        flyToActive = true;
      }
    };

    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    let prevSelectedSlug: string | null = selectedSlugRef.current;
    const _targetCam = new THREE.Vector3();
    const _targetLook = new THREE.Vector3();
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);

      if (selectedSlugRef.current !== prevSelectedSlug) {
        prevSelectedSlug = selectedSlugRef.current;
        flyToActive = true;
      }

      if (resetFlagRef.current) {
        resetFlagRef.current = false;
        flyToActive = true;
        setSelectedSlug(null);
        prevSelectedSlug = null;
      }

      if (!prefersReducedMotion) {
        sunCore.rotation.y += delta * 0.08;
        for (const entry of planetEntries) {
          const isFocused = entry.proj.slug === selectedSlugRef.current;
          if (!isFocused) {
            entry.angle += delta * entry.proj.planet.orbitSpeed * 0.35;
          }
          entry.planetGroup.position.set(
            Math.cos(entry.angle) * entry.proj.planet.orbitRadius,
            Math.sin(entry.angle * 1.5) * 0.16,
            Math.sin(entry.angle) * entry.proj.planet.orbitRadius,
          );
          entry.surfaceMesh.rotation.y += delta * 0.22;
        }
      }

      if (flyToActive && !userControlling) {
        const focused = planetEntries.find((e) => e.proj.slug === selectedSlugRef.current);
        if (focused) {
          const pPos = focused.planetGroup.position;
          _targetLook.copy(pPos);
          const dir = pPos.clone().normalize();
          if (dir.lengthSq() < 0.001) dir.set(0, 0, 1);
          _targetCam.copy(pPos).addScaledVector(dir, 3.4).add(new THREE.Vector3(0, 1.55, 2.1));
        } else {
          _targetLook.set(0, 0, 0);
          _targetCam.set(0, 10.5, 21.5);
        }

        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCam.x, 4.5, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCam.y, 4.5, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCam.z, 4.5, delta);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, 5, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, 5, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, 5, delta);

        if (camera.position.distanceTo(_targetCam) < 0.08) flyToActive = false;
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
      const nh = container.clientHeight || 580;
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
      disposables.forEach((t) => t.dispose());
      disposeSceneResources(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [projects, theme, prefersReducedMotion, webglReady]);

  if (!webglReady) return null;

  return (
    <div className="relative w-full h-[560px] sm:h-[620px] rounded-2xl overflow-hidden border border-[#E4E8E0] dark:border-[#202824] bg-[#EEF2EA] dark:bg-[#050706]">
      <div ref={mountRef} className="w-full h-full" aria-label="Realistic 3D project galaxy" />

      <div className="absolute top-4 left-4 z-10 pointer-events-none">
        <div className="px-3 py-1.5 rounded-lg bg-white/95 dark:bg-[#101414]/95 border border-[#E4E8E0] dark:border-[#202824] text-xs font-mono text-[#525C52] dark:text-[#929B91]">
          {hoveredTitle ? `Select: ${hoveredTitle}` : 'Click a planet or orbit to explore projects'}
        </div>
      </div>

      {selectedProject && (
        <div className="absolute top-4 right-4 z-10 w-[calc(100%-2rem)] sm:w-88 bg-white/95 dark:bg-[#101414]/95 border border-[#E4E8E0] dark:border-[#202824] rounded-xl p-5 shadow-lg">
          <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#525C52] dark:text-[#929B91]">
            <span>{selectedProject.category}</span>
            <span className="text-[#477D23] dark:text-[#B5F36B]">{selectedProject.status}</span>
          </div>
          <h3 className="mt-1.5 font-display text-xl font-bold text-[#111612] dark:text-[#F4F7F1]">
            {selectedProject.title}
          </h3>
          <p className="mt-2 text-sm text-[#525C52] dark:text-[#929B91] leading-relaxed">
            {selectedProject.tagline}
          </p>
          <div className="mt-3 text-xs font-mono text-[#525C52] dark:text-[#929B91]">
            {selectedProject.techStack.join(' · ')}
          </div>

          {/* LIVE DEMO & SOURCE CODE + Case Study */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {selectedProject.liveUrl ? (
              <a
                href={selectedProject.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-[#477D23] dark:bg-[#B5F36B] text-white dark:text-[#080A0A] hover:opacity-90 transition-opacity"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Live Demo</span>
              </a>
            ) : (
              <span className="px-3 py-2 text-xs font-mono rounded-lg border border-[#E4E8E0] dark:border-[#202824] text-[#525C52] dark:text-[#929B91]">
                Demo coming soon
              </span>
            )}

            {selectedProject.githubUrl && (
              <a
                href={selectedProject.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[#E4E8E0] dark:border-[#202824] text-[#111612] dark:text-[#F4F7F1] hover:border-[#477D23] dark:hover:border-[#B5F36B] transition-colors"
              >
                <Github className="w-3.5 h-3.5" />
                <span>Source Code</span>
              </a>
            )}

            <Link
              to={`/projects/${selectedProject.slug}`}
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-[#477D23] dark:text-[#B5F36B] hover:underline underline-offset-4"
            >
              <span>Details</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* Collapsible Bottom Control Dock */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center max-w-[94%]">
        <button
          type="button"
          onClick={() => setDockOpen((v) => !v)}
          className="mb-1.5 inline-flex items-center gap-1 px-3 py-1 rounded-md bg-white/95 dark:bg-[#101414]/95 border border-[#E4E8E0] dark:border-[#202824] text-[11px] font-mono text-[#525C52] dark:text-[#929B91] cursor-pointer"
        >
          {dockOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          <span>{dockOpen ? 'Hide Controls' : 'Show Controls'}</span>
        </button>

        {dockOpen && (
          <div className="flex items-center gap-1.5 p-1.5 rounded-xl bg-white/95 dark:bg-[#101414]/95 border border-[#E4E8E0] dark:border-[#202824] overflow-x-auto max-w-full">
            <button
              type="button"
              onClick={() => {
                resetFlagRef.current = true;
                soundEngine.playSelect();
              }}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                selectedSlug === null
                  ? 'bg-[#477D23] dark:bg-[#B5F36B] text-white dark:text-[#080A0A]'
                  : 'text-[#525C52] dark:text-[#929B91] hover:text-[#111612] dark:hover:text-[#F4F7F1]'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Full Orbit</span>
            </button>
            {projects.map((p) => (
              <button
                key={p.slug}
                type="button"
                onClick={() => {
                  setSelectedSlug(p.slug);
                  soundEngine.playSelect();
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  selectedSlug === p.slug
                    ? 'bg-[#477D23] dark:bg-[#B5F36B] text-white dark:text-[#080A0A]'
                    : 'text-[#525C52] dark:text-[#929B91] hover:text-[#111612] dark:hover:text-[#F4F7F1]'
                }`}
              >
                {p.title}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
