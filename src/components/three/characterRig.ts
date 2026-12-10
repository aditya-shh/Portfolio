import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { siteConfig } from '../../config/site';

export type CharacterClipName = 'Idle' | 'Walk' | 'Reach' | 'Grab' | 'Pull' | 'Release';

export interface DeveloperCharacterRig {
  root: THREE.Group;
  rightHandAnchor: THREE.Object3D;
  clips: Record<CharacterClipName, THREE.AnimationClip>;
  materials: THREE.MeshStandardMaterial[];
  isCustomGlb: boolean;
}

function makeQuatTrack(
  nodeName: string,
  times: number[],
  eulers: Array<[number, number, number]>,
): THREE.QuaternionKeyframeTrack {
  const values: number[] = [];
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  for (const [rx, ry, rz] of eulers) {
    e.set(rx, ry, rz, 'XYZ');
    q.setFromEuler(e);
    values.push(q.x, q.y, q.z, q.w);
  }
  return new THREE.QuaternionKeyframeTrack(`${nodeName}.quaternion`, times, values);
}

function makeVecTrack(
  nodeName: string,
  property: 'position' | 'scale',
  times: number[],
  vectors: Array<[number, number, number]>,
): THREE.VectorKeyframeTrack {
  const values: number[] = [];
  for (const [x, y, z] of vectors) {
    values.push(x, y, z);
  }
  return new THREE.VectorKeyframeTrack(`${nodeName}.${property}`, times, values);
}

