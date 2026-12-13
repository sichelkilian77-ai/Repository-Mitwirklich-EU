import { ArrowUpRight, Clock3, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import type { Listing } from "../types";
import { currentLocale, t } from "../i18n";

export function ListingCard({ listing, matchScore, compact = false }: { listing: Listing; matchScore?: number; compact?: boolean }) {
  return <article className={`listing-card ${compact ? "listing-card-compact" : ""}`}>
    <Link to={`/angebot/${listing.id}`} className="listing-photo-link" aria-label={listing.title}>
      <img className="listing-photo" src={listing.image || "https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=1200&q=80"} alt="" loading="lazy" />
      <span className="photo-tag">{t(listing.category)}</span>
      {listing.demo && <span className="demo-tag">{t("Demo")}</span>}
      {typeof matchScore === "number" && <span className="match-tag">{matchScore}% Match</span>}
    </Link>
    <div className="listing-card-body">
      <div className="listing-card-topline"><span className="eyebrow">{listing.providerName}</span><span className="muted small">{new Date(listing.createdAt).toLocaleDateString(currentLocale())}</span></div>
      <Link to={`/angebot/${listing.id}`} className="listing-title-link"><h3>{listing.title}</h3></Link>
      <p className="listing-description">{listing.description}</p>
      <div className="listing-meta">
        <span><MapPin size={15} />{listing.city}</span>
        <span><Clock3 size={15} />{listing.commitment}</span>
      </div>
      <Link to={`/angebot/${listing.id}`} className="card-link">{t("Details ansehen")} <ArrowUpRight size={16} /></Link>
    </div>
  </article>;
}
