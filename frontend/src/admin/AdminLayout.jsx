import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3, BookMarked, BookOpen, ClipboardCheck, ExternalLink, FileStack,
  FileText, Flag, GraduationCap, Images, Landmark, Layers3, LayoutDashboard,
  ListChecks, LogOut, Mail, Megaphone, Menu, MessageSquare, School, Settings,
  Sparkles, Tags, Users, Wrench, X, ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';
import { adminNav, resourceAdminConfigs } from './config';
import { RequireAdmin } from './AdminGuards';

const iconMap = {
  LayoutDashboard, BookOpen, FileText, FileStack, ClipboardCheck, Presentation: ClipboardCheck,
  Megaphone, Sparkles, Wrench, ListChecks, Layers3, Landmark, GraduationCap, School,
  Users, BookMarked, Tags, Images, MessageSquare, Flag, Mail, Settings, BarChart3
};

const pageTitles = {
  '/admin': ['Dashboard overview', 'A clear view of the library and its activity.'],
  '/admin/comments': ['Comment moderation', 'Review, approve, hide or delete public comments.'],
  '/admin/comment-reports': ['Reported comments', 'Review reports submitted by library visitors.'],
  '/admin/messages': ['Contact messages', 'Read and manage messages from the public contact form.'],
  '/admin/settings': ['Website settings', 'Manage site identity, contact information, SEO and public content.'],
  '/admin/reports': ['Reports & analytics', 'Download statistics, popular resources and CSV exports.']
};

function AdminNavIcon({ name }) {
  const Icon = iconMap[name] || BookOpen;
  return <Icon size={17} />;
}

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  const pageInfo = useMemo(() => {
    if (pageTitles[location.pathname]) return pageTitles[location.pathname];
    const match = location.pathname.match(/^\/admin\/content\/([^/]+)$/);
    if (match) {
      const config = resourceAdminConfigs[match[1]];
      if (config) return [config.title, `Create, edit, publish and remove ${config.title.toLowerCase()}.`];
    }
    return ['Administrator', 'Manage SAMUEL EDUCATION HUB content.'];
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <RequireAdmin>
      <div className="admin-shell">
        <aside className={`admin-sidebar ${open ? 'open' : ''}`}>
          <div className="admin-sidebar-brand">
            <Logo light compact />
            <button type="button" className="admin-sidebar-close" onClick={() => setOpen(false)} aria-label="Close dashboard menu"><X size={20} /></button>
          </div>
          <div className="admin-sidebar-role">
            <span><ShieldCheck size={14} /> Secure administrator</span>
            <small>Nayishimante Samuel</small>
          </div>
          <nav className="admin-nav" aria-label="Administrator navigation">
            {adminNav.map((group, index) => (
              group.to ? (
                <NavLink
                  key={group.to}
                  to={group.to}
                  end={group.end}
                  className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
                >
                  <AdminNavIcon name={group.icon} /> {group.label}
                </NavLink>
              ) : (
                <div className="admin-nav-group" key={group.label || index}>
                  <span className="admin-nav-heading">{group.label}</span>
                  {group.items.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
                    >
                      <AdminNavIcon name={item.icon} /> {item.label}
                    </NavLink>
                  ))}
                </div>
              )
            ))}
          </nav>
          <div className="admin-sidebar-footer">
            <Link to="/" target="_blank" rel="noreferrer" className="admin-public-link">
              <ExternalLink size={15} /> View public website
            </Link>
            <div className="admin-account">
              <span className="admin-avatar">{(admin?.name || 'A').slice(0, 1)}</span>
              <div><strong>{admin?.name || 'Administrator'}</strong><small>{admin?.email}</small></div>
              <button type="button" onClick={handleLogout} title="Sign out" aria-label="Sign out"><LogOut size={16} /></button>
            </div>
          </div>
        </aside>

        {open && <button type="button" className="admin-overlay" onClick={() => setOpen(false)} aria-label="Close dashboard menu" />}

        <div className="admin-main">
          <header className="admin-topbar">
            <button type="button" className="admin-menu-btn" onClick={() => setOpen(true)} aria-label="Open dashboard menu"><Menu size={21} /></button>
            <div>
              <h1>{pageInfo[0]}</h1>
              <p>{pageInfo[1]}</p>
            </div>
            <div className="admin-topbar-actions">
              <span className="admin-live"><i /> Library online</span>
              <Link to="/" target="_blank" className="admin-topbar-link"><ExternalLink size={14} /> Public site</Link>
            </div>
          </header>
          <main className="admin-content">
            <Outlet />
          </main>
        </div>
      </div>
    </RequireAdmin>
  );
}
