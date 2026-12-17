import type { Listing, MatchResult, UserProfile } from "../types";

export const MATCH_WEIGHTS = {
  interests: 0.35,
  skills: 0.20,
  experience: 0.20,
  location: 0.15,
  availability: 0.10
} as const;

/** Normalizes spelling and punctuation for both matching and the public search. */
export function normalizeSearchText(value: string): string {
  return value
    .toLocaleLowerCase("de-DE")
    .replace(/ß/g, "ss")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " und ")
    .replace(/[’'’]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

const STOP_WORDS = new Set(["und", "oder", "mit", "fur", "fuer", "der", "die", "das", "den", "dem", "ein", "eine", "einer", "am", "im", "in", "an", "auf", "zu", "von", "bei", "ich", "habe", "hatte", "bin", "sind", "war", "waren", "erfahrung", "bereits", "mehrere", "jahre", "seit", "als"]);

const SYNONYM_GROUPS = [
  ["fussball", "soccer"],
  ["kinder", "jugendliche", "jugendarbeit", "kinder und jugendliche", "youth", "young people"],
  ["nachhilfe", "lernunterstutzung", "lernfoerderung", "tutoring", "hausaufgabenbetreuung"],
  ["umweltschutz", "naturschutz", "klimaschutz", "nachhaltigkeit", "environmental protection"],
  ["tierschutz", "tierpflege", "tierheim", "animal care", "animal welfare"],
  ["nachbarschaftshilfe", "seniorenarbeit", "seniorenbegleitung", "community support"],
  ["integration", "inklusion", "interkultureller austausch", "migration", "flucht"],
  ["lebensmittelrettung", "tafel", "food rescue", "food bank"],
  ["programmierung", "programmieren", "coding", "softwareentwicklung"],
  ["veranstaltungsplanung", "veranstaltungen", "event planning", "events"],
  ["musik", "chor", "musizieren"],
  ["handwerk", "reparatur", "reparaturen", "reparieren", "repair", "upcycling"]
].map((group) => group.map(normalizeSearchText));

function conceptsFor(value: string): string[] {
  const normalized = normalizeSearchText(value);
  return SYNONYM_GROUPS
    .filter((group) => group.some((alias) => normalized === alias || normalized.includes(alias)))
    .map((group) => group[0]);
}

function tokensFor(value: string): string[] {
  return normalizeSearchText(value)
    .split(" ")
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token));
}

function tokenEquivalent(left: string, right: string): boolean {
  if (left === right) return true;
  return SYNONYM_GROUPS.some((group) => group.includes(left) && group.includes(right));
}

function tagSimilarity(tag: string, fields: string[]): number {
  const needle = normalizeSearchText(tag);
  if (!needle) return 0;
  const needleTokens = tokensFor(tag);
  const needleConcepts = conceptsFor(tag);
  let best = 0;

  for (const field of fields) {
    const candidate = normalizeSearchText(field);
    if (!candidate) continue;
    if (candidate === needle) best = Math.max(best, 1);
    else if (candidate.includes(needle)) best = Math.max(best, 0.96);

    const candidateConcepts = conceptsFor(field);
    if (needleConcepts.some((concept) => candidateConcepts.includes(concept))) {
      best = Math.max(best, 0.92);
    }

    if (needleTokens.length) {
      const candidateTokens = new Set(tokensFor(field));
      const matched = needleTokens.filter((token) =>
        [...candidateTokens].some((candidateToken) => tokenEquivalent(token, candidateToken))
      ).length;
      const tokenScore = matched / needleTokens.length;
      best = Math.max(best, tokenScore * (needleTokens.length === 1 ? 0.82 : 0.88));
    }
  }

  return Math.min(1, best);
}

function tagSetScore(tags: string[], fields: string[], limit: number): number {
  if (!tags.length) return 0;
  // Evaluate every selected tag. A profile with many interests must not be
  // penalized merely because the previous implementation inspected only 2–3.
  const scores = tags.map((tag) => tagSimilarity(tag, fields)).sort((a, b) => b - a);
  const best = scores[0] ?? 0;
  const topMatches = scores.slice(0, Math.min(limit, scores.length));
  const coverage = topMatches.reduce((sum, score) => sum + score, 0) / topMatches.length;
  // One strong semantic match matters, while several matches improve confidence.
  return Math.min(1, best * 0.65 + coverage * 0.35);
}

