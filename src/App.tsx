import type * as React from "react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, Navigate, Route, Routes, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowRight, ArrowUpRight, Award, BadgeCheck, BookOpen, CalendarDays, Check, CheckCircle2,
  ChevronRight, Clock3, Compass, Filter, Heart, HeartHandshake, Leaf, MapPin, Menu,
  PawPrint, Plus, Search, ShieldCheck, Sparkles, Sprout, Star, Users, X, Zap,
  Dumbbell, HandHeart, GraduationCap, Music2, Stethoscope, Handshake, SlidersHorizontal,
  CircleHelp, FileDown, Mail, BriefcaseBusiness, Bell, Eye, ClipboardCheck, AlertTriangle,
  LogOut, Pencil, Trash2, Pause, Play, Send, UserRound, Settings2, TrendingUp, Target
} from "lucide-react";
import { Header, Footer } from "./components/Layout";
import { ListingCard } from "./components/ListingCard";
import { ToastProvider, useToast } from "./components/Toast";
import { PlatformProvider, usePlatform } from "./context/PlatformContext";
import { CATEGORIES, type Application, type Category, type Listing, type MatchResult, type Role } from "./types";
import { rankListings, matchExplanation } from "./lib/matching";
import { jsPDF } from "jspdf";
import { supabase } from "./lib/supabase";
import { LanguageProvider, useLanguage, t, currentLocale } from "./i18n";

const categoryIcons = [Dumbbell, HandHeart, Leaf, GraduationCap, Music2, PawPrint, Stethoscope, Handshake, Sparkles];
const categoryColors = ["blue", "rose", "green", "violet", "orange", "amber", "cyan", "teal", "slate"];
const categoryDescriptions = ["Sportvereine & Bewegung", "Menschen unterstützen", "Natur gemeinsam schützen", "Wissen weitergeben", "Kultur möglich machen", "Für Tiere da sein", "Miteinander helfen", "Direkt vor Ort", "Deine Idee zählt"];
const dateLabel = (date: string) => date ? new Date(date + "T12:00:00").toLocaleDateString(currentLocale(), { day: "2-digit", month: "long", year: "numeric" }) : "Nach Absprache";
const displayName = (profile: { firstName: string; lastName: string }) => [profile.firstName, profile.lastName].filter(Boolean).join(" ");

function Guard({ children, roles }: { children: React.ReactNode; roles?: Role[] }) {
  const { profile } = usePlatform();
  if (!profile) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(profile.role)) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

function AppFrame() {
  useLanguage();
  return <>
    <Header />
    <Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/angebote" element={<DiscoverPage />} />
    <Route path="/angebot/:id" element={<DetailPage />} />
    <Route path="/anbieten" element={<Guard><CreateListingPage /></Guard>} />
    <Route path="/login" element={<AuthPage mode="login" />} />
    <Route path="/registrieren" element={<AuthPage mode="register" />} />
    <Route path="/dashboard" element={<Guard><DashboardPage /></Guard>} />
    <Route path="/anbieter" element={<Guard><ProviderPage /></Guard>} />
    <Route path="/profil" element={<Guard><ProfilePage /></Guard>} />
    <Route path="/bewerbungen" element={<Guard><ApplicationsPage /></Guard>} />
    <Route path="/bewertungen" element={<ReviewsPage />} />
    <Route path="/punkte" element={<Guard><PointsPage /></Guard>} />
    <Route path="/zertifikate" element={<Guard><CertificatesPage /></Guard>} />
    <Route path="/admin" element={<Guard roles={["admin"]}><AdminPage /></Guard>} />
    <Route path="/so-funktionierts" element={<InfoPage />} />
    <Route path="/datenschutz" element={<LegalPage kind="privacy" />} />
    <Route path="/impressum" element={<LegalPage kind="imprint" />} />
    <Route path="*" element={<NotFound />} />
    </Routes>
    <Footer />
  </>;
}

function SectionHeading({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: React.ReactNode }) {
  return <div className="section-heading">
    <div>{eyebrow && <span className="eyebrow green-eyebrow">{t(eyebrow)}</span>}<h2>{t(title)}</h2>{description && <p>{t(description)}</p>}</div>
    {action}
  </div>;
}

function HomePage() {
  const { listings, profile, hoursRequests } = usePlatform();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const completedCategories = hoursRequests
    .filter((request) => request.userId === profile?.id && request.status === "verified")
    .map((request) => listings.find((listing) => listing.id === request.listingId)?.category)
    .filter((category): category is Category => Boolean(category));
  const suggestions = rankListings(listings.filter((item) => item.status === "active"), profile, completedCategories).slice(0, 3);

  const search = (event: FormEvent) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (city) params.set("city", city);
    if (activeCategory) params.set("category", activeCategory);
    navigate("/angebote?" + params.toString());
  };

  return <>
    <section className="hero-section">
      <div className="hero-orb hero-orb-one" /><div className="hero-orb hero-orb-two" />
      <div className="container hero-grid">
        <div className="hero-copy">
          <div className="hero-kicker"><span className="kicker-icon"><HeartHandshake size={16} /></span> {t("Gemeinsam mehr bewegen")}</div>
          <h1>{t("Zeig, was du")}<br /><em>{t("bewegen")}</em> {t("kannst.")}</h1>
          <p>{t("Finde ehrenamtliche Möglichkeiten, die zu deinen Interessen passen. Engagiere dich, sammle Erfahrungen und mach deinen Einsatz sichtbar.")}</p>
          <form className="hero-search" onSubmit={search}>
            <label className="search-field"><Search size={20} /><span><small>{t("Was möchtest du tun?")}</small><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="z. B. Fußball, Nachhilfe ..." /></span></label>
            <span className="search-divider" />
            <label className="search-field location-field"><MapPin size={20} /><span><small>{t("Wo suchst du?")}</small><input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Stadt oder PLZ" /></span></label>
            <button className="btn btn-primary search-submit" type="submit">{t("Ehrenamt finden")} <ArrowRight size={17} /></button>
          </form>
          <div className="hero-underlinks"><span><CheckCircle2 size={16} /> {t("Kostenlos & unverbindlich")}</span><span><CheckCircle2 size={16} /> {t("Engagement sichtbar machen")}</span></div>
          <div className="hero-mobile-cta"><Link className="btn btn-primary" to="/angebote">{t("Jetzt engagieren")} <ArrowRight size={17} /></Link><Link className="btn btn-outline" to="/anbieten">{t("Ehrenamt anbieten")}</Link></div>
        </div>
        <div className="hero-visual">
          <div className="hero-image-frame"><img src="https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=1300&q=90" alt="Freiwillige engagieren sich gemeinsam" /></div>
          <div className="floating-note note-top"><span className="note-icon"><Sprout size={19} /></span><span><strong>{t("Dein Einsatz zählt.")}</strong><small>{t("Jede Stunde macht einen Unterschied.")}</small></span></div>
          <div className="floating-note note-bottom"><div className="mini-avatars"><i>J</i><i>M</i><i>A</i></div><span><strong>{t("Gemeinsam mehr erreichen")}</strong><small>{t("Finde dein Team vor Ort.")}</small></span></div>
          <div className="hero-stat"><strong>100 %</strong><span>{t("Herz fürs Ehrenamt")}</span></div>
        </div>
      </div>
    </section>

    <section className="trust-strip"><div className="container trust-inner"><span><ShieldCheck size={18} /> {t("Sicher & transparent")}</span><span><Heart size={18} /> {t("Für alle, die etwas bewegen wollen")}</span><span><Award size={18} /> {t("Einsatz dokumentieren")}</span></div></section>

    <section className="section category-section"><div className="container">
      <SectionHeading eyebrow="Finde deinen Bereich" title="Was liegt dir am Herzen?" description="Ob mit Menschen, Tieren oder in der Natur – finde eine Aufgabe, die zu dir passt." />
      <div className="category-grid">{CATEGORIES.map((category, index) => {
        const Icon = categoryIcons[index];
        return <button className="category-tile" key={category} onClick={() => navigate("/angebote?category=" + encodeURIComponent(category))}>
          <span className={"category-icon " + categoryColors[index]}><Icon size={22} /></span><strong>{t(category)}</strong><small>{t(categoryDescriptions[index])}</small><ArrowUpRight size={16} className="category-arrow" />
        </button>;
      })}</div>
    </div></section>

    <section className="section featured-section"><div className="container">
      <SectionHeading eyebrow={profile ? "Für dich ausgewählt" : "Aktuell & gefragt"} title={profile ? "Das könnte zu dir passen" : "Entdecke Möglichkeiten in deiner Nähe"} description={profile ? "Anhand deiner Interessen und Fähigkeiten sortiert." : "Ein kleiner Einblick in die vielen Wege, sich einzubringen."} action={<Link to="/angebote" className="text-link">{t("Alle Angebote")} <ArrowRight size={16} /></Link>} />
      <div className="listing-grid">{suggestions.map((result) => <ListingCard key={result.listing.id} listing={result.listing} matchScore={profile ? result.score : undefined} />)}</div>
      <div className="center-action"><Link to="/angebote" className="btn btn-outline">{t("Alle Angebote entdecken")} <ArrowRight size={17} /></Link></div>
    </div></section>

    <section className="section how-section"><div className="container"><div className="how-panel">
      <div className="how-intro"><span className="eyebrow green-eyebrow">{t("Einfach loslegen")}</span><h2>{t("Engagement, das")}<br /><em>{t("sichtbar")}</em> {t("wird.")}</h2><p>{t("Von der ersten Suche bis zum persönlichen Engagement-Nachweis – Mitwirklich macht den Weg einfach.")}</p><Link to="/so-funktionierts" className="btn btn-light">{t("So funktioniert's")} <ArrowRight size={17} /></Link></div>
      <div className="how-steps">
        <div className="how-step"><span>01</span><div className="step-icon"><Compass size={22} /></div><h3>{t("Finde dein Ehrenamt")}</h3><p>{t("Entdecke Angebote, die zu deinen Interessen, Fähigkeiten und deiner Zeit passen.")}</p></div>
        <div className="how-step"><span>02</span><div className="step-icon"><Users size={22} /></div><h3>{t("Engagiere dich")}</h3><p>{t("Bewirb dich mit einer kurzen Nachricht und lerne den Anbieter kennen.")}</p></div>
        <div className="how-step"><span>03</span><div className="step-icon"><Award size={22} /></div><h3>{t("Mach es sichtbar")}</h3><p>{t("Lass deine Stunden bestätigen und sammle Punkte für deinen Nachweis.")}</p></div>
      </div>
    </div></div></section>

    <section className="section cta-section"><div className="container cta-panel"><div><span className="eyebrow green-eyebrow">{t("Für Vereine & Initiativen")}</span><h2>{t("Du suchst helfende Hände?")}</h2><p>{t("Erreiche Menschen, die sich engagieren wollen. Erstelle kostenlos ein Angebot und finde Unterstützung für dein Projekt.")}</p></div><Link to="/registrieren?role=provider" className="btn btn-primary">{t("Ehrenamt anbieten")} <ArrowRight size={17} /></Link></div></section>
  </>;
}

