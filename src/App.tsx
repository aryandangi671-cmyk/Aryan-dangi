import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ToastContainer } from './components/ToastContainer';
import { VisitorAuthModal } from './components/VisitorAuthModal';
import { ProjectInquiryModal } from './components/ProjectInquiryModal';
import { HomePage } from './pages/HomePage';
import { AboutPage, JourneyPage, SkillsPage } from './pages/AboutPages';
import { CaseStudiesPage, ProjectDetailsPage, ProjectsPage } from './pages/ProjectsPages';
import { CreativePage, ServicesPage, StudioPage } from './pages/ServicesStudioPages';
import {
  ContactPage,
  InsightArticlePage,
  InsightsPage,
  PrivacyPolicyPage,
  TermsPage,
} from './pages/InsightsContactLegalPages';
import { OwnerVaultPage } from './pages/owner/OwnerVaultPage';

const AppRouter: React.FC = () => {
  const { currentPath } = useApp();

  // Private Owner Dashboard — completely isolated from public layout and navigation
  if (currentPath === '/owner-vault' || currentPath.startsWith('/owner-vault/')) {
    return (
      <>
        <OwnerVaultPage />
        <ToastContainer />
      </>
    );
  }

  const renderPage = () => {
    if (currentPath === '/' || currentPath === '') return <HomePage />;
    if (currentPath === '/about') return <AboutPage />;
    if (currentPath === '/journey') return <JourneyPage />;
    if (currentPath === '/skills') return <SkillsPage />;
    if (currentPath === '/projects') return <ProjectsPage />;
    if (currentPath.startsWith('/projects/')) {
      const slug = currentPath.slice('/projects/'.length).replace(/\/+$/, '');
      return <ProjectDetailsPage slug={slug} />;
    }
    if (currentPath === '/services') return <ServicesPage />;
    if (currentPath === '/studio') return <StudioPage />;
    if (currentPath === '/creative') return <CreativePage />;
    if (currentPath === '/case-studies') return <CaseStudiesPage />;
    if (currentPath === '/insights') return <InsightsPage />;
    if (currentPath.startsWith('/insights/')) {
      const slug = currentPath.slice('/insights/'.length).replace(/\/+$/, '');
      return <InsightArticlePage slug={slug} />;
    }
    if (currentPath === '/contact') return <ContactPage />;
    if (currentPath === '/privacy-policy') return <PrivacyPolicyPage />;
    if (currentPath === '/terms-and-conditions') return <TermsPage />;
    return <HomePage />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F4] dark:bg-[#070709] text-[#111114] dark:text-[#F4F3EF]">
      <Header />
      <main className="flex-1">{renderPage()}</main>
      <Footer />
      <VisitorAuthModal />
      <ProjectInquiryModal />
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
