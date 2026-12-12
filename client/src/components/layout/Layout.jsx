import { useEffect, useRef, useState } from 'react';
import { Bell, Briefcase, CalendarDays, ChartNoAxesCombined, ChevronDown, LayoutDashboard, LogOut, Menu, Settings, X } from 'lucide-react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../common/ToastNotification.jsx';
import { errorMessage } from '../../services/api.js';
import { initials } from '../../utils/data.js';

const links = [
  ['/dashboard', 'Dashboard', LayoutDashboard], ['/applications', 'My Applications', Briefcase],
  ['/interviews', 'Interviews', CalendarDays], ['/analytics', 'Analytics', ChartNoAxesCombined],
  ['/settings', 'Settings', Settings]
];

export function Wordmark() {
  return <span className="wordmark"><span className="brand-icon"><Briefcase size={20} /></span>ApplyTrack</span>;
}

export function Sidebar({ logout, busy, close, id }) {
  return <aside className="sidebar" id={id}>
    <div className="sidebar-brand"><Link to="/dashboard" onClick={close}><Wordmark /></Link>
      {close && <button className="icon-button" aria-label="Close navigation" onClick={close}><X size={20} /></button>}
    </div>
    <nav aria-label="Main navigation">
      {links.map(([to, label, Icon]) => <NavLink to={to} key={to} onClick={close}><Icon size={18} />{label}</NavLink>)}
    </nav>
    <button className="sidebar-logout" onClick={logout} disabled={busy}><LogOut size={18} />{busy ? 'Signing out…' : 'Logout'}</button>
  </aside>;
}

export function Navbar({ title, user, open, logout, busy }) {
  const profile = useRef(null);
  return <header className="navbar">
    <div className="row"><button className="icon-button menu-toggle" aria-label="Open navigation" onClick={open}><Menu size={22} /></button><span>{title}</span></div>
    <div className="row">
      <span className="notification-icon" title="Notifications" role="img" aria-label="Notifications placeholder"><Bell size={19} /></span>
      <details className="profile-menu" ref={profile} onKeyDown={event => {
        if (event.key === 'Escape') {
          profile.current.open = false;
          profile.current.querySelector('summary').focus();
        }
      }}>
        <summary aria-label="Profile menu"><span className="avatar">{initials(user.name)}</span><ChevronDown size={15} /></summary>
        <div className="profile-panel"><strong>{user.name}</strong><Link to="/settings" onClick={() => { profile.current.open = false; }}>View profile</Link>
          <button disabled={busy} onClick={logout}>Logout</button>
        </div>
      </details>
    </div>
  </header>;
}

export default function Layout() {
  const { user, logout } = useAuth();
  const notify = useToast();
  const location = useLocation();
  const drawer = useRef(null);
  const [busy, setBusy] = useState(false);
  const title = links.find(([path]) => location.pathname.startsWith(path))?.[1] || 'ApplyTrack';
  useEffect(() => { drawer.current?.close(); }, [location.pathname]);
  async function signOut() {
    setBusy(true);
    try {
      await logout();
      notify('Signed out');
    } catch (error) {
      notify(errorMessage(error), 'error');
    } finally {
      setBusy(false);
    }
  }

  return <div className="app-layout">
    <a href="#main-content" className="skip-link">Skip to content</a>
    <div className="desktop-sidebar"><Sidebar logout={signOut} busy={busy} /></div>
    <dialog className="nav-drawer" ref={drawer} aria-label="Navigation">
      <Sidebar logout={signOut} busy={busy} close={() => drawer.current.close()} />
    </dialog>
    <div className="workspace">
      <Navbar title={title} user={user} open={() => drawer.current.showModal()} logout={signOut} busy={busy} />
      <main id="main-content" tabIndex={-1}><Outlet /></main>
    </div>
  </div>;
}
