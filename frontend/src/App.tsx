import { Suspense, lazy, useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { CourierHome, CourierServices, CourierAbout, CourierContact, CourierPolicy } from './pages/CourierSite';
// MODULE_IMPORTS_START
// MODULE_IMPORTS_END

const ServiceDetail = lazy(() => import('./pages/ServiceDetail'));
const Portfolio = lazy(() => import('./pages/Portfolio'));
const PortfolioDetail = lazy(() => import('./pages/PortfolioDetail'));
const Blog = lazy(() => import('./pages/Blog'));
const BlogArticle = lazy(() => import('./pages/BlogArticle'));
const AuthCallback = lazy(() => import('./pages/AuthCallback'));
const AuthError = lazy(() => import('./pages/AuthError'));
const NotFound = lazy(() => import('./pages/NotFound'));
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'));
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const ServicesList = lazy(() => import('./pages/admin/services/ServicesList'));
const ServiceForm = lazy(() => import('./pages/admin/services/ServiceForm'));
const PortfolioList = lazy(() => import('./pages/admin/portfolio/PortfolioList'));
const PortfolioForm = lazy(() => import('./pages/admin/portfolio/PortfolioForm'));
const BlogList = lazy(() => import('./pages/admin/blog/BlogList'));
const BlogForm = lazy(() => import('./pages/admin/blog/BlogForm'));
const AdminBlogComments = lazy(() => import('./pages/admin/BlogComments'));
const ContactMessages = lazy(() => import('./pages/admin/ContactMessages'));
const SiteSettings = lazy(() => import('./pages/admin/SiteSettings'));
const WebsiteContent = lazy(() => import('./pages/admin/WebsiteContent'));
const AutoBlogSettings = lazy(() => import('./pages/admin/AutoBlogSettings'));
const SitemapManager = lazy(() => import('./pages/admin/SitemapManager'));
const HeroSlidesManager = lazy(() => import('./pages/admin/HeroSlidesManager'));
const AboutUsManager = lazy(() => import('./pages/admin/AboutUsManager'));
const MediaLibrary = lazy(() => import('./pages/admin/MediaLibrary'));
const LeadsManager = lazy(() => import('./pages/admin/LeadsManager'));
const FloatingChat = lazy(() => import('@/components/FloatingChat'));
const AnalyticsTracker = lazy(() => import('@/components/AnalyticsTracker'));

const queryClient = new QueryClient();

const DeferredFloatingChat = () => {
  const [showChat, setShowChat] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowChat(true), 2000);
    return () => window.clearTimeout(timer);
  }, []);

  if (!showChat) {
    return null;
  }

  return (
    <Suspense fallback={null}>
      <FloatingChat />
    </Suspense>
  );
};

const Layout = () => {
  const location = useLocation();
  const showChat = /^\/(?:blog|portfolio)(?:\/|$)|^\/services\/[^/]+/.test(location.pathname);

  useEffect(() => {
    if (location.hash) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
  }, [location.pathname, location.hash]);

  return (
    <>
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<CourierHome />} />
          <Route path="/services" element={<CourierServices />} />
          <Route path="/services.aspx" element={<CourierServices />} />
          <Route path="/services/:slug" element={<ServiceDetail />} />
          <Route path="/portfolio" element={<Portfolio />} />
          <Route path="/portfolio/:slug" element={<PortfolioDetail />} />
          <Route path="/about" element={<CourierAbout />} />
          <Route path="/about.aspx" element={<CourierAbout />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogArticle />} />
          <Route path="/contact" element={<CourierContact />} />
          <Route path="/contacts" element={<CourierContact />} />
          <Route path="/contacts.aspx" element={<CourierContact />} />
          <Route path="/terms-condition.aspx" element={<CourierPolicy policy="terms-condition" />} />
          <Route path="/privacy-policy.aspx" element={<CourierPolicy policy="privacy-policy" />} />
          <Route path="/data-protection.aspx" element={<CourierPolicy policy="data-protection" />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route path="/auth/error" element={<AuthError />} />
          {/* Admin Routes */}
          <Route path="/admin" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="content" element={<WebsiteContent />} />
            <Route path="about" element={<AboutUsManager />} />
            <Route path="slider" element={<HeroSlidesManager />} />
            <Route path="services" element={<ServicesList />} />
            <Route path="services/new" element={<ServiceForm />} />
            <Route path="services/:id/edit" element={<ServiceForm />} />
            <Route path="portfolio" element={<PortfolioList />} />
            <Route path="portfolio/new" element={<PortfolioForm />} />
            <Route path="portfolio/:id/edit" element={<PortfolioForm />} />
            <Route path="blog" element={<BlogList />} />
            <Route path="blog/new" element={<BlogForm />} />
            <Route path="blog/:id/edit" element={<BlogForm />} />
            <Route path="auto-blog" element={<AutoBlogSettings />} />
            <Route path="comments" element={<AdminBlogComments />} />
            <Route path="media" element={<MediaLibrary />} />
            <Route path="messages" element={<ContactMessages />} />
            <Route path="leads" element={<LeadsManager />} />
            <Route path="sitemap" element={<SitemapManager />} />
            <Route path="settings" element={<SiteSettings />} />
          </Route>
          {/* MODULE_ROUTES_START */}
          {/* MODULE_ROUTES_END */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      {showChat && <DeferredFloatingChat />}
    </>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    {/* MODULE_PROVIDERS_START */}
    {/* MODULE_PROVIDERS_END */}
    <TooltipProvider>
      <Toaster />
      <BrowserRouter>
        <Suspense fallback={null}>
          <AnalyticsTracker />
        </Suspense>
        <Layout />
      </BrowserRouter>
    </TooltipProvider>
    {/* MODULE_PROVIDERS_CLOSE */}
  </QueryClientProvider>
);

export default App;
