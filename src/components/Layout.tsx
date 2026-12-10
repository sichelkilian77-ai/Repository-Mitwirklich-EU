import type * as React from "react";
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { HeartHandshake, Menu, Plus, Search, UserRound, X, LogOut, LayoutDashboard, ChevronDown } from "lucide-react";
import { usePlatform } from "../context/PlatformContext";
import { useToast } from "./Toast";

export function Header() {
  const { profile, signOut } = usePlatform();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  const logout = async () => {
    try { await signOut(); toast("Du wurdest abgemeldet."); navigate("/"); }
    catch (error) { toast(error instanceof Error ? error.message : "Abmelden fehlgeschlagen.", "error"); }
  };

  return <header className="site-header">
    <div className="container header-inner">
      <Link to="/" className="brand" onClick={() => setMobileOpen(false)}>
        <span className="brand-mark"><HeartHandshake size={23} strokeWidth={2.2} /></span>
        <span className="brand-name">mitwirklich<span>zeigen</span></span>
      </Link>
      <nav className={\`desktop-nav \${mobileOpen ? "nav-open" : ""}\`}>
        <NavLink to="/angebote" onClick={() => setMobileOpen(false)}><Search size={16} /> Angebote entdecken</NavLink>
        <NavLink to="/anbieten" onClick={() => setMobileOpen(false)}><Plus size={16} /> Ehrenamt anbieten</NavLink>
        <NavLink to="/so-funktionierts" onClick={() => setMobileOpen(false)}>So funktioniert's</NavLink>
        {profile && <NavLink className="mobile-only-link" to="/dashboard" onClick={() => setMobileOpen(false)}>Mein Dashboard</NavLink>}
      </nav>
      <div className="header-actions">
        {profile ? <>
          <button className="profile-menu-trigger" onClick={() => setProfileOpen((open) => !open)}>
            <span className="avatar">{profile.firstName.slice(0, 1)}{profile.lastName.slice(0, 1)}</span>
            <span className="profile-menu-name">{profile.firstName}</span><ChevronDown size={15} />
          </button>
          {profileOpen && <div className="profile-dropdown">
            <Link to="/dashboard" onClick={() => setProfileOpen(false)}><LayoutDashboard size={16} /> Dashboard</Link>
            <Link to="/profil" onClick={() => setProfileOpen(false)}><UserRound size={16} /> Profil bearbeiten</Link>
            {profile.role !== "volunteer" && <Link to="/anbieter" onClick={() => setProfileOpen(false)}>Anbieterbereich</Link>}
            {profile.role === "admin" && <Link to="/admin" onClick={() => setProfileOpen(false)}>Administration</Link>}
            <button onClick={logout}><LogOut size={16} /> Abmelden</button>
          </div>}
        </> : <>
          <Link className="login-link" to="/login">Anmelden</Link>
          <Link className="btn btn-primary btn-small" to="/registrieren">Registrieren</Link>
        </>}
        <button className="mobile-menu-btn" aria-label={mobileOpen ? "Menü schließen" : "Menü öffnen"} onClick={() => setMobileOpen((open) => !open)}>
          {mobileOpen ? <X /> : <Menu />}
        </button>
      </div>
    </div>
  </header>;
}

export function Footer() {
  return <footer className="site-footer">
    <div className="container footer-main">
      <div className="footer-brand">
        <Link to="/" className="brand"><span className="brand-mark"><HeartHandshake size={22} /></span><span className="brand-name">mitwirklich<span>zeigen</span></span></Link>
        <p>Dein Einsatz zählt. Finde Engagement, das zu dir passt – direkt in deiner Nähe.</p>
      </div>
      <div className="footer-links"><strong>Entdecken</strong><Link to="/angebote">Alle Angebote</Link><Link to="/anbieten">Ehrenamt anbieten</Link><Link to="/so-funktionierts">So funktioniert's</Link></div>
      <div className="footer-links"><strong>Informationen</strong><Link to="/datenschutz">Datenschutz</Link><Link to="/impressum">Impressum</Link><Link to="/login">Anmelden</Link></div>
    </div>
    <div className="footer-bottom"><div className="container"><span>© {new Date().getFullYear()} Mitwirklich</span><span>Engagement sichtbar machen.</span></div></div>
  </footer>;
}

export function PageShell({ children }: { children: React.ReactNode }) {
  return <><Header /><main>{children}</main><Footer /></>;
}