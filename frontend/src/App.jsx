import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import Home from './pages/Home';
import Library from './pages/Library';
import SearchPage from './pages/SearchPage';
import ResourceDetail from './pages/ResourceDetail';
import { AnnouncementsPage, AnnouncementDetail } from './pages/Announcements';
import Services from './pages/Services';
import About from './pages/About';
import Contact from './pages/Contact';
import StaticPage from './pages/StaticPage';
import NotFound from './pages/NotFound';
import AdminLogin from './admin/AdminLogin';
import AdminChangePassword from './admin/AdminChangePassword';
import AdminLayout from './admin/AdminLayout';
import Dashboard from './admin/Dashboard';
import AdminShowcase from './admin/AdminShowcase';
import AdminResources from './admin/AdminResources';
import AdminComments from './admin/AdminComments';
import AdminCommentReports from './admin/AdminCommentReports';
import AdminMessages from './admin/AdminMessages';
import AdminSettings from './admin/AdminSettings';
import AdminReports from './admin/AdminReports';
import { RequireAdmin } from './admin/AdminGuards';
import api from './services/api';
import { getSessionId } from './utils/visitor';

function AnalyticsTracker() {
  const location = useLocation();

  useEffect(() => {
    if (location.pathname.startsWith('/admin')) return undefined;
    const timer = window.setTimeout(() => {
      api.post('/public/visits', {
        pagePath: location.pathname,
        sessionId: getSessionId(),
        referrer: document.referrer || ''
      }).catch(() => {});
    }, 500);
    return () => window.clearTimeout(timer);
  }, [location.pathname]);

  return null;
}

export default function App() {
  return (
    <>
      <AnalyticsTracker />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="books" element={<Library />} />
          <Route path="notes" element={<Library />} />
          <Route path="tvet-notes" element={<Library />} />
          <Route path="science-notes" element={<Library />} />
          <Route path="primary-notes" element={<Library />} />
          <Route path="secondary-notes" element={<Library />} />
          <Route path="ttc-resources" element={<Library />} />
          <Route path="past-papers" element={<Library />} />
          <Route path="assessments" element={<Library />} />
          <Route path="teaching-resources" element={<Library />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="resource/:type/:id" element={<ResourceDetail />} />
          <Route path="announcements" element={<AnnouncementsPage />} />
          <Route path="announcements/:id" element={<AnnouncementDetail />} />
          <Route path="services" element={<Services />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="privacy" element={<StaticPage type="privacy" />} />
          <Route path="terms" element={<StaticPage type="terms" />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/change-password" element={<RequireAdmin allowPasswordChange><AdminChangePassword /></RequireAdmin>} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />

          <Route path="manage/books" element={<AdminShowcase page="books" />} />
          <Route path="manage/notes" element={<AdminShowcase page="notes" />} />
          <Route path="manage/past-papers" element={<AdminShowcase page="papers" />} />
          <Route path="manage/announcements" element={<AdminShowcase page="announcements" />} />
          <Route path="manage/tvet" element={<AdminShowcase page="tvet" />} />
          <Route path="manage/science" element={<AdminShowcase page="science" />} />
          <Route path="manage/primary" element={<AdminShowcase page="primary" />} />
          <Route path="manage/secondary" element={<AdminShowcase page="secondary" />} />
          <Route path="manage/ttc" element={<AdminShowcase page="ttc" />} />
          <Route path="manage/assessments" element={<AdminShowcase page="assessments" />} />
          <Route path="manage/teaching-resources" element={<AdminShowcase page="teaching-resources" />} />
          <Route path="manage/comments" element={<AdminShowcase page="comments" />} />
          <Route path="manage/likes-analytics" element={<AdminShowcase page="likes-analytics" />} />
          <Route path="manage/download-analytics" element={<AdminShowcase page="download-analytics" />} />
          <Route path="manage/watch-time-analytics" element={<AdminShowcase page="watch-time-analytics" />} />
          <Route path="manage/visitor-analytics" element={<AdminShowcase page="visitor-analytics" />} />
          <Route path="manage/categories" element={<AdminShowcase page="categories" />} />
          <Route path="manage/website-settings" element={<AdminShowcase page="website-settings" />} />
          <Route path="manage/profile" element={<AdminShowcase page="profile" />} />

          <Route path="advertising" element={<AdminShowcase page="advertising" />} />
          <Route path="advertising/adsense" element={<AdminShowcase page="adsense" />} />
          <Route path="advertising/placements" element={<AdminShowcase page="placements" />} />
          <Route path="advertising/direct" element={<AdminShowcase page="direct" />} />
          <Route path="advertising/sponsored" element={<AdminShowcase page="sponsored" />} />
          <Route path="advertising/sponsorships" element={<AdminShowcase page="sponsorships" />} />
          <Route path="advertising/revenue" element={<AdminShowcase page="revenue" />} />
          <Route path="advertising/settings" element={<AdminShowcase page="ad-settings" />} />

          <Route path="content/:resourceType" element={<AdminResources />} />
          <Route path="comments" element={<AdminComments />} />
          <Route path="comment-reports" element={<AdminCommentReports />} />
          <Route path="messages" element={<AdminMessages />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="reports" element={<AdminReports />} />
        </Route>
      </Routes>
    </>
  );
}