function createProceduralClips(): Record<CharacterClipName, THREE.AnimationClip> {
  // 1. IDLE (2.4s subtle breathing loop)
  const idleClip = new THREE.AnimationClip('Idle', 2.4, [
    makeVecTrack('pelvis', 'position', [0, 1.2, 2.4], [
      [0, 0.94, 0],
      [0, 0.955, 0],
      [0, 0.94, 0],
    ]),
    makeQuatTrack('torso', [0, 1.2, 2.4], [
      [0.02, 0.08, 0],
      [-0.01, 0.1, 0],
      [0.02, 0.08, 0],
    ]),
    makeQuatTrack('headGroup', [0, 1.2, 2.4], [
      [0, 0.12, 0],
      [-0.03, 0.22, 0],
      [0, 0.12, 0],
    ]),
    makeQuatTrack('leftShoulder', [0, 1.2, 2.4], [
      [0.04, 0, 0.1],
      [0.08, 0, 0.12],
      [0.04, 0, 0.1],
    ]),
    makeQuatTrack('leftElbow', [0, 2.4], [
      [-0.22, 0, 0],
      [-0.22, 0, 0],
    ]),
    makeQuatTrack('rightShoulder', [0, 1.2, 2.4], [
      [0.04, 0, -0.1],
      [0.08, 0, -0.12],
      [0.04, 0, -0.1],
    ]),
    makeQuatTrack('rightElbow', [0, 2.4], [
      [-0.22, 0, 0],
      [-0.22, 0, 0],
    ]),
    makeQuatTrack('leftHip', [0, 2.4], [
      [0, 0, 0],
      [0, 0, 0],
    ]),
    makeQuatTrack('leftKnee', [0, 2.4], [
      [0, 0, 0],
      [0, 0, 0],
    ]),
    makeQuatTrack('rightHip', [0, 2.4], [
      [0, 0, 0],
      [0, 0, 0],
    ]),
    makeQuatTrack('rightKnee', [0, 2.4], [
      [0, 0, 0],
      [0, 0, 0],
    ]),
  ]);

  // 2. WALK (0.8s natural forward gait loop)
  const walkTimes = [0, 0.2, 0.4, 0.6, 0.8];
  const walkClip = new THREE.AnimationClip('Walk', 0.8, [
    makeVecTrack('pelvis', 'position', walkTimes, [
      [0, 0.92, 0],
      [0, 0.965, 0],
      [0, 0.92, 0],
      [0, 0.965, 0],
      [0, 0.92, 0],
    ]),
    makeQuatTrack('pelvis', walkTimes, [
      [0.04, 0.06, 0],
      [0.03, 0, 0.02],
      [0.04, -0.06, 0],
      [0.03, 0, -0.02],
      [0.04, 0.06, 0],
    ]),
    makeQuatTrack('torso', walkTimes, [
      [0.06, -0.06, 0],
      [0.05, 0, 0],
      [0.06, 0.06, 0],
      [0.05, 0, 0],
      [0.06, -0.06, 0],
    ]),
    makeQuatTrack('headGroup', walkTimes, [
      [-0.04, 0.04, 0],
      [-0.03, 0.02, 0],
      [-0.04, 0, 0],
      [-0.03, 0.02, 0],
      [-0.04, 0.04, 0],
    ]),
    makeQuatTrack('leftHip', walkTimes, [
      [-0.48, 0, 0],
      [0.05, 0, 0],
      [0.44, 0, 0],
      [0.12, 0, 0],
      [-0.48, 0, 0],
    ]),
    makeQuatTrack('leftKnee', walkTimes, [
      [0.12, 0, 0],
      [0.08, 0, 0],
      [0.52, 0, 0],
      [0.68, 0, 0],
      [0.12, 0, 0],
    ]),
    makeQuatTrack('leftAnkle', walkTimes, [
      [0.15, 0, 0],
      [0, 0, 0],
      [-0.22, 0, 0],
      [-0.1, 0, 0],
      [0.15, 0, 0],
    ]),
    makeQuatTrack('rightHip', walkTimes, [
      [0.44, 0, 0],
      [0.12, 0, 0],
      [-0.48, 0, 0],
      [0.05, 0, 0],
      [0.44, 0, 0],
    ]),
    makeQuatTrack('rightKnee', walkTimes, [
      [0.52, 0, 0],
      [0.68, 0, 0],
      [0.12, 0, 0],
      [0.08, 0, 0],
      [0.52, 0, 0],
    ]),
    makeQuatTrack('rightAnkle', walkTimes, [
      [-0.22, 0, 0],
      [-0.1, 0, 0],
      [0.15, 0, 0],
      [0, 0, 0],
      [-0.22, 0, 0],
    ]),
    makeQuatTrack('leftShoulder', walkTimes, [
      [0.42, 0, 0.12],
      [0.05, 0, 0.12],
      [-0.36, 0, 0.12],
      [0.05, 0, 0.12],
      [0.42, 0, 0.12],
    ]),
    makeQuatTrack('leftElbow', walkTimes, [
      [-0.28, 0, 0],
      [-0.34, 0, 0],
      [-0.48, 0, 0],
      [-0.32, 0, 0],
      [-0.28, 0, 0],
    ]),
    makeQuatTrack('rightShoulder', walkTimes, [
      [-0.36, 0, -0.12],
      [0.05, 0, -0.12],
      [0.42, 0, -0.12],
      [0.05, 0, -0.12],
      [-0.36, 0, -0.12],
    ]),
    makeQuatTrack('rightElbow', walkTimes, [
      [-0.48, 0, 0],
      [-0.32, 0, 0],
      [-0.28, 0, 0],
      [-0.34, 0, 0],
      [-0.48, 0, 0],
    ]),
  ]);

  // 3. REACH (0.55s notices floating card and extends right arm toward it)
  const reachClip = new THREE.AnimationClip('Reach', 0.55, [
    makeVecTrack('pelvis', 'position', [0, 0.55], [
      [0, 0.94, 0],
      [0.05, 0.93, 0],
    ]),
    makeQuatTrack('torso', [0, 0.55], [
      [0.02, 0.12, 0],
      [0.08, -0.42, -0.04],
    ]),
    makeQuatTrack('headGroup', [0, 0.55], [
      [0, 0.15, 0],
      [-0.08, -0.35, 0],
    ]),
    makeQuatTrack('rightShoulder', [0, 0.25, 0.55], [
      [0.04, 0, -0.1],
      [-0.65, -0.2, -0.38],
      [-1.12, -0.35, -0.45],
    ]),
    makeQuatTrack('rightElbow', [0, 0.55], [
      [-0.25, 0, 0],
      [-0.18, 0, 0],
    ]),
    makeQuatTrack('rightHand', [0, 0.55], [
      [0, 0, 0],
      [-0.15, 0.25, 0],
    ]),
    makeQuatTrack('leftShoulder', [0, 0.55], [
      [0.04, 0, 0.1],
      [0.18, 0.1, 0.22],
    ]),
    makeQuatTrack('leftElbow', [0, 0.55], [
      [-0.22, 0, 0],
      [-0.42, 0, 0],
    ]),
  ]);

  // 4. GRAB (0.45s closes grip onto floating card edge)
  const grabClip = new THREE.AnimationClip('Grab', 0.45, [
    makeVecTrack('pelvis', 'position', [0, 0.45], [
      [0.05, 0.93, 0],
      [0.07, 0.91, 0.04],
    ]),
    makeQuatTrack('torso', [0, 0.45], [
      [0.08, -0.42, -0.04],
      [0.12, -0.48, -0.05],
    ]),
    makeQuatTrack('headGroup', [0, 0.45], [
      [-0.08, -0.35, 0],
      [-0.06, -0.32, 0],
    ]),
    makeQuatTrack('rightShoulder', [0, 0.45], [
      [-1.12, -0.35, -0.45],
      [-1.08, -0.28, -0.32],
    ]),
    makeQuatTrack('rightElbow', [0, 0.45], [
      [-0.18, 0, 0],
      [-0.45, 0, 0],
    ]),
    makeQuatTrack('rightHand', [0, 0.45], [
      [-0.15, 0.25, 0],
      [-0.42, 0.3, -0.12],
    ]),
    makeQuatTrack('leftShoulder', [0, 0.45], [
      [0.18, 0.1, 0.22],
      [-0.55, -0.15, 0.15],
    ]),
    makeQuatTrack('leftElbow', [0, 0.45], [
      [-0.42, 0, 0],
      [-0.65, 0, 0],
    ]),
  ]);

  // 5. PULL (1.0s leans back and drags card to center screen)
  const pullTimes = [0, 0.35, 0.75, 1.0];
  const pullClip = new THREE.AnimationClip('Pull', 1.0, [
    makeVecTrack('pelvis', 'position', pullTimes, [
      [0.07, 0.91, 0.04],
      [-0.03, 0.89, 0],
      [-0.06, 0.91, -0.02],
      [0, 0.94, 0],
    ]),
    makeQuatTrack('torso', pullTimes, [
      [0.12, -0.48, -0.05],
      [-0.14, -0.28, 0.06],
      [-0.1, -0.08, 0.04],
      [0.02, 0, 0],
    ]),
    makeQuatTrack('headGroup', pullTimes, [
      [-0.06, -0.32, 0],
      [0.04, -0.18, 0],
      [0.02, -0.06, 0],
      [0, 0, 0],
    ]),
    makeQuatTrack('rightShoulder', pullTimes, [
      [-1.08, -0.28, -0.32],
      [-0.95, 0.05, -0.24],
      [-0.88, 0.22, -0.18],
      [-0.82, 0.2, -0.15],
    ]),
    makeQuatTrack('rightElbow', pullTimes, [
      [-0.45, 0, 0],
      [-0.88, 0, 0],
      [-1.02, 0, 0],
      [-0.92, 0, 0],
    ]),
    makeQuatTrack('leftShoulder', pullTimes, [
      [-0.55, -0.15, 0.15],
      [-0.78, -0.18, 0.18],
      [-0.82, -0.16, 0.16],
      [-0.72, -0.12, 0.14],
    ]),
    makeQuatTrack('leftElbow', pullTimes, [
      [-0.65, 0, 0],
      [-0.95, 0, 0],
      [-0.98, 0, 0],
      [-0.88, 0, 0],
    ]),
    makeQuatTrack('leftHip', pullTimes, [
      [0, 0, 0],
      [-0.25, 0, 0],
      [0.2, 0, 0],
      [0, 0, 0],
    ]),
    makeQuatTrack('leftKnee', pullTimes, [
      [0, 0, 0],
      [0.32, 0, 0],
      [0.12, 0, 0],
      [0, 0, 0],
    ]),
    makeQuatTrack('rightHip', pullTimes, [
      [0, 0, 0],
      [0.22, 0, 0],
      [-0.22, 0, 0],
      [0, 0, 0],
    ]),
    makeQuatTrack('rightKnee', pullTimes, [
      [0, 0, 0],
      [0.15, 0, 0],
      [0.3, 0, 0],
      [0, 0, 0],
    ]),
  ]);

  // 6. RELEASE (0.5s releases card smoothly and relaxes arms)
  const releaseClip = new THREE.AnimationClip('Release', 0.5, [
    makeVecTrack('pelvis', 'position', [0, 0.5], [
      [0, 0.94, 0],
      [0, 0.94, 0],
    ]),
    makeQuatTrack('torso', [0, 0.5], [
      [0.02, 0, 0],
      [0, 0.05, 0],
    ]),
    makeQuatTrack('headGroup', [0, 0.5], [
      [0, 0, 0],
      [0, 0.08, 0],
    ]),
    makeQuatTrack('rightShoulder', [0, 0.5], [
      [-0.82, 0.2, -0.15],
      [0.06, 0, -0.12],
    ]),
    makeQuatTrack('rightElbow', [0, 0.5], [
      [-0.92, 0, 0],
      [-0.2, 0, 0],
    ]),
    makeQuatTrack('rightHand', [0, 0.5], [
      [-0.42, 0.3, -0.12],
      [0, 0, 0],
    ]),
    makeQuatTrack('leftShoulder', [0, 0.5], [
      [-0.72, -0.12, 0.14],
      [0.06, 0, 0.12],
    ]),
    makeQuatTrack('leftElbow', [0, 0.5], [
      [-0.88, 0, 0],
      [-0.2, 0, 0],
    ]),
  ]);

  return {
    Idle: idleClip,
    Walk: walkClip,
    Reach: reachClip,
    Grab: grabClip,
    Pull: pullClip,
    Release: releaseClip,
  };
}

