import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Link } from 'react-router-dom';
import {
  applyStudioEnvironment,
  createConfiguredRenderer,
  detectSoftwareGl,
  disposeSceneResources,
  isWebGLAvailable,
  scheduleAfterDraw,
} from '../../lib/webgl';
import { useAppContext } from '../../context/ThemeContext';
import { usePortfolioData } from '../../context/PortfolioDataContext';
import { soundEngine } from '../../lib/audio';
import { ArrowUpRight, ExternalLink, Github, Monitor, Layers } from 'lucide-react';
import type { ProjectItem } from '../../types/portfolio';

function renderMonitorCanvas(
  canvas: HTMLCanvasElement,
  project: ProjectItem,
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#090D0B';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Top browser chrome
  ctx.fillStyle = '#111714';
  ctx.fillRect(0, 0, canvas.width, 58);
  ctx.fillStyle = '#202824';
  ctx.fillRect(0, 58, canvas.width, 2);

  ctx.fillStyle = '#B5F36B';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText(`</Aditya>  /  projects  /  ${project.slug}`, 28, 36);

  // Accent bar
  ctx.fillStyle = project.planet.secondaryColor;
  ctx.fillRect(28, 92, 160, 6);

  // Title & Tagline
  ctx.fillStyle = '#F4F7F1';
  ctx.font = '700 44px "Space Grotesk", sans-serif';
  ctx.fillText(project.title, 28, 154);

  ctx.fillStyle = '#929B91';
  ctx.font = '400 22px "Inter", sans-serif';
  ctx.fillText(project.tagline, 28, 194);

  // Tech stack boxes
  ctx.font = '500 18px "JetBrains Mono", monospace';
  let xCursor = 28;
  project.techStack.slice(0, 4).forEach((tech) => {
    const w = ctx.measureText(tech).width + 26;
    ctx.fillStyle = '#131A16';
    ctx.fillRect(xCursor, 228, w, 36);
    ctx.strokeStyle = '#263329';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(xCursor, 228, w, 36);
    ctx.fillStyle = '#B5F36B';
    ctx.fillText(tech, xCursor + 13, 252);
    xCursor += w + 12;
  });

  // Architecture preview rows
  ctx.fillStyle = '#101512';
  ctx.fillRect(28, 294, canvas.width - 56, 175);
  ctx.strokeStyle = '#202824';
  ctx.strokeRect(28, 294, canvas.width - 56, 175);

  ctx.fillStyle = '#929B91';
  ctx.font = '500 16px "JetBrains Mono", monospace';
  ctx.fillText('SYSTEM ARCHITECTURE & FEATURES', 48, 328);

  project.features.slice(0, 3).forEach((feat, i) => {
    ctx.fillStyle = '#E2EAE0';
    ctx.font = '400 17px "Inter", sans-serif';
    const trimmed = feat.length > 68 ? `${feat.slice(0, 65)}...` : feat;
    ctx.fillText(`• ${trimmed}`, 48, 366 + i * 34);
  });

  // Bottom prompt
  ctx.fillStyle = '#B5F36B';
  ctx.font = '500 16px "JetBrains Mono", monospace';
  ctx.fillText('Click screen or switch to Interactive Screen mode to open Live Demo / Source Code', 28, 512);
}

