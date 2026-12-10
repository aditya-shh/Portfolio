import * as THREE from 'three';

export interface HackerRigInstance {
  group: THREE.Group;
  mixer: THREE.AnimationMixer;
  actions: {
    idle: THREE.AnimationAction;
    walk: THREE.AnimationAction;
    type: THREE.AnimationAction;
    reach: THREE.AnimationAction;
    grab: THREE.AnimationAction;
    pull: THREE.AnimationAction;
    release: THREE.AnimationAction;
    stepAside: THREE.AnimationAction;
  };
  leftHandSocket: THREE.Object3D;
  rightHandSocket: THREE.Object3D;
  materials: Array<THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial>;
  textures: THREE.Texture[];
}

function createCarbonTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#141716';
  ctx.fillRect(0, 0, 64, 64);
  ctx.fillStyle = '#1e2421';
  for (let y = 0; y < 64; y += 4) {
    for (let x = 0; x < 64; x += 4) {
      if ((x + y) % 8 === 0) {
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

function qFromEuler(x: number, y: number, z: number): [number, number, number, number] {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'XYZ'));
  return [q.x, q.y, q.z, q.w];
}

function makeQuatTrack(
  nodeName: string,
  times: number[],
  eulers: Array<[number, number, number]>,
): THREE.QuaternionKeyframeTrack {
  const values: number[] = [];
  for (const [x, y, z] of eulers) {
    values.push(...qFromEuler(x, y, z));
  }
  const track = new THREE.QuaternionKeyframeTrack(`${nodeName}.quaternion`, times, values);
  track.setInterpolation(THREE.InterpolateSmooth);
  return track;
}

function makeVecTrack(
  nodeName: string,
  times: number[],
  positions: Array<[number, number, number]>,
): THREE.VectorKeyframeTrack {
  const values: number[] = [];
  for (const p of positions) {
    values.push(p[0], p[1], p[2]);
  }
  const track = new THREE.VectorKeyframeTrack(`${nodeName}.position`, times, values);
  track.setInterpolation(THREE.InterpolateSmooth);
  return track;
}

export function createHackerCharacterRig(): HackerRigInstance {
  const group = new THREE.Group();
  group.name = 'HackerCharacterRoot';

  const carbonTex = createCarbonTexture();

  // Premium Stealth Techwear Materials
  const jacketMat = new THREE.MeshStandardMaterial({
    color: 0x0d100e,
    roughness: 0.76,
    metalness: 0.12,
    transparent: true,
    opacity: 1,
  });

  const carbonMat = new THREE.MeshStandardMaterial({
    color: 0x121614,
    roughness: 0.52,
    metalness: 0.32,
    bumpMap: carbonTex,
    bumpScale: 0.005,
    transparent: true,
    opacity: 1,
  });

  const hoodInnerMat = new THREE.MeshStandardMaterial({
    color: 0x050706,
    roughness: 0.95,
    metalness: 0.04,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 1,
  });

  // Sleek glossy cyber visor
  const visorMat = new THREE.MeshPhysicalMaterial({
    color: 0x030a05,
    roughness: 0.1,
    metalness: 0.88,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
    transparent: true,
    opacity: 0.96,
  });

  // High-intensity neon ocular slit beam
  const neonOcularMat = new THREE.MeshStandardMaterial({
    color: 0x00ff66,
    emissive: 0x00ff66,
    emissiveIntensity: 2.4,
    roughness: 0.2,
    metalness: 0.1,
    transparent: true,
    opacity: 1,
  });

  // Glowing cyber circuit accents
  const neonCircuitMat = new THREE.MeshStandardMaterial({
    color: 0x00ff66,
    emissive: 0x00ff66,
    emissiveIntensity: 0.9,
    roughness: 0.3,
    metalness: 0.2,
    transparent: true,
    opacity: 0.95,
  });

  const pantsMat = new THREE.MeshStandardMaterial({
    color: 0x090b0a,
    roughness: 0.82,
    metalness: 0.08,
    transparent: true,
    opacity: 1,
  });

  const bootMat = new THREE.MeshStandardMaterial({
    color: 0x141816,
    roughness: 0.58,
    metalness: 0.24,
    transparent: true,
    opacity: 1,
  });

  const bootSoleMat = new THREE.MeshStandardMaterial({
    color: 0x060807,
    roughness: 0.42,
    metalness: 0.2,
    transparent: true,
    opacity: 1,
  });

  const gloveMat = new THREE.MeshStandardMaterial({
    color: 0x141816,
    roughness: 0.64,
    metalness: 0.18,
    transparent: true,
    opacity: 1,
  });

  const hardwareMat = new THREE.MeshStandardMaterial({
    color: 0x6e7d73,
    roughness: 0.24,
    metalness: 0.92,
    transparent: true,
    opacity: 1,
  });

  // Hips bone (y = 0.94)
  const hips = new THREE.Group();
  hips.name = 'Hips';
  hips.position.set(0, 0.94, 0);
  group.add(hips);

  // Pelvis / Jacket hem: trim athletic profile
  const pelvisGeo = new THREE.CylinderGeometry(0.135, 0.15, 0.14, 16);
  const pelvisMesh = new THREE.Mesh(pelvisGeo, jacketMat);
  pelvisMesh.castShadow = true;
  pelvisMesh.receiveShadow = true;
  hips.add(pelvisMesh);

  // Belt / waist harness with buckle
  const beltMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.024, 16),
    carbonMat,
  );
  beltMesh.position.set(0, 0.04, 0);
  hips.add(beltMesh);

  const buckleMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.042, 0.028, 0.016),
    hardwareMat,
  );
  buckleMesh.position.set(0, 0.04, 0.142);
  hips.add(buckleMesh);

  // Spine bone
  const spine = new THREE.Group();
  spine.name = 'Spine';
  spine.position.set(0, 0.08, 0);
  hips.add(spine);

  // Chest bone
  const chest = new THREE.Group();
  chest.name = 'Chest';
  chest.position.set(0, 0.14, 0);
  spine.add(chest);

  // Athletic V-taper sculpted jacket torso
  const torsoGroup = new THREE.Group();
  chest.add(torsoGroup);

  // Main chest & back shell
  const chestMainGeo = new THREE.CylinderGeometry(0.17, 0.138, 0.32, 16);
  chestMainGeo.scale(1.08, 1, 0.72);
  const chestMainMesh = new THREE.Mesh(chestMainGeo, jacketMat);
  chestMainMesh.position.set(0, 0.14, 0);
  chestMainMesh.castShadow = true;
  chestMainMesh.receiveShadow = true;
  torsoGroup.add(chestMainMesh);

  // Front techwear storm flap with magnetic zipper line
  const stormFlap = new THREE.Mesh(
    new THREE.BoxGeometry(0.042, 0.32, 0.018),
    carbonMat,
  );
  stormFlap.position.set(0, 0.14, 0.125);
  torsoGroup.add(stormFlap);

  // Central glowing neon zipper track
  const zipperLine = new THREE.Mesh(
    new THREE.BoxGeometry(0.006, 0.3, 0.02),
    neonCircuitMat,
  );
  zipperLine.position.set(0, 0.14, 0.127);
  torsoGroup.add(zipperLine);

  // Spinal cyber conduit & armor ridge (sleek sci-fi silhouette)
  for (let s = 0; s < 4; s++) {
    const spinePlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.038, 0.048, 0.014),
      carbonMat,
    );
    spinePlate.position.set(0, 0.06 + s * 0.062, -0.122);
    spinePlate.castShadow = true;
    torsoGroup.add(spinePlate);

    const spineNode = new THREE.Mesh(
      new THREE.SphereGeometry(0.005, 8, 8),
      neonCircuitMat,
    );
    spineNode.position.set(0, 0.06 + s * 0.062, -0.131);
    torsoGroup.add(spineNode);
  }

  // Chest utility chest-rig strap
  const chestStrap = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.022, 0.012),
    carbonMat,
  );
  chestStrap.position.set(0, 0.19, 0.122);
  torsoGroup.add(chestStrap);

  // Neck bone
  const neck = new THREE.Group();
  neck.name = 'Neck';
  neck.position.set(0, 0.31, 0);
  chest.add(neck);

  // Head bone
  const head = new THREE.Group();
  head.name = 'Head';
  head.position.set(0, 0.06, 0.01);
  neck.add(head);

  // Head Group: Sleek Cyber Cowl + Glowing Ocular Visor
  // 1. Shaded interior head volume
  const cranium = new THREE.Mesh(
    new THREE.SphereGeometry(0.095, 18, 14),
    hoodInnerMat,
  );
  cranium.scale.set(0.94, 1.05, 1.02);
  cranium.position.set(0, 0.08, 0.01);
  head.add(cranium);

  // 2. Sculpted aerodynamic outer cowl / hood (deep forward brow drape)
  const cowlDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.138, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.74),
    jacketMat,
  );
  cowlDome.scale.set(1.0, 1.12, 1.14);
  cowlDome.position.set(0, 0.09, -0.015);
  cowlDome.rotation.x = -0.28;
  cowlDome.castShadow = true;
  head.add(cowlDome);

  // Cowl front brim peak (stealth visor overhang)
  const cowlPeak = new THREE.Mesh(
    new THREE.CylinderGeometry(0.128, 0.135, 0.05, 16, 1, false, 0, Math.PI),
    jacketMat,
  );
  cowlPeak.position.set(0, 0.125, 0.05);
  cowlPeak.rotation.x = -0.42;
  cowlPeak.rotation.y = -Math.PI / 2;
  cowlPeak.castShadow = true;
  head.add(cowlPeak);

  // Cowl collar ring
  const cowlCollar = new THREE.Mesh(
    new THREE.TorusGeometry(0.115, 0.026, 12, 22),
    jacketMat,
  );
  cowlCollar.rotation.x = Math.PI * 0.44;
  cowlCollar.position.set(0, -0.015, 0.01);
  head.add(cowlCollar);

  // 3. ICONIC CYBERNETIC VISOR (Transforms the hacker from a mannequin to a netrunner!)
  // Glossy curved visor plate nestled inside the shadowed hood
  const visorMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.088, 0.088, 0.048, 18, 1, true, -Math.PI * 0.38, Math.PI * 0.76),
    visorMat,
  );
  visorMesh.position.set(0, 0.095, 0.032);
  visorMesh.rotation.y = Math.PI / 2;
  head.add(visorMesh);

  // Piercing horizontal neon ocular slit sensor (illuminates inside cowl)
  const ocularSlit = new THREE.Mesh(
    new THREE.CylinderGeometry(0.091, 0.091, 0.007, 18, 1, true, -Math.PI * 0.28, Math.PI * 0.56),
    neonOcularMat,
  );
  ocularSlit.position.set(0, 0.095, 0.033);
  ocularSlit.rotation.y = Math.PI / 2;
  head.add(ocularSlit);

  // Subtle twin micro optic sensors flanking the ocular beam
  for (const s of [-1, 1]) {
    const opticDot = new THREE.Mesh(
      new THREE.SphereGeometry(0.004, 8, 8),
      neonOcularMat,
    );
    opticDot.position.set(s * 0.052, 0.108, 0.076);
    head.add(opticDot);
  }

  // Tactical lower face rebreather / cyber audio comms guard
  const rebreather = new THREE.Mesh(
    new THREE.BoxGeometry(0.062, 0.038, 0.032),
    carbonMat,
  );
  rebreather.position.set(0, 0.042, 0.088);
  rebreather.castShadow = true;
  head.add(rebreather);

  // Dual micro circular rebreather intake filters
  for (const side of [-1, 1]) {
    const filter = new THREE.Mesh(
      new THREE.CylinderGeometry(0.01, 0.01, 0.008, 12),
      hardwareMat,
    );
    filter.rotation.x = Math.PI / 2;
    filter.position.set(side * 0.02, 0.04, 0.106);
    head.add(filter);
  }

  // Limbs builder with streamlined techwear proportions
  const buildArm = (isRight: boolean) => {
    const side = isRight ? -1 : 1;
    const prefix = isRight ? 'Right' : 'Left';

    const shoulder = new THREE.Group();
    shoulder.name = `${prefix}Shoulder`;
    shoulder.position.set(side * 0.205, 0.27, 0);
    chest.add(shoulder);

    // Sculpted shoulder deltoid pad with carbon inlay
    const shoulderCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.058, 14, 12),
      jacketMat,
    );
    shoulderCap.scale.set(1.0, 1.15, 0.95);
    shoulderCap.castShadow = true;
    shoulder.add(shoulderCap);

    const shoulderAccent = new THREE.Mesh(
      new THREE.BoxGeometry(0.032, 0.06, 0.012),
      carbonMat,
    );
    shoulderAccent.position.set(side * 0.046, 0, 0);
    shoulder.add(shoulderAccent);

    // Slim tapered upper arm
    const upperArmGeo = new THREE.CylinderGeometry(0.048, 0.042, 0.3, 12);
    upperArmGeo.translate(0, -0.15, 0);
    const upperArmMesh = new THREE.Mesh(upperArmGeo, jacketMat);
    upperArmMesh.castShadow = true;
    upperArmMesh.receiveShadow = true;
    shoulder.add(upperArmMesh);

    // Thin glowing neon sleeve stripe
    const sleeveNeon = new THREE.Mesh(
      new THREE.BoxGeometry(0.004, 0.22, 0.01),
      neonCircuitMat,
    );
    sleeveNeon.position.set(side * 0.046, -0.15, 0);
    shoulder.add(sleeveNeon);

    const elbow = new THREE.Group();
    elbow.name = `${prefix}Elbow`;
    elbow.position.set(0, -0.3, 0);
    shoulder.add(elbow);

    const elbowGuard = new THREE.Mesh(
      new THREE.SphereGeometry(0.042, 12, 10),
      carbonMat,
    );
    elbow.add(elbowGuard);

    // Forearm with cybernetic gauntlet
    const forearmGeo = new THREE.CylinderGeometry(0.042, 0.034, 0.26, 12);
    forearmGeo.translate(0, -0.13, 0);
    const forearmMesh = new THREE.Mesh(forearmGeo, jacketMat);
    forearmMesh.castShadow = true;
    forearmMesh.receiveShadow = true;
    elbow.add(forearmMesh);

    // Cyber gauntlet on forearm
    const gauntletPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.036, 0.16, 0.024),
      carbonMat,
    );
    gauntletPlate.position.set(0, -0.13, 0.036);
    gauntletPlate.castShadow = true;
    elbow.add(gauntletPlate);

    // Glowing gauntlet telemetry status line
    const gauntletLed = new THREE.Mesh(
      new THREE.BoxGeometry(0.006, 0.09, 0.008),
      neonCircuitMat,
    );
    gauntletLed.position.set(0, -0.13, 0.05);
    elbow.add(gauntletLed);

    // Ribbed wrist cuff
    const cuff = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.032, 0.032, 12),
      carbonMat,
    );
    cuff.position.set(0, -0.25, 0);
    elbow.add(cuff);

    const wrist = new THREE.Group();
    wrist.name = `${prefix}Wrist`;
    wrist.position.set(0, -0.27, 0);
    elbow.add(wrist);

    // Tactical glove palm
    const palm = new THREE.Mesh(
      new THREE.BoxGeometry(0.032, 0.078, 0.062),
      gloveMat,
    );
    palm.position.set(0, -0.038, 0.008);
    palm.castShadow = true;
    wrist.add(palm);

    // Knuckle guard
    const knuckleGuard = new THREE.Mesh(
      new THREE.BoxGeometry(0.016, 0.018, 0.056),
      carbonMat,
    );
    knuckleGuard.position.set(0.01, -0.045, 0.01);
    wrist.add(knuckleGuard);

    // Thumb
    const thumb = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.0085, 0.038, 4, 8),
      gloveMat,
    );
    thumb.position.set(-side * 0.016, -0.036, 0.038);
    thumb.rotation.x = 0.42;
    wrist.add(thumb);

    // Fingers group for grab/pull animations
    const fingers = new THREE.Group();
    fingers.name = `${prefix}Fingers`;
    fingers.position.set(0, -0.078, 0.008);
    wrist.add(fingers);

    for (let f = 0; f < 4; f++) {
      const finger = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.0072, 0.042, 4, 8),
        gloveMat,
      );
      finger.position.set(0, -0.022, (f - 1.5) * 0.015);
      finger.castShadow = true;
      fingers.add(finger);
    }

    const socket = new THREE.Object3D();
    socket.name = `${prefix}HandSocket`;
    socket.position.set(isRight ? 0.014 : -0.014, -0.065, 0.016);
    wrist.add(socket);

    return { shoulder, elbow, wrist, fingers, socket };
  };

  const leftArm = buildArm(false);
  const rightArm = buildArm(true);

  // Legs builder: athletic tapered techwear cargo pants & cyber runners
  const buildLeg = (isRight: boolean) => {
    const side = isRight ? -1 : 1;
    const prefix = isRight ? 'Right' : 'Left';

    const hip = new THREE.Group();
    hip.name = `${prefix}Hip`;
    hip.position.set(side * 0.088, -0.04, 0);
    hips.add(hip);

    // Thigh: athletic tapered silhouette
    const thighGeo = new THREE.CylinderGeometry(0.068, 0.052, 0.44, 12);
    thighGeo.translate(0, -0.22, 0);
    const thigh = new THREE.Mesh(thighGeo, pantsMat);
    thigh.castShadow = true;
    thigh.receiveShadow = true;
    hip.add(thigh);

    // Techwear cargo pocket on outer thigh
    const cargoPocket = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, 0.12, 0.078),
      carbonMat,
    );
    cargoPocket.position.set(side * 0.068, -0.2, 0.008);
    cargoPocket.castShadow = true;
    hip.add(cargoPocket);

    const knee = new THREE.Group();
    knee.name = `${prefix}Knee`;
    knee.position.set(0, -0.44, 0);
    hip.add(knee);

    // Articulated knee armor pad
    const kneePad = new THREE.Mesh(
      new THREE.BoxGeometry(0.064, 0.062, 0.028),
      carbonMat,
    );
    kneePad.position.set(0, 0, 0.048);
    kneePad.castShadow = true;
    knee.add(kneePad);

    // Shin / calf
    const shinGeo = new THREE.CylinderGeometry(0.05, 0.038, 0.4, 12);
    shinGeo.translate(0, -0.2, 0);
    const shin = new THREE.Mesh(shinGeo, pantsMat);
    shin.castShadow = true;
    shin.receiveShadow = true;
    knee.add(shin);

    const ankle = new THREE.Group();
    ankle.name = `${prefix}Ankle`;
    ankle.position.set(0, -0.39, 0);
    knee.add(ankle);

    // Streamlined Cyber Runner Sneaker
    const shoeCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.044, 0.046, 0.054, 12),
      bootMat,
    );
    shoeCollar.position.set(0, -0.002, 0);
    shoeCollar.castShadow = true;
    ankle.add(shoeCollar);

    const shoeVamp = new THREE.Mesh(
      new THREE.BoxGeometry(0.078, 0.038, 0.165),
      bootMat,
    );
    shoeVamp.position.set(0, -0.022, 0.04);
    shoeVamp.castShadow = true;
    ankle.add(shoeVamp);

    const shoeToe = new THREE.Mesh(
      new THREE.SphereGeometry(0.038, 12, 10),
      carbonMat,
    );
    shoeToe.scale.set(1.0, 0.54, 1.2);
    shoeToe.position.set(0, -0.025, 0.122);
    shoeToe.castShadow = true;
    ankle.add(shoeToe);

    // Aerodynamic Cyber Runner Outsole
    const shoeSole = new THREE.Mesh(
      new THREE.BoxGeometry(0.084, 0.02, 0.215),
      bootSoleMat,
    );
    shoeSole.position.set(0, -0.044, 0.044);
    shoeSole.castShadow = true;
    ankle.add(shoeSole);

    // Glowing cyber neon runner sole strip
    const soleGlow = new THREE.Mesh(
      new THREE.BoxGeometry(0.086, 0.005, 0.14),
      neonCircuitMat,
    );
    soleGlow.position.set(0, -0.043, 0.03);
    ankle.add(soleGlow);

    // Heel clip accent
    const heelClip = new THREE.Mesh(
      new THREE.BoxGeometry(0.058, 0.016, 0.014),
      hardwareMat,
    );
    heelClip.position.set(0, -0.026, -0.058);
    ankle.add(heelClip);
  };

  buildLeg(false);
  buildLeg(true);

  // Build Animation Clips (Preserves exact timing, smooth cubic tangents, and hand sockets)
  const mixer = new THREE.AnimationMixer(group);

  // 1. IDLE CLIP (subtle athletic breathing)
  const idleClip = new THREE.AnimationClip('Idle', 2.4, [
    makeVecTrack('Hips', [0, 1.2, 2.4], [
      [0, 0.94, 0],
      [0, 0.952, 0],
      [0, 0.94, 0],
    ]),
    makeQuatTrack('Chest', [0, 1.2, 2.4], [
      [0.025, 0, 0],
      [0.01, 0, 0],
      [0.025, 0, 0],
    ]),
    makeQuatTrack('LeftShoulder', [0, 1.2, 2.4], [
      [0.04, 0, 0.08],
      [0.06, 0, 0.09],
      [0.04, 0, 0.08],
    ]),
    makeQuatTrack('LeftElbow', [0, 1.2, 2.4], [
      [-0.2, 0, 0],
      [-0.24, 0, 0],
      [-0.2, 0, 0],
    ]),
    makeQuatTrack('RightShoulder', [0, 1.2, 2.4], [
      [0.04, 0, -0.08],
      [0.06, 0, -0.09],
      [0.04, 0, -0.08],
    ]),
    makeQuatTrack('RightElbow', [0, 1.2, 2.4], [
      [-0.2, 0, 0],
      [-0.24, 0, 0],
      [-0.2, 0, 0],
    ]),
  ]);

  // 2. WALK CLIP (natural stealth stride)
  const walkClip = new THREE.AnimationClip('Walk', 1.0, [
    makeVecTrack('Hips', [0, 0.25, 0.5, 0.75, 1.0], [
      [0, 0.92, 0],
      [0, 0.955, 0],
      [0, 0.92, 0],
      [0, 0.955, 0],
      [0, 0.92, 0],
    ]),
    makeQuatTrack('Hips', [0, 0.25, 0.5, 0.75, 1.0], [
      [0, -0.05, 0],
      [0, 0, 0],
      [0, 0.05, 0],
      [0, 0, 0],
      [0, -0.05, 0],
    ]),
    makeQuatTrack('Chest', [0, 0.25, 0.5, 0.75, 1.0], [
      [0.05, 0.05, 0],
      [0.04, 0, 0],
      [0.05, -0.05, 0],
      [0.04, 0, 0],
      [0.05, 0.05, 0],
    ]),
    makeQuatTrack('LeftHip', [0, 0.25, 0.5, 0.75, 1.0], [
      [-0.4, 0, 0],
      [0.02, 0, 0],
      [0.34, 0, 0],
      [0.08, 0, 0],
      [-0.4, 0, 0],
    ]),
    makeQuatTrack('LeftKnee', [0, 0.25, 0.5, 0.75, 1.0], [
      [0.18, 0, 0],
      [0.08, 0, 0],
      [0.34, 0, 0],
      [0.5, 0, 0],
      [0.18, 0, 0],
    ]),
    makeQuatTrack('RightHip', [0, 0.25, 0.5, 0.75, 1.0], [
      [0.34, 0, 0],
      [0.08, 0, 0],
      [-0.4, 0, 0],
      [0.02, 0, 0],
      [0.34, 0, 0],
    ]),
    makeQuatTrack('RightKnee', [0, 0.25, 0.5, 0.75, 1.0], [
      [0.34, 0, 0],
      [0.5, 0, 0],
      [0.18, 0, 0],
      [0.08, 0, 0],
      [0.34, 0, 0],
    ]),
    makeQuatTrack('LeftShoulder', [0, 0.5, 1.0], [
      [0.3, 0, 0.08],
      [-0.28, 0, 0.08],
      [0.3, 0, 0.08],
    ]),
    makeQuatTrack('LeftElbow', [0, 0.5, 1.0], [
      [-0.34, 0, 0],
      [-0.2, 0, 0],
      [-0.34, 0, 0],
    ]),
    makeQuatTrack('RightShoulder', [0, 0.5, 1.0], [
      [-0.28, 0, -0.08],
      [0.3, 0, -0.08],
      [-0.28, 0, -0.08],
    ]),
    makeQuatTrack('RightElbow', [0, 0.5, 1.0], [
      [-0.2, 0, 0],
      [-0.34, 0, 0],
      [-0.2, 0, 0],
    ]),
  ]);

  // 3. TYPE CLIP (alternating tactile typing)
  const typeClip = new THREE.AnimationClip('Type', 0.44, [
    makeQuatTrack('Spine', [0, 0.22, 0.44], [
      [0.08, 0, 0],
      [0.09, 0.01, 0],
      [0.08, 0, 0],
    ]),
    makeQuatTrack('Chest', [0, 0.22, 0.44], [
      [0.11, 0, 0],
      [0.12, -0.01, 0],
      [0.11, 0, 0],
    ]),
    makeQuatTrack('Head', [0, 0.22, 0.44], [
      [0.14, 0, 0],
      [0.12, 0.02, 0],
      [0.14, 0, 0],
    ]),
    makeQuatTrack('LeftShoulder', [0, 0.11, 0.22, 0.33, 0.44], [
      [-0.68, -0.08, 0.08],
      [-0.74, -0.1, 0.08],
      [-0.66, -0.07, 0.08],
      [-0.72, -0.09, 0.08],
      [-0.68, -0.08, 0.08],
    ]),
    makeQuatTrack('LeftElbow', [0, 0.11, 0.22, 0.33, 0.44], [
      [-1.02, 0, 0],
      [-1.12, 0, 0],
      [-0.98, 0, 0],
      [-1.08, 0, 0],
      [-1.02, 0, 0],
    ]),
    makeQuatTrack('LeftWrist', [0, 0.11, 0.22, 0.33, 0.44], [
      [-0.22, 0, 0],
      [-0.38, 0.05, 0],
      [-0.18, 0, 0],
      [-0.34, -0.04, 0],
      [-0.22, 0, 0],
    ]),
    makeQuatTrack('LeftFingers', [0, 0.11, 0.22, 0.33, 0.44], [
      [0, 0, 0.24],
      [0, 0, 0.56],
      [0, 0, 0.18],
      [0, 0, 0.52],
      [0, 0, 0.24],
    ]),
    makeQuatTrack('RightShoulder', [0, 0.11, 0.22, 0.33, 0.44], [
      [-0.72, 0.09, -0.08],
      [-0.66, 0.07, -0.08],
      [-0.74, 0.1, -0.08],
      [-0.68, 0.08, -0.08],
      [-0.72, 0.09, -0.08],
    ]),
    makeQuatTrack('RightElbow', [0, 0.11, 0.22, 0.33, 0.44], [
      [-1.08, 0, 0],
      [-0.98, 0, 0],
      [-1.12, 0, 0],
      [-1.02, 0, 0],
      [-1.08, 0, 0],
    ]),
    makeQuatTrack('RightWrist', [0, 0.11, 0.22, 0.33, 0.44], [
      [-0.34, 0.04, 0],
      [-0.18, 0, 0],
      [-0.38, -0.05, 0],
      [-0.22, 0, 0],
      [-0.34, 0.04, 0],
    ]),
    makeQuatTrack('RightFingers', [0, 0.11, 0.22, 0.33, 0.44], [
      [0, 0, -0.52],
      [0, 0, -0.18],
      [0, 0, -0.56],
      [0, 0, -0.24],
      [0, 0, -0.52],
    ]),
  ]);

  // 4. REACH CLIP (left arm extends toward card)
  const reachClip = new THREE.AnimationClip('Reach', 0.55, [
    makeQuatTrack('Spine', [0, 0.55], [
      [0.02, 0, 0],
      [0.1, 0.12, -0.03],
    ]),
    makeQuatTrack('Chest', [0, 0.55], [
      [0.04, 0, 0],
      [0.1, 0.14, 0],
    ]),
    makeQuatTrack('Head', [0, 0.55], [
      [0.04, 0, 0],
      [-0.14, 0.14, 0],
    ]),
    makeQuatTrack('LeftShoulder', [0, 0.55], [
      [0.05, 0, 0.09],
      [-2.24, 0.1, 0.08],
    ]),
    makeQuatTrack('LeftElbow', [0, 0.55], [
      [-0.22, 0, 0],
      [-0.18, 0, 0],
    ]),
    makeQuatTrack('LeftWrist', [0, 0.55], [
      [0, 0, 0],
      [-0.12, -0.14, -0.1],
    ]),
    makeQuatTrack('LeftFingers', [0, 0.55], [
      [0, 0, 0],
      [0, 0, -0.14],
    ]),
    makeQuatTrack('RightShoulder', [0, 0.55], [
      [0.05, 0, -0.09],
      [0.18, 0, -0.14],
    ]),
  ]);

  // 5. GRAB CLIP (fingers clamp firmly onto card edge)
  const grabClip = new THREE.AnimationClip('Grab', 0.25, [
    makeQuatTrack('LeftFingers', [0, 0.25], [
      [0, 0, -0.14],
      [0, 0, 0.94],
    ]),
    makeQuatTrack('LeftWrist', [0, 0.25], [
      [-0.12, -0.14, -0.1],
      [-0.06, -0.05, -0.04],
    ]),
  ]);

  // 6. PULL CLIP (arm pulls card smoothly toward center)
  const pullClip = new THREE.AnimationClip('Pull', 1.25, [
    makeQuatTrack('Spine', [0, 0.62, 1.25], [
      [0.1, 0.12, -0.03],
      [0.05, -0.02, 0],
      [0.02, -0.1, 0],
    ]),
    makeQuatTrack('Chest', [0, 0.62, 1.25], [
      [0.1, 0.14, 0],
      [0.04, -0.04, 0],
      [0.02, -0.12, 0],
    ]),
    makeQuatTrack('Head', [0, 1.25], [
      [-0.14, 0.14, 0],
      [0.04, -0.06, 0],
    ]),
    makeQuatTrack('LeftShoulder', [0, 0.62, 1.25], [
      [-2.24, 0.1, 0.08],
      [-1.56, -0.18, -0.02],
      [-0.96, -0.38, -0.08],
    ]),
    makeQuatTrack('LeftElbow', [0, 0.62, 1.25], [
      [-0.18, 0, 0],
      [-0.58, 0, 0],
      [-0.86, 0, 0],
    ]),
    makeQuatTrack('LeftWrist', [0, 1.25], [
      [-0.06, -0.05, -0.04],
      [0.02, 0.16, 0],
    ]),
    makeQuatTrack('LeftFingers', [0, 1.25], [
      [0, 0, 0.94],
      [0, 0, 0.94],
    ]),
    makeQuatTrack('RightShoulder', [0, 1.25], [
      [0.18, 0, -0.14],
      [0.08, 0, -0.1],
    ]),
  ]);

  // 7. RELEASE CLIP (fingers release cleanly)
  const releaseClip = new THREE.AnimationClip('Release', 0.5, [
    makeQuatTrack('LeftFingers', [0, 0.25, 0.5], [
      [0, 0, 0.94],
      [0, 0, -0.1],
      [0, 0, 0.12],
    ]),
    makeQuatTrack('LeftShoulder', [0, 0.5], [
      [-0.96, -0.38, -0.08],
      [0.08, -0.02, 0.1],
    ]),
    makeQuatTrack('LeftElbow', [0, 0.5], [
      [-0.86, 0, 0],
      [-0.24, 0, 0],
    ]),
    makeQuatTrack('Spine', [0, 0.5], [
      [0.02, -0.1, 0],
      [0.02, 0, 0],
    ]),
    makeQuatTrack('Chest', [0, 0.5], [
      [0.02, -0.12, 0],
      [0.03, 0, 0],
    ]),
  ]);

  // 8. STEP ASIDE CLIP (calm side step)
  const stepAsideClip = new THREE.AnimationClip('StepAside', 1.15, [
    makeQuatTrack('LeftHip', [0, 0.38, 0.76, 1.15], [
      [0, 0, 0],
      [0.24, 0, 0],
      [-0.14, 0, 0],
      [0, 0, 0],
    ]),
    makeQuatTrack('RightHip', [0, 0.38, 0.76, 1.15], [
      [0, 0, 0],
      [-0.18, 0, 0],
      [0.2, 0, 0],
      [0, 0, 0],
    ]),
    makeQuatTrack('Chest', [0, 1.15], [
      [0.03, 0, 0],
      [0.04, -0.22, 0],
    ]),
  ]);

  const actions = {
    idle: mixer.clipAction(idleClip),
    walk: mixer.clipAction(walkClip),
    type: mixer.clipAction(typeClip),
    reach: mixer.clipAction(reachClip),
    grab: mixer.clipAction(grabClip),
    pull: mixer.clipAction(pullClip),
    release: mixer.clipAction(releaseClip),
    stepAside: mixer.clipAction(stepAsideClip),
  };

  actions.reach.setLoop(THREE.LoopOnce, 1);
  actions.reach.clampWhenFinished = true;
  actions.grab.setLoop(THREE.LoopOnce, 1);
  actions.grab.clampWhenFinished = true;
  actions.pull.setLoop(THREE.LoopOnce, 1);
  actions.pull.clampWhenFinished = true;
  actions.release.setLoop(THREE.LoopOnce, 1);
  actions.release.clampWhenFinished = true;
  actions.stepAside.setLoop(THREE.LoopOnce, 1);
  actions.stepAside.clampWhenFinished = true;

  return {
    group,
    mixer,
    actions,
    leftHandSocket: leftArm.socket,
    rightHandSocket: rightArm.socket,
    materials: [
      jacketMat,
      carbonMat,
      hoodInnerMat,
      visorMat,
      neonOcularMat,
      neonCircuitMat,
      pantsMat,
      bootMat,
      bootSoleMat,
      gloveMat,
      hardwareMat,
    ],
    textures: [carbonTex],
  };
}
