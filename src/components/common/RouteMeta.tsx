import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

interface RouteMetaEntry {
  title: string;
  description: string;
  noindex?: boolean;
}

const ROUTE_META: Record<string, RouteMetaEntry> = {
  '/': {
    title: 'Aditya Raj Shah | Full-Stack Developer & DevOps Learner',
    description:
      'Portfolio of Aditya Raj Shah — BE Computer Engineering student at NCIT building full-stack web applications, PostgreSQL-backed systems, and DevOps infrastructure.',
  },
  '/about': {
    title: 'About | Aditya Raj Shah',
    description: 'Background, engineering philosophy, and learning goals of Aditya Raj Shah.',
  },
  '/projects': {
    title: 'Projects | Aditya Raj Shah',
    description: 'Interactive 3D showcase and engineering case studies by Aditya Raj Shah.',
  },
  '/mini-projects': {
    title: 'Mini Lab | Aditya Raj Shah',
    description: 'Focused software experiments, utilities, and systems builds by Aditya Raj Shah.',
  },
  '/skills': {
    title: 'Skills & Tech Stack | Aditya Raj Shah',
    description: 'Categorized full-stack, database, and DevOps engineering stack.',
  },
  '/education': {
    title: 'Education | Aditya Raj Shah',
    description: 'Academic foundation in BE Computer Engineering at NCIT.',
  },
  '/experience': {
    title: 'Experience | Aditya Raj Shah',
    description: 'Hands-on engineering roles, hackathons, and collaborative initiatives.',
  },
  '/certificates': {
    title: 'Certificates | Aditya Raj Shah',
    description: 'Verified certifications and credentials with inspector view.',
  },
  '/resume': {
    title: 'Resume | Aditya Raj Shah',
    description: 'Printable and downloadable Curriculum Vitae for Aditya Raj Shah.',
  },
  '/terminal': {
    title: 'CLI Console | Aditya Raj Shah',
    description: 'Interactive developer command terminal for exploring Aditya Raj Shah portfolio.',
  },
  '/contact': {
    title: 'Contact | Aditya Raj Shah',
    description: 'Reach out to Aditya Raj Shah for internships, collaboration, or engineering inquiries.',
  },
};

function upsertMetaTag(name: string, content: string, attr: 'name' | 'property' = 'name') {
  let tag = document.querySelector<HTMLMetaElement>(`meta[${attr}="${name}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, name);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertCanonicalLink(href: string) {
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function RouteMeta() {
  const { pathname } = useLocation();

  useEffect(() => {
    const isAdmin = pathname.startsWith('/admin');
    const isProjectDetail = pathname.startsWith('/projects/') && pathname !== '/projects/';
    const canonicalUrl = `${window.location.origin}${pathname}`;

    const meta: RouteMetaEntry = isAdmin
      ? {
          title: 'Owner CMS | Aditya Raj Shah',
          description: 'Private content management console.',
          noindex: true,
        }
      : isProjectDetail
        ? {
            title: 'Project Case Study | Aditya Raj Shah',
            description:
              'Architecture, challenges, and system details for a featured engineering project.',
          }
        : ROUTE_META[pathname] || {
            title: 'Aditya Raj Shah | Portfolio',
            description:
              'Portfolio of Aditya Raj Shah — Full-Stack Developer, DevOps Learner & BE Computer Engineering student.',
          };

    document.title = meta.title;
    upsertCanonicalLink(canonicalUrl);
    upsertMetaTag('description', meta.description, 'name');
    upsertMetaTag('og:title', meta.title, 'property');
    upsertMetaTag('og:description', meta.description, 'property');
    upsertMetaTag('og:url', canonicalUrl, 'property');
    upsertMetaTag('og:site_name', '</Aditya>', 'property');
    upsertMetaTag('twitter:title', meta.title, 'name');
    upsertMetaTag('twitter:description', meta.description, 'name');
    upsertMetaTag('robots', meta.noindex ? 'noindex, nofollow' : 'index, follow', 'name');
  }, [pathname]);

  useEffect(() => {
    const scriptId = 'aditya-portfolio-jsonld';
    if (document.getElementById(scriptId)) return;

    const script = document.createElement('script');
    script.id = scriptId;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: 'Aditya Raj Shah',
      alternateName: '</Aditya>',
      url: window.location.origin,
      jobTitle: 'Full-Stack Developer & DevOps Learner',
      alumniOf: {
        '@type': 'CollegeOrUniversity',
        name: 'Nepal College of Information Technology (NCIT)',
      },
      sameAs: ['https://github.com/adityashah01'],
    });
    document.head.appendChild(script);
  }, []);

  return null;
}