function DiscoverPage() {
  const { listings, profile, hoursRequests } = usePlatform();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get("q") || "");
  const [city, setCity] = useState(params.get("city") || "");
  const [category, setCategory] = useState(params.get("category") || "");
  const [effort, setEffort] = useState("");
  const [sort, setSort] = useState("match");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const results = useMemo(() => {
    const filtered = listings.filter((listing) => {
      if (listing.status !== "active") return false;
      const text = [listing.title, listing.description, listing.skills.join(" "), listing.providerName].join(" ").toLocaleLowerCase("de-DE");
      const matchesQ = !q || text.includes(q.toLocaleLowerCase("de-DE"));
      const matchesCity = !city || listing.city.toLocaleLowerCase("de-DE").includes(city.toLocaleLowerCase("de-DE"));
      const matchesCategory = !category || listing.category === category;
      const hours = Number((listing.commitment.match(/\d+(?:[.,]\d+)?/) || ["0"])[0].replace(",", "."));
      const matchesEffort = !effort || (effort === "under2" ? hours > 0 && hours <= 2 : effort === "2to4" ? hours >= 2 && hours <= 4 : effort === "over4" ? hours > 4 : true);
      return matchesQ && matchesCity && matchesCategory && matchesEffort;
    });
    const pastCategories = hoursRequests
      .filter((request) => request.userId === profile?.id && request.status === "verified")
      .map((request) => listings.find((listing) => listing.id === request.listingId)?.category)
      .filter((item): item is Category => Boolean(item));
    const ranked = rankListings(filtered, profile, pastCategories);
    if (sort === "new") return ranked.sort((a, b) => b.listing.createdAt.localeCompare(a.listing.createdAt));
    if (sort === "match" && profile) return ranked;
    return ranked.sort((a, b) => a.listing.title.localeCompare(b.listing.title));
  }, [listings, q, city, category, effort, sort, profile, hoursRequests]);
  const activeFilters = [category, city, effort].filter(Boolean).length;

  const submit = (event: FormEvent) => { event.preventDefault(); const next = new URLSearchParams(); if (q) next.set("q", q); if (city) next.set("city", city); if (category) next.set("category", category); setParams(next); };

  return <div className="page-wrap"><div className="container">
    <div className="page-intro"><div><span className="eyebrow green-eyebrow">{t("Finde deinen Platz")}</span><h1>{t("Alle Angebote")} <em>{t("entdecken.")}</em></h1><p>{t("Finde das Engagement, das zu dir und deinem Alltag passt.")}</p></div><Link to="/anbieten" className="btn btn-primary"><Plus size={17} /> {t("Angebot erstellen")}</Link></div>
    <form className="discover-search" onSubmit={submit}>
      <label><Search size={19} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tätigkeit, Stichwort oder Fähigkeit" /></label>
      <span className="search-divider" />
      <label><MapPin size={19} /><input value={city} onChange={(e) => setCity(e.target.value)} placeholder={t("Standort")} /></label>
      <button className="btn btn-primary" type="submit">{t("Suchen")} <ArrowRight size={16} /></button>
    </form>
    <div className="discover-layout">
      <aside className={`filter-sidebar ${filtersOpen ? "filters-visible" : ""}`}>
        <div className="filter-heading"><strong><SlidersHorizontal size={17} /> {t("Filter")}</strong><button className="text-link" onClick={() => { setCategory(""); setCity(""); setEffort(""); setQ(""); }}>{t("Zurücksetzen")}</button><button className="icon-btn filter-close" onClick={() => setFiltersOpen(false)}><X /></button></div>
        <div className="filter-group"><strong>{t("Kategorie")}</strong><div className="filter-options">{CATEGORIES.map((item) => <label key={item}><input type="radio" name="category" checked={category === item} onChange={() => setCategory(category === item ? "" : item)} />{item}</label>)}</div></div>
        <div className="filter-group"><strong>{t("Zeitaufwand")}</strong><div className="filter-options">{[{value:"under2",label:"Bis 2 Stunden"},{value:"2to4",label:"2–4 Stunden"},{value:"over4",label:"Mehr als 4 Stunden"}].map((item) => <label key={item.value}><input type="radio" name="effort" checked={effort === item.value} onChange={() => setEffort(effort === item.value ? "" : item.value)} />{item.label}</label>)}</div></div>
        <div className="filter-group"><strong>{t("Zeitraum")}</strong><p className="filter-hint">{t("Aktuell werden alle aktiven Angebote angezeigt. Termine findest du in den Angebotsdetails.")}</p></div>
        <button className="btn btn-primary filter-apply" onClick={() => setFiltersOpen(false)}>{t("Ergebnisse anzeigen")}</button>
      </aside>
      <div className="results-area">
        <div className="results-toolbar"><div><strong>{results.length} {results.length === 1 ? "Angebot" : "Angebote"}</strong><span className="muted"> · passende Möglichkeiten für dich</span></div><div className="results-controls"><button className="btn btn-filter-mobile" onClick={() => setFiltersOpen(true)}><Filter size={16} /> Filter {activeFilters > 0 && <span>{activeFilters}</span>}</button><label className="sort-select">{t("Sortieren")} <select value={sort} onChange={(e) => setSort(e.target.value)}><option value="match">{t("Empfehlung")}</option><option value="new">{t("Neueste zuerst")}</option><option value="title">{t("Alphabetisch")}</option></select></label></div></div>
        {results.length ? <div className="listing-grid">{results.map((result) => <ListingCard key={result.listing.id} listing={result.listing} matchScore={profile ? result.score : undefined} />)}</div> : <div className="empty-state"><div className="empty-icon"><Search size={26} /></div><h3>{t("Keine passenden Angebote gefunden")}</h3><p>{t("Ändere deine Suche oder entferne einzelne Filter.")}</p><button className="btn btn-outline" onClick={() => { setQ(""); setCity(""); setCategory(""); setEffort(""); }}>{t("Filter zurücksetzen")}</button></div>}
      </div>
    </div>
  </div></div>;
}

function DetailPage() {
  const { id } = useParams();
  const { listings, profile, applications, applyToListing, reportListing, reviews } = usePlatform();
  const listing = listings.find((item) => item.id === id);
  const [message, setMessage] = useState("");
  const [applyOpen, setApplyOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(() => {
    try { return (JSON.parse(localStorage.getItem("mitwirklich-saved-v1") || "[]") as string[]).includes(id || ""); }
    catch { return false; }
  });
  const toggleSaved = () => {
    try {
      const current = JSON.parse(localStorage.getItem("mitwirklich-saved-v1") || "[]") as string[];
      const next = saved ? current.filter((value) => value !== (id || "")) : [...current, id || ""];
      localStorage.setItem("mitwirklich-saved-v1", JSON.stringify(next));
      setSaved(!saved);
      toast(saved ? "Angebot aus deiner Merkliste entfernt." : "Angebot in deiner Merkliste gespeichert.");
    } catch { toast("Merkliste konnte nicht gespeichert werden.", "error"); }
  };
  const navigate = useNavigate();
  const toast = useToast();
  if (!listing) return <div className="page-wrap"><div className="container"><div className="empty-state"><h2>{t("Angebot nicht gefunden")}</h2><Link to="/angebote" className="btn btn-primary">{t("Zur Angebotsübersicht")}</Link></div></div></div>;
  const existing = applications.find((item) => item.listingId === listing.id && item.applicantId === profile?.id);
  const related = listings.filter((item) => item.providerId === listing.providerId && item.id !== listing.id && item.status === "active").slice(0, 2);
  const listingReviews = reviews.filter((review) => review.listingId === listing.id);
  const averageRating = listingReviews.length ? listingReviews.reduce((sum, review) => sum + review.rating, 0) / listingReviews.length : 0;

  const submitApplication = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true);
    try { await applyToListing(listing.id, message); toast("Deine Bewerbung wurde versendet."); setApplyOpen(false); setMessage(""); }
    catch (error) { toast(error instanceof Error ? error.message : "Bewerbung fehlgeschlagen.", "error"); }
    finally { setBusy(false); }
  };
  const submitReport = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true);
    try { await reportListing(listing.id, reportReason); toast("Danke. Deine Meldung wurde aufgenommen."); setReportOpen(false); }
    catch (error) { toast(error instanceof Error ? error.message : "Meldung fehlgeschlagen.", "error"); }
    finally { setBusy(false); }
  };

  return <div className="page-wrap"><div className="container detail-container">
    <Link to="/angebote" className="back-link"><ChevronRight size={16} className="back-chevron" /> {t("Alle Angebote")}</Link>
    <div className="detail-layout">
      <div className="detail-main">
        <div className="detail-hero-image"><img src={listing.image} alt="" />{listing.demo && <span className="demo-tag">{t("Demo-Angebot")}</span>}</div>
        <div className="detail-title-row"><div><span className="category-pill">{t(listing.category)}</span><h1>{listing.title}</h1><p className="detail-subtitle"><MapPin size={17} /> {listing.city} <span>·</span> Veröffentlicht am {dateLabel(listing.createdAt)}</p></div><button className={"icon-btn favorite-btn " + (saved ? "favorite-active" : "")} aria-label={saved ? "Aus Merkliste entfernen" : "Angebot merken"} aria-pressed={saved} onClick={toggleSaved}><Heart fill={saved ? "currentColor" : "none"} /></button></div>
        <div className="detail-content-section"><h2>{t("Über diese Tätigkeit")}</h2><p className="detail-long-text">{listing.description}</p></div>
        <div className="detail-facts"><div><Clock3 /><span><small>{t("Zeitaufwand")}</small><strong>{listing.commitment}</strong></span></div><div><CalendarDays /><span><small>{t("Zeitraum")}</small><strong>{dateLabel(listing.periodStart)}{listing.periodEnd !== listing.periodStart ? " – " + dateLabel(listing.periodEnd) : ""}</strong></span></div><div><Users /><span><small>{t("Gesucht werden")}</small><strong>{listing.slots} {listing.slots === 1 ? "Person" : "Personen"}</strong></span></div></div>
        <div className="detail-content-section"><h2>{t("Das solltest du mitbringen")}</h2><div className="skill-chips">{listing.skills.map((skill) => <span key={skill}>{skill}</span>)}</div><p>{listing.requirements}</p></div>
        <div className="report-inline"><span>{t("Ist dir etwas aufgefallen?")}</span><button className="text-link" onClick={() => setReportOpen(true)}>{t("Angebot melden")}</button></div>
        <section className="detail-content-section listing-reviews"><h2>Bewertungen zu diesem Angebot</h2>
          {listingReviews.length > 0 ? <><p className="review-summary"><strong>{averageRating.toFixed(1)} / 5</strong> Sterne · {listingReviews.length} Bewertungen</p>{listingReviews.slice(0, 3).map((review) => <article className="review-card" key={review.id}><div className="review-card-head"><strong>{review.revieweeName}</strong><span className="review-stars">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</span></div><small>{review.listingTitle} · {review.reviewerName} · {dateLabel(review.createdAt)}</small>{review.comment && <p>{review.comment}</p>}</article>)}</> : <p>Noch keine Bewertungen für dieses Angebot.</p>}
          <Link className="text-link" to="/bewertungen">Zum Bewertungsfeed</Link>
        </section>
        {related.length > 0 && <div className="related-section"><h2>Weitere Angebote von {listing.providerName}</h2><div className="listing-grid related-grid">{related.map((item) => <ListingCard key={item.id} listing={item} compact />)}</div></div>}
      </div>
      <aside className="detail-aside"><div className="apply-card">
        <div className="provider-block"><div className="provider-avatar">{listing.providerName.slice(0, 1)}</div><div><small>{t("Anbieter")}</small><strong>{listing.providerName}</strong><span className="verified-label"><BadgeCheck size={14} /> {t("Anbieterprofil")}</span></div></div>
        <div className="apply-divider" />
        <div className="apply-info"><span><MapPin size={16} /> {listing.city}</span><span><Clock3 size={16} /> {listing.commitment}</span></div>
        {existing ? <div className="application-state"><CheckCircle2 /><strong>{t("Du hast dich bereits beworben")}</strong><span>Status: {existing.status === "pending" ? "Ausstehend" : existing.status === "accepted" ? "Angenommen" : existing.status === "rejected" ? "Abgelehnt" : "Abgeschlossen"}</span><Link to="/bewerbungen" className="text-link">{t("Bewerbung ansehen")}</Link></div>
        : profile?.id === listing.providerId ? <div className="application-state"><CheckCircle2 />{t("Das ist dein eigenes Angebot.")}</div>
        : <button className="btn btn-primary btn-block" onClick={() => profile ? setApplyOpen(true) : navigate("/login")}>{t("Jetzt bewerben")} <ArrowRight size={17} /></button>}
        <p className="apply-disclaimer"><ShieldCheck size={15} /> {t("Deine Kontaktdaten werden nicht öffentlich angezeigt.")}</p>
        <div className="apply-divider" />
        <div className="provider-about"><strong>{t("Über den Anbieter")}</strong><p>{t("Die Kontaktaufnahme läuft zunächst über deine Bewerbung. Weitere Informationen erhältst du nach der Rückmeldung.")}</p></div>
      </div></aside>
    </div>
  </div>
  {applyOpen && <Modal title="Auf dieses Ehrenamt bewerben" onClose={() => setApplyOpen(false)}><form className="stack-form" onSubmit={submitApplication}><p>{t("Schreibe {provider}, warum du dich für diese Tätigkeit interessierst.").replace("{provider}", listing.providerName)}</p><label>{t("Deine Nachricht")}<textarea value={message} onChange={(e) => setMessage(e.target.value)} required minLength={10} maxLength={1200} placeholder="Hallo, ich interessiere mich für ..." rows={5} /></label><small className="muted">{t("Deine Bewerbung ist nur für den Anbieter sichtbar.")}</small><button className="btn btn-primary btn-block" disabled={busy}>{busy ? "Wird gesendet ..." : "Bewerbung absenden"} <Send size={16} /></button></form></Modal>}
  {reportOpen && <Modal title={t("Angebot melden")} onClose={() => setReportOpen(false)}><form className="stack-form" onSubmit={submitReport}><p>{t("Beschreibe kurz, warum dieses Angebot überprüft werden sollte.")}</p><label>{t("Grund der Meldung")}<textarea value={reportReason} onChange={(e) => setReportReason(e.target.value)} required minLength={8} maxLength={800} rows={4} placeholder="Was ist dir aufgefallen?" /></label><button className="btn btn-primary btn-block" disabled={busy}>{t("Meldung absenden")}</button></form></Modal>}
  </div>;
}

function AuthPage({ mode }: { mode: "login" | "register" }) {
  const { signIn, signUp, profile, loading, mode: runtimeMode } = usePlatform();
  const navigate = useNavigate();
  const toast = useToast();
  const [params] = useSearchParams();
  const [role, setRole] = useState<Role>((params.get("role") === "provider" ? "provider" : "volunteer"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [city, setCity] = useState("Stuttgart");
  const [ageGroup, setAgeGroup] = useState("");
  const [providerName, setProviderName] = useState("");
  const [providerDescription, setProviderDescription] = useState("");
  const [interests, setInterests] = useState<string[]>(["Sport"]);
  const [skills, setSkills] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [authNotice, setAuthNotice] = useState<{ tone: "success" | "error"; message: string } | null>(null);
  if (profile) return <Navigate to="/dashboard" replace />;

  const toggle = (list: string[], setList: (value: string[]) => void, value: string) => setList(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setAuthNotice(null);
    const normalizedEmail = email.trim().toLowerCase();
    try {
      if (mode === "login") {
        await signIn(normalizedEmail, password);
        toast("Du bist angemeldet.");
        navigate("/dashboard");
        return;
      }

      const result = await signUp({
        email: normalizedEmail,
        password,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        city: city.trim(),
        ageGroup,
        role,
        interests: role === "volunteer" ? interests : [],
        skills,
        availability: ["Nachmittags"],
        experience: "",
        preferredHours: 4,
        providerName: role === "provider" ? providerName.trim() : undefined,
        providerDescription: role === "provider" ? providerDescription.trim() : undefined
      });

      if (result.requiresEmailConfirmation) {
        setAuthNotice({
          tone: "success",
          message: `Dein Konto wurde angelegt. Bestätige jetzt die E-Mail-Adresse ${normalizedEmail} über den Link in der Bestätigungsmail. Danach kannst du dich hier anmelden. Prüfe auch den Spam-Ordner.`
        });
        return;
      }

      toast("Dein Konto wurde erstellt.");
      navigate("/dashboard");
    } catch (error) {
      setAuthNotice({
        tone: "error",
        message: error instanceof Error ? error.message : "Die Anfrage konnte nicht abgeschlossen werden. Bitte versuche es erneut."
      });
    } finally {
      setBusy(false);
    }
  };

  return <div className="auth-page">
    <div className="auth-decoration">
      <div className="auth-decoration-shape" />
      <div className="auth-decoration-content">
        <span className="eyebrow">{t("Dein Engagement beginnt hier")}</span>
        <h2>{t("Zusammen lässt sich mehr bewegen.")}</h2>
        <p>{t("Finde Menschen, Projekte und Aufgaben, die zu dir passen.")}</p>
        <div className="auth-testimonial auth-benefits">
          <div className="auth-benefit"><CheckCircle2 size={17} /><span><strong>Passende Aufgaben finden</strong><small>Entdecke Angebote nach Interesse und Standort.</small></span></div>
          <div className="auth-benefit"><CheckCircle2 size={17} /><span><strong>Direkt Kontakt aufnehmen</strong><small>Bewirb dich und kläre Fragen im privaten Chat.</small></span></div>
          <div className="auth-benefit"><CheckCircle2 size={17} /><span><strong>Engagement dokumentieren</strong><small>Bestätigte Stunden werden als Punkte erfasst.</small></span></div>
        </div>
      </div>
    </div>
    <div className="auth-form-side">
      <div className="auth-form-wrap">
        <Link to="/" className="brand auth-brand"><span className="brand-mark"><HeartHandshake size={22} /></span><span className="brand-name">mitwirklich<span>zeigen</span></span></Link>
        <span className="eyebrow green-eyebrow">{mode === "login" ? "Willkommen zurück" : "Schön, dass du dabei bist"}</span>
        <h1>{mode === "login" ? "Schön, dich zu sehen." : "Erstelle dein Konto."}</h1>
        <p className="auth-lead">{mode === "login" ? "Melde dich an und mach dort weiter, wo du aufgehört hast." : "Ein paar Angaben – und du bist bereit, etwas zu bewegen."}</p>
        {mode === "register" && <div className="role-picker">
          <button className={role === "volunteer" ? "active" : ""} onClick={() => setRole("volunteer")} type="button"><HandHeart size={19} /><strong>{t("Ich möchte helfen")}</strong><small>{t("Engagement entdecken")}</small></button>
          <button className={role === "provider" ? "active" : ""} onClick={() => setRole("provider")} type="button"><BriefcaseBusiness size={19} /><strong>{t("Ich suche Hilfe")}</strong><small>{t("Angebote veröffentlichen")}</small></button>
        </div>}
        <form className="stack-form auth-stack" onSubmit={submit}>
          {mode === "register" && <div className="form-two">
            <label>{t("Vorname")}<input value={firstName} onChange={(e) => setFirstName(e.target.value)} required maxLength={80} placeholder={t("Vorname")} autoComplete="given-name" /></label>
            <label>{t("Nachname")}<input value={lastName} onChange={(e) => setLastName(e.target.value)} required maxLength={80} placeholder={t("Nachname")} autoComplete="family-name" /></label>
          </div>}
          <label>{t("E-Mail-Adresse")}<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required maxLength={254} placeholder="name@beispiel.de" autoComplete="email" autoCapitalize="none" autoCorrect="off" /></label>
          <label>{t("Passwort")}<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={mode === "register" ? 8 : 1} placeholder={mode === "register" ? "Mindestens 8 Zeichen" : "Dein Passwort"} autoComplete={mode === "login" ? "current-password" : "new-password"} /></label>
          {mode === "register" && <>
            <label>{t("Wohnort")}<input value={city} onChange={(e) => setCity(e.target.value)} required maxLength={100} placeholder="Stadt" autoComplete="address-level2" /></label>
            <label>{t("Altersgruppe")}<select value={ageGroup} onChange={(e) => setAgeGroup(e.target.value)} required>
              <option value="" disabled>Bitte auswählen</option>
              <option value="unter 16">{t("Unter 16")}</option>
              <option value="16-17">{t("16–17 Jahre")}</option>
              <option value="18-24">{t("18–24 Jahre")}</option>
              <option value="25-34">{t("25–34 Jahre")}</option>
              <option value="35-49">{t("35–49 Jahre")}</option>
              <option value="50+">{t("50+ Jahre")}</option>
            </select></label>
            <div className="form-note"><ShieldCheck size={16} /> {t("Minderjährige sollten nur altersgerechte Angebote mit klarer Aufsicht und Schutzregeln des verantwortlichen Trägers nutzen. Die Plattform ersetzt keine erforderliche Einwilligung oder Betreuung.")}</div>
            {role === "volunteer" ? <>
              <div className="form-choice-group"><strong>{t("Was interessiert dich?")}</strong><small>{t("Wähle mehrere Bereiche.")}</small><div className="choice-chips">{["Fußball","Basketball","Kinder und Jugendliche","Nachhilfe","Umweltschutz","Tierschutz","Handwerk","Musik","Veranstaltungen","Soziales","Sport","Bildung"].map((item) => <button key={item} type="button" className={interests.includes(item) ? "selected" : ""} onClick={() => toggle(interests, setInterests, item)}>{interests.includes(item) && <Check size={13} />}{item}</button>)}</div></div>
              <div className="form-choice-group"><strong>{t("Deine Fähigkeiten")}</strong><div className="choice-chips">{["Teamarbeit","Organisation","Kommunikation","Handwerk","Erste Hilfe","Pädagogik","Kreativität"].map((item) => <button key={item} type="button" className={skills.includes(item) ? "selected" : ""} onClick={() => toggle(skills, setSkills, item)}>{skills.includes(item) && <Check size={13} />}{item}</button>)}</div></div>
            </> : <>
              <label>{t("Name deiner Organisation / deines Projekts")}<input value={providerName} onChange={(e) => setProviderName(e.target.value)} required maxLength={120} placeholder="Organisation oder Initiative" /></label>
              <label>{t("Kurze Beschreibung")}<textarea rows={3} value={providerDescription} onChange={(e) => setProviderDescription(e.target.value)} maxLength={1000} placeholder="Wofür setzt ihr euch ein?" /></label>
            </>}
          </>}
          <button className="btn btn-primary btn-block auth-submit" disabled={busy || loading}>{busy || loading ? "Einen Moment ..." : mode === "login" ? "Anmelden" : "Konto erstellen"} <ArrowRight size={17} /></button>
          {runtimeMode === "demo" && <div className="demo-mode-note"><ShieldCheck size={16} /><span>{t("Demo-Modus: Du kannst dich mit beliebigen Testdaten anmelden. Es wird keine E-Mail versendet.")}</span></div>}
          {runtimeMode === "supabase" && <div className="form-note"><ShieldCheck size={16} /> Bei aktivierter E-Mail-Bestätigung muss der Link aus der Bestätigungsmail geöffnet werden, bevor du dich anmelden kannst.</div>}
        </form>
        {authNotice && <div className={`auth-status auth-status-${authNotice.tone}`} role={authNotice.tone === "error" ? "alert" : "status"}><span>{authNotice.message}</span>{authNotice.tone === "success" && <Link to="/login">Zum Login</Link>}</div>}
        <p className="auth-switch">{mode === "login" ? "Noch kein Konto?" : "Du hast bereits ein Konto?"} <Link to={mode === "login" ? "/registrieren" : "/login"}>{mode === "login" ? "Jetzt registrieren" : "Anmelden"}</Link></p>
      </div>
    </div>
  </div>;
}

function CreateListingPage() {
  const { createListing, profile } = usePlatform();
  const navigate = useNavigate();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    title: "", description: "", category: "Sport" as Category, city: "", image: "", commitment: "2 Stunden pro Woche",
    periodStart: "", periodEnd: "", skills: "", requirements: "", slots: 1
  });
  const update = <K extends keyof typeof form>(key: K, value: typeof form[K]) => setForm((current) => ({ ...current, [key]: value }));
  const handleImageFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast("Bitte lade ein JPG-, PNG- oder WebP-Bild hoch.", "error");
      event.target.value = "";
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast("Das Bild darf maximal 2 MB groß sein.", "error");
      event.target.value = "";
      return;
    }
    if (supabase && profile) {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
      const path = profile.id + "/" + crypto.randomUUID() + "-" + safeName;
      const { error } = await supabase.storage.from("listing-images").upload(path, file, { upsert: false, contentType: file.type });
      if (error) { toast("Bild-Upload fehlgeschlagen: " + error.message, "error"); return; }
      update("image", supabase.storage.from("listing-images").getPublicUrl(path).data.publicUrl);
      toast("Bild wurde hochgeladen.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        update("image", reader.result);
        toast("Bild für die lokale Demo geladen.");
      }
    };
    reader.onerror = () => toast("Bild konnte nicht gelesen werden.", "error");
    reader.readAsDataURL(file);
  };
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true);
    try {
      await createListing({ ...form, skills: form.skills.split(",").map((item) => item.trim()).filter(Boolean) });
      toast("Dein Ehrenamtsangebot wurde veröffentlicht."); navigate("/anbieter");
    } catch (error) { toast(error instanceof Error ? error.message : "Angebot konnte nicht erstellt werden.", "error"); }
    finally { setBusy(false); }
  };
  return <div className="page-wrap"><div className="container narrow-container">
    <div className="page-intro compact-intro"><div><span className="eyebrow green-eyebrow">{t("Für Organisationen & Engagierte")}</span><h1>{t("Ehrenamt")} <em>{t("anbieten.")}</em></h1><p>{t("Erstelle ein Inserat und finde Menschen, die dein Projekt unterstützen möchten.")}</p></div></div>
    <form className="listing-form card-panel" onSubmit={submit}>
      <div className="form-section"><span className="form-step">01</span><div className="form-section-content"><h2>{t("Dein Angebot")}</h2><p>{t("Gib deiner Suche einen klaren Titel und beschreibe, worum es geht.")}</p>
        <label>{t("Titel der Tätigkeit")}<input value={form.title} onChange={(e) => update("title", e.target.value)} required minLength={6} maxLength={100} placeholder="z. B. Jugendfußballtrainer gesucht" /></label>
        <label>{t("Beschreibung")}<textarea value={form.description} onChange={(e) => update("description", e.target.value)} required minLength={30} rows={5} placeholder="Beschreibe die Aufgabe, dein Projekt und was Engagierte erwartet ..." /></label>
        <label>{t("Kategorie")}<select value={form.category} onChange={(e) => update("category", e.target.value as Category)}>{CATEGORIES.map((category) => <option key={category}>{category}</option>)}</select></label>
      </div></div>
      <div className="form-section"><span className="form-step">02</span><div className="form-section-content"><h2>{t("Ort & Zeitraum")}</h2><p>{t("Wo findet das Engagement statt und wann wird Unterstützung gesucht?")}</p>
        <label>{t("Standort")}<input value={form.city} onChange={(e) => update("city", e.target.value)} required placeholder="Stadt oder Ortsteil" /></label>
        <div className="form-two"><label>{t("Startdatum")}<input type="date" value={form.periodStart} onChange={(e) => update("periodStart", e.target.value)} required /></label><label>{t("Enddatum")}<input type="date" value={form.periodEnd} min={form.periodStart} onChange={(e) => update("periodEnd", e.target.value)} required /></label></div>
        <label>{t("Zeitaufwand")}<select value={form.commitment} onChange={(e) => update("commitment", e.target.value)}><option>{t("Einmalig, ca. 2 Stunden")}</option><option>{t("Einmalig, ca. 4 Stunden")}</option><option>{t("Einmalig, 3–5 Stunden")}</option><option>{t("1 Stunde pro Woche")}</option><option>{t("2 Stunden pro Woche")}</option><option>{t("2–3 Stunden pro Woche")}</option><option>{t("3–4 Stunden pro Woche")}</option><option>{t("Flexibel nach Absprache")}</option></select></label>
      </div></div>
      <div className="form-section"><span className="form-step">03</span><div className="form-section-content"><h2>{t("Wen suchst du?")}</h2><p>{t("Welche Fähigkeiten und Voraussetzungen sind hilfreich?")}</p>
        <label>{t("Benötigte Fähigkeiten")}<input value={form.skills} onChange={(e) => update("skills", e.target.value)} placeholder="Mit Komma trennen, z. B. Teamarbeit, Fußball" /></label>
        <label>{t("Voraussetzungen")}<textarea rows={3} value={form.requirements} onChange={(e) => update("requirements", e.target.value)} placeholder="Gibt es etwas, das Interessierte wissen sollten?" /></label>
        <label>{t("Anzahl gesuchter Helfer")}<input type="number" min="1" max="500" value={form.slots} onChange={(e) => update("slots", Number(e.target.value))} required /></label>
        <label>{t("Bilddatei hochladen (JPG, PNG oder WebP)")}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageFile} /><small className="muted">{t("Maximal 2 MB. Im Demo-Modus bleibt das Bild lokal in deinem Browser.")}</small></label><label>{t("Oder Bild-URL verwenden (optional)")}<input type="url" value={form.image.startsWith("data:") ? "" : form.image} onChange={(e) => update("image", e.target.value)} placeholder="https://..." /></label>
      </div></div>
      <div className="form-footer"><p><ShieldCheck size={16} /> {t("Deine Kontaktdaten bleiben geschützt und werden nicht öffentlich angezeigt.")}</p><button className="btn btn-primary" disabled={busy}>{busy ? "Wird veröffentlicht ..." : "Angebot veröffentlichen"} <ArrowRight size={17} /></button></div>
    </form>
  </div></div>;
}

