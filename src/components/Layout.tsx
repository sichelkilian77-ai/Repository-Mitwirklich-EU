import type * as React from "react";
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { HeartHandshake, Menu, Plus, Search, UserRound, X, LogOut, LayoutDashboard, ChevronDown } from "lucide-react";
import { usePlatform } from "../context/PlatformContext";
import { useToast } from "./Toast";
import { useLanguage, type Language, t } from "../i18n";

export function Header() {
  const { profile, signOut, mode } = usePlatform();
  const { language, setLanguage, names } = useLanguage();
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
      <nav className={`desktop-nav ${mobileOpen ? "nav-open" : ""}`}>
        <NavLink to="/angebote" onClick={() => setMobileOpen(false)}><Search size={16} /> {t("Angebote entdecken")}</NavLink>
        <NavLink to="/anbieten" onClick={() => setMobileOpen(false)}><Plus size={16} /> {t("Ehrenamt anbieten")}</NavLink>
        <NavLink to="/so-funktionierts" onClick={() => setMobileOpen(false)}>{t("So funktioniert's")}</NavLink>
        <NavLink to="/bewertungen" onClick={() => setMobileOpen(false)}>{t("Bewertungen")}</NavLink>
        {profile && <NavLink className="mobile-only-link" to="/dashboard" onClick={() => setMobileOpen(false)}>{t("Mein Dashboard")}</NavLink>}
      </nav>
      <div className="header-actions">
        <span className={"sync-mode " + (mode === "supabase" ? "sync-mode-cloud" : "sync-mode-demo")} title={mode === "supabase" ? "Supabase ist in dieser Version konfiguriert." : "Demo-Daten werden nur in diesem Browser gespeichert."}>{mode === "supabase" ? "Supabase" : "Lokal (Demo)"}</span>
        <select
          className="language-select"
          value={language}
          onChange={(event) => setLanguage(event.target.value as Language)}
          aria-label={t("Sprache auswählen")}
          title={t("Sprache auswählen")}
        >
          {(Object.keys(names) as Language[]).map((code) => <option key={code} value={code}>{names[code]}</option>)}
        </select>
        {profile ? <>
          <button className="profile-menu-trigger" onClick={() => setProfileOpen((open) => !open)} aria-expanded={profileOpen} aria-label={t("Profil bearbeiten")}>
            {profile.avatarUrl
              ? <img className="avatar avatar-photo" src={profile.avatarUrl} alt="" />
              : <span className="avatar">{profile.firstName.slice(0, 1)}{profile.lastName.slice(0, 1)}</span>}
            <span className="profile-menu-name">{profile.firstName}</span><ChevronDown size={15} />
          </button>
          {profileOpen && <div className="profile-dropdown">
            <Link to="/dashboard" onClick={() => setProfileOpen(false)}><LayoutDashboard size={16} /> {t("Dashboard")}</Link>
            <Link to="/profil" onClick={() => setProfileOpen(false)}><UserRound size={16} /> {t("Profil bearbeiten")}</Link>
            <Link to="/anbieter" onClick={() => setProfileOpen(false)}>{t("Anbieterbereich")}</Link>
            {profile.role === "admin" && <Link to="/admin" onClick={() => setProfileOpen(false)}>{t("Administration")}</Link>}
            <button onClick={logout}><LogOut size={16} /> {t("Abmelden")}</button>
          </div>}
        </> : <>
          <Link className="login-link" to="/login">{t("Anmelden")}</Link>
          <Link className="btn btn-primary btn-small header-register" to="/registrieren">{t("Registrieren")}</Link>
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
        <p>{t("Dein Einsatz zählt. Finde Engagement, das zu dir passt – direkt in deiner Nähe.")}</p>
      </div>
      <div className="footer-links"><strong>{t("Entdecken")}</strong><Link to="/angebote">{t("Alle Angebote")}</Link><Link to="/anbieten">{t("Ehrenamt anbieten")}</Link><Link to="/bewertungen">{t("Bewertungen")}</Link><Link to="/so-funktionierts">{t("So funktioniert's")}</Link></div>
      <div className="footer-links"><strong>{t("Informationen")}</strong><Link to="/datenschutz">{t("Datenschutz")}</Link><Link to="/impressum">{t("Impressum")}</Link><Link to="/login">{t("Anmelden")}</Link></div>
    </div>
    <div className="footer-bottom"><div className="container"><span>© {new Date().getFullYear()} Mitwirklich</span><span>{t("Engagement sichtbar machen.")}</span></div></div>
  </footer>;
}

export function PageShell({ children }: { children: React.ReactNode }) {
  return <><Header /><main>{children}</main><Footer /></>;
}
