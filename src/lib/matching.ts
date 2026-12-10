import type { Listing, MatchResult, UserProfile } from "../types";

export const MATCH_WEIGHTS = {
  interests: 0.35,
  skills: 0.20,
  experience: 0.20,
  location: 0.15,
  availability: 0.10
} as const;

const normalize = (value: string) => value.toLocaleLowerCase("de-DE").trim();

const containsOverlap = (left: string[], right: string[]) => {
  const rightWords = right.map(normalize);
  return left.filter((item) => rightWords.some((word) => word.includes(normalize(item)) || normalize(item).includes(word)));
};

export function rankListings(
  listings: Listing[],
  profile: UserProfile | null,
  pastCategories: string[] = []
): MatchResult[] {
  const available = listings.filter((listing) => listing.status === "active");
  if (!profile) return available.map((listing) => ({ listing, score: 0, reasons: [] }));

  return available.map((listing) => {
    const interestMatches = containsOverlap(profile.interests, [listing.category, ...listing.skills, listing.title, listing.description]);
    const skillMatches = containsOverlap(profile.skills, listing.skills);
    const experienceMatches = containsOverlap(pastCategories, [listing.category, ...listing.skills]);
    const cityMatch = normalize(profile.city) !== "" && normalize(profile.city) === normalize(listing.city);
    const weeklyHours = Number((listing.commitment.match(/\d+(?:[.,]\d+)?/) || ["0"])[0].replace(",", "."));
    const availabilityMatch = profile.preferredHours <= 0 || weeklyHours === 0 || weeklyHours <= profile.preferredHours;
    const interestScore = profile.interests.length ? Math.min(1, interestMatches.length / Math.min(3, profile.interests.length)) : 0;
    const skillScore = profile.skills.length ? Math.min(1, skillMatches.length / Math.min(2, profile.skills.length)) : 0;
    const experienceScore = pastCategories.length ? Math.min(1, experienceMatches.length / 2) : 0;
    const locationScore = cityMatch ? 1 : 0.35;
    const availabilityScore = availabilityMatch ? 1 : 0.4;
    const raw = interestScore * MATCH_WEIGHTS.interests
      + skillScore * MATCH_WEIGHTS.skills
      + experienceScore * MATCH_WEIGHTS.experience
      + locationScore * MATCH_WEIGHTS.location
      + availabilityScore * MATCH_WEIGHTS.availability;
    const reasons: string[] = [];
    if (interestMatches.length) reasons.push("Interessen: " + interestMatches.slice(0, 2).join(", "));
    if (skillMatches.length) reasons.push("Fähigkeiten: " + skillMatches.slice(0, 2).join(", "));
    if (cityMatch) reasons.push("in deinem Ort");
    if (experienceMatches.length) reasons.push("passt zu bisherigen Tätigkeiten");
    if (availabilityMatch && weeklyHours > 0) reasons.push("passender Zeitaufwand");
    return { listing, score: Math.round(raw * 100), reasons };
  }).sort((a, b) => b.score - a.score);
}

export function matchExplanation(result: MatchResult): string {
  if (!result.reasons.length) return "Entdecke diese Möglichkeit und finde heraus, ob sie zu dir passt.";
  return "Passt zu dir: " + result.reasons.slice(0, 3).join(" · ") + ".";
}