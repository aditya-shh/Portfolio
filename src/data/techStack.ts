export type TechCategoryId =
  | 'frontend'
  | 'backend'
  | 'database'
  | 'devops'
  | 'languages'
  | 'tools';

export type TechUsageStage = 'used' | 'learning';

export interface TechCategoryMeta {
  id: TechCategoryId;
  order: string;
  filterLabel: string;
  title: string;
  description: string;
}

export interface TechStackItem {
  id: string;
  name: string;
  iconKey: string;
  categoryId: TechCategoryId;
  categoryLabel: string;
  stage: TechUsageStage;
  description: string;
  whatIKnow: string[];
  practicalUsage: string;
  projectSlugs: string[];
  otherContexts: string[];
  relatedIds: string[];
}

export const techCategories: TechCategoryMeta[] = [
  {
    id: 'frontend',
    order: '01',
    filterLabel: 'Frontend',
    title: 'Frontend Development',
    description:
      'Building responsive, accessible and interactive user interfaces with modern frontend technologies.',
  },
  {
    id: 'backend',
    order: '02',
    filterLabel: 'Backend',
    title: 'Backend Development',
    description:
      'Developing scalable server-side applications, APIs, authentication systems and real-time functionality.',
  },
  {
    id: 'database',
    order: '03',
    filterLabel: 'Database',
    title: 'Database & Storage',
    description:
      'Designing database structures, managing data and implementing efficient storage solutions.',
  },
  {
    id: 'devops',
    order: '04',
    filterLabel: 'DevOps',
    title: 'DevOps & Cloud',
    description:
      'Exploring infrastructure, containerization, automation, deployment and cloud technologies.',
  },
  {
    id: 'languages',
    order: '05',
    filterLabel: 'Languages',
    title: 'Programming Languages',
    description:
      'Programming languages I use or study for application development, problem solving and software engineering.',
  },
  {
    id: 'tools',
    order: '06',
    filterLabel: 'Tools',
    title: 'Tools & Development Environment',
    description: 'My everyday development tools and productivity environment.',
  },
];

