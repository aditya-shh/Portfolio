export const introConfig = {
  enabled: true,
  totalDurationSec: 13.65,
  rain: {
    desktopCount: 300,
    mobileCount: 140,
    highlightColor: '#00FF66',
    primaryColor: '#10B981',
    minSpeed: 1.4,
    maxSpeed: 3.9,
  },
  terminal: {
    initLines: [
      'INITIALIZING SYSTEM...',
      'CONNECTING TO NETWORK...',
      'SEARCHING FOR IDENTITY...',
    ],
    hackLines: [
      'ACCESSING PROFILE DATABASE...',
      'DECRYPTING NODE // ADITYA_SHAH...',
      'IDENTITY LOCATED.',
      'ACCESS GRANTED.',
    ],
  },
  character: {
    /**
     * To plug in a custom Blender/Mixamo rigged GLB character:
     * 1. Place the file at public/models/hacker-character.glb
     * 2. Ensure it contains Idle, Walk, Type, Reach, Grab, Pull, Release, StepAside clips
     * 3. Set hasCustomGlb: true and verify leftHandBoneName matches your rig
     */
    hasCustomGlb: false,
    glbUrl: '/models/hacker-character.glb',
    leftHandBoneName: 'LeftHand',
    rightHandBoneName: 'RightHand',
    clipNames: {
      idle: 'Idle',
      walk: 'Walk',
      type: 'Type',
      reach: 'Reach',
      grab: 'Grab',
      pull: 'Pull',
      release: 'Release',
      stepAside: 'StepAside',
    },
  },
  card: {
    badge: '</Aditya>',
    fullName: 'ADITYA RAJ SHAH',
    rolePrimary: 'FULL STACK WEB DEVELOPER',
    roleSecondary: 'DEVOPS ENTHUSIAST',
    placeholderLabel: 'Aditya Raj Shah',
    profileImageUrl: 'adime.png'
    ,
  },
  timeline: {
    initStart: 0.0,
    walkStart: 1.95,
    hackStart: 4.05,
    discoveryStart: 6.05,
    reachStart: 7.05,
    grabStart: 7.62,
    pullStart: 7.86,
    releaseStart: 9.42,
    glitchStart: 9.48,
    textRevealStart: 9.6,
    stepAsideStart: 11.95,
    transitionStart: 12.55,
  },
} as const;