export function InteractiveComputerSection() {
  const mountRef = useRef<HTMLDivElement>(null);
  const { theme, prefersReducedMotion } = useAppContext();
  const { projects } = usePortfolioData();
  const [selectedSlug, setSelectedSlug] = useState('');
  const [mode, setMode] = useState<'interactive' | 'hardware3d'>('interactive');
  const [webglReady] = useState(() => isWebGLAvailable());

  useEffect(() => {
    if (projects.length > 0 && !projects.some((p) => p.slug === selectedSlug)) {
      setSelectedSlug(projects[0].slug);
    }
  }, [projects, selectedSlug]);

  const activeProject = projects.find((p) => p.slug === selectedSlug) ?? projects[0] ?? null;
  const activeProjectRef = useRef(activeProject);
  activeProjectRef.current = activeProject;
  const texUpdateRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (activeProject) {
      texUpdateRef.current?.();
    }
  }, [activeProject]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !webglReady || mode !== 'hardware3d') return;

    const isDark = theme === 'dark';
    const isSoftwareGl = detectSoftwareGl();
    const bgHex = isDark ? 0x090c0b : 0xedf1e8;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.045);

    const w = container.clientWidth || 900;
    const h = container.clientHeight || 520;
    const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 40);
    camera.position.set(0.45, 1.45, 3.25);

    const renderer = createConfiguredRenderer(container, isSoftwareGl, false);
    const envTex = applyStudioEnvironment(renderer, scene);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 1.65;
    controls.maxDistance = 5.2;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.target.set(0, 1.02, 0);

    // Studio lighting
    scene.add(new THREE.HemisphereLight(isDark ? 0x99b896 : 0xffffff, 0x0e1310, isDark ? 0.55 : 0.88));
    const keyLight = new THREE.DirectionalLight(0xfff8eb, 1.45);
    keyLight.position.set(3.2, 4.8, 3.6);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const screenBounce = new THREE.PointLight(0xb5f36b, 1.2, 4.5);
    screenBounce.position.set(0, 1.05, 0.85);
    scene.add(screenBounce);

    // Matte architectural desk surface
    const desk = new THREE.Mesh(
      new THREE.BoxGeometry(4.6, 0.08, 2.2),
      new THREE.MeshStandardMaterial({
        color: isDark ? 0x131715 : 0xd9dfd4,
        roughness: 0.72,
        metalness: 0.12,
      }),
    );
    desk.position.set(0, -0.04, 0);
    desk.receiveShadow = true;
    scene.add(desk);

    // Anodized aluminum stand + studio display
    const aluminumMat = new THREE.MeshStandardMaterial({
      color: 0x8e9690,
      roughness: 0.25,
      metalness: 0.88,
    });
    const chassisMat = new THREE.MeshStandardMaterial({
      color: 0x151917,
      roughness: 0.35,
      metalness: 0.55,
    });

    const computer = new THREE.Group();
    const standBase = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.02, 0.36), aluminumMat);
    standBase.position.set(0, 0.01, -0.08);
    standBase.castShadow = true;

    const standArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.52, 0.03), aluminumMat);
    standArm.position.set(0, 0.27, -0.18);
    standArm.rotation.x = -0.1;
    standArm.castShadow = true;

    const displayChassis = new THREE.Mesh(new THREE.BoxGeometry(2.38, 1.38, 0.06), chassisMat);
    displayChassis.position.set(0, 1.04, -0.08);
    displayChassis.castShadow = true;

    const screenCanvas = document.createElement('canvas');
    screenCanvas.width = 1024;
    screenCanvas.height = 576;
    if (activeProjectRef.current) {
      renderMonitorCanvas(screenCanvas, activeProjectRef.current);
    }

    const screenTex = new THREE.CanvasTexture(screenCanvas);
    screenTex.colorSpace = THREE.SRGBColorSpace;
    screenTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    texUpdateRef.current = () => {
      if (!activeProjectRef.current) return;
      renderMonitorCanvas(screenCanvas, activeProjectRef.current);
      screenTex.needsUpdate = true;
      screenBounce.color.set(activeProjectRef.current.planet.secondaryColor);
    };

    const screenMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.26, 1.27),
      new THREE.MeshBasicMaterial({ map: screenTex }),
    );
    screenMesh.position.set(0, 1.04, -0.048);

    // Subtle glass sheen reflection over display
    const glassOverlay = new THREE.Mesh(
      new THREE.PlaneGeometry(2.26, 1.27),
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.06,
        roughness: 0.08,
        metalness: 0.1,
        clearcoat: 1.0,
        depthWrite: false,
      }),
    );
    glassOverlay.position.set(0, 1.04, -0.046);

    // Minimal wireless keyboard & trackpad
    const kb = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.018, 0.24), aluminumMat);
    kb.position.set(-0.12, 0.01, 0.52);
    kb.castShadow = true;

    const trackpad = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.014, 0.22), aluminumMat);
    trackpad.position.set(0.46, 0.008, 0.52);
    trackpad.castShadow = true;

    computer.add(standBase, standArm, displayChassis, screenMesh, glassOverlay, kb, trackpad);
    scene.add(computer);

    // Clicking the 3D screen switches directly into the live Interactive Screen Browser
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };

    const onDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
    };
    const onUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObject(screenMesh, false);
      if (hits.length > 0) {
        soundEngine.playSelect();
        setMode('interactive');
      }
    };

    const onMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObject(screenMesh, false);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };

    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointerup', onUp);
    renderer.domElement.addEventListener('pointermove', onMove);

    let frameId = 0;
    let disposed = false;

    const tick = () => {
      if (disposed) return;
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
      const nh = container.clientHeight || 520;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      disposed = true;
      texUpdateRef.current = null;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointerup', onUp);
      renderer.domElement.removeEventListener('pointermove', onMove);
      controls.dispose();
      envTex.dispose();
      screenTex.dispose();
      disposeSceneResources(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [theme, prefersReducedMotion, webglReady, mode]);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 border-t border-[#E4E8E0] dark:border-[#202824]">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="font-mono text-xs text-[#477D23] dark:text-[#B5F36B]">
            Interactive Project Display
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111612] dark:text-[#F4F7F1]">
            Studio Computer Browser
          </h2>
          <p className="mt-1.5 text-sm text-[#525C52] dark:text-[#929B91] max-w-2xl">
            Browse real projects inside the monitor screen or inspect the 3D studio hardware angle.
          </p>
        </div>

        {webglReady && (
          <div className="hidden md:inline-flex items-center gap-1 p-1 rounded-xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414]">
            <button
              type="button"
              onClick={() => {
                setMode('interactive');
                soundEngine.playSelect();
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                mode === 'interactive'
                  ? 'bg-[#477D23] dark:bg-[#B5F36B] text-white dark:text-[#080A0A]'
                  : 'text-[#525C52] dark:text-[#929B91]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Interactive Screen</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('hardware3d');
                soundEngine.playSelect();
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                mode === 'hardware3d'
                  ? 'bg-[#477D23] dark:bg-[#B5F36B] text-white dark:text-[#080A0A]'
                  : 'text-[#525C52] dark:text-[#929B91]'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>3D Monitor Angle</span>
            </button>
          </div>
        )}
      </div>

      {/* 3D Hardware Viewport when hardware3d mode is active on desktop */}
      {!activeProject ? (
        <div className="rounded-2xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-8 text-center text-sm text-[#525C52] dark:text-[#929B91]">
          Published projects will appear in the Studio Computer Browser.
        </div>
      ) : mode === 'hardware3d' && webglReady ? (
        <div className="space-y-4">
          <div className="relative w-full h-[500px] rounded-2xl overflow-hidden border border-[#E4E8E0] dark:border-[#202824] bg-[#EDF1E8] dark:bg-[#090C0B]">
            <div ref={mountRef} className="w-full h-full" aria-label="3D studio monitor showcase" />
            <div className="absolute top-4 left-4 px-3 py-1.5 rounded-lg bg-white/95 dark:bg-[#101414]/95 border border-[#E4E8E0] dark:border-[#202824] text-xs font-mono text-[#525C52] dark:text-[#929B91] pointer-events-none">
              Drag to orbit · Click the monitor screen to open Interactive Browser
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {projects.map((p) => (
              <button
                key={p.slug}
                type="button"
                onClick={() => {
                  setSelectedSlug(p.slug);
                  soundEngine.playSelect();
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                  selectedSlug === p.slug
                    ? 'bg-[#477D23] dark:bg-[#B5F36B] text-white dark:text-[#080A0A]'
                    : 'bg-white dark:bg-[#101414] border border-[#E4E8E0] dark:border-[#202824] text-[#525C52] dark:text-[#929B91]'
                }`}
              >
                {p.title}
              </button>
            ))}
          </div>
        </div>
      ) : (
        /* Realistic Studio Display Frame containing Live Interactive Project Browser */
        <div className="mx-auto max-w-5xl">
          {/* Monitor Bezel */}
          <div className="rounded-2xl sm:rounded-3xl p-2.5 sm:p-4 bg-[#181D1A] border border-[#2A332D] shadow-2xl">
            <div className="rounded-xl overflow-hidden border border-[#202824] bg-[#080A0A] text-[#F4F7F1]">
              {/* Simulated Browser Address Bar */}
              <div className="px-4 py-3 bg-[#101414] border-b border-[#202824] flex flex-wrap items-center justify-between gap-3">
                <div className="font-mono text-xs text-[#929B91]">
                  <span className="text-[#B5F36B]">&lt;/Aditya&gt;</span>
                  <span className="mx-2">/</span>
                  <span>projects</span>
                  <span className="mx-2">/</span>
                  <span className="text-[#F4F7F1]">{activeProject.slug}</span>
                </div>
                <div className="text-[11px] font-mono text-[#929B91]">
                  {activeProject.status} · {activeProject.year}
                </div>
              </div>

              {/* Screen Body: Thumbnail Selector + Active Project Stage */}
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Project Thumbnails List */}
                <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#202824] bg-[#0B0E0D] p-3 space-y-2">
                  {projects.map((proj) => {
                    const isSelected = proj.slug === activeProject.slug;
                    return (
                      <button
                        key={proj.slug}
                        type="button"
                        onClick={() => {
                          setSelectedSlug(proj.slug);
                          soundEngine.playSelect();
                        }}
                        className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#121814] border-[#B5F36B]'
                            : 'bg-[#080A0A] border-[#202824] hover:border-[#3A4A3E]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-sm font-semibold text-[#F4F7F1]">
                            {proj.title}
                          </span>
                          <span
                            className="w-3 h-3 rounded-full shrink-0"
                            style={{ backgroundColor: proj.planet.secondaryColor }}
                            aria-hidden="true"
                          />
                        </div>
                        <div className="mt-1 text-xs text-[#929B91] line-clamp-1">
                          {proj.tagline}
                        </div>
                        <div className="mt-2 text-[11px] font-mono text-[#B5F36B] truncate">
                          {proj.techStack.slice(0, 3).join(' · ')}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Active Project Viewport inside Screen */}
                <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between space-y-6 bg-[#080A0A]">
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#929B91]">
                      <span>{activeProject.category}</span>
                      <span className="text-[#B5F36B]">{activeProject.status}</span>
                    </div>

                    <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#F4F7F1]">
                      {activeProject.title}
                    </h3>

                    <p className="text-sm text-[#929B91] leading-relaxed">
                      {activeProject.description}
                    </p>

                    {/* Architectural preview block inside screen */}
                    <div className="rounded-xl border border-[#202824] bg-[#101414] p-4 space-y-2.5">
                      <div className="font-mono text-[11px] text-[#B5F36B]">
                        Architecture &amp; Key Capabilities
                      </div>
                      <ul className="space-y-1.5 text-xs text-[#E3EAE0]">
                        {activeProject.features.slice(0, 3).map((feat) => (
                          <li key={feat}>· {feat}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="text-xs font-mono text-[#929B91]">
                      Stack: {activeProject.techStack.join(' · ')}
                    </div>
                  </div>

                  {/* LIVE DEMO & SOURCE CODE & DETAILS */}
                  <div className="pt-4 border-t border-[#202824] flex flex-wrap items-center gap-3">
                    {activeProject.liveUrl ? (
                      <a
                        href={activeProject.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#B5F36B] text-[#080A0A] hover:bg-[#c8fa8b] transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Live Demo</span>
                      </a>
                    ) : (
                      <span className="px-3.5 py-2 rounded-lg text-xs font-mono border border-[#202824] text-[#929B91]">
                        Demo coming soon
                      </span>
                    )}

                    {activeProject.githubUrl && (
                      <a
                        href={activeProject.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium border border-[#202824] text-[#F4F7F1] hover:border-[#B5F36B] transition-colors"
                      >
                        <Github className="w-3.5 h-3.5" />
                        <span>Source Code</span>
                      </a>
                    )}

                    <Link
                      to={`/projects/${activeProject.slug}`}
                      className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-[#B5F36B] hover:underline underline-offset-4 ml-auto"
                    >
                      <span>Project Details</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Monitor Stand Neck & Foot */}
          <div className="hidden sm:flex flex-col items-center">
            <div className="w-24 h-10 bg-gradient-to-b from-[#2A312D] to-[#1D231F] border-x border-[#353E38]" />
            <div className="w-64 h-3 rounded-t-md bg-[#2A312D] border border-[#353E38]" />
          </div>
        </div>
      )}
    </section>
  );
}