function DashboardPage() {
  const { profile, listings, applications, hoursRequests, mode } = usePlatform();
  if (!profile) return null;
  const myApplications = applications.filter((app) => app.applicantId === profile.id);
  const verified = hoursRequests.filter((request) => request.userId === profile.id && request.status === "verified");
  const totalHours = verified.reduce((total, request) => total + request.hours, 0);
  const completedCategories = hoursRequests
    .filter((request) => request.userId === profile.id && request.status === "verified")
    .map((request) => listings.find((listing) => listing.id === request.listingId)?.category)
    .filter((category): category is Category => Boolean(category));
  const recommendations = rankListings(listings, profile, completedCategories).slice(0, 3);
  const myListings = listings.filter((item) => item.providerId === profile.id && item.status !== "removed");
  const recent = myApplications.slice(0, 3);
  return <div className="page-wrap dashboard-wrap"><div className="container">
    <div className="dashboard-welcome"><div><span className="eyebrow green-eyebrow">{t("Dein Bereich")}</span><h1>{t("Hallo,")} {profile.firstName}.</h1><p>{t("Schön, dass du dich engagierst. Hier ist dein Überblick.")}</p></div><div className="dashboard-mode">{mode === "demo" ? "Demo-Konto" : "Verbundenes Konto"} <span className={mode === "demo" ? "mode-dot demo-dot" : "mode-dot"} /></div></div>
    <div className="stats-grid">
      <div className="stat-card stat-highlight"><div className="stat-icon"><Award /></div><span>{t("Deine Punkte")}</span><strong>{totalHours}</strong><small>{t("1 bestätigte Stunde = 1 Punkt")}</small></div>
      <div className="stat-card"><div className="stat-icon"><Clock3 /></div><span>{t("Bestätigte Stunden")}</span><strong>{totalHours}</strong><small>{t("Dein Engagement zählt")}</small></div>
      <div className="stat-card"><div className="stat-icon"><HeartHandshake /></div><span>{t("Abgeschlossene Tätigkeiten")}</span><strong>{verified.length}</strong><small>{t("Bestätigte Einsätze")}</small></div>
      <div className="stat-card"><div className="stat-icon"><Send /></div><span>{t("Aktive Bewerbungen")}</span><strong>{myApplications.filter((app) => ["pending","accepted"].includes(app.status)).length}</strong><small>{t("Offene Rückmeldungen")}</small></div>
    </div>
    <div className="dashboard-grid">
      <div className="dashboard-main-col">
        {profile.role === "provider" || profile.role === "admin" || myListings.length > 0 ? <section className="dashboard-block"><SectionHeading title="Deine Angebote" description="Verwalte deine Inserate und Bewerbungen." action={<Link to="/anbieter" className="text-link">{t("Verwalten")} <ArrowRight size={15} /></Link>} /><div className="mini-list">{myListings.slice(0, 3).map((listing) => <div className="mini-list-row" key={listing.id}><img src={listing.image} alt="" /><div><strong>{listing.title}</strong><span>{listing.city} · {listing.status === "active" ? "Aktiv" : listing.status === "paused" ? "Pausiert" : "Besetzt"}</span></div><Link to={"/angebot/" + listing.id} className="icon-btn"><ArrowUpRight size={17} /></Link></div>)}{myListings.length === 0 && <EmptyInline text="Du hast noch keine Angebote veröffentlicht." />}</div></section> : <>
          <section className="dashboard-block"><SectionHeading eyebrow="Dein nächster Schritt" title="Das könnte zu dir passen" description="Empfehlungen auf Basis deiner Interessen und Fähigkeiten." action={<Link to="/angebote" className="text-link">{t("Alle ansehen")} <ArrowRight size={15} /></Link>} />
            {recommendations.length ? <div className="recommendation-list">{recommendations.map((item) => <div className="recommendation-row" key={item.listing.id}><img src={item.listing.image} alt="" /><div className="recommendation-info"><span className="eyebrow">{item.listing.category} · {item.score}% Match</span><Link to={"/angebot/" + item.listing.id}><strong>{item.listing.title}</strong></Link><small>{matchExplanation(item)}</small><span className="muted small"><MapPin size={13} /> {item.listing.city}</span></div><Link to={"/angebot/" + item.listing.id} className="icon-btn"><ArrowUpRight size={17} /></Link></div>)}</div> : <EmptyInline text="Aktuell gibt es keine passenden Empfehlungen." />}
          </section>
          <section className="dashboard-block"><SectionHeading title="Meine Bewerbungen" action={<Link to="/bewerbungen" className="text-link">{t("Alle ansehen")} <ArrowRight size={15} /></Link>} /><div className="mini-list">{recent.map((app) => {
            const listing = listings.find((item) => item.id === app.listingId);
            return <div className="mini-list-row" key={app.id}><div className="mini-list-icon"><Send size={17} /></div><div><strong>{listing?.title || "Angebot"}</strong><span>{statusLabel(app.status)} · {dateLabel(app.createdAt)}</span></div><Link to={"/angebot/" + app.listingId} className="icon-btn"><ArrowUpRight size={17} /></Link></div>;
          })}{recent.length === 0 && <EmptyInline text="Du hast dich noch auf kein Angebot beworben." />}</div></section>
        </>}
      </div>
      <aside className="dashboard-side-col">
        <div className="profile-summary card-panel"><div className="profile-summary-top"><div className="profile-large-avatar">{profile.firstName.slice(0,1)}{profile.lastName.slice(0,1)}</div><div><strong>{displayName(profile)}</strong><span>{profile.role === "provider" ? "Anbieterprofil" : "Engagierte Person"}</span></div></div><div className="profile-summary-info"><span><MapPin size={15} /> {profile.city}</span><span><Mail size={15} /> {profile.email}</span></div><Link to="/profil" className="btn btn-outline btn-block">{t("Profil bearbeiten")} <Pencil size={15} /></Link></div>
        <div className="dashboard-shortcuts"><strong>{t("Schnellzugriff")}</strong><Link to="/bewerbungen"><Send size={17} /> Meine Bewerbungen <ChevronRight size={16} /></Link><Link to="/punkte"><Award size={17} /> Meine Punkte <ChevronRight size={16} /></Link><Link to="/zertifikate"><FileDown size={17} /> Zertifikate <ChevronRight size={16} /></Link><Link to="/anbieter"><BriefcaseBusiness size={17} /> Anbieter-Dashboard <ChevronRight size={16} /></Link></div>
        <div className="dashboard-tip"><div><Sparkles size={18} /> {t("Tipp")}</div><p>Halte dein Profil aktuell. Je genauer deine Interessen und Fähigkeiten sind, desto besser passen deine Empfehlungen.</p><Link to="/profil">{t("Profil vervollständigen")} <ArrowRight size={15} /></Link></div>
      </aside>
    </div>
  </div></div>;
}