export const techStackItems: TechStackItem[] = [
  // CATEGORY 01 — FRONTEND DEVELOPMENT
  {
    id: 'html5',
    name: 'HTML5',
    iconKey: 'html5',
    categoryId: 'frontend',
    categoryLabel: 'Frontend Development',
    stage: 'used',
    description: 'Semantic markup foundation I use to structure accessible web applications.',
    whatIKnow: [
      'Semantic landmarks (header, main, section, article, footer)',
      'Accessible form inputs, labels, and ARIA attributes',
      'OpenGraph and document metadata structure',
    ],
    practicalUsage:
      'Used as the structural backbone across every client website and React SPA I build.',
    projectSlugs: ['energetic-nepal', 'qr-code-generator', 'bidhive'],
    otherContexts: ['My Portfolio'],
    relatedIds: ['css3', 'javascript', 'tailwind', 'react'],
  },
  {
    id: 'css3',
    name: 'CSS3',
    iconKey: 'css3',
    categoryId: 'frontend',
    categoryLabel: 'Frontend Development',
    stage: 'used',
    description: 'Core styling language for responsive layouts, custom properties, and motion.',
    whatIKnow: [
      'CSS Grid and Flexbox responsive alignment',
      'CSS variables, dark/light theming, and media queries',
      'Keyframe animations and print stylesheets',
    ],
    practicalUsage:
      'Applied for custom layout utilities, print-ready resume styles, and responsive web interfaces.',
    projectSlugs: ['energetic-nepal', 'qr-code-generator'],
    otherContexts: ['My Portfolio'],
    relatedIds: ['html5', 'tailwind', 'bootstrap', 'framer-motion'],
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    iconKey: 'javascript',
    categoryId: 'frontend',
    categoryLabel: 'Frontend Development',
    stage: 'used',
    description: 'Core browser and runtime scripting language powering interactive web apps.',
    whatIKnow: [
      'ES6+ modules, async/await, Promises, and Fetch API',
      'DOM manipulation, browser Canvas/export workflows, and event handling',
      'Array/object transformations and client state logic',
    ],
    practicalUsage:
      'Powers client interactivity in QR Code Generator, Energetic Nepal, and full-stack apps.',
    projectSlugs: ['qr-code-generator', 'energetic-nepal', 'bidhive'],
    otherContexts: ['My Portfolio'],
    relatedIds: ['typescript', 'react', 'nodejs', 'vite'],
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    iconKey: 'typescript',
    categoryId: 'frontend',
    categoryLabel: 'Frontend Development',
    stage: 'used',
    description: 'Typed superset of JavaScript I use for safer UI components and API contracts.',
    whatIKnow: [
      'Interfaces, union types, generics, and strict null checking',
      'Shared domain types between React views and Express routes',
      'Type-safe React props, hooks, and event handlers',
    ],
    practicalUsage:
      'Used throughout BidHive and my portfolio frontend and Node.js backend to catch bugs at compile time.',
    projectSlugs: ['bidhive'],
    otherContexts: ['My Portfolio'],
    relatedIds: ['javascript', 'react', 'zod', 'nodejs'],
  },
  {
    id: 'react',
    name: 'React.js',
    iconKey: 'react',
    categoryId: 'frontend',
    categoryLabel: 'Frontend Development',
    stage: 'used',
    description:
      'A JavaScript library I use to build reusable components and interactive user interfaces.',
    whatIKnow: [
      'Functional components, custom hooks, and Context state management',
      'Client-side routing with React Router and lazy code splitting',
      'Controlled forms, asynchronous data fetching, and UI state updates',
    ],
    practicalUsage:
      'Primary UI library for BidHive auction workflows, Energetic Nepal, and this portfolio.',
    projectSlugs: ['bidhive', 'energetic-nepal'],
    otherContexts: ['My Portfolio', 'Other React projects'],
    relatedIds: ['javascript', 'typescript', 'tailwind', 'vite'],
  },
  {
    id: 'nextjs',
    name: 'Next.js',
    iconKey: 'nextjs',
    categoryId: 'frontend',
    categoryLabel: 'Frontend Development',
    stage: 'learning',
    description:
      'Full-stack React framework I am learning for App Router architecture and server rendering.',
    whatIKnow: [
      'App Router file-based routing and nested layouts',
      'Server Components vs Client Components boundaries',
      'Metadata APIs and full-stack route handlers',
    ],
    practicalUsage:
      'Practicing modern App Router patterns, SEO routing, and production deployment workflows.',
    projectSlugs: [],
    otherContexts: ['Full-stack React & Next.js practice'],
    relatedIds: ['react', 'typescript', 'vercel', 'tailwind'],
  },
  {
    id: 'tailwind',
    name: 'Tailwind CSS',
    iconKey: 'tailwind',
    categoryId: 'frontend',
    categoryLabel: 'Frontend Development',
    stage: 'used',
    description: 'Utility-first CSS framework I rely on for clean, consistent UI systems.',
    whatIKnow: [
      'Responsive grid systems and mobile-first breakpoints',
      'Dark/light theme variant styling and design tokens',
      'Accessible focus states and subtle interactive transitions',
    ],
    practicalUsage:
      'Used to style BidHive, Energetic Nepal, and the full responsive design system of my portfolio.',
    projectSlugs: ['bidhive', 'energetic-nepal'],
    otherContexts: ['My Portfolio'],
    relatedIds: ['css3', 'react', 'vite', 'framer-motion'],
  },
  {
    id: 'bootstrap',
    name: 'Bootstrap',
    iconKey: 'bootstrap',
    categoryId: 'frontend',
    categoryLabel: 'Frontend Development',
    stage: 'used',
    description: 'Component CSS toolkit used in early web layouts and rapid UI prototyping.',
    whatIKnow: [
      '12-column responsive grid system and utility spacing',
      'Prebuilt navigation bars, modals, and form layouts',
    ],
    practicalUsage:
      'Used while building foundational responsive web pages and academic web coursework.',
    projectSlugs: [],
    otherContexts: ['Early web prototypes & academic coursework'],
    relatedIds: ['html5', 'css3', 'tailwind'],
  },
  {
    id: 'framer-motion',
    name: 'Framer Motion',
    iconKey: 'framer',
    categoryId: 'frontend',
    categoryLabel: 'Frontend Development',
    stage: 'used',
    description: 'React animation library I use for smooth UI transitions and modal entrances.',
    whatIKnow: [
      'Spring physics, layout transitions, and AnimatePresence exit states',
      'Respecting prefers-reduced-motion accessibility preferences',
    ],
    practicalUsage:
      'Powers interactive transitions, reveal panels, and responsive modal motion in my portfolio.',
    projectSlugs: [],
    otherContexts: ['My Portfolio'],
    relatedIds: ['react', 'tailwind', 'typescript'],
  },
  {
    id: 'vite',
    name: 'Vite',
    iconKey: 'vite',
    categoryId: 'frontend',
    categoryLabel: 'Frontend Development',
    stage: 'used',
    description: 'Fast frontend build tool and dev server powering my React + TypeScript workflow.',
    whatIKnow: [
      'Instant ESM dev server and optimized production bundling',
      'Environment variable handling and Express middleware integration',
    ],
    practicalUsage:
      'Core bundler and development server for my portfolio and modern React applications.',
    projectSlugs: ['bidhive'],
    otherContexts: ['My Portfolio'],
    relatedIds: ['react', 'typescript', 'npm', 'pnpm'],
  },

  // CATEGORY 02 — BACKEND DEVELOPMENT
  {
    id: 'nodejs',
    name: 'Node.js',
    iconKey: 'nodejs',
    categoryId: 'backend',
    categoryLabel: 'Backend Development',
    stage: 'used',
    description: 'Server-side JavaScript runtime I use for APIs, backend logic, and tooling.',
    whatIKnow: [
      'Asynchronous I/O, environment config, and server process lifecycle',
      'Integrating PostgreSQL clients and external REST services',
    ],
    practicalUsage:
      'Runs the backend API layer in BidHive and the Express + Neon visitor/GitHub APIs in my portfolio.',
    projectSlugs: ['bidhive'],
    otherContexts: ['My Portfolio backend server'],
    relatedIds: ['express', 'typescript', 'postgresql', 'rest-apis'],
  },
  {
    id: 'express',
    name: 'Express.js',
    iconKey: 'express',
    categoryId: 'backend',
    categoryLabel: 'Backend Development',
    stage: 'used',
    description: 'Minimal Node.js web framework I use to build structured REST APIs and proxies.',
    whatIKnow: [
      'Modular route handlers, middleware chains, and error handling',
      'Server-side API proxying, caching, and SSE real-time endpoints',
    ],
    practicalUsage:
      'Used for BidHive API routes and my portfolio backend endpoints (`/api/visitors`, `/api/github`, `/api/contact`).',
    projectSlugs: ['bidhive'],
    otherContexts: ['My Portfolio'],
    relatedIds: ['nodejs', 'rest-apis', 'zod', 'postgresql'],
  },
  {
    id: 'rest-apis',
    name: 'REST APIs',
    iconKey: 'rest-apis',
    categoryId: 'backend',
    categoryLabel: 'Backend Development',
    stage: 'used',
    description: 'HTTP resource design pattern I use to connect frontends, databases, and devices.',
    whatIKnow: [
      'Clean resource endpoints, HTTP methods, and status codes',
      'JSON request/response validation and error payloads',
    ],
    practicalUsage:
      'Connects client interfaces to BidHive auction services, GitHub telemetry, and IoT web controls.',
    projectSlugs: ['bidhive', 'iot-home-automation'],
    otherContexts: ['My Portfolio'],
    relatedIds: ['express', 'nodejs', 'postman', 'zod'],
  },
  {
    id: 'jwt',
    name: 'JWT Authentication',
    iconKey: 'jwt',
    categoryId: 'backend',
    categoryLabel: 'Backend Development',
    stage: 'used',
    description: 'Token-based authentication pattern for stateless user sessions and protected routes.',
    whatIKnow: [
      'Access token verification middleware and Bearer authorization headers',
      'Protecting authenticated actions and expiration handling',
    ],
    practicalUsage:
      'Applied to protect user account and bidding actions in full-stack backend workflows.',
    projectSlugs: ['bidhive'],
    otherContexts: ['Backend auth practice'],
    relatedIds: ['nodejs', 'express', 'firebase-auth'],
  },
  {
    id: 'firebase-auth',
    name: 'Firebase Authentication',
    iconKey: 'firebase',
    categoryId: 'backend',
    categoryLabel: 'Backend Development',
    stage: 'learning',
    description: 'Managed authentication service for email/password and OAuth sign-in flows.',
    whatIKnow: [
      'Client auth state listeners and token retrieval',
      'Integrating managed auth with database security rules',
    ],
    practicalUsage:
      'Practiced as part of building rapid user sign-in flows and Firebase-backed prototypes.',
    projectSlugs: [],
    otherContexts: ['Full-stack auth prototypes'],
    relatedIds: ['firebase-firestore', 'jwt', 'nodejs'],
  },
  {
    id: 'zod',
    name: 'Zod',
    iconKey: 'zod',
    categoryId: 'backend',
    categoryLabel: 'Backend Development',
    stage: 'learning',
    description: 'TypeScript-first schema validation library for validating API payloads and forms.',
    whatIKnow: [
      'Defining runtime input schemas with static TypeScript inference',
      'Returning clean field-level validation errors on API requests',
    ],
    practicalUsage:
      'Used in full-stack TypeScript practice to keep request bodies and form inputs type-safe.',
    projectSlugs: [],
    otherContexts: ['TypeScript API validation practice'],
    relatedIds: ['typescript', 'express', 'rest-apis'],
  },
  {
    id: 'socketio',
    name: 'Socket.IO',
    iconKey: 'socketio',
    categoryId: 'backend',
    categoryLabel: 'Backend Development',
    stage: 'learning',
    description: 'Real-time bidirectional event library for live updates and collaborative features.',
    whatIKnow: [
      'WebSocket connection lifecycle, rooms, and event broadcasts',
      'Syncing live state changes across connected browser clients',
    ],
    practicalUsage:
      'Explored for real-time bidding state updates and instant client-server notifications.',
    projectSlugs: [],
    otherContexts: ['Real-time auction & messaging prototypes'],
    relatedIds: ['nodejs', 'express', 'redis'],
  },

  // CATEGORY 03 — DATABASE & STORAGE
  {
    id: 'postgresql',
    name: 'PostgreSQL',
    iconKey: 'postgresql',
    categoryId: 'database',
    categoryLabel: 'Database & Storage',
    stage: 'used',
    description: 'Relational SQL database I use for structured, transactional application data.',
    whatIKnow: [
      'Normalized tables, primary/foreign keys, and constraints',
      'Parameterized SQL queries and atomic transactions',
    ],
    practicalUsage:
      'Powers BidHive auction records and persistent visitor session tracking in my portfolio.',
    projectSlugs: ['bidhive'],
    otherContexts: ['My Portfolio (Neon Postgres)', 'NCIT DBMS coursework'],
    relatedIds: ['neon', 'supabase', 'nodejs'],
  },
  {
    id: 'neon',
    name: 'Neon Database',
    iconKey: 'neon',
    categoryId: 'database',
    categoryLabel: 'Database & Storage',
    stage: 'used',
    description: 'Serverless cloud PostgreSQL platform with connection pooling and real-time streams.',
    whatIKnow: [
      'Pooled TLS PostgreSQL connections from Node.js/Express',
      'Branching workflows and Neon Realtime live query subscriptions',
    ],
    practicalUsage:
      'Stores persistent visitor counts and live session events for my portfolio footer in real time.',
    projectSlugs: [],
    otherContexts: ['My Portfolio live visitor counter'],
    relatedIds: ['postgresql', 'nodejs', 'express'],
  },
  {
    id: 'supabase',
    name: 'Supabase',
    iconKey: 'supabase',
    categoryId: 'database',
    categoryLabel: 'Database & Storage',
    stage: 'learning',
    description: 'Open-source Postgres platform for managed databases, auth, and file storage.',
    whatIKnow: [
      'Postgres table schemas and Row Level Security basics',
      'Connecting JS clients to managed Postgres and storage buckets',
    ],
    practicalUsage:
      'Used in full-stack backend practice for rapid Postgres provisioning and storage testing.',
    projectSlugs: [],
    otherContexts: ['Backend & database practice'],
    relatedIds: ['postgresql', 'neon', 'cloudinary'],
  },
  {
    id: 'mongodb',
    name: 'MongoDB',
    iconKey: 'mongodb',
    categoryId: 'database',
    categoryLabel: 'Database & Storage',
    stage: 'learning',
    description: 'Document-oriented NoSQL database for flexible JSON-like data models.',
    whatIKnow: [
      'Collection schemas, CRUD queries, and indexing fundamentals',
      'Connecting Node.js services to MongoDB Atlas clusters',
    ],
    practicalUsage:
      'Practiced while comparing document modeling against relational SQL schemas.',
    projectSlugs: [],
    otherContexts: ['NoSQL & MERN stack practice'],
    relatedIds: ['nodejs', 'express', 'postgresql'],
  },
  {
    id: 'firebase-firestore',
    name: 'Firebase Firestore',
    iconKey: 'firebase',
    categoryId: 'database',
    categoryLabel: 'Database & Storage',
    stage: 'learning',
    description: 'Serverless NoSQL document database with real-time client synchronization.',
    whatIKnow: [
      'Collections, documents, and real-time snapshot listeners',
      'Writing basic Firestore security rules for user-owned records',
    ],
    practicalUsage:
      'Explored for real-time document sync alongside Firebase Authentication.',
    projectSlugs: [],
    otherContexts: ['Realtime web prototypes'],
    relatedIds: ['firebase-auth', 'mongodb'],
  },
  {
    id: 'redis',
    name: 'Redis',
    iconKey: 'redis',
    categoryId: 'database',
    categoryLabel: 'Database & Storage',
    stage: 'learning',
    description: 'In-memory key-value data store I am learning for caching and rate limiting.',
    whatIKnow: [
      'Key-value caching patterns and TTL expiration',
      'Pub/Sub messaging concepts for real-time backends',
    ],
    practicalUsage:
      'Studying caching and lightweight session/rate-limit patterns for Node.js APIs.',
    projectSlugs: [],
    otherContexts: ['Backend performance learning'],
    relatedIds: ['nodejs', 'socketio', 'postgresql'],
  },
  {
    id: 'cloudinary',
    name: 'Cloudinary',
    iconKey: 'cloudinary',
    categoryId: 'database',
    categoryLabel: 'Database & Storage',
    stage: 'used',
    description: 'Cloud media management service for storing and optimizing uploaded images.',
    whatIKnow: [
      'Signed/unsigned image upload flows from web apps',
      'Serving transformed, responsive image URLs cleanly',
    ],
    practicalUsage:
      'Used to handle listing image uploads and media delivery in web marketplace workflows.',
    projectSlugs: ['bidhive'],
    otherContexts: ['Media upload practice'],
    relatedIds: ['react', 'nodejs', 'supabase'],
  },

  // CATEGORY 04 — DEVOPS & CLOUD (Honest distinction: used vs currently learning)
  {
    id: 'linux',
    name: 'Linux',
    iconKey: 'linux',
    categoryId: 'devops',
    categoryLabel: 'DevOps & Cloud',
    stage: 'learning',
    description: 'Operating system fundamentals I am learning for servers, shells, and containers.',
    whatIKnow: [
      'File permissions, SSH workflows, and process inspection',
      'Basic shell navigation, package management, and bash scripting',
    ],
    practicalUsage:
      'Practicing server environment management and CLI troubleshooting alongside macOS Terminal.',
    projectSlugs: [],
    otherContexts: ['DevOps learning path'],
    relatedIds: ['terminal', 'docker', 'nginx'],
  },
  {
    id: 'docker',
    name: 'Docker',
    iconKey: 'docker',
    categoryId: 'devops',
    categoryLabel: 'DevOps & Cloud',
    stage: 'learning',
    description: 'Containerization platform I am learning to package apps reproducibly.',
    whatIKnow: [
      'Writing Dockerfiles for Node.js and Vite applications',
      'Running multi-container local setups with Docker Compose',
    ],
    practicalUsage:
      'Currently learning container images, networking, and local Postgres + app containers.',
    projectSlugs: [],
    otherContexts: ['Containerization practice'],
    relatedIds: ['linux', 'kubernetes', 'nginx', 'cicd'],
  },
  {
    id: 'kubernetes',
    name: 'Kubernetes',
    iconKey: 'kubernetes',
    categoryId: 'devops',
    categoryLabel: 'DevOps & Cloud',
    stage: 'learning',
    description: 'Container orchestration system I am beginning to study for scalable deployments.',
    whatIKnow: [
      'Core concepts: Pods, Deployments, and Services',
      'Understanding declarative YAML manifests at an introductory level',
    ],
    practicalUsage:
      'Exploring how containerized services scale and recover after mastering Docker fundamentals.',
    projectSlugs: [],
    otherContexts: ['Cloud-native learning roadmap'],
    relatedIds: ['docker', 'linux', 'aws'],
  },
  {
    id: 'github-actions',
    name: 'GitHub Actions',
    iconKey: 'github-actions',
    categoryId: 'devops',
    categoryLabel: 'DevOps & Cloud',
    stage: 'learning',
    description: 'CI/CD automation integrated into GitHub repositories for build and lint checks.',
    whatIKnow: [
      'YAML workflow triggers on push and pull_request',
      'Automating TypeScript typecheck and Vite build verification',
    ],
    practicalUsage:
      'Practicing automated lint and build pipelines directly on GitHub repositories.',
    projectSlugs: [],
    otherContexts: ['CI/CD workflow practice'],
    relatedIds: ['github', 'cicd', 'docker'],
  },
  {
    id: 'cicd',
    name: 'CI/CD',
    iconKey: 'cicd',
    categoryId: 'devops',
    categoryLabel: 'DevOps & Cloud',
    stage: 'learning',
    description: 'Continuous integration and delivery practices I am applying to catch errors early.',
    whatIKnow: [
      'Automated lint, typechecking, and production build gates',
      'Preview deployments linked to Git branches',
    ],
    practicalUsage:
      'Learning reliable build-test-deploy automation across GitHub Actions and Vercel.',
    projectSlugs: [],
    otherContexts: ['DevOps learning path'],
    relatedIds: ['github-actions', 'docker', 'vercel'],
  },
  {
    id: 'nginx',
    name: 'Nginx',
    iconKey: 'nginx',
    categoryId: 'devops',
    categoryLabel: 'DevOps & Cloud',
    stage: 'learning',
    description: 'Web server and reverse proxy I am learning for routing traffic to Node.js apps.',
    whatIKnow: [
      'Reverse proxy server blocks and static asset serving',
      'Basic upstream forwarding and HTTPS configuration concepts',
    ],
    practicalUsage:
      'Studying how Nginx sits in front of Express/Node servers in Linux deployments.',
    projectSlugs: [],
    otherContexts: ['Server & networking practice'],
    relatedIds: ['linux', 'docker', 'nodejs'],
  },
  {
    id: 'aws',
    name: 'AWS',
    iconKey: 'aws',
    categoryId: 'devops',
    categoryLabel: 'DevOps & Cloud',
    stage: 'learning',
    description: 'Cloud infrastructure platform I am exploring for compute, storage, and networking.',
    whatIKnow: [
      'Core service concepts: EC2 instances, S3 object storage, and IAM basics',
      'Understanding VPC/security group access fundamentals',
    ],
    practicalUsage:
      'Exploring AWS fundamentals as part of my DevOps and cloud engineering learning path.',
    projectSlugs: [],
    otherContexts: ['Cloud engineering exploration'],
    relatedIds: ['linux', 'docker', 'kubernetes'],
  },
  {
    id: 'vercel',
    name: 'Vercel',
    iconKey: 'vercel',
    categoryId: 'devops',
    categoryLabel: 'DevOps & Cloud',
    stage: 'used',
    description: 'Frontend and full-stack deployment platform I actively use to ship live apps.',
    whatIKnow: [
      'Git-connected automatic preview and production deployments',
      'Environment variables and SPA rewrite configurations',
    ],
    practicalUsage:
      'Hosts live production deployments for BidHive, Energetic Nepal, and QR Code Generator.',
    projectSlugs: ['bidhive', 'energetic-nepal', 'qr-code-generator'],
    otherContexts: ['Production web hosting'],
    relatedIds: ['nextjs', 'vite', 'github', 'render'],
  },
  {
    id: 'render',
    name: 'Render',
    iconKey: 'render',
    categoryId: 'devops',
    categoryLabel: 'DevOps & Cloud',
    stage: 'learning',
    description: 'Managed cloud platform for hosting Node.js backend services and web APIs.',
    whatIKnow: [
      'Deploying Express/Node web services from GitHub repositories',
      'Configuring build/start commands and secret environment variables',
    ],
    practicalUsage:
      'Used in backend deployment practice for hosting persistent Node.js API servers.',
    projectSlugs: [],
    otherContexts: ['Backend service hosting practice'],
    relatedIds: ['nodejs', 'express', 'vercel', 'postgresql'],
  },

  // CATEGORY 05 — PROGRAMMING LANGUAGES
  {
    id: 'lang-javascript',
    name: 'JavaScript',
    iconKey: 'javascript',
    categoryId: 'languages',
    categoryLabel: 'Programming Languages',
    stage: 'used',
    description: 'My primary scripting language across browser interfaces and Node.js servers.',
    whatIKnow: [
      'Event loop, closures, asynchronous Promises/async-await',
      'Browser APIs, DOM manipulation, and ES modules',
    ],
    practicalUsage:
      'Used across web projects including QR Code Generator, Energetic Nepal, and full-stack apps.',
    projectSlugs: ['qr-code-generator', 'energetic-nepal', 'bidhive'],
    otherContexts: ['Full-stack development'],
    relatedIds: ['lang-typescript', 'nodejs', 'react'],
  },
  {
    id: 'lang-typescript',
    name: 'TypeScript',
    iconKey: 'typescript',
    categoryId: 'languages',
    categoryLabel: 'Programming Languages',
    stage: 'used',
    description: 'Strongly typed language I prefer for maintainable full-stack applications.',
    whatIKnow: [
      'Static type modeling, discriminated unions, and generics',
      'Compile-time checking across React and Express codebases',
    ],
    practicalUsage:
      'Core language behind BidHive and my portfolio frontend and server codebase.',
    projectSlugs: ['bidhive'],
    otherContexts: ['My Portfolio'],
    relatedIds: ['lang-javascript', 'react', 'nodejs'],
  },
  {
    id: 'python',
    name: 'Python',
    iconKey: 'python',
    categoryId: 'languages',
    categoryLabel: 'Programming Languages',
    stage: 'used',
    description: 'Versatile language I use for problem solving, scripting, and CS coursework.',
    whatIKnow: [
      'Data structures, clean scripting, and file automation',
      'Algorithmic problem solving and object-oriented programming',
    ],
    practicalUsage:
      'Used in university engineering coursework, automation scripts, and coding practice.',
    projectSlugs: [],
    otherContexts: ['NCIT Computer Engineering & DSA practice'],
    relatedIds: ['c', 'cpp', 'linux'],
  },
  {
    id: 'c',
    name: 'C',
    iconKey: 'c',
    categoryId: 'languages',
    categoryLabel: 'Programming Languages',
    stage: 'used',
    description: 'Foundational systems language studied in Computer Engineering and embedded labs.',
    whatIKnow: [
      'Pointers, memory allocation, structs, and low-level control flow',
      'Microcontroller GPIO and sensor/relay logic fundamentals',
    ],
    practicalUsage:
      'Applied in Computer Engineering systems coursework and IoT Home Automation firmware.',
    projectSlugs: ['iot-home-automation'],
    otherContexts: ['NCIT Computer Engineering coursework'],
    relatedIds: ['cpp', 'python', 'linux'],
  },
  {
    id: 'cpp',
    name: 'C++',
    iconKey: 'cpp',
    categoryId: 'languages',
    categoryLabel: 'Programming Languages',
    stage: 'used',
    description: 'Object-oriented systems language I use for DSA and embedded programming.',
    whatIKnow: [
      'Object-oriented design, STL containers, and algorithmic complexity',
      'Embedded microcontroller programming with Arduino/Wi-Fi modules',
    ],
    practicalUsage:
      'Used in Data Structures & Algorithms coursework and embedded IoT prototype firmware.',
    projectSlugs: ['iot-home-automation'],
    otherContexts: ['DSA & Computer Engineering labs'],
    relatedIds: ['c', 'csharp', 'python'],
  },
  {
    id: 'csharp',
    name: 'C#',
    iconKey: 'csharp',
    categoryId: 'languages',
    categoryLabel: 'Programming Languages',
    stage: 'learning',
    description: 'Object-oriented language studied for structured software engineering concepts.',
    whatIKnow: [
      'Classes, interfaces, strong typing, and .NET syntax basics',
      'Desktop and structured OOP design patterns',
    ],
    practicalUsage:
      'Studied for strongly typed OOP architecture alongside C++ and TypeScript.',
    projectSlugs: [],
    otherContexts: ['Software engineering study'],
    relatedIds: ['cpp', 'lang-typescript'],
  },

  // CATEGORY 06 — TOOLS & DEVELOPMENT ENVIRONMENT
  {
    id: 'vscode',
    name: 'VS Code',
    iconKey: 'vscode',
    categoryId: 'tools',
    categoryLabel: 'Tools & Development Environment',
    stage: 'used',
    description: 'My primary code editor configured for TypeScript, React, and backend debugging.',
    whatIKnow: [
      'Workspace settings, ESLint/TypeScript diagnostics, and Git diffing',
      'Integrated terminal workflows and keyboard shortcuts',
    ],
    practicalUsage:
      'Daily IDE for writing, refactoring, and debugging all portfolio and engineering projects.',
    projectSlugs: ['bidhive', 'energetic-nepal', 'qr-code-generator'],
    otherContexts: ['Daily development environment'],
    relatedIds: ['git', 'terminal', 'macos'],
  },
  {
    id: 'git',
    name: 'Git',
    iconKey: 'git',
    categoryId: 'tools',
    categoryLabel: 'Tools & Development Environment',
    stage: 'used',
    description: 'Distributed version control system I use on every codebase.',
    whatIKnow: [
      'Feature branching, rebasing/merging, and resolving conflicts',
      'Clean commit history and inspecting diffs before pushing',
    ],
    practicalUsage:
      'Used across every project for source tracking and collaborative code management.',
    projectSlugs: ['bidhive', 'energetic-nepal', 'qr-code-generator'],
    otherContexts: ['All repositories'],
    relatedIds: ['github', 'vscode', 'terminal'],
  },
  {
    id: 'github',
    name: 'GitHub',
    iconKey: 'github',
    categoryId: 'tools',
    categoryLabel: 'Tools & Development Environment',
    stage: 'used',
    description: 'Code hosting and collaboration hub connecting my repos, CI, and deployments.',
    whatIKnow: [
      'Pull requests, repository management, and branch protection',
      'Connecting repositories to Vercel and GitHub REST telemetry',
    ],
    practicalUsage:
      'Hosts source code for BidHive, Energetic Nepal, QR Code Generator, and live portfolio activity.',
    projectSlugs: ['bidhive', 'energetic-nepal', 'qr-code-generator'],
    otherContexts: ['My Portfolio live GitHub feed'],
    relatedIds: ['git', 'github-actions', 'vercel'],
  },
  {
    id: 'postman',
    name: 'Postman',
    iconKey: 'postman',
    categoryId: 'tools',
    categoryLabel: 'Tools & Development Environment',
    stage: 'used',
    description: 'API testing client I use to inspect endpoints, headers, and JSON payloads.',
    whatIKnow: [
      'Testing GET/POST/PUT/DELETE endpoints with auth Bearer tokens',
      'Inspecting response status codes and edge-case validation errors',
    ],
    practicalUsage:
      'Used to verify Express REST APIs and authentication flows during backend development.',
    projectSlugs: ['bidhive'],
    otherContexts: ['Backend API debugging'],
    relatedIds: ['rest-apis', 'express', 'jwt'],
  },
  {
    id: 'npm',
    name: 'npm',
    iconKey: 'npm',
    categoryId: 'tools',
    categoryLabel: 'Tools & Development Environment',
    stage: 'used',
    description: 'Standard Node package manager for managing scripts and dependencies.',
    whatIKnow: [
      'Package scripts, lockfiles, and dependency auditing',
      'Managing full-stack React + Express project packages',
    ],
    practicalUsage:
      'Used across Node.js, Vite, and React projects to manage builds and dependencies.',
    projectSlugs: ['bidhive', 'energetic-nepal'],
    otherContexts: ['My Portfolio'],
    relatedIds: ['pnpm', 'nodejs', 'vite'],
  },
  {
    id: 'pnpm',
    name: 'pnpm',
    iconKey: 'pnpm',
    categoryId: 'tools',
    categoryLabel: 'Tools & Development Environment',
    stage: 'used',
    description: 'Fast, disk-efficient package manager I use for modern JS/TS workspaces.',
    whatIKnow: [
      'Content-addressable store speed and strict dependency resolution',
      'Clean script execution across frontend and backend tooling',
    ],
    practicalUsage:
      'Used in modern TypeScript and React projects for faster installs and clean lockfiles.',
    projectSlugs: [],
    otherContexts: ['Modern JS/TS workflow'],
    relatedIds: ['npm', 'vite', 'nodejs'],
  },
  {
    id: 'figma',
    name: 'Figma',
    iconKey: 'figma',
    categoryId: 'tools',
    categoryLabel: 'Tools & Development Environment',
    stage: 'used',
    description: 'UI design tool I use for layout wireframing, spacing, and visual hierarchy.',
    whatIKnow: [
      'Component framing, typography scales, and responsive grids',
      'Translating layout specs directly into Tailwind CSS',
    ],
    practicalUsage:
      'Used to plan clean layouts, color contrast, and card proportions before coding UI.',
    projectSlugs: ['bidhive', 'energetic-nepal'],
    otherContexts: ['UI planning & layout design'],
    relatedIds: ['tailwind', 'react', 'css3'],
  },
  {
    id: 'terminal',
    name: 'Terminal',
    iconKey: 'terminal',
    categoryId: 'tools',
    categoryLabel: 'Tools & Development Environment',
    stage: 'used',
    description: 'Command-line interface where I run Git, servers, DB tools, and Linux commands.',
    whatIKnow: [
      'Shell navigation, piping, process management, and SSH',
      'Running build tools, PostgreSQL CLI, and Git workflows',
    ],
    practicalUsage:
      'Central daily workspace for running dev servers, database migrations, and DevOps practice.',
    projectSlugs: ['bidhive'],
    otherContexts: ['Daily CLI workflow'],
    relatedIds: ['linux', 'git', 'homebrew', 'macos'],
  },
  {
    id: 'macos',
    name: 'macOS',
    iconKey: 'macos',
    categoryId: 'tools',
    categoryLabel: 'Tools & Development Environment',
    stage: 'used',
    description: 'My primary Unix-based development operating system.',
    whatIKnow: [
      'POSIX shell environment, local services, and developer tooling',
      'Multi-window workflow across IDE, browser, and terminal',
    ],
    practicalUsage:
      'Daily workstation OS for full-stack web engineering and container/CLI learning.',
    projectSlugs: ['bidhive', 'energetic-nepal', 'qr-code-generator'],
    otherContexts: ['Primary workstation'],
    relatedIds: ['homebrew', 'terminal', 'vscode'],
  },
  {
    id: 'homebrew',
    name: 'Homebrew',
    iconKey: 'homebrew',
    categoryId: 'tools',
    categoryLabel: 'Tools & Development Environment',
    stage: 'used',
    description: 'Package manager for macOS I use to install and maintain developer CLI tools.',
    whatIKnow: [
      'Installing and updating Node, Git, Postgres tools, and CLI utilities',
      'Managing clean local developer binaries via brew formulae',
    ],
    practicalUsage:
      'Keeps core CLI tools, runtimes, and utilities organized on my macOS workstation.',
    projectSlugs: [],
    otherContexts: ['macOS workstation setup'],
    relatedIds: ['macos', 'terminal', 'git'],
  },
];
