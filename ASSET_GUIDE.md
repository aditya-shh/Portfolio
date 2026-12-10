# Asset & Content Configuration Guide — </Aditya>

All personal details, links, projects, skills, certificates, education, and experience records are cleanly separated from UI components so you can update them without modifying layout code.

## 1. Personal Information & Links
Edit `src/config/site.ts`:
- `brand` (`</Aditya>`), `signature` (`</AS>`), `name`, `title`, `learningFocus`, `subtitle`
- `location`, `email`, `website`, `githubUsername`, `githubUrl`, `linkedinUrl`
- `heroIntro`, `intro`, `philosophy`, `interests`, `learningGoals`

## 2. Adding Your Real Photograph & Existing Resume PDF
To preserve accuracy, no fake portrait or invented resume PDF was generated.

1. Place your real professional photograph at:
   `public/images/profile/aditya.jpg`
2. Place your existing PDF resume at:
   `public/resume/aditya-raj-shah-resume.pdf`
3. Open `src/config/site.ts` and update:
   ```ts
   assets: {
     hasCustomPhoto: true,
     photoUrl: '/images/profile/aditya.jpg',
     hasCustomResumePdf: true,
     resumePdfUrl: '/resume/aditya-raj-shah-resume.pdf',
   }
   ```
   You can also test a local portrait image right in the browser using the **Preview Local Photo** button on the hero card before placing the file in `public/images/profile/`.

## 3. Adding Verified Certificates to the Certificate Wall
No fabricated certificates are included by default.
1. Place certificate image files (`.png`, `.jpg`, `.webp`) or PDFs (`.pdf`) inside:
   `public/images/certificates/`
2. Register each certificate in `src/data/certificates.ts`:
   ```ts
   {
     id: 'cert-1',
     title: 'Certificate Title',
     issuer: 'Issuing Organization',
     issueDate: '2025',
     assetUrl: '/images/certificates/my-certificate.png',
     assetType: 'image', // or 'pdf'
     verificationUrl: 'https://...', // optional
   }
   ```
   You can also preview any local certificate image/PDF directly on `/certificates` using the **Preview Local Certificate** button.

## 4. Projects, Skills & Education Data
- **Projects**: Add or edit entries in `src/data/projects.ts` (`liveUrl`, `githubUrl`, `screenshotUrl`, `architecture`, `planet`). Set `screenshotUrl` to `/images/projects/<name>.png` after placing real screenshots in `public/images/projects/`.
- **Skills**: Update `src/data/skills.ts` (`category: 'Frontend' | 'Backend' | 'Database' | 'DevOps & Tools'`, `status: 'comfortable' | 'learning' | 'exploring'`).
- **Education & Experience**: Update `src/data/education.ts` and `src/data/experience.ts`.

## 5. Cinematic Hacker Intro & Rigged GLB Character
The 3D intro (`src/components/three/IntroScene3D.tsx`) uses an articulated placeholder rig (`src/components/three/hackerCharacterRig.ts`) with real `Idle`, `Walk`, `Reach`, `Grab`, `Pull`, `Release`, and `StepAside` `THREE.AnimationClip`s so it renders cleanly with zero missing assets.

To replace the placeholder with your own Blender/Mixamo rigged GLB character:
1. Export your character as `.glb` with named animation clips (`Idle`, `Walk`, `Reach`, `Grab`, `Pull`, `Release`, `StepAside`) and place it at:
   `public/models/hacker-character.glb`
2. Open `src/config/intro.ts`, set `character.hasCustomGlb: true`, verify `rightHandBoneName` (e.g. `RightHand` or `mixamorigRightHand`), and adjust `timeline` durations or `card` typography as needed.
