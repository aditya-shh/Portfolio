import type { ProjectItem } from '../types/portfolio';

export const projectsData: ProjectItem[] = [
  {
    slug: 'bidhive',
    title: 'BidHive',
    tagline: 'Nepal-focused second-hand auction marketplace',
    category: 'Full-Stack',
    status: 'In Progress',
    year: '2025 – Present',
    featured: true,
    description:
      'A Nepal-focused second-hand online auction marketplace designed to organize buyer/seller accounts, auction listings, and bid tracking in a structured web platform.',
    problemStatement:
      'Second-hand buying and selling in local communities frequently happens across unstructured social threads where pricing, bid order, and listing status are hard to track.',
    solution:
      'Built a dedicated auction marketplace interface with structured listings, user authentication, and backend bid state management.',
    features: [
      'Auction listing browse and detail views tailored for second-hand items',
      'User authentication and account-linked bidding workflows',
      'Structured bid history and current highest bid state tracking',
      'Responsive web interface designed for desktop and mobile browsers',
    ],
    architecture: [
      {
        layer: 'Client Interface',
        components: ['React', 'TypeScript', 'Tailwind CSS', 'Auction State Views'],
      },
      {
        layer: 'Authentication',
        components: ['Account Auth Flow', 'Protected Listing & Bid Actions'],
      },
      {
        layer: 'Backend & Persistence',
        components: ['Node.js API', 'Relational Database Schema', 'Bid Validation'],
      },
    ],
    techStack: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Tailwind CSS'],
    challenges: [
      'Structuring bid validation rules so out-of-order or stale bids do not corrupt auction state.',
      'Keeping auction item views clear and legible across mobile and desktop viewports.',
    ],
    learnings: [
      'Relational data modeling for auction items and bid history.',
      'Managing asynchronous API states cleanly in TypeScript React components.',
    ],
    githubUrl: 'https://github.com/adityashah01/BIDHIVE_FINAL',
    liveUrl: 'https://bidhive-final.vercel.app',
    screenshotUrl: null,
    planet: {
      baseColor: '#2E6F40',
      secondaryColor: '#B5F36B',
      atmosphereColor: '#9FE855',
      orbitRadius: 4.8,
      orbitSpeed: 0.24,
      size: 0.94,
      hasRing: true,
      hasClouds: true,
      initialAngle: 0.55,
    },
  },
  {
    slug: 'energetic-nepal',
    title: 'Energetic Nepal',
    tagline: 'Construction and business website',
    category: 'Web Platform',
    status: 'Completed',
    year: '2024',
    featured: true,
    description:
      'A modern construction and engineering business website built to present company services, capabilities, and client inquiry paths clearly.',
    problemStatement:
      'Construction and service businesses require a fast, credible web presence where clients can inspect capabilities and get in touch smoothly.',
    solution:
      'Developed a clean multi-section business website focused on clear information hierarchy, responsive layout, and straightforward contact navigation.',
    features: [
      'Responsive business landing and services presentation across viewports',
      'Structured sections highlighting company capabilities and project focus',
      'Client inquiry and contact workflow',
      'Deployed live on Vercel with clean frontend asset delivery',
    ],
    architecture: [
      {
        layer: 'Frontend Presentation',
        components: ['HTML5', 'CSS3 / Tailwind CSS', 'JavaScript / React'],
      },
      {
        layer: 'Deployment',
        components: ['Vercel Hosting', 'Responsive Layout Verification'],
      },
    ],
    techStack: ['React', 'JavaScript', 'HTML', 'CSS', 'Tailwind CSS'],
    challenges: [
      'Balancing visual service showcases with fast load times on mobile connections.',
      'Organizing business offerings cleanly without clutter.',
    ],
    learnings: [
      'Practical visual hierarchy and responsive spacing for real-world client websites.',
      'Production static/SPA deployment workflows.',
    ],
    githubUrl: 'https://github.com/adityashah01/Energetic-nepal',
    liveUrl: 'https://energetic-nepal.vercel.app',
    screenshotUrl: null,
    planet: {
      baseColor: '#9A6324',
      secondaryColor: '#E5B267',
      atmosphereColor: '#F2C57C',
      orbitRadius: 7.6,
      orbitSpeed: 0.17,
      size: 0.85,
      hasRing: false,
      hasClouds: true,
      initialAngle: 2.25,
    },
  },
  {
    slug: 'iot-home-automation',
    title: 'IoT Home Automation',
    tagline: 'IoT and embedded systems control prototype',
    category: 'IoT & Hardware',
    status: 'Hardware Prototype',
    year: '2024 – 2025',
    featured: true,
    description:
      'An IoT and embedded systems project linking microcontroller relay actuators and environmental sensors with a web-based control and telemetry interface.',
    problemStatement:
      'Bridging physical relay switching and sensor readings with a clean digital interface that accurately reflects hardware state.',
    solution:
      'Built an embedded microcontroller prototype exposing relay controls and sensor telemetry over local network messaging to a web dashboard.',
    features: [
      'Microcontroller-controlled relay switching for household appliances',
      'Environmental sensor telemetry polling',
      'Web control dashboard displaying device state',
      'Modular bench prototype built during Computer Engineering coursework',
    ],
    architecture: [
      {
        layer: 'Embedded Hardware',
        components: ['Wi-Fi Microcontroller', 'Relay Modules', 'Sensors'],
      },
      {
        layer: 'Protocol & Dashboard',
        components: ['HTTP / MQTT Messaging', 'Web Control Interface'],
      },
    ],
    techStack: ['Embedded C/C++', 'Microcontrollers', 'Sensors & Relays', 'HTTP / MQTT'],
    challenges: [
      'Synchronizing physical switch state reliably with the web dashboard.',
      'Ensuring safe relay wiring and debouncing inputs during bench testing.',
    ],
    learnings: [
      'Embedded GPIO timing and network state synchronization patterns.',
      'Practical hardware-to-web integration fundamentals.',
    ],
    githubUrl: null,
    liveUrl: null,
    screenshotUrl: null,
    planet: {
      baseColor: '#1E5F74',
      secondaryColor: '#6AD1E3',
      atmosphereColor: '#7CE3F5',
      orbitRadius: 10.4,
      orbitSpeed: 0.12,
      size: 0.78,
      hasRing: true,
      hasClouds: false,
      initialAngle: 4.05,
    },
  },
  {
    slug: 'qr-code-generator',
    title: 'QR Code Generator',
    tagline: 'Instant web-based QR code generation application',
    category: 'Developer Utility',
    status: 'Completed',
    year: '2024',
    featured: true,
    description:
      'A fast web application for generating customizable QR codes from URLs or text directly in the browser with immediate image download.',
    problemStatement:
      'Users often just want a clean, immediate QR code for a link or snippet without tracking redirects or cluttered ad-heavy forms.',
    solution:
      'Created a streamlined browser-based QR code generator with instant rendering and direct export.',
    features: [
      'Instant QR code generation from text or URLs',
      'Clean, responsive single-screen utility layout',
      'Direct client-side image download',
      'Deployed live for instant browser access',
    ],
    architecture: [
      {
        layer: 'Client Application',
        components: ['HTML', 'CSS', 'JavaScript', 'QR Rendering'],
      },
      {
        layer: 'Hosting',
        components: ['Vercel Static Deployment'],
      },
    ],
    techStack: ['JavaScript', 'HTML', 'CSS'],
    challenges: [
      'Ensuring crisp QR module rendering across high-DPI displays.',
      'Handling empty or invalid input states gracefully.',
    ],
    learnings: [
      'Browser file export workflows and clean utility UI ergonomics.',
    ],
    githubUrl: 'https://github.com/adityashah01/qr_code-generator',
    liveUrl: 'https://qr-code-generator-cyan-two.vercel.app',
    screenshotUrl: null,
    planet: {
      baseColor: '#564787',
      secondaryColor: '#B8A9E8',
      atmosphereColor: '#C5B8F0',
      orbitRadius: 13.0,
      orbitSpeed: 0.09,
      size: 0.68,
      hasRing: false,
      hasClouds: false,
      initialAngle: 5.45,
    },
  },
];
