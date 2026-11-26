import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BadgeDollarSign, Bell, BookOpen, ChevronDown, ChevronRight, ClipboardCheck,
  Download, Eye, FileStack, FileText, FlaskConical, Globe2, GraduationCap,
  Heart, Layers3, LayoutDashboard, LogOut, Megaphone, Menu, MessageSquare,
  PieChart, PlayCircle, Presentation, School, Settings, ShieldCheck, Tags,
  UserRound, Wrench, X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { resourceAdminConfigs } from './config';
import { adminPageTitles, premiumAdminLogout, premiumAdminNav } from './adminPages';
import { RequireAdmin } from './AdminGuards';

const iconMap = {
  LayoutDashboard, BookOpen, FileText, FileStack, Megaphone, Wrench,
  FlaskConical, GraduationCap, School, Presentation, ClipboardCheck, Layers3,
  MessageSquare, Heart, Download, PlayCircle, Eye, Tags, Settings, Globe2,
  BadgeDollarSign, PieChart, UserRound, LogOut
};

function NavIcon({ name, size = 18 }) {
  const Icon = iconMap[name] || BookOpen;
  return <Icon size={size} />;
}

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    setDrawerOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const closeProfile = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', closeProfile);
    return () => document.removeEventListener('mousedown', closeProfile);
  }, []);

  const pageInfo = useMemo(() => {
    if (adminPageTitles[location.pathname]) return adminPageTitles[location.pathname];
    const match = location.pathname.match(/^\/admin\/content\/([^/]+)$/);
    if (match) {
      const config = resourceAdminConfigs[match[1]];
      if (config) return [config.title, `Create, edit, publish and remove ${config.title.toLowerCase()}.`];
    }
    return ['Administrator', 'Manage NesaHub content.'];
  }, [location.pathname]);

  const handleLogout = async () => {
    setProfileOpen(false);
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const handleCollapse = () => {
    if (window.matchMedia('(max-width: 1100px)').matches) setDrawerOpen(true);
    else setCollapsed((value) => !value);
  };

  const displayName = admin?.name || 'Nayishimante Samuel';

  return (
    <RequireAdmin>
      <div className={`premium-admin-shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
        <aside className={`premium-sidebar ${drawerOpen ? 'drawer-open' : ''}`} aria-label="Administrator sidebar">
          <div className="premium-sidebar-brand">
            <span className="premium-brand-mark">
              <BookOpen size={21} />
              <GraduationCap size={15} className="premium-brand-cap" />
            </span>
            <div className="premium-brand-copy">
              <strong>NESAHUB</strong>
              <small>Admin Panel</small>
            </div>
            <button type="button" className="premium-sidebar-close" onClick={() => setDrawerOpen(false)} aria-label="Close navigation"><X size={19} /></button>
          </div>

          <div className="premium-sidebar-status">
            <span className="premium-status-dot" />
            <span>Library online</span>
            <small>Secure admin</small>
          </div>

          <nav className="premium-sidebar-nav" aria-label="Administrator navigation">
            {premiumAdminNav.map((section) => (
              <div className="premium-nav-section" key={section.label}>
                <span className="premium-nav-label">{section.label}</span>
                {section.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    title={item.label}
                    className={({ isActive }) => `premium-nav-item ${isActive ? 'active' : ''}`}
                  >
                    <NavIcon name={item.icon} />
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </div>
            ))}
          </nav>

          <div className="premium-sidebar-footer">
            <button type="button" className="premium-nav-item premium-logout" onClick={handleLogout} title={premiumAdminLogout.label}>
              <NavIcon name={premiumAdminLogout.icon} />
              <span>{premiumAdminLogout.label}</span>
            </button>
            <Link to="/" target="_blank" rel="noreferrer" className="premium-public-link">
              <Globe2 size={15} />
              <span>View public site</span>
            </Link>
          </div>
        </aside>

        {drawerOpen && (
          <button type="button" className="premium-drawer-overlay" onClick={() => setDrawerOpen(false)} aria-label="Close navigation" />
        )}

        <div className="premium-admin-main">
          <header className="premium-topbar">
            <div className="premium-topbar-left">
              <button type="button" className="premium-collapse-btn" onClick={handleCollapse} aria-label="Toggle sidebar">
                {collapsed ? <ChevronRight size={19} /> : <Menu size={19} />}
              </button>
              <div className="premium-breadcrumb" aria-label="Breadcrumb">
                <Link to="/admin">Dashboard</Link>
                {location.pathname !== '/admin' && (
                  <>
                    <ChevronRight size={13} />
                    <span>{pageInfo[0]}</span>
                  </>
                )}
              </div>
            </div>

            <div className="premium-topbar-right">
              <button type="button" className="premium-icon-btn" aria-label="Notifications">
                <Bell size={18} />
                <i />
              </button>
              <div className="premium-profile-wrap" ref={profileRef}>
                <button type="button" className="premium-profile-trigger" onClick={() => setProfileOpen((value) => !value)}>
                  <span className="premium-avatar">NS</span>
                  <span className="premium-profile-copy">
                    <strong>{displayName}</strong>
                    <small>Administrator</small>
                  </span>
                  <ChevronDown size={15} className={profileOpen ? 'rotated' : ''} />
                </button>
                {profileOpen && (
                  <div className="premium-profile-menu">
                    <Link to="/admin/manage/profile"><UserRound size={15} /> Admin profile</Link>
                    <Link to="/admin/change-password"><ShieldCheck size={15} /> Change password</Link>
                    <Link to="/admin/manage/website-settings"><Settings size={15} /> Website settings</Link>
                    <button type="button" onClick={handleLogout}><LogOut size={15} /> Sign out</button>
                  </div>
                )}
              </div>
            </div>
          </header>

          <main className="premium-admin-content">
            <Outlet />
          </main>
        </div>
      </div>
    </RequireAdmin>
  );
}