function ProfilePage() {
  const { profile, updateProfile, deleteAccount } = usePlatform();
  const [form, setForm] = useState(() => profile ? { firstName: profile.firstName, lastName: profile.lastName, city: profile.city, ageGroup: profile.ageGroup, interests: profile.interests, skills: profile.skills, availability: profile.availability.join(", "), experience: profile.experience, preferredHours: profile.preferredHours, providerName: profile.providerName || "", providerDescription: profile.providerDescription || "", website: profile.website || "", avatarUrl: profile.avatarUrl || "" } : null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  if (!profile || !form) return null;
  const toggle = (key: "interests" | "skills", value: string) => setForm((current) => current ? ({ ...current, [key]: current[key].includes(value) ? current[key].filter((item) => item !== value) : [...current[key], value] }) : current);
  const handleAvatarFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast("Bitte lade ein JPG-, PNG- oder WebP-Bild hoch.", "error");
      event.target.value = "";
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast("Das Profilbild darf maximal 2 MB groß sein.", "error");
      event.target.value = "";
      return;
    }
    if (supabase) {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
      const path = profile.id + "/" + crypto.randomUUID() + "-" + safeName;
      const { error } = await supabase.storage.from("profile-avatars").upload(path, file, { upsert: false, contentType: file.type });
      if (error) { toast("Profilbild-Upload fehlgeschlagen: " + error.message, "error"); return; }
      const url = supabase.storage.from("profile-avatars").getPublicUrl(path).data.publicUrl;
      setForm((current) => current ? { ...current, avatarUrl: url } : current);
      toast("Profilbild hochgeladen. Speichere anschließend deine Änderungen.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setForm((current) => current ? { ...current, avatarUrl: reader.result as string } : current);
        toast("Profilbild für die lokale Demo geladen. Speichere anschließend deine Änderungen.");
      }
    };
    reader.onerror = () => toast("Profilbild konnte nicht gelesen werden.", "error");
    reader.readAsDataURL(file);
  };
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true);
    try { await updateProfile({ ...form, availability: form.availability.split(",").map((item) => item.trim()).filter(Boolean), providerName: form.providerName || undefined, providerDescription: form.providerDescription || undefined, website: form.website || undefined }); toast("Dein Profil wurde gespeichert."); }
    catch (error) { toast(error instanceof Error ? error.message : "Speichern fehlgeschlagen.", "error"); }
    finally { setBusy(false); }
  };
  const remove = async () => {
    if (!confirm("Möchtest du dein Demo-Konto wirklich löschen?")) return;
    try { await deleteAccount(); toast("Demo-Konto gelöscht."); window.location.assign("/"); }
    catch (error) { toast(error instanceof Error ? error.message : "Löschen fehlgeschlagen.", "error"); }
  };
  return <div className="page-wrap"><div className="container narrow-container"><div className="page-intro compact-intro"><div><span className="eyebrow green-eyebrow">{t("Deine Angaben")}</span><h1>{t("Profil")} <em>{t("bearbeiten.")}</em></h1><p>{t("Halte deine Informationen und Interessen auf dem neuesten Stand.")}</p></div></div>
    <form className="card-panel listing-form" onSubmit={submit}>
      <div className="form-section"><span className="form-step">01</span><div className="form-section-content"><h2>{t("Persönliche Angaben")}</h2>
        <div className="profile-avatar-editor">
          {form.avatarUrl ? <img className="profile-avatar-preview" src={form.avatarUrl} alt={t("Profilbild-Vorschau")} /> : <div className="profile-avatar-placeholder"><UserRound size={28} /></div>}
          <div><label>{t("Profilbild hochladen")}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleAvatarFile} /></label><small className="muted">{t("JPG, PNG oder WebP · maximal 2 MB")}</small></div>
        </div>
        <div className="form-two"><label>{t("Vorname")}<input required value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} /></label><label>{t("Nachname")}<input required value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} /></label></div><label>{t("E-Mail-Adresse")}<input value={profile.email} disabled /></label><label>{t("Wohnort")}<input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></label><label>{t("Altersgruppe")}<select value={form.ageGroup} onChange={(e) => setForm({ ...form, ageGroup: e.target.value })}>{["unter 16","16-17","18-24","25-34","35-49","50+"].map((value) => <option key={value}>{value}</option>)}</select></label></div></div>
      {profile.role === "volunteer" ? <><div className="form-section"><span className="form-step">02</span><div className="form-section-content"><h2>{t("Interessen & Fähigkeiten")}</h2><div className="form-choice-group"><strong>{t("Interessen")}</strong><div className="choice-chips">{["Fußball","Basketball","Kinder und Jugendliche","Nachhilfe","Umweltschutz","Tierschutz","Handwerk","Musik","Veranstaltungen","Soziales","Sport","Bildung"].map((item) => <button type="button" key={item} className={form.interests.includes(item) ? "selected" : ""} onClick={() => toggle("interests", item)}>{form.interests.includes(item) && <Check size={13} />}{item}</button>)}</div></div><div className="form-choice-group"><strong>{t("Fähigkeiten")}</strong><div className="choice-chips">{["Teamarbeit","Organisation","Kommunikation","Handwerk","Erste Hilfe","Pädagogik","Kreativität"].map((item) => <button type="button" key={item} className={form.skills.includes(item) ? "selected" : ""} onClick={() => toggle("skills", item)}>{form.skills.includes(item) && <Check size={13} />}{item}</button>)}</div></div><label>{t("Erfahrungen")}<textarea rows={3} value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} /></label><label>{t("Verfügbarkeit (mit Komma trennen)")}<input value={form.availability} onChange={(e) => setForm({ ...form, availability: e.target.value })} /></label><label>{t("Maximaler Zeitaufwand pro Woche (Stunden)")}<input type="number" min="0" max="40" value={form.preferredHours} onChange={(e) => setForm({ ...form, preferredHours: Number(e.target.value) })} /></label></div></div></> : <div className="form-section"><span className="form-step">02</span><div className="form-section-content"><h2>{t("Anbieterprofil")}</h2><label>{t("Name der Organisation")}<input value={form.providerName} onChange={(e) => setForm({ ...form, providerName: e.target.value })} /></label><label>{t("Beschreibung")}<textarea rows={4} value={form.providerDescription} onChange={(e) => setForm({ ...form, providerDescription: e.target.value })} /></label><label>{t("Website")}<input type="url" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} /></label></div></div>}
      <div className="form-footer"><p>{t("Deine Profildaten sind nicht öffentlich sichtbar.")}</p><button className="btn btn-primary" disabled={busy}>{busy ? "Speichert ..." : "Änderungen speichern"} <Check size={17} /></button></div>
      <div className="danger-zone"><div><strong>{t("Konto löschen")}</strong><p>Im Demo-Modus werden deine lokalen Profildaten entfernt. Für echte Konten ist eine sichere Löschfunktion erforderlich.</p></div><button className="btn btn-danger-outline" type="button" onClick={remove}>{t("Konto löschen")}</button></div>
    </form>
  </div></div>;
}