export function buildDeveloperCharacterRig(): DeveloperCharacterRig {
  const root = new THREE.Group();
  root.name = 'developerCharacter';

  // Articulated PBR Materials (roughness delta >= 0.25 across fabric vs trim vs sneakers)
  const hoodieMat = new THREE.MeshStandardMaterial({
    color: 0x101313,
    roughness: 0.88,
    metalness: 0.05,
  });
  const trouserMat = new THREE.MeshStandardMaterial({
    color: 0x171a1c,
    roughness: 0.78,
    metalness: 0.08,
  });
  const sneakerUpperMat = new THREE.MeshStandardMaterial({
    color: 0x202523,
    roughness: 0.48,
    metalness: 0.16,
  });
  const sneakerSoleMat = new THREE.MeshStandardMaterial({
    color: 0xd0d6ce,
    roughness: 0.36,
    metalness: 0.1,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0x272c2a,
    roughness: 0.58,
    metalness: 0.12,
  });
  const neonTrimMat = new THREE.MeshStandardMaterial({
    color: 0xb5f36b,
    emissive: 0x7bc234,
    emissiveIntensity: 0.75,
    roughness: 0.24,
    metalness: 0.55,
  });

  const materials = [hoodieMat, trouserMat, sneakerUpperMat, sneakerSoleMat, skinMat, neonTrimMat];

  // Pelvis root pivot
  const pelvis = new THREE.Group();
  pelvis.name = 'pelvis';
  pelvis.position.set(0, 0.94, 0);
  root.add(pelvis);

  const pelvisMesh = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.22), trouserMat);
  pelvisMesh.castShadow = true;
  pelvis.add(pelvisMesh);

  // Torso (Black Hoodie)
  const torso = new THREE.Group();
  torso.name = 'torso';
  torso.position.set(0, 0.06, 0);
  pelvis.add(torso);

  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.5, 16), hoodieMat);
  chest.position.y = 0.25;
  chest.scale.set(1.05, 1, 0.68);
  chest.castShadow = true;
  torso.add(chest);

  // Hoodie kangaroo pocket + subtle green chest seam
  const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.15, 0.05), hoodieMat);
  pocket.position.set(0, 0.13, 0.13);
  torso.add(pocket);

  const chestEmblem = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.018, 0.015), neonTrimMat);
  chestEmblem.position.set(0.08, 0.34, 0.148);
  torso.add(chestEmblem);

  // Drawstrings
  const cordGeo = new THREE.CylinderGeometry(0.006, 0.006, 0.16, 6);
  const cordL = new THREE.Mesh(cordGeo, neonTrimMat);
  cordL.position.set(-0.045, 0.4, 0.13);
  const cordR = new THREE.Mesh(cordGeo, neonTrimMat);
  cordR.position.set(0.045, 0.4, 0.13);
  torso.add(cordL, cordR);

  // Head + Raised Hood
  const headGroup = new THREE.Group();
  headGroup.name = 'headGroup';
  headGroup.position.set(0, 0.52, 0);
  torso.add(headGroup);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.09, 10), skinMat);
  neck.position.y = 0.03;
  headGroup.add(neck);

  const headCore = new THREE.Mesh(new THREE.SphereGeometry(0.125, 18, 16), skinMat);
  headCore.position.set(0, 0.16, 0.015);
  headCore.scale.set(0.92, 1.06, 1.0);
  headCore.castShadow = true;
  headGroup.add(headCore);

  // Sculpted Hood shell around head
  const hoodOuter = new THREE.Mesh(
    new THREE.SphereGeometry(0.158, 18, 16, 0, Math.PI * 2, 0, Math.PI * 0.78),
    hoodieMat,
  );
  hoodOuter.position.set(0, 0.165, -0.015);
  hoodOuter.rotation.x = -0.22;
  hoodOuter.scale.set(1.02, 1.08, 1.12);
  hoodOuter.castShadow = true;
  headGroup.add(hoodOuter);

  const hoodCollar = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.035, 10, 20), hoodieMat);
  hoodCollar.position.set(0, 0.04, 0.01);
  hoodCollar.rotation.x = Math.PI * 0.48;
  headGroup.add(hoodCollar);

  // Subtle futuristic visor highlight across eyes
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.02, 0.03), neonTrimMat);
  visor.position.set(0, 0.175, 0.118);
  headGroup.add(visor);

  // Helper to build articulated arms
  const buildArm = (side: 'left' | 'right') => {
    const sign = side === 'left' ? -1 : 1;
    const shoulder = new THREE.Group();
    shoulder.name = `${side}Shoulder`;
    shoulder.position.set(sign * 0.255, 0.45, 0);
    torso.add(shoulder);

    const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), hoodieMat);
    shoulder.add(shoulderCap);

    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.05, 0.27, 10), hoodieMat);
    upperArm.position.y = -0.14;
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.name = `${side}Elbow`;
    elbow.position.set(0, -0.275, 0);
    shoulder.add(elbow);

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.04, 0.24, 10), hoodieMat);
    forearm.position.y = -0.12;
    forearm.castShadow = true;
    elbow.add(forearm);

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.043, 0.03, 10), neonTrimMat);
    cuff.position.y = -0.235;
    elbow.add(cuff);

    const hand = new THREE.Group();
    hand.name = `${side}Hand`;
    hand.position.set(0, -0.26, 0);
    elbow.add(hand);

    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.085, 0.038), skinMat);
    palm.position.y = -0.035;
    hand.add(palm);

    const anchor = new THREE.Object3D();
    anchor.position.set(0, -0.05, 0.03);
    hand.add(anchor);

    return { hand, anchor };
  };

  buildArm('left');
  const rightArm = buildArm('right');

  // Helper to build articulated legs + modern sneakers
  const buildLeg = (side: 'left' | 'right') => {
    const sign = side === 'left' ? -1 : 1;
    const hip = new THREE.Group();
    hip.name = `${side}Hip`;
    hip.position.set(sign * 0.115, -0.04, 0);
    pelvis.add(hip);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.064, 0.42, 12), trouserMat);
    thigh.position.y = -0.21;
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.name = `${side}Knee`;
    knee.position.set(0, -0.42, 0);
    hip.add(knee);

    const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.048, 0.41, 12), trouserMat);
    calf.position.y = -0.205;
    calf.castShadow = true;
    knee.add(calf);

    const ankle = new THREE.Group();
    ankle.name = `${side}Ankle`;
    ankle.position.set(0, -0.41, 0);
    knee.add(ankle);

    // Modern sneaker (upper + sole + neon accent heel)
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.102, 0.065, 0.22), sneakerUpperMat);
    upper.position.set(0, -0.025, 0.045);
    upper.castShadow = true;
    ankle.add(upper);

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.108, 0.032, 0.235), sneakerSoleMat);
    sole.position.set(0, -0.058, 0.045);
    ankle.add(sole);

    const heelTrim = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.014, 0.05), neonTrimMat);
    heelTrim.position.set(0, -0.044, -0.045);
    ankle.add(heelTrim);
  };

  buildLeg('left');
  buildLeg('right');

  return {
    root,
    rightHandAnchor: rightArm.anchor,
    clips: createProceduralClips(),
    materials,
    isCustomGlb: false,
  };
}

export async function loadDeveloperCharacterRig(): Promise<DeveloperCharacterRig> {
  const procedural = buildDeveloperCharacterRig();
  if (!siteConfig.assets.hasCustomCharacterGlb || !siteConfig.assets.characterGlbUrl) {
    return procedural;
  }

  try {
    const loader = new GLTFLoader();
    const gltf = await loader.loadAsync(siteConfig.assets.characterGlbUrl);
    const model = gltf.scene;
    model.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    const findClip = (name: CharacterClipName): THREE.AnimationClip =>
      THREE.AnimationClip.findByName(gltf.animations, name) ?? procedural.clips[name];

    const handObj =
      model.getObjectByName('RightHand') ??
      model.getObjectByName('rightHand') ??
      new THREE.Object3D();

    return {
      root: model,
      rightHandAnchor: handObj,
      clips: {
        Idle: findClip('Idle'),
        Walk: findClip('Walk'),
        Reach: findClip('Reach'),
        Grab: findClip('Grab'),
        Pull: findClip('Pull'),
        Release: findClip('Release'),
      },
      materials: [],
      isCustomGlb: true,
    };
  } catch {
    return procedural;
  }
}
