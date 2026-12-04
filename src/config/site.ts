export const siteConfig = {
  brand: '</Aditya>',
  signature: '</AS>',
  name: 'Aditya Raj Shah',
  title: 'Full-Stack Web Developer',
  learningFocus: 'DevOps Learner',
  subtitle: 'DevOps Learner | BE Computer Engineering Student',
  educationShort: 'BE Computer Engineering · NCIT',
  location: 'Kathmandu, Nepal',
  email: 'adityaraj.shh@gmail.com',
  website: 'https://adityarajshah.com.np',
  githubUsername: 'adityashah01',
  githubUrl: 'https://github.com/adityashah01',
  linkedinUrl: 'https://www.linkedin.com/in/aditya-raj-shah-11a8a4440/',
  availability: {
    show: true,
    label: 'Kathmandu, Nepal · Building full-stack applications & learning DevOps',
  },
  intro:
    'I build modern web applications and practical digital experiences, while continuously expanding my knowledge of DevOps, cloud infrastructure, and software engineering.',
  heroIntro:
    'I build modern web applications, develop practical software solutions, and explore the technologies behind reliable, scalable applications.',
  philosophy: [
    'Build from first principles: understand the data model, network boundary, and failure modes before adding abstractions.',
    'Treat performance, accessibility, and readable architecture as baseline engineering requirements.',
    'Keep learning in the open—separating production-ready full-stack skills from infrastructure tools I am actively studying.',
  ],
  interests: [
    'Full-stack web application development',
    'DevOps workflows, Linux & containerization',
    'Backend APIs & PostgreSQL data modeling',
    'Cloud infrastructure & deployment automation',
    'IoT hardware-software prototyping',
  ],
  learningGoals: [
    'Docker multi-stage builds and reproducible deployment environments',
    'Automated CI/CD testing and build verification pipelines',
    'Cloud infrastructure fundamentals and database reliability',
  ],
  /**
   * Asset configuration:
   * - Place your real professional photograph at: public/images/profile/aditya.jpg
   *   and set `hasCustomPhoto: true`.
   * - Place your actual PDF resume at: public/resume/aditya-raj-shah-resume.pdf
   *   and set `hasCustomResumePdf: true`.
   */
  assets: {
    hasCustomPhoto: true,
    photoUrl: '/images/profile/aditya.jpg',
    hasCustomResumePdf: false,
    resumePdfUrl: '/resume/aditya-raj-shah-resume.pdf',
    hasCustomCharacterGlb: false,
    characterGlbUrl: '/models/developer-character.glb',
  },
  introTiming: {
    rainStart: 0.0,
    characterEnterStart: 1.5,
    characterWalkDuration: 2.0,
    cardAppearAt: 3.5,
    reachAt: 4.0,
    grabAt: 4.55,
    pullStart: 5.0,
    pullDuration: 1.0,
    releaseAt: 6.0,
    nameRevealAt: 6.5,
    transitionStart: 8.0,
    totalDuration: 9.0,
  },
} as const;