function ApplicationsPage() {
  const { profile, applications, listings, setApplicationStatus, submitHours, hoursRequests } = usePlatform();
  const toast = useToast();
  const [hoursModal, setHoursModal] = useState<string | null>(null);
  const [hours, setHours] = useState("2");
  const [period, setPeriod] = useState(new Date().toLocaleDateString("de-DE", { month: "long", year: "numeric" }));
  const [note, setNote] = useState("");
  if (!profile) return null;
  const mine = applications.filter((app) => app.applicantId === profile.id);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    try { await submitHours(hoursModal!, Number(hours), period, note); toast("Stundenmeldung an den Anbieter gesendet."); setHoursModal(null); setNote(""); }
    catch (error) { toast(error instanceof Error ? error.message : "Stundenmeldung fehlgeschlagen.", "error"); }
  };
  return <div className="page-wrap"><div className="container narrow-container"><div className="page-intro compact-intro"><div><span className="eyebrow green-eyebrow">{t("Dein Engagement")}</span><h1>{t("Meine")} <em>{t("Bewerbungen.")}</em></h1><p>{t("Behalte den Überblick über deine Anfragen und Einsätze.")}</p></div></div>
    <div className="application-list">{mine.length ? mine.map((app) => {
      const listing = listings.find((item) => item.id === app.listingId);
      const hoursItem = hoursRequests.find((item) => item.applicationId === app.id);
      return <div className="application-card" key={app.id}><img src={listing?.image || ""} alt="" /><div className="application-card-content"><div className="application-card-head"><span className="eyebrow">{listing?.category}</span><span className={"status-pill status-" + app.status}>{statusLabel(app.status)}</span></div><h3>{listing?.title || "Angebot"}</h3><p><MapPin size={14} /> {listing?.city || "–"} <span>·</span> {listing?.providerName}</p><small className="muted">Beworben am {dateLabel(app.createdAt)}</small><ApplicationChat application={app} listing={listing} /><ReviewComposer application={app} listing={listing} />{app.status === "accepted" && <div className="hours-action">{hoursItem ? <span className={"status-pill status-" + hoursItem.status}>Stunden: {hoursItem.status === "pending" ? "Prüfung ausstehend" : hoursItem.status === "verified" ? "Bestätigt" : "Abgelehnt"}</span> : <button className="btn btn-outline btn-small" onClick={() => setHoursModal(app.id)}>{t("Stunden einreichen")} <Clock3 size={15} /></button>}</div>}</div><Link to={"/angebot/" + app.listingId} className="icon-btn"><ArrowUpRight size={18} /></Link></div>;
    }) : <div className="empty-state"><div className="empty-icon"><Send /></div><h3>{t("Hier ist noch Platz für deine erste Bewerbung.")}</h3><p>{t("Entdecke Angebote und starte dein nächstes Engagement.")}</p><Link to="/angebote" className="btn btn-primary">{t("Angebote entdecken")} <ArrowRight size={16} /></Link></div>}</div>
  </div>
  {hoursModal && <Modal title="Geleistete Stunden einreichen" onClose={() => setHoursModal(null)}><form className="stack-form" onSubmit={submit}><p>{t("Der Anbieter prüft deine Angabe. Erst nach Bestätigung werden Punkte gutgeschrieben.")}</p><label>{t("Geleistete Stunden")}<input type="number" min="0.5" max="100" step="0.5" value={hours} onChange={(e) => setHours(e.target.value)} required /></label><label>{t("Zeitraum")}<input value={period} onChange={(e) => setPeriod(e.target.value)} required /></label><label>{t("Notiz (optional)")}<textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} maxLength={500} /></label><button className="btn btn-primary btn-block">{t("Zur Bestätigung senden")}</button></form></Modal>}
  </div>;
}

function ProviderPage() {
  const { profile, listings, applications, hoursRequests, updateListing, removeListing, setApplicationStatus, decideHours } = usePlatform();
  const toast = useToast();
  const mine = listings.filter((item) => item.providerId === profile?.id && item.status !== "removed");
  const apps = applications.filter((app) => app.providerId === profile?.id);
  const pendingHours = hoursRequests.filter((item) => item.providerId === profile?.id && item.status === "pending");
  const run = async (fn: () => Promise<void>, success: string) => { try { await fn(); toast(success); } catch (error) { toast(error instanceof Error ? error.message : "Aktion fehlgeschlagen.", "error"); } };
  return <div className="page-wrap"><div className="container"><div className="page-intro"><div><span className="eyebrow green-eyebrow">{t("Dein Verwaltungsbereich")}</span><h1>{t("Anbieter-")}<em>{t("Dashboard.")}</em></h1><p>{t("Verwalte deine Inserate, Bewerbungen und Stundenbestätigungen.")}</p></div><Link to="/anbieten" className="btn btn-primary"><Plus size={17} /> {t("Neues Angebot")}</Link></div>
    <div className="stats-grid provider-stats"><div className="stat-card"><div className="stat-icon"><Eye /></div><span>{t("Aufrufe deiner Inserate")}</span><strong>{mine.reduce((sum, item) => sum + item.views, 0)}</strong></div><div className="stat-card"><div className="stat-icon"><Send /></div><span>{t("Bewerbungen")}</span><strong>{apps.length}</strong></div><div className="stat-card"><div className="stat-icon"><CheckCircle2 /></div><span>{t("Angenommen")}</span><strong>{apps.filter((item) => item.status === "accepted" || item.status === "completed").length}</strong></div><div className="stat-card"><div className="stat-icon"><Clock3 /></div><span>{t("Offene Stundenanfragen")}</span><strong>{pendingHours.length}</strong></div></div>
    <section className="dashboard-block"><SectionHeading title="Deine Inserate" description="Aktiviere, pausiere oder markiere deine Angebote als besetzt." /><div className="provider-list">{mine.map((listing) => <div className="provider-list-item" key={listing.id}><img src={listing.image} alt="" /><div className="provider-list-info"><strong>{listing.title}</strong><span>{listing.city} · {listing.views} Aufrufe · {applications.filter((app) => app.listingId === listing.id).length} Bewerbungen</span><span className={"status-pill " + (listing.status === "active" ? "status-accepted" : "status-neutral")}>{listing.status === "active" ? "Aktiv" : listing.status === "paused" ? "Pausiert" : listing.status === "filled" ? "Besetzt" : "Entfernt"}</span></div><div className="provider-list-actions"><button title="Pausieren / aktivieren" className="icon-btn" onClick={() => run(() => updateListing(listing.id, { status: listing.status === "active" ? "paused" : "active" }), "Angebotsstatus geändert.")}>{listing.status === "active" ? <Pause size={17} /> : <Play size={17} />}</button><button title="Als besetzt markieren" className="icon-btn" onClick={() => run(() => updateListing(listing.id, { status: "filled" }), "Angebot als besetzt markiert.")}><CheckCircle2 size={17} /></button><button title="Angebot löschen" aria-label="Angebot löschen" className="icon-btn" onClick={() => { if (window.confirm("Dieses Angebot wirklich löschen? Es wird aus der öffentlichen Übersicht entfernt; Bewerbungen und bestätigte Stunden bleiben für die Historie erhalten.")) void run(() => removeListing(listing.id), "Angebot gelöscht."); }}><Trash2 size={17} /></button><Link className="icon-btn" to={"/angebot/" + listing.id}><ArrowUpRight size={17} /></Link></div></div>)}{!mine.length && <EmptyInline text="Du hast noch keine Angebote veröffentlicht." />}</div></section>
    <section className="dashboard-block"><SectionHeading title="Eingegangene Bewerbungen" description="Sieh dir Nachrichten an und verwalte den Bewerbungsstatus." /><div className="provider-app-list">{apps.map((app) => { const listing = listings.find((item) => item.id === app.listingId); return <div className="provider-app-card" key={app.id}><div className="provider-app-heading"><div className="applicant-avatar">{app.applicantName.slice(0,1)}</div><div><strong>{app.applicantName}</strong><span>{listing?.title || "Angebot"} · {dateLabel(app.createdAt)}</span></div><span className={"status-pill status-" + app.status}>{statusLabel(app.status)}</span></div><p className="applicant-message">„{app.message}“</p><ApplicationChat application={app} listing={listing} /><ReviewComposer application={app} listing={listing} />{app.status === "pending" && <div className="provider-app-actions"><button className="btn btn-outline btn-small" onClick={() => run(() => setApplicationStatus(app.id, "rejected"), "Bewerbung abgelehnt.")}>Ablehnen</button><button className="btn btn-primary btn-small" onClick={() => run(() => setApplicationStatus(app.id, "accepted"), "Bewerbung angenommen.")}>Annehmen <Check size={15} /></button></div>}</div>; })}{!apps.length && <EmptyInline text="Noch keine Bewerbungen eingegangen." />}</div></section>
    <section className="dashboard-block"><SectionHeading title={t("Stunden bestätigen")} description="Punkte werden erst nach deiner Bestätigung gutgeschrieben." /><div className="provider-app-list">{pendingHours.map((request) => { const listing = listings.find((item) => item.id === request.listingId); return <div className="provider-app-card" key={request.id}><div className="provider-app-heading"><div className="applicant-avatar"><Clock3 size={17} /></div><div><strong>{request.userName}</strong><span>{listing?.title} · {request.period}</span></div><span className="hours-number">{request.hours} Std.</span></div>{request.note && <p className="applicant-message">{request.note}</p>}<div className="provider-app-actions"><button className="btn btn-outline btn-small" onClick={() => run(() => decideHours(request.id, false), "Stundenmeldung abgelehnt.")}>Ablehnen</button><button className="btn btn-primary btn-small" onClick={() => run(() => decideHours(request.id, true), "Stunden bestätigt. Punkte wurden gutgeschrieben.")}>{t("Stunden bestätigen")} <Check size={15} /></button></div></div>; })}{!pendingHours.length && <EmptyInline text="Keine offenen Stundenbestätigungen." />}</div></section>
  </div></div>;
}

function ApplicationChat({ application, listing }: { application: Application; listing?: Listing }) {
  const { profile, messages, sendMessage, refreshMessages, mode } = usePlatform();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const thread = messages.filter((message) => message.applicationId === application.id).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const otherName = profile?.id === application.applicantId ? (listing?.providerName || "Anbieter") : application.applicantName;

  useEffect(() => {
    if (!open || mode !== "supabase") return;
    const refresh = () => { void refreshMessages().catch((error) => console.error("Chat konnte nicht aktualisiert werden:", error)); };
    refresh();
    const timer = window.setInterval(refresh, 10000);
    return () => window.clearInterval(timer);
  }, [open, mode, refreshMessages]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!draft.trim()) return;
    setBusy(true);
    try { await sendMessage(application.id, draft); setDraft(""); toast("Nachricht gesendet."); }
    catch (error) { toast(error instanceof Error ? error.message : "Nachricht konnte nicht gesendet werden.", "error"); }
    finally { setBusy(false); }
  };

  if (!profile || (profile.id !== application.applicantId && profile.id !== application.providerId)) return null;
  return <div className="application-chat-wrap">
    <button type="button" className="btn btn-outline btn-small" onClick={() => setOpen((value) => !value)}>{open ? "Chat schließen" : "Mit " + otherName + " chatten"} · {thread.length}</button>
    {open && <div className="application-chat">
      <div className="application-chat-messages" aria-live="polite">
        {thread.length ? thread.map((message) => <article className={"application-chat-message " + (message.senderId === profile.id ? "mine" : "")} key={message.id}><div><strong>{message.senderId === profile.id ? "Du" : otherName}</strong><small>{dateLabel(message.createdAt.slice(0, 10))}</small></div><p>{message.body}</p></article>) : <p className="muted">Noch keine Nachrichten. Schreibe die erste Nachricht.</p>}
      </div>
      <form className="application-chat-form" onSubmit={submit}><textarea value={draft} onChange={(event) => setDraft(event.target.value)} rows={2} maxLength={2000} placeholder="Nachricht schreiben ..." required /><button className="btn btn-primary btn-small" disabled={busy || !draft.trim()}>{busy ? "Sendet ..." : "Senden"} <Send size={14} /></button></form>
    </div>}
  </div>;
}

