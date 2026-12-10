# &lt;/Aditya&gt; — Developer Portfolio & Aditya CMS

[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61dafb.svg)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8.svg)](https://tailwindcss.com/)
[![Express](https://img.shields.io/badge/Backend-Express.js-white.svg)](https://expressjs.com/)
[![Neon Database](https://img.shields.io/badge/Database-Neon_PostgreSQL-00e599.svg)](https://neon.tech/)
[![Three.js](https://img.shields.io/badge/3D_Graphics-Three.js-black.svg)](https://threejs.org/)

A cinematic, interactive personal portfolio and full-featured Content Management System (CMS) built for **Aditya Raj Shah** (Full-Stack Web Developer & DevOps / Cloud Engineering Learner).

Featuring a **cinematic 3D cyberpunk opening** where a hooded hacker breaches the system and pulls an identity card into the center of the screen, a **real-time live visitor counter** powered by Neon Realtime, a database-backed **interactive Tech Stack showcase**, a **project browser**, verified **certificate wall**, downloadable **PDF resume**, and a private **Owner CMS Dashboard** (`/admin/dashboard`) allowing full content control without writing code.

---

## 🚀 Key Features

### 1. 🎬 Cinematic Cyberpunk 3D Opening
- **Custom Rigged 3D Character**: Realistic humanoid hacker in an oversized hoodie walks in, interacts with a 3D dual-monitor workstation, and hacks into the system.
- **Physical Identity Card Heist**: The hacker discovers Aditya's digital identity, physically grabs the card, and pulls it into the center of the viewport with responsive physics and energy trails.
- **Live Canvas Texture Mapping**: Renders the owner's photo dynamically onto the 3D card mesh with holographic cyber borders and subject identification tags.
- **Synthesized Audio Engine**: Web Audio API ambient hum, keystrokes, alert stingers, and glitch sound effects.
- **Instant Replay**: Clicking the `</Aditya>` brand logo in the navigation bar or footer immediately replays the cinematic opening.

### 2. ⚡ Real-Time Live Queries with Neon Realtime
- **Live Visitor Counter**: Subscribes to database changes in real-time via `@neon/realtime` and `@neon/realtime-react` using cryptographically sealed queries (`/api/visitors/live-query`).
- **Resilient Fallback**: Automatic Server-Sent Events (SSE) stream (`/api/visitors/stream`) and REST polling fallbacks ensure zero downtime even if WebSocket connections are restricted.
- **Server Authoritative**: Deduplicates sessions by IP hash and timestamp windows.

### 3. 🛠️ Interactive Tech Stack & Skills Showcase
- **Four Dedicated Domains**:
  1. *Frontend Development* (HTML5, CSS3, JavaScript, TypeScript, React.js, Next.js, Tailwind CSS, Framer Motion, Vite)
  2. *Backend Development* (Node.js, Express.js, REST APIs, JWT, Firebase Auth, Zod, Socket.IO)
  3. *Database & Storage* (PostgreSQL, Neon, Supabase, MongoDB, Firestore, Redis, Cloudinary)
  4. *DevOps & Cloud* (Linux, Docker, Kubernetes, GitHub Actions, CI/CD, Nginx, AWS, Vercel, Render)
- **Status Filtering**: Filter by *Experienced*, *Currently Learning*, and *Exploring*.
- **Database Driven**: Fully manageable via the Owner CMS without modifying code.

### 4. 🖼️ Wide-Resolution 2.5D Hero Portrait
- **Interactive Depth Tilt**: Realistic gyro and pointer-driven 2.5D spatial parallax effect.
- **Native 4:3 Wide Resolution**: Configured to display 1448 × 1086 HD photography without side-cropping.
- **Fullscreen Lightbox Inspector**: Built-in modal allowing visitors to inspect the high-resolution photo with smooth zoom controls.
- **Automatic Fallback System**: Seamlessly switches between Cloudinary CDN and local offline assets (`public/images/profile/aditya.png`).

### 5. 📂 Project Galaxy & Detailed Case Studies
- **Interactive 3D Workspace**: Interactive terminal and station displaying featured engineering projects.
- **Slug-Based Case Study Routes**: Dedicated deep-dive pages (`/projects/:slug`) detailing Problem Statement, Solution, Architecture, Tech Stack, Key Features, and Learnings.
- **Live GitHub Integration**: Server-cached GitHub API integration showcasing repositories, stars, forks, and recent activity.

### 6. 🏆 Verified Certificate Wall
- **Framed Gallery Mounts**: Displays verified certifications and credentials in realistic mounts.
- **Document Modal Viewer**: Inspect and zoom into PDF credentials or high-resolution certificate images.
- **External Verification**: Direct links to issuing authority verification portals.

### 7. 📄 Live Printable & Downloadable Resume (CV)
- **Direct PDF Download**: Dedicated `/api/resume/download` backend stream with `Content-Disposition: attachment` ensuring instant downloads on all desktop and mobile browsers.
- **Browser Print Stylesheet**: `@media print` optimized layout to print or save as a pristine clean document.
- **Dynamic Content Population**: Automatically compiles Education, Experience, Projects, and Skills directly from the database.

### 8. 🛡️ Aditya CMS — Private Owner Dashboard
Access at `/admin/dashboard` (Sign in at `/admin/login`):
- **Profile & About**: Edit bio, headline, philosophy, contact details, and portrait photo.
- **Resume Manager**: Upload PDF resumes to Cloudinary or specify direct URLs with instant link testing.
- **Skills Manager**: Add, edit, reorder, categorize, and toggle publish/draft status.
- **Projects Manager**: Create and update case studies, screenshots, tags, and GitHub/live links.
- **Education & Experience**: Manage timelines, institutions, roles, and descriptions.
- **Certificates & Achievements**: Upload credential documents and assign verification IDs.
- **Activity History**: Audit log tracking all owner actions (logins, updates, uploads, deletions).
- **Security**: Argon2/bcrypt password hashing, HttpOnly session cookies, bearer token dual-auth, CSRF verification headers, and IP rate limiting.

### 9. 🌓 Theme Customization & Ambient Audio
- **Default Hacker Dark Theme**: High-contrast terminal canvas (`#050907`) with `#00FF41` neon accents.
- **Architectural Light Mode**: Clean accessible daylight fallback.
- **Ambient Background Audio**: Local CORS-free audio loop toggled strictly on user interaction (18% volume).

---

## 🏗️ Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite | Modern component-based reactive SPA |
| **Styling** | Tailwind CSS v4, Google Fonts (Outfit, Plus Jakarta Sans, JetBrains Mono) | Responsive, high-performance styling & typography |
| **3D & Animation** | Three.js, GSAP, Motion (Framer) | Cinematic 3D opening, rigs, camera paths, 2.5D tilt |
| **Icons** | Lucide React | Clean, scalable UI icons |
| **Backend** | Express 4, Node.js (via `tsx`) | RESTful API, static middleware, asset streaming |
| **Database** | Neon Serverless PostgreSQL (`pg`) | Reliable relational data storage with auto-migration |
| **Realtime** | `@neon/realtime`, `@neon/realtime-react` | Sealed live queries & WebSocket subscriptions |
| **File Storage** | Cloudinary API + Local `public/` fallback | Cloud hosting for certificates, resume PDF, and portraits |
| **Security** | `bcryptjs`, `cookie-parser`, CSRF Guard | Multi-factor iframe-safe authentication & session control |

---

## 📁 Project Structure

```
├── .env.example                     # Environment template (no secrets)
├── server.ts                        # Full-stack Express server + Vite middleware
├── package.json                     # Dependencies and run scripts
├── index.html                       # HTML entry point with Outfit & JetBrains fonts
├── public/                          # Public static assets
│   ├── aditya.jpg                   # Local high-res photo backup
│   ├── images/profile/              # Local portrait assets
│   └── resume.pdf                   # Local default resume PDF
├── src/
│   ├── components/
│   │   ├── admin/                   # Owner CMS management panels (Profile, Skills, Projects, etc.)
│   │   ├── home/                    # HeroPortrait25D, InteractiveComputerSection, etc.
│   │   ├── identity/                # DigitalIdentityCard
│   │   ├── layout/                  # Navbar, Footer
│   │   ├── terminal/                # Interactive developer command center
│   │   └── three/                   # Cinematic 3D hacker scene, character rig, terminal mesh
│   ├── config/                      # Static configurations (siteConfig, introConfig)
│   ├── context/                     # PortfolioDataContext, ThemeContext (light/dark, sound)
│   ├── data/                        # Static seeds (projects, skills, education, experience)
│   ├── lib/                         # Admin API client, Audio engine, WebGL utilities
│   ├── pages/                       # HomePage, AboutPage, ProjectsPage, SkillsPage,
│   │                                # CertificatesPage, ResumePage, ContactPage, AdminPages
│   ├── server/                      # Backend services (auth, db, cmsSchema, cmsRoutes, visitors)
│   └── types/                       # TypeScript interfaces for CMS and portfolio
```

---

## ⚙️ Local Development Setup

### 1. Prerequisites
- **Node.js**: v20.x or higher
- **npm** or **bun**
- A **Neon PostgreSQL** database connection string

### 2. Clone and Install
```bash
git clone https://github.com/adityashah01/portfolio.git
cd portfolio
npm install
```

### 3. Configure Environment Variables
Create a `.env` (or `.env.local`) file in the root directory:

```env
# Server & Hosting Configuration
PORT=3000
NODE_ENV=development
APP_URL=http://localhost:3000
FRONTEND_URL=http://localhost:3000

# Neon PostgreSQL Database
DATABASE_URL=postgresql://neondb_owner:<password>@<endpoint>.neon.tech/neondb?sslmode=require

# Owner CMS Authentication
ADMIN_EMAIL=owner@example.com
ADMIN_INITIAL_PASSWORD=<set-a-strong-initial-password>
SESSION_SECRET=<random-64-hex-character-secret>

# Cloudinary Storage (For image and certificate uploads)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# Contact Form & Notifications (Optional)
CONTACT_TO_EMAIL=adityaraj.shh@gmail.com
RESEND_API_KEY=

# GitHub API Token (Optional, raises rate limits)
GITHUB_TOKEN=
```

### 4. Start the Application
```bash
npm run dev
```

- Open [http://localhost:3000](http://localhost:3000) in your browser.
- Open [http://localhost:3000/admin/login](http://localhost:3000/admin/login) to access the Owner CMS Dashboard.

---

## 📦 Production Build

```bash
# Build frontend with Vite
npm run build

# Start production server
npm run start
```

---

## 🔐 Owner CMS Credentials & Access

- **Login URL**: `/admin/login`
- **Dashboard URL**: `/admin/dashboard`
- **Initial Credentials**: Configured exclusively via `ADMIN_EMAIL` and `ADMIN_INITIAL_PASSWORD` environment variables during initial empty-database bootstrap (or created interactively on `/admin/login`).

*Security Note: Public signup is permanently locked once an owner account exists. Authentication combines `HttpOnly` cookies, in-memory `Authorization: Bearer` tokens, session invalidation on password change, server-side SSRF URL validation, and IP rate limiting.*

---

## 📡 API Endpoints

### Public Endpoints
- `GET /api/public/portfolio` — Complete published portfolio data payload.
- `GET /api/public/projects` — Published project catalog.
- `GET /api/public/projects/:slug` — Project case study by slug.
- `GET /api/public/skills` — Published skills categorized with learning statuses.
- `GET /api/public/certificates` — Verified credentials list.
- `GET /api/resume/download` — Direct streamed PDF download with attachment disposition.
- `GET /api/visitors` — Current live visitor count.
- `POST /api/visitors` — Increment session visitor count.
- `GET /api/visitors/live-query` — Sealed query token for Neon Realtime subscriptions.
- `GET /api/visitors/stream` — SSE live visitor stream.
- `GET /api/github` — Cached GitHub profile and activity metrics.
- `POST /api/contact` — Contact form dispatch via Resend.

### Owner CMS Endpoints (Authenticated)
- `POST /api/auth/login` — Owner authentication.
- `POST /api/auth/logout` — Invalidate owner session.
- `GET /api/auth/status` — Current session and bootstrap verification.
- `GET /api/admin/overview` — Dashboard summary metrics and recent activity logs.
- `GET / PUT /api/admin/profile` — Read/update personal biography and resume link.
- `GET / POST / PUT / DELETE /api/admin/skills` — Skills CRUD operations.
- `GET / POST / PUT / DELETE /api/admin/projects` — Projects CRUD operations.
- `GET / POST / PUT / DELETE /api/admin/certificates` — Certificates CRUD operations.
- `POST /api/admin/upload` — Direct Cloudinary asset upload with metadata persistence.

---

## 👤 Author

**Aditya Raj Shah**
- **Website**: [adityarajshah.com.np](https://adityarajshah.com.np)
- **GitHub**: [@adityashah01](https://github.com/adityashah01)
- **LinkedIn**: [Aditya Raj Shah](https://www.linkedin.com/in/aditya-raj-shah-11a8a4440/)
- **Email**: [adityaraj.shh@gmail.com](mailto:adityaraj.shh@gmail.com)

---

## 📄 License
This project is open-source and available under the [MIT License](LICENSE).