export function commitmentHoursRange(commitment: string): { min: number; max: number } | null {
  const normalized = normalizeSearchText(commitment);
  const values = [...normalized.matchAll(/\d+(?:[.,]\d+)?/g)]
    .map((match) => Number(match[0].replace(",", ".")))
    .filter((value) => Number.isFinite(value) && value >= 0);
  if (!values.length) return null;
  return { min: Math.min(...values), max: Math.max(...values) };
}

function weeklyHours(commitment: string): number | null {
  const normalized = normalizeSearchText(commitment);
  if (!normalized || /einmalig|flexibel|nach absprache|one time|once/.test(normalized)) return null;
  if (!/pro woche|wochentlich|jede woche|weekly/.test(normalized)) return null;
  const range = commitmentHoursRange(commitment);
  return range ? (range.min + range.max) / 2 : null;
}

function locationScore(profileCity: string, listingCity: string): number {
  const profile = normalizeSearchText(profileCity);
  const listing = normalizeSearchText(listingCity);
  if (!profile || !listing) return 0;
  if (profile === listing) return 1;
  if (profile.length >= 4 && listing.length >= 4 && (profile.includes(listing) || listing.includes(profile))) return 0.7;
  return 0.2;
}

export function rankListings(
  listings: Listing[],
  profile: UserProfile | null,
  pastCategories: string[] = []
): MatchResult[] {
  const available = listings.filter((listing) => listing.status === "active");
  if (!profile) {
    return available
      .map((listing) => ({ listing, score: 0, reasons: [] }))
      .sort((a, b) => b.listing.createdAt.localeCompare(a.listing.createdAt));
  }

  return available.map((listing) => {
    const listingFields = [
      listing.category,
      ...listing.skills,
      listing.title,
      listing.description,
      listing.requirements
    ].filter(Boolean);

    const dimensions: Array<{ weight: number; score: number }> = [];
    const reasons: string[] = [];

    if (profile.interests.length) {
      const score = tagSetScore(profile.interests, listingFields, 5);
      dimensions.push({ weight: MATCH_WEIGHTS.interests, score });
      if (score >= 0.34) reasons.push("passt zu deinen Interessen");
    }

    if (profile.skills.length) {
      const score = tagSetScore(profile.skills, listingFields, 4);
      dimensions.push({ weight: MATCH_WEIGHTS.skills, score });
      if (score >= 0.34) reasons.push("passt zu deinen Fähigkeiten");
    }

    const experienceTags = [
      ...pastCategories,
      ...tokensFor(profile.experience)
    ];
    if (experienceTags.length) {
      const score = tagSetScore(experienceTags, listingFields, 4);
      dimensions.push({ weight: MATCH_WEIGHTS.experience, score });
      if (score >= 0.34) reasons.push("knüpft an deine bisherigen Erfahrungen an");
    }

    if (profile.city.trim()) {
      const score = locationScore(profile.city, listing.city);
      dimensions.push({ weight: MATCH_WEIGHTS.location, score });
      if (score >= 0.7) reasons.push("in deiner Nähe bzw. deinem Ort");
    }

    const requiredHours = weeklyHours(listing.commitment);
    const preferredHours = Number(profile.preferredHours);
    if (requiredHours !== null && Number.isFinite(preferredHours) && preferredHours > 0) {
      const score = requiredHours <= preferredHours
        ? 1
        : Math.max(0.2, preferredHours / requiredHours);
      dimensions.push({ weight: MATCH_WEIGHTS.availability, score });
      if (requiredHours <= preferredHours) reasons.push("passt zu deinem wöchentlichen Zeitrahmen");
    }

    const availableWeight = dimensions.reduce((sum, item) => sum + item.weight, 0);
    const weightedScore = availableWeight
      ? dimensions.reduce((sum, item) => sum + item.score * item.weight, 0) / availableWeight
      : 0;

    return {
      listing,
      score: Math.round(weightedScore * 100),
      reasons
    };
  }).sort((a, b) => b.score - a.score || b.listing.createdAt.localeCompare(a.listing.createdAt));
}

export function matchExplanation(result: MatchResult): string {
  if (!result.reasons.length) return "Entdecke diese Möglichkeit und finde heraus, ob sie zu dir passt.";
  return "Passt zu dir: " + result.reasons.slice(0, 3).join(" · ") + ".";
}