function ReviewComposer({ application, listing }: { application: Application; listing?: Listing }) {
  const { profile, reviews, createReview } = usePlatform();
  const toast = useToast();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  if (!profile || application.status !== "completed" || (profile.id !== application.applicantId && profile.id !== application.providerId)) return null;
  const existing = reviews.find((review) => review.applicationId === application.id && review.reviewerId === profile.id);
  const revieweeName = profile.id === application.applicantId ? (listing?.providerName || "Anbieter") : application.applicantName;
  if (existing) return <div className="review-existing"><span className="review-stars">{"★".repeat(existing.rating)}{"☆".repeat(5 - existing.rating)}</span><small>Du hast {revieweeName} bereits bewertet.</small></div>;
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try { await createReview(application.id, rating, comment); toast("Bewertung veröffentlicht."); }
    catch (error) { toast(error instanceof Error ? error.message : "Bewertung fehlgeschlagen.", "error"); }
    finally { setBusy(false); }
  };
  return <form className="review-composer" onSubmit={submit}><strong>Wie zuverlässig war die Zusammenarbeit mit {revieweeName}?</strong><div className="review-composer-fields"><label>Bewertung<select value={rating} onChange={(event) => setRating(Number(event.target.value))}><option value={5}>5 – Sehr zuverlässig</option><option value={4}>4 – Zuverlässig</option><option value={3}>3 – In Ordnung</option><option value={2}>2 – Unzuverlässig</option><option value={1}>1 – Sehr unzuverlässig</option></select></label><label>Kommentar (optional)<textarea value={comment} onChange={(event) => setComment(event.target.value)} rows={2} maxLength={1000} placeholder="Sachliche Rückmeldung ..." /></label><button className="btn btn-primary btn-small" disabled={busy}>{busy ? "Speichert ..." : "Bewertung abgeben"}</button></div></form>;
}

function ReviewsPage() {
  const { reviews } = usePlatform();
  const [query, setQuery] = useState("");
  const filteredReviews = reviews.filter((review) =>
    [review.revieweeName, review.reviewerName, review.listingTitle, review.comment]
      .some((value) => value.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()))
  );
  const average = reviews.length ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length : 0;
  return <div className="page-wrap"><div className="container narrow-container"><div className="page-intro compact-intro"><div><span className="eyebrow green-eyebrow">Transparenz</span><h1>Bewertungs-<em>feed.</em></h1><p>Erfahrungen zu abgeschlossenen Einsätzen und zur Zuverlässigkeit der Beteiligten.</p></div></div>
    <div className="stats-grid"><div className="stat-card"><div className="stat-icon"><Star /></div><span>Durchschnitt</span><strong>{reviews.length ? average.toFixed(1) + " / 5" : "–"}</strong></div><div className="stat-card"><div className="stat-icon"><ClipboardCheck /></div><span>Bewertungen</span><strong>{reviews.length}</strong></div></div>
    <label className="review-search">Nach Angebot oder Person suchen<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="z. B. SV West oder Jugendtraining ..." /></label>
    <div className="review-feed">{filteredReviews.map((review) => <article className="review-card" key={review.id}><div className="review-card-head"><strong>{review.revieweeName}</strong><span className="review-stars">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</span></div><small>{review.listingTitle} · bewertet von {review.reviewerName} · {dateLabel(review.createdAt)}</small>{review.comment ? <p>{review.comment}</p> : <p className="muted">Ohne Kommentar bewertet.</p>}</article>)}{!filteredReviews.length && <div className="empty-state"><div className="empty-icon"><Star /></div><h3>{reviews.length ? "Keine passenden Bewertungen" : "Noch keine Bewertungen"}</h3><p>{reviews.length ? "Ändere den Suchbegriff." : "Nach abgeschlossenen Einsätzen können sich Bewerber und Anbieter gegenseitig bewerten."}</p></div>}</div>
  </div></div>;
}

function PointsPage() {
  const { profile, hoursRequests, listings } = usePlatform();
  if (!profile) return null;
  const verified = hoursRequests.filter((item) => item.userId === profile.id && item.status === "verified");
  const total = verified.reduce((sum, item) => sum + item.hours, 0);
  return <div className="page-wrap"><div className="container narrow-container"><div className="page-intro compact-intro"><div><span className="eyebrow green-eyebrow">{t("Dein Engagement zählt")}</span><h1>{t("Meine")} <em>{t("Punkte.")}</em></h1><p>{t("Jede bestätigte Stunde zählt als ein Punkt. Nur bestätigte Stunden fließen in deinen Nachweis ein.")}</p></div></div>
    <div className="points-hero"><div className="points-hero-icon"><Award size={32} /></div><span>{t("Dein bestätigtes Engagement")}</span><strong>{total.toLocaleString("de-DE")} <small>{t("Punkte")}</small></strong><div className="points-hero-foot"><span><Clock3 size={15} /> {total.toLocaleString("de-DE")} Stunden bestätigt</span><span><BadgeCheck size={15} /> {verified.length} Bestätigungen</span></div></div>
    <SectionHeading title="Punkteverlauf" description="Eine Übersicht aller vom Anbieter bestätigten Stunden." />
    <div className="points-history">{verified.length ? verified.map((item) => <div className="points-row" key={item.id}><div className="points-row-icon"><CheckCircle2 /></div><div><strong>{listings.find((listing) => listing.id === item.listingId)?.title || "Ehrenamtliche Tätigkeit"}</strong><span>{item.period} · bestätigt am {dateLabel(item.verifiedAt || item.createdAt)}</span></div><strong className="points-earned">+{item.hours} Punkte</strong></div>) : <div className="empty-state"><div className="empty-icon"><Award /></div><h3>{t("Dein Punktestand startet hier.")}</h3><p>{t("Reiche nach einem angenommenen Einsatz deine geleisteten Stunden ein. Der Anbieter bestätigt sie anschließend.")}</p><Link className="btn btn-outline" to="/angebote">{t("Ehrenamt entdecken")}</Link></div>}</div>
    <div className="notice-box"><ShieldCheck size={20} /><p><strong>{t("Fair und nachvollziehbar:")}</strong> {t("Du kannst dir selbst keine Punkte geben. Erst wenn der jeweilige Anbieter deine Stunden bestätigt, werden sie deinem Konto gutgeschrieben.")}</p></div>
  </div></div>;
}

function CertificatesPage() {
  const { profile, hoursRequests, listings } = usePlatform();
  const toast = useToast();
  if (!profile) return null;
  const verified = hoursRequests.filter((item) => item.userId === profile.id && item.status === "verified");
  const hours = verified.reduce((sum, item) => sum + item.hours, 0);
  const createPdf = () => {
    if (!verified.length) { toast("Es gibt noch keine bestätigten Tätigkeiten.", "error"); return; }
    const doc = new jsPDF();
    doc.setFillColor(16, 42, 67); doc.rect(0, 0, 210, 57, "F");
    doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(23); doc.text("Mitwirklich", 18, 24);
    doc.setFont("helvetica", "normal"); doc.setFontSize(11); doc.text("NACHWEIS EHRENAMTLICHEN ENGAGEMENTS", 18, 37);
    doc.setTextColor(20, 42, 61); doc.setFont("helvetica", "bold"); doc.setFontSize(24); doc.text("Engagement-Nachweis", 18, 79);
    doc.setFont("helvetica", "normal"); doc.setFontSize(12); doc.text("Dieser Nachweis dokumentiert die auf der Plattform bestätigten Tätigkeiten von:", 18, 94);
    doc.setFont("helvetica", "bold"); doc.setFontSize(17); doc.text(displayName(profile), 18, 107);
    doc.setFont("helvetica", "normal"); doc.setFontSize(11); doc.text("Bestätigte Stunden", 18, 127); doc.text("Gesammelte Punkte", 111, 127);
    doc.setFont("helvetica", "bold"); doc.setFontSize(22); doc.text(String(hours), 18, 140); doc.text(String(hours), 111, 140);
    doc.setDrawColor(220, 229, 232); doc.line(18, 152, 192, 152);
    doc.setFont("helvetica", "bold"); doc.setFontSize(12); doc.text("Bestätigte Tätigkeiten", 18, 164);
    let y = 175;
    verified.forEach((item, index) => {
      const name = listings.find((listing) => listing.id === item.listingId)?.title || "Ehrenamtliche Tätigkeit";
      doc.setFont("helvetica", "bold"); doc.setFontSize(10); doc.text(name.slice(0, 70), 18, y);
      doc.setFont("helvetica", "normal"); doc.text(item.period + " · " + item.hours + " Stunden · bestätigt durch " + (listings.find((listing) => listing.id === item.listingId)?.providerName || "Anbieter"), 18, y + 6);
      y += 16;
      if (y > 252 && index < verified.length - 1) { doc.addPage(); y = 24; }
    });
    if (y > 262) { doc.addPage(); y = 24; }
    doc.setDrawColor(220, 229, 232); doc.line(18, 272, 192, 272);
    doc.setFont("helvetica", "normal"); doc.setFontSize(8);
    const certificateId = "KZ-" + crypto.randomUUID().slice(0, 8).toUpperCase();
    doc.text("Ausgestellt am " + new Date().toLocaleDateString(currentLocale()) + " · Zertifikats-ID: " + certificateId, 18, 281);
    doc.text("Plattform-Nachweis. Kein staatlich anerkannter Abschluss oder amtliches Zeugnis.", 18, 287);
    doc.save("ehrenamtsnachweis-mitwirklich.pdf");
    toast("Dein PDF-Nachweis wurde erstellt.");
  };
  return <div className="page-wrap"><div className="container narrow-container"><div className="page-intro compact-intro"><div><span className="eyebrow green-eyebrow">{t("Dein Engagement auf Papier")}</span><h1>{t("Meine")} <em>{t("Zertifikate.")}</em></h1><p>{t("Erstelle einen persönlichen PDF-Nachweis deiner bestätigten Tätigkeiten.")}</p></div></div>
    <div className="certificate-preview"><div className="certificate-top"><span className="brand-mark"><HeartHandshake /></span><span>{t("KLEINAMT ZEIGEN · ENGAGEMENT-NACHWEIS")}</span></div><div className="certificate-content"><span className="eyebrow green-eyebrow">{t("Persönlicher Nachweis")}</span><h2>{t("Engagement,")}<br /><em>{t("das zählt.")}</em></h2><p>{t("Dieser Nachweis dokumentiert die auf der Plattform bestätigten ehrenamtlichen Tätigkeiten von")}</p><strong className="certificate-name">{displayName(profile)}</strong><div className="certificate-stats"><div><strong>{hours}</strong><span>{t("Stunden bestätigt")}</span></div><div><strong>{hours}</strong><span>{t("Punkte gesammelt")}</span></div><div><strong>{verified.length}</strong><span>{t("Tätigkeiten")}</span></div></div><span className="certificate-date">Ausgestellt am {new Date().toLocaleDateString("de-DE")}</span></div><div className="certificate-bottom"><span>{t("mitwirklichzeigen.de · Plattform-Nachweis")}</span><ShieldCheck size={19} /></div></div>
    <button className="btn btn-primary btn-block certificate-download" onClick={createPdf} disabled={!verified.length}><FileDown size={18} /> {t("PDF-Zertifikat erstellen")}</button>
    <p className="legal-footnote">Hinweis: Dieser von der Plattform erzeugte Tätigkeitsnachweis dokumentiert bestätigte Angaben. Er ist kein staatlich anerkannter Abschluss, amtliches Zeugnis oder Ersatz für eine offizielle Bescheinigung des jeweiligen Trägers.</p>
  </div></div>;
}

