import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/ThemeContext';
import { PortfolioDataProvider, usePortfolioData } from './context/PortfolioDataContext';
import { Layout } from './components/layout/Layout';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { SkillsPage } from './pages/SkillsPage';
import { CertificatesPage } from './pages/CertificatesPage';
import { ExperiencePage } from './pages/ExperiencePage';
import { TerminalPage } from './pages/TerminalPage';
import { ContactPage } from './pages/ContactPage';
import { ResumePage } from './pages/ResumePage';
import { EducationPage } from './pages/EducationPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';

import { RouteMeta } from './components/common/RouteMeta';

function NotFoundPage() {
  const { profile } = usePortfolioData();

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-24 text-center space-y-4">
      <p className="font-mono text-xs text-[#477D23] dark:text-[#00FF41]">404</p>
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#111612] dark:text-[#E5E7EB]">
        Route Not Found
      </h1>
      <p className="text-sm text-[#525C52] dark:text-[#9CA3AF]">
        The requested route does not exist inside {profile?.brand || '</Aditya>'}.
      </p>
      <Link
        to="/"
        className="inline-flex items-center px-5 py-2.5 rounded-xl text-sm font-mono font-semibold bg-[#477D23] dark:bg-[#00FF41] text-white dark:text-[#050907]"
      >
        Return Home
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <RouteMeta />
      <AppProvider>
        <PortfolioDataProvider>
          <Layout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/mini-projects" element={<ProjectsPage isMiniProjectsView />} />
              <Route path="/projects/:slug" element={<ProjectDetailPage />} />
              <Route path="/skills" element={<SkillsPage />} />
              <Route path="/education" element={<EducationPage />} />
              <Route path="/certificates" element={<CertificatesPage />} />
              <Route path="/experience" element={<ExperiencePage />} />
              <Route path="/terminal" element={<TerminalPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/resume" element={<ResumePage />} />
              <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Layout>
        </PortfolioDataProvider>
      </AppProvider>
    </BrowserRouter>
  );
}

