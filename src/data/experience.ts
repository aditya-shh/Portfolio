import type { ExperienceMilestone } from '../types/portfolio';

export const experienceData: ExperienceMilestone[] = [
  {
    id: 'bidhive-build',
    title: 'Full-Stack Marketplace Engineering — BidHive',
    context: 'Independent Software Project · Kathmandu, Nepal',
    period: '2025 – Present',
    type: 'Project Engineering',
    summary:
      'Architecting and developing a Nepal-focused second-hand auction marketplace using React, TypeScript, Node.js, PostgreSQL, and Firebase Authentication.',
    highlights: [
      'Designed relational tables for auction listings, user profiles, and time-bounded bid entries.',
      'Integrated Firebase Authentication flows to isolate authenticated seller and bidder actions.',
      'Structured frontend components in strict TypeScript for predictable state updates.',
    ],
    technologies: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Firebase Auth'],
  },
  {
    id: 'iot-automation-build',
    title: 'Hardware & Telemetry Integration — IoT Home Automation',
    context: 'Engineering Prototype · NCIT',
    period: '2024 – 2025',
    type: 'Academic & Technical',
    summary:
      'Built a microcontroller-driven home automation prototype connecting relay hardware and environmental sensors to a web-based control interface.',
    highlights: [
      'Programmed Wi-Fi microcontroller nodes to expose sensor telemetry and accept safe relay commands.',
      'Practiced state synchronization between physical switches and web UI controls.',
    ],
    technologies: ['Embedded C/C++', 'ESP / NodeMCU', 'Relays & Sensors', 'HTTP / MQTT'],
  },
  {
    id: 'web-platforms-2024',
    title: 'Web Platform & Utility Development — Energetic Nepal & QR Generator',
    context: 'Independent Web Builds',
    period: '2024',
    type: 'Project Engineering',
    summary:
      'Built responsive web applications ranging from a construction business showcase platform to a zero-dependency client-side QR code generator.',
    highlights: [
      'Focused on responsive grid layouts, semantic HTML, and fast browser rendering.',
      'Implemented client-side Canvas rendering and direct file download workflows.',
    ],
    technologies: ['HTML', 'CSS', 'JavaScript', 'React', 'Tailwind CSS'],
  },
];