function AdminPage() {
  const { listings, reports, reviews, updateListing, removeReview, reviewReport } = usePlatform();
  const toast = useToast();
  const run = async (fn: () => Promise<void>, success: string) => {
    try { await fn(); toast(success); }
    catch (error) { toast(error instanceof Error ? error.message : "Aktion fehlgeschlagen.", "error"); }
  };
  return <div className="page-wrap"><div className="container">
    <div className="page-intro"><div><span className="eyebrow green-eyebrow">{t("Plattformverwaltung")}</span><h1>{t("Admin-")}<em>{t("Bereich.")}</em></h1><p>{t("Prüfe gemeldete Inhalte und verwalte veröffentlichte Angebote.")}</p></div><span className="admin-access-tag"><ShieldCheck size={16} /> {t("Administratorzugang")}</span></div>
    <div className="stats-grid"><div className="stat-card"><div className="stat-icon"><BriefcaseBusiness /></div><span>{t("Angebote")}</span><strong>{listings.filter((item) => !item.demo).length}</strong></div><div className="stat-card"><div className="stat-icon"><AlertTriangle /></div><span>{t("Offene Meldungen")}</span><strong>{reports.filter((report) => report.status === "open").length}</strong></div><div className="stat-card"><div className="stat-icon"><Star /></div><span>Bewertungen</span><strong>{reviews.length}</strong></div></div>
    <section className="dashboard-block"><SectionHeading title="Gemeldete Inhalte" description="Prüfe Meldungen und entferne bei Bedarf das betroffene Angebot." /><div className="provider-app-list">
      {reports.map((report) => {
        const listing = listings.find((item) => item.id === report.listingId);
        return <div className="provider-app-card" key={report.id}>
          <div className="provider-app-heading"><strong>{listing?.title || "Angebot nicht mehr vorhanden"}</strong><span className={"status-pill " + (report.status === "open" ? "status-pending" : "status-neutral")}>{report.status === "open" ? "Offen" : "Geprüft"}</span></div>
          <p>{report.reason}</p><small>{dateLabel(report.createdAt)}</small>
          <div className="provider-app-actions">
            {report.status === "open" && <button className="btn btn-outline btn-small" onClick={() => void run(() => reviewReport(report.id), "Meldung als geprüft markiert.")}>Als geprüft markieren</button>}
            {listing && listing.status !== "removed" && <button className="btn btn-danger-outline btn-small" onClick={() => void run(() => updateListing(listing.id, { status: "removed" }), "Angebot entfernt.")}>Angebot entfernen</button>}
          </div>
        </div>;
      })}
      {!reports.length && <EmptyInline text="Aktuell liegen keine Meldungen vor." />}
    </div></section>
    <section className="dashboard-block"><SectionHeading title="Alle Inserate" description="Entferne problematische oder unangebrachte Veröffentlichungen." /><div className="provider-list">
      {listings.filter((item) => !item.demo && item.status !== "removed").map((listing) => <div className="provider-list-item" key={listing.id}><img src={listing.image} alt="" /><div className="provider-list-info"><strong>{listing.title}</strong><span>{listing.providerName} · {listing.city}</span></div><button className="btn btn-danger-outline btn-small" onClick={() => { if (window.confirm("Dieses Angebot wirklich aus der öffentlichen Plattform entfernen?")) void run(() => updateListing(listing.id, { status: "removed" }), "Angebot entfernt."); }}>{t("Entfernen")}</button></div>)}
      {!listings.some((item) => !item.demo && item.status !== "removed") && <EmptyInline text="Aktuell keine aktiven Inserate in der Datenbank." />}
    </div></section>
    <section className="dashboard-block"><SectionHeading title="Bewertungen moderieren" description="Entferne beleidigende, persönliche oder sachfremde Bewertungen." /><div className="provider-app-list">
      {reviews.map((review) => <div className="provider-app-card" key={review.id}><div className="review-card-head"><strong>{review.revieweeName}</strong><span className="review-stars">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</span></div><small>{review.listingTitle} · von {review.reviewerName} · {dateLabel(review.createdAt)}</small>{review.comment && <p>{review.comment}</p>}<div className="provider-app-actions"><button className="btn btn-danger-outline btn-small" onClick={() => { if (window.confirm("Diese Bewertung endgültig löschen?")) void run(() => removeReview(review.id), "Bewertung gelöscht."); }}>Bewertung löschen</button></div></div>)}
      {!reviews.length && <EmptyInline text="Noch keine Bewertungen vorhanden." />}
    </div></section>
  </div></div>;
}

function InfoPage() {
  return <div className="page-wrap"><div className="container narrow-container"><div className="page-intro compact-intro"><div><span className="eyebrow green-eyebrow">{t("Über die Plattform")}</span><h1>{t("So funktioniert's")} <em>– Schritt für Schritt.</em></h1><p>{t("Mitwirklich verbindet Menschen, die sich engagieren möchten, mit Vereinen, Initiativen und sozialen Projekten.")}</p></div></div>
    <div className="info-step-list"><div><span>01</span><div><h2>{t("Finde dein Ehrenamt")}</h2><p>{t("Durchsuche Angebote nach Ort, Kategorie, Fähigkeiten und Zeitaufwand. Mit einem Profil erhältst du Empfehlungen, die zu deinen Interessen passen.")}</p></div></div><div><span>02</span><div><h2>{t("Bewirb dich direkt")}</h2><p>{t("Schicke eine kurze Nachricht an den Anbieter. Deine privaten Kontaktdaten werden nicht öffentlich angezeigt. Der Anbieter kann deine Bewerbung annehmen oder ablehnen.")}</p></div></div><div><span>03</span><div><h2>{t("Engagiere dich vor Ort")}</h2><p>{t("Stimme die Details direkt mit der Organisation ab. Gerade bei Minderjährigen sind geeignete Begleitung, Aufsicht und Schutzregeln des Trägers wichtig.")}</p></div></div><div><span>04</span><div><h2>{t("Stunden bestätigen lassen")}</h2><p>{t("Nach deinem Einsatz trägst du die geleisteten Stunden ein. Der Anbieter überprüft deine Meldung. Erst danach erhältst du Punkte.")}</p></div></div><div><span>05</span><div><h2>{t("Mach deinen Einsatz sichtbar")}</h2><p>{t("Exportiere deine bestätigten Tätigkeiten als PDF-Nachweis. Das Dokument ist ein Plattform-Nachweis und kein amtliches Zeugnis.")}</p></div></div></div>
    <div className="notice-box"><ShieldCheck size={20} /><p><strong>{t("Sicher engagieren:")}</strong> {t("Vereinbare erste Treffen über den verantwortlichen Träger, teile keine sensiblen Daten öffentlich und melde problematische Angebote. Minderjährige sollten nur in altersgerechten, beaufsichtigten Rahmen teilnehmen.")}</p></div>
    <div className="center-action"><Link to="/registrieren" className="btn btn-primary">{t("Jetzt starten")} <ArrowRight size={17} /></Link></div>
  </div></div>;
}

function LegalPage({ kind }: { kind: "privacy" | "imprint" }) {
  const privacy = kind === "privacy";
  return <div className="page-wrap"><div className="container narrow-container legal-page"><span className="eyebrow green-eyebrow">Rechtliche Informationen · Entwurf</span><h1>{privacy ? "Datenschutz" : "Impressum"}<em>.</em></h1><div className="draft-banner"><AlertTriangle size={18} /> <span>ENTWURF – vor einem realen Betrieb rechtlich prüfen und vervollständigen.</span></div>
    {privacy ? <>
      <h2>1. Verantwortliche Stelle</h2><p>Verantwortlich für diese Plattform ist der jeweilige Betreiber. Name, ladungsfähige Anschrift und Kontaktmöglichkeit müssen vor einer Veröffentlichung ergänzt werden.</p>
      <h2>2. Verarbeitete Daten</h2><p>Je nach Nutzung können Kontaktdaten, Profilangaben, Interessen, Fähigkeiten, Inserate, Bewerbungen und bestätigte Stunden verarbeitet werden. Es sollen nur Daten gespeichert werden, die für Vermittlung, Kontoverwaltung und Nachweise erforderlich sind.</p>
      <h2>3. Zweck und Rechtsgrundlage</h2><p>Die Verarbeitung dient der Bereitstellung der Plattform, der Vermittlung von Engagement und der Dokumentation bestätigter Tätigkeiten. Die konkreten Rechtsgrundlagen und Aufbewahrungsfristen müssen vom Betreiber verbindlich festgelegt werden.</p>
      <h2>4. Sichtbarkeit und Empfänger</h2><p>Private E-Mail-Adressen und Kontaktdaten werden nicht öffentlich angezeigt. Bewerbungsdaten erhalten nur die für das jeweilige Angebot zuständigen Anbieter und berechtigte Administrierende.</p>
      <h2>5. Minderjährige</h2><p>Bei Angeboten für Minderjährige sind altersgerechte Informationen, geeignete Schutzmaßnahmen und die jeweils geltenden Einwilligungs- und Aufsichtsanforderungen zu berücksichtigen. Die Plattform ersetzt keine Schutzkonzepte der Träger.</p>
      <h2>6. Hosting und Supabase</h2><p>Bei einer späteren Produktivschaltung müssen Hosting-Anbieter, Speicherorte, Auftragsverarbeitung, Zugriffsprotokolle und Löschkonzepte transparent benannt werden. Es dürfen keine Zugangsschlüssel im öffentlichen Quellcode liegen.</p>
      <h2>7. Rechte betroffener Personen</h2><p>Informationen zu Auskunft, Berichtigung, Löschung, Einschränkung, Datenübertragbarkeit und Beschwerdemöglichkeiten sind durch den Betreiber zu ergänzen. Ein produktiver Löschprozess muss technisch eingerichtet sein.</p>
    </> : <>
      <h2>Angaben gemäß § 5 DDG</h2><p>[Name des Betreibers / der verantwortlichen Organisation]<br />[Straße und Hausnummer]<br />[Postleitzahl und Ort]<br />Deutschland</p>
      <h2>Kontakt</h2><p>E-Mail: [Kontaktadresse ergänzen]<br />Telefon: [optional]</p>
      <h2>Verantwortlich für den Inhalt</h2><p>[Name und Anschrift ergänzen]</p>
      <h2>Hinweis zum Projektstatus</h2><p>„Mitwirklich“ ist in dieser Version ein Prototyp für einen schulischen Seminarkurs. Beispieldaten sind entsprechend gekennzeichnet. Vor einem öffentlichen Betrieb sind Anbieterangaben, rechtliche Pflichtinformationen und die tatsächliche Datenverarbeitung zu prüfen.</p>
    </>}
  </div></div>;
}

function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  return <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}><div className="modal-card" role="dialog" aria-modal="true" aria-label={title}><div className="modal-heading"><h2>{title}</h2><button className="icon-btn" onClick={onClose} aria-label="Schließen"><X /></button></div>{children}</div></div>;
}

function EmptyInline({ text }: { text: string }) { return <div className="empty-inline"><CircleHelp size={18} /><span>{text}</span></div>; }
function statusLabel(status: string) { return t(({ pending: "Ausstehend", accepted: "Angenommen", rejected: "Abgelehnt", completed: "Abgeschlossen" } as Record<string, string>)[status] || status); }

function NotFound() { return <div className="page-wrap"><div className="container"><div className="empty-state"><h1>{t("Diese Seite gibt es nicht.")}</h1><Link to="/" className="btn btn-primary">{t("Zur Startseite")}</Link></div></div></div>; }

export default function App() {
  return <LanguageProvider><PlatformProvider><ToastProvider><AppFrame /></ToastProvider></PlatformProvider></LanguageProvider>;
}