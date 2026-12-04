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
  materials: THREE.MeshStandardMaterial[];
  textures: THREE.Texture[];
}

function createFabricBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 2) {
    for (let x = 0; x < 128; x += 2) {
      const checker = ((x + y) / 2) % 2 === 0 ? 148 : 108;
      const jitter = Math.floor((Math.sin(x * 1.7 + y * 2.3) + 1) * 10);
      const v = Math.min(255, Math.max(0, checker + jitter - 10));
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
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

  const fabricBump = createFabricBumpTexture();

  // Tailored obsidian/charcoal materials (varied roughness & metalness)
  const hoodieMat = new THREE.MeshStandardMaterial({
    color: 0x101312,
    roughness: 0.9,
    metalness: 0.04,
    bumpMap: fabricBump,
    bumpScale: 0.008,
    transparent: true,
    opacity: 1,
  });

  const hoodInnerMat = new THREE.MeshStandardMaterial({
    color: 0x050606,
    roughness: 0.96,
    metalness: 0.02,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 1,
  });

  const pantsMat = new THREE.MeshStandardMaterial({
    color: 0x0c0e0e,
    roughness: 0.82,
    metalness: 0.08,
    bumpMap: fabricBump,
    bumpScale: 0.004,
    transparent: true,
    opacity: 1,
  });

  const sneakerUpperMat = new THREE.MeshStandardMaterial({
    color: 0x151817,
    roughness: 0.68,
    metalness: 0.08,
    transparent: true,
    opacity: 1,
  });

  const sneakerSoleMat = new THREE.MeshStandardMaterial({
    color: 0x1f2422,
    roughness: 0.48,
    metalness: 0.14,
    transparent: true,
    opacity: 1,
  });

  const neonAccentMat = new THREE.MeshStandardMaterial({
    color: 0x00ff66,
    emissive: 0x00ff66,
    emissiveIntensity: 0.45,
    roughness: 0.35,
    metalness: 0.2,
    transparent: true,
    opacity: 1,
  });

  const skinGloveMat = new THREE.MeshStandardMaterial({
    color: 0x181c1a,
    roughness: 0.62,
    metalness: 0.12,
    transparent: true,
    opacity: 1,
  });

  const metalAccentMat = new THREE.MeshStandardMaterial({
    color: 0x707b72,
    roughness: 0.28,
    metalness: 0.86,
    transparent: true,
    opacity: 1,
  });

  // Bone hierarchy pivoted at y = 0 (boots flush with floor)
  const hips = new THREE.Group();
  hips.name = 'Hips';
  hips.position.set(0, 0.94, 0);
  group.add(hips);

  // Pelvis / hoodie lower hem
  const pelvisGeo = new THREE.CylinderGeometry(0.155, 0.175, 0.16, 18);
  const pelvisMesh = new THREE.Mesh(pelvisGeo, hoodieMat);
  pelvisMesh.castShadow = true;
  hips.add(pelvisMesh);

  // Spine -> Chest
  const spine = new THREE.Group();
  spine.name = 'Spine';
  spine.position.set(0, 0.09, 0);
  hips.add(spine);

  const chest = new THREE.Group();
  chest.name = 'Chest';
  chest.position.set(0, 0.14, 0);
  spine.add(chest);

  // Sculpted hoodie torso (Lathe profile for realistic chest & shoulder drape)
  const torsoProfile = [
    new THREE.Vector2(0.16, -0.13),
    new THREE.Vector2(0.165, -0.02),
    new THREE.Vector2(0.185, 0.12),
    new THREE.Vector2(0.205, 0.24),
    new THREE.Vector2(0.15, 0.31),
    new THREE.Vector2(0.075, 0.33),
  ];
  const torsoGeo = new THREE.LatheGeometry(torsoProfile, 20);
  torsoGeo.scale(1.12, 1, 0.72);
  const torsoMesh = new THREE.Mesh(torsoGeo, hoodieMat);
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  chest.add(torsoMesh);

  // Hoodie front zipper & drawstring aglets (subtle metallic read)
  const zipperMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.012, 0.4, 0.012),
    metalAccentMat,
  );
  zipperMesh.position.set(0, 0.09, 0.145);
  chest.add(zipperMesh);

  for (const side of [-1, 1]) {
    const cord = new THREE.Mesh(
      new THREE.CylinderGeometry(0.004, 0.004, 0.15, 6),
      hoodieMat,
    );
    cord.position.set(side * 0.042, 0.21, 0.138);
    cord.rotation.z = side * 0.06;
    chest.add(cord);

    const aglet = new THREE.Mesh(
      new THREE.CylinderGeometry(0.005, 0.005, 0.022, 6),
      metalAccentMat,
    );
    aglet.position.set(side * 0.046, 0.13, 0.138);
    chest.add(aglet);
  }

  // Neck -> Head + Draped Hoodie Cowl
  const neck = new THREE.Group();
  neck.name = 'Neck';
  neck.position.set(0, 0.33, 0);
  chest.add(neck);

  const head = new THREE.Group();
  head.name = 'Head';
  head.position.set(0, 0.07, 0.01);
  neck.add(head);

  // Shaded cranium inside hood
  const cranium = new THREE.Mesh(
    new THREE.SphereGeometry(0.105, 20, 16),
    hoodInnerMat,
  );
  cranium.scale.set(0.92, 1.08, 1.02);
  cranium.position.set(0, 0.09, 0.015);
  head.add(cranium);

  // Sculpted outer hood dome + deep shadowed cowl overhang
  const hoodOuter = new THREE.Mesh(
    new THREE.SphereGeometry(0.148, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.72),
    hoodieMat,
  );
  hoodOuter.scale.set(1.02, 1.12, 1.18);
  hoodOuter.position.set(0, 0.095, -0.018);
  hoodOuter.rotation.x = -0.32;
  hoodOuter.castShadow = true;
  head.add(hoodOuter);

  // Cowl collar fold
  const collarFold = new THREE.Mesh(
    new THREE.TorusGeometry(0.125, 0.032, 12, 24),
    hoodieMat,
  );
  collarFold.rotation.x = Math.PI * 0.44;
  collarFold.position.set(0, -0.01, 0.01);
  collarFold.castShadow = true;
  head.add(collarFold);

  // Helper to build anatomically tapered limbs
  const buildArm = (isRight: boolean) => {
    const side = isRight ? -1 : 1;
    const prefix = isRight ? 'Right' : 'Left';

    const shoulder = new THREE.Group();
    shoulder.name = `${prefix}Shoulder`;
    shoulder.position.set(side * 0.225, 0.275, 0);
    chest.add(shoulder);

    // Deltoid / sleeve cap
    const shoulderCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.068, 14, 12),
      hoodieMat,
    );
    shoulderCap.castShadow = true;
    shoulder.add(shoulderCap);

    // Upper arm sleeve
    const upperArmGeo = new THREE.CylinderGeometry(0.062, 0.052, 0.3, 14);
    upperArmGeo.translate(0, -0.15, 0);
    const upperArmMesh = new THREE.Mesh(upperArmGeo, hoodieMat);
    upperArmMesh.castShadow = true;
    shoulder.add(upperArmMesh);

    const elbow = new THREE.Group();
    elbow.name = `${prefix}Elbow`;
    elbow.position.set(0, -0.3, 0);
    shoulder.add(elbow);

    const elbowJoint = new THREE.Mesh(
      new THREE.SphereGeometry(0.05, 12, 10),
      hoodieMat,
    );
    elbow.add(elbowJoint);

    // Forearm sleeve + ribbed cuff
    const forearmGeo = new THREE.CylinderGeometry(0.05, 0.04, 0.27, 14);
    forearmGeo.translate(0, -0.135, 0);
    const forearmMesh = new THREE.Mesh(forearmGeo, hoodieMat);
    forearmMesh.castShadow = true;
    elbow.add(forearmMesh);

    const cuff = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.038, 0.035, 12),
      hoodInnerMat,
    );
    cuff.position.set(0, -0.26, 0);
    elbow.add(cuff);

    const wrist = new THREE.Group();
    wrist.name = `${prefix}Wrist`;
    wrist.position.set(0, -0.28, 0);
    elbow.add(wrist);

    // Palm
    const palm = new THREE.Mesh(
      new THREE.BoxGeometry(0.036, 0.088, 0.072),
      skinGloveMat,
    );
    palm.position.set(0, -0.044, 0.008);
    palm.castShadow = true;
    wrist.add(palm);

    // Thumb
    const thumb = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.01, 0.042, 4, 8),
      skinGloveMat,
    );
    thumb.position.set(-side * 0.018, -0.04, 0.044);
    thumb.rotation.x = 0.45;
    wrist.add(thumb);

    // Articulated fingers group (curls cleanly around card bezel during Grab & Pull)
    const fingers = new THREE.Group();
    fingers.name = `${prefix}Fingers`;
    fingers.position.set(0, -0.088, 0.01);
    wrist.add(fingers);

    for (let f = 0; f < 4; f++) {
      const finger = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.0082, 0.048, 4, 8),
        skinGloveMat,
      );
      finger.position.set(0, -0.026, (f - 1.5) * 0.017);
      fingers.add(finger);
    }

    const socket = new THREE.Object3D();
    socket.name = `${prefix}HandSocket`;
    socket.position.set(isRight ? 0.016 : -0.016, -0.072, 0.018);
    wrist.add(socket);

    return { shoulder, elbow, wrist, fingers, socket };
  };

  const leftArm = buildArm(false);
  const rightArm = buildArm(true);

  // Legs
  const buildLeg = (isRight: boolean) => {
    const side = isRight ? -1 : 1;
    const prefix = isRight ? 'Right' : 'Left';

    const hip = new THREE.Group();
    hip.name = `${prefix}Hip`;
    hip.position.set(side * 0.098, -0.05, 0);
    hips.add(hip);

    const thighGeo = new THREE.CylinderGeometry(0.082, 0.064, 0.44, 14);
    thighGeo.translate(0, -0.22, 0);
    const thigh = new THREE.Mesh(thighGeo, pantsMat);
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.name = `${prefix}Knee`;
    knee.position.set(0, -0.44, 0);
    hip.add(knee);

    const shinGeo = new THREE.CylinderGeometry(0.062, 0.048, 0.4, 14);
    shinGeo.translate(0, -0.2, 0);
    const shin = new THREE.Mesh(shinGeo, pantsMat);
    shin.castShadow = true;
    knee.add(shin);

    const ankle = new THREE.Group();
    ankle.name = `${prefix}Ankle`;
    ankle.position.set(0, -0.39, 0);
    knee.add(ankle);

    // Layered Dark Sneaker (Collar + Vamp + Toe Cap + Rubber Midsole + Subtle Neon Heel Tab)
    const sneakerCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.055, 0.058, 12),
      sneakerUpperMat,
    );
    sneakerCollar.position.set(0, -0.004, 0);
    sneakerCollar.castShadow = true;
    ankle.add(sneakerCollar);

    const sneakerVamp = new THREE.Mesh(
      new THREE.BoxGeometry(0.092, 0.044, 0.175),
      sneakerUpperMat,
    );
    sneakerVamp.position.set(0, -0.024, 0.044);
    sneakerVamp.castShadow = true;
    ankle.add(sneakerVamp);

    const sneakerToe = new THREE.Mesh(
      new THREE.SphereGeometry(0.046, 12, 10),
      sneakerUpperMat,
    );
    sneakerToe.scale.set(1, 0.56, 1.15);
    sneakerToe.position.set(0, -0.028, 0.13);
    sneakerToe.castShadow = true;
    ankle.add(sneakerToe);

    const sneakerMidsole = new THREE.Mesh(
      new THREE.BoxGeometry(0.098, 0.024, 0.225),
      sneakerSoleMat,
    );
    sneakerMidsole.position.set(0, -0.048, 0.048);
    sneakerMidsole.castShadow = true;
    ankle.add(sneakerMidsole);

    const heelAccent = new THREE.Mesh(
      new THREE.BoxGeometry(0.068, 0.008, 0.014),
      neonAccentMat,
    );
    heelAccent.position.set(0, -0.036, -0.062);
    ankle.add(heelAccent);
  };

  buildLeg(false);
  buildLeg(true);

  // Build AnimationClips
  const mixer = new THREE.AnimationMixer(group);

  // 1. IDLE CLIP
  const idleClip = new THREE.AnimationClip('Idle', 2.4, [
    makeVecTrack('Hips', [0, 1.2, 2.4], [
      [0, 0.94, 0],
      [0, 0.952, 0],
      [0, 0.94, 0],
    ]),
    makeQuatTrack('Chest', [0, 1.2, 2.4], [
      [0.03, 0, 0],
      [0.01, 0, 0],
      [0.03, 0, 0],
    ]),
    makeQuatTrack('LeftShoulder', [0, 1.2, 2.4], [
      [0.05, 0, 0.09],
      [0.07, 0, 0.1],
      [0.05, 0, 0.09],
    ]),
    makeQuatTrack('LeftElbow', [0, 1.2, 2.4], [
      [-0.22, 0, 0],
      [-0.25, 0, 0],
      [-0.22, 0, 0],
    ]),
    makeQuatTrack('RightShoulder', [0, 1.2, 2.4], [
      [0.05, 0, -0.09],
      [0.07, 0, -0.1],
      [0.05, 0, -0.09],
    ]),
    makeQuatTrack('RightElbow', [0, 1.2, 2.4], [
      [-0.22, 0, 0],
      [-0.25, 0, 0],
      [-0.22, 0, 0],
    ]),
  ]);

  // 2. WALK CLIP (Natural human stride, 1.0s loop)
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
      [0.06, 0.06, 0],
      [0.05, 0, 0],
      [0.06, -0.06, 0],
      [0.05, 0, 0],
      [0.06, 0.06, 0],
    ]),
    makeQuatTrack('LeftHip', [0, 0.25, 0.5, 0.75, 1.0], [
      [-0.42, 0, 0],
      [0.02, 0, 0],
      [0.36, 0, 0],
      [0.08, 0, 0],
      [-0.42, 0, 0],
    ]),
    makeQuatTrack('LeftKnee', [0, 0.25, 0.5, 0.75, 1.0], [
      [0.18, 0, 0],
      [0.08, 0, 0],
      [0.36, 0, 0],
      [0.52, 0, 0],
      [0.18, 0, 0],
    ]),
    makeQuatTrack('RightHip', [0, 0.25, 0.5, 0.75, 1.0], [
      [0.36, 0, 0],
      [0.08, 0, 0],
      [-0.42, 0, 0],
      [0.02, 0, 0],
      [0.36, 0, 0],
    ]),
    makeQuatTrack('RightKnee', [0, 0.25, 0.5, 0.75, 1.0], [
      [0.36, 0, 0],
      [0.52, 0, 0],
      [0.18, 0, 0],
      [0.08, 0, 0],
      [0.36, 0, 0],
    ]),
    makeQuatTrack('LeftShoulder', [0, 0.5, 1.0], [
      [0.32, 0, 0.09],
      [-0.3, 0, 0.09],
      [0.32, 0, 0.09],
    ]),
    makeQuatTrack('LeftElbow', [0, 0.5, 1.0], [
      [-0.36, 0, 0],
      [-0.22, 0, 0],
      [-0.36, 0, 0],
    ]),
    makeQuatTrack('RightShoulder', [0, 0.5, 1.0], [
      [-0.3, 0, -0.09],
      [0.32, 0, -0.09],
      [-0.3, 0, -0.09],
    ]),
    makeQuatTrack('RightElbow', [0, 0.5, 1.0], [
      [-0.22, 0, 0],
      [-0.36, 0, 0],
      [-0.22, 0, 0],
    ]),
  ]);

  // 3. TYPE CLIP (Fast realistic alternating two-hand typing over 3D keyboard, 0.44s loop)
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

  // 4. REACH CLIP (Left arm reaches smoothly up-right toward top-right hanging banner edge)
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

  // 4. GRAB CLIP (Left fingers curl cleanly onto banner left bezel)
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

  // 5. PULL CLIP (Arm retracts + torso pivots to drag hanging banner diagonally into center-screen)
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

  // 6. RELEASE CLIP (Fingers uncurl & arm lowers calmly as banner settles with bounce at center)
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

  // 7. STEP ASIDE CLIP (Calm step back into shadows on the left)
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
      hoodieMat,
      hoodInnerMat,
      pantsMat,
      sneakerUpperMat,
      sneakerSoleMat,
      neonAccentMat,
      skinGloveMat,
      metalAccentMat,
    ],
    textures: [fabricBump],
  };
}
