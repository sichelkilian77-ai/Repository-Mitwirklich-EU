import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { initialDemoState } from "../data/demo";
import { isSupabaseConfigured, supabase } from "../lib/supabase";
import type { Application, ApplicationMessage, ApplicationStatus, HoursRequest, Listing, ListingStatus, PlatformState, Report, Review, Role, UserProfile } from "../types";

type PlatformContextValue = PlatformState & {
  loading: boolean;
  mode: "demo" | "supabase";
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (input: Omit<UserProfile, "id"> & { password: string }) => Promise<{ requiresEmailConfirmation: boolean }>;
  signOut: () => Promise<void>;
  updateProfile: (input: Partial<UserProfile>) => Promise<void>;
  createListing: (input: Omit<Listing, "id" | "createdAt" | "views" | "providerId" | "providerName" | "status" | "demo">) => Promise<void>;
  updateListing: (id: string, changes: Partial<Listing>) => Promise<void>;
  removeListing: (id: string) => Promise<void>;
  applyToListing: (listingId: string, message: string) => Promise<void>;
  setApplicationStatus: (id: string, status: ApplicationStatus) => Promise<void>;
  submitHours: (applicationId: string, hours: number, period: string, note: string) => Promise<void>;
  decideHours: (id: string, approved: boolean) => Promise<void>;
  reportListing: (listingId: string, reason: string) => Promise<void>;
  sendMessage: (applicationId: string, body: string) => Promise<void>;
  refreshMessages: () => Promise<void>;
  createReview: (applicationId: string, rating: number, comment: string) => Promise<void>;
  removeReview: (reviewId: string) => Promise<void>;
  reviewReport: (reportId: string) => Promise<void>;
  deleteAccount: () => Promise<void>;
};

const PlatformContext = createContext<PlatformContextValue | null>(null);
const STORAGE_KEY = "mitwirklich-demo-v1";
const USER_KEY = "mitwirklich-user-v1";
const DEMO_USERS_KEY = "mitwirklich-demo-users-v1";
const id = () => crypto.randomUUID();

const sampleDemoUsers: UserProfile[] = [
  {
    id: "demo-volunteer-1", email: "mia@demo.mitwirklich.de", firstName: "Mia", lastName: "Beispiel",
    city: "Stuttgart", ageGroup: "18-24", role: "volunteer",
    interests: ["Fußball", "Sport", "Kinder und Jugendliche"], skills: ["Teamarbeit", "Fußball"],
    availability: ["Nachmittags"], experience: "Ich spiele seit einigen Jahren Fußball.", preferredHours: 4
  },
  {
    id: "demo-provider-1", email: "verein@demo.mitwirklich.de", firstName: "Team", lastName: "SV West",
    city: "Stuttgart", ageGroup: "18+", role: "provider", interests: [], skills: [],
    availability: [], experience: "", preferredHours: 4,
    providerName: "SV West Stuttgart", providerDescription: "Jugend- und Breitensport in Stuttgart."
  },
  {
    id: "demo-admin-1", email: "admin@demo.mitwirklich.de", firstName: "Alex", lastName: "Admin",
    city: "Stuttgart", ageGroup: "18+", role: "admin", interests: [], skills: [],
    availability: [], experience: "", preferredHours: 4
  }
];

function getDemoProfiles(): UserProfile[] {
  try {
    const saved = localStorage.getItem(DEMO_USERS_KEY);
    if (saved) return JSON.parse(saved) as UserProfile[];
  } catch { /* recover with sample accounts */ }
  localStorage.setItem(DEMO_USERS_KEY, JSON.stringify(sampleDemoUsers));
  return sampleDemoUsers;
}

function saveDemoProfile(profile: UserProfile) {
  const profiles = getDemoProfiles().filter((item) => item.id !== profile.id && item.email.toLowerCase() !== profile.email.toLowerCase());
  localStorage.setItem(DEMO_USERS_KEY, JSON.stringify([...profiles, profile]));
  localStorage.setItem(USER_KEY, JSON.stringify(profile));
}

function readInitial(): PlatformState {
  const seed = initialDemoState();
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as PlatformState;
      const savedListings = Array.isArray(parsed.listings) ? parsed.listings : [];
      const savedIds = new Set(savedListings.map((listing) => listing.id));
      // Add new sample records without replacing or deleting user-created local listings.
      // An already removed sample ID stays removed instead of being reinserted.
      const missingExamples = seed.listings.filter((listing) => !savedIds.has(listing.id));
      return {
        ...seed,
        ...parsed,
        listings: [...savedListings, ...missingExamples],
        applications: Array.isArray(parsed.applications) ? parsed.applications : seed.applications,
        hoursRequests: Array.isArray(parsed.hoursRequests) ? parsed.hoursRequests : seed.hoursRequests,
        reports: Array.isArray(parsed.reports) ? parsed.reports : seed.reports,
        messages: parsed.messages ?? [],
        reviews: parsed.reviews ?? []
      };
    }
  } catch { /* start with fresh demo records */ }
  return seed;
}

function profileFromRow(row: Record<string, unknown>): UserProfile {
  return {
    id: String(row.id), email: String(row.email ?? ""), firstName: String(row.first_name ?? ""),
    lastName: String(row.last_name ?? ""), city: String(row.city ?? ""), ageGroup: String(row.age_group ?? "18-24"),
    role: (row.role ?? "volunteer") as Role, interests: (row.interests ?? []) as string[],
    skills: (row.skills ?? []) as string[], availability: (row.availability ?? []) as string[],
    experience: String(row.experience ?? ""), preferredHours: Number(row.preferred_hours ?? 4),
    providerName: row.provider_name ? String(row.provider_name) : undefined,
    providerDescription: row.provider_description ? String(row.provider_description) : undefined,
    website: row.website ? String(row.website) : undefined,
    avatarUrl: row.avatar_url ? String(row.avatar_url) : undefined
  };
}

function listingFromRow(row: Record<string, unknown>): Listing {
  return {
    id: String(row.id), title: String(row.title), description: String(row.description), category: row.category as Listing["category"],
    city: String(row.city), image: String(row.image_url ?? ""), commitment: String(row.commitment),
    periodStart: String(row.period_start ?? ""), periodEnd: String(row.period_end ?? ""),
    skills: (row.skills ?? []) as string[], requirements: String(row.requirements ?? ""), slots: Number(row.slots ?? 1),
    providerId: String(row.provider_id), providerName: String(row.provider_name ?? "Anbieter"),
    createdAt: String(row.created_at ?? new Date().toISOString()), status: (row.status ?? "active") as ListingStatus,
    demo: false, views: Number(row.views ?? 0)
  };
}

function applicationFromRow(row: Record<string, unknown>): Application {
  return {
    id: String(row.id), listingId: String(row.listing_id), applicantId: String(row.applicant_id),
    applicantName: String(row.applicant_name ?? "Engagierte Person"), message: String(row.message ?? ""),
    status: row.status as ApplicationStatus, createdAt: String(row.created_at ?? new Date().toISOString()),
    providerId: String(row.provider_id)
  };
}

function hoursFromRow(row: Record<string, unknown>): HoursRequest {
  return {
    id: String(row.id), applicationId: String(row.application_id), listingId: String(row.listing_id),
    userId: String(row.volunteer_id), userName: String(row.volunteer_name ?? "Engagierte Person"),
    providerId: String(row.provider_id), hours: Number(row.hours), period: String(row.period),
    note: String(row.note ?? ""), status: row.status as HoursRequest["status"],
    createdAt: String(row.created_at ?? new Date().toISOString()), verifiedAt: row.verified_at ? String(row.verified_at) : undefined
  };
}

function messageFromRow(row: Record<string, unknown>): ApplicationMessage {
  return {
    id: String(row.id), applicationId: String(row.application_id), senderId: String(row.sender_id),
    body: String(row.body ?? ""), createdAt: String(row.created_at ?? new Date().toISOString())
  };
}

function reviewFromRow(row: Record<string, unknown>): Review {
  return {
    id: String(row.id), applicationId: String(row.application_id), listingId: String(row.listing_id),
    reviewerId: String(row.reviewer_id), revieweeId: String(row.reviewee_id),
    reviewerName: String(row.reviewer_name ?? "Nutzer"), revieweeName: String(row.reviewee_name ?? "Nutzer"),
    listingTitle: String(row.listing_title ?? "Angebot"), rating: Number(row.rating ?? 0),
    comment: String(row.comment ?? ""), createdAt: String(row.created_at ?? new Date().toISOString())
  };
}

function profilePayload(profile: UserProfile) {
  return {
    id: profile.id, email: profile.email, first_name: profile.firstName, last_name: profile.lastName,
    city: profile.city, age_group: profile.ageGroup, role: profile.role, interests: profile.interests,
    skills: profile.skills, availability: profile.availability, experience: profile.experience,
    preferred_hours: profile.preferredHours, provider_name: profile.providerName ?? null,
    provider_description: profile.providerDescription ?? null, website: profile.website ?? null,
    avatar_url: profile.avatarUrl ?? null
  };
}

type AuthUserLike = {
  id: string;
  email?: string | null;
  user_metadata?: Record<string, unknown> | null;
};

function profileFromAuthUser(user: AuthUserLike, fallback: Partial<UserProfile> = {}): UserProfile {
  const metadata = user.user_metadata ?? {};
  const textValue = (key: string, fallbackValue = "") =>
    typeof metadata[key] === "string" ? String(metadata[key]) : fallbackValue;
  const arrayValue = (key: string, fallbackValue: string[] = []) =>
    Array.isArray(metadata[key])
      ? (metadata[key] as unknown[]).filter((value): value is string => typeof value === "string").slice(0, 30)
      : fallbackValue;

  return {
    id: user.id,
    email: user.email ?? fallback.email ?? "",
    firstName: textValue("firstName", fallback.firstName ?? "Neues Mitglied"),
    lastName: textValue("lastName", fallback.lastName ?? ""),
    city: textValue("city", fallback.city ?? ""),
    ageGroup: textValue("ageGroup", fallback.ageGroup ?? ""),
    role: metadata.role === "provider" || fallback.role === "provider" ? "provider" : "volunteer",
    interests: arrayValue("interests", fallback.interests ?? []),
    skills: arrayValue("skills", fallback.skills ?? []),
    availability: arrayValue("availability", fallback.availability ?? ["Nachmittags"]),
    experience: textValue("experience", fallback.experience ?? ""),
    preferredHours: Number.isFinite(Number(metadata.preferredHours))
      ? Number(metadata.preferredHours)
      : fallback.preferredHours ?? 4,
    providerName: textValue("providerName", fallback.providerName ?? "") || undefined,
    providerDescription: textValue("providerDescription", fallback.providerDescription ?? "") || undefined,
    website: textValue("website", fallback.website ?? "") || undefined,
    avatarUrl: textValue("avatarUrl", fallback.avatarUrl ?? "") || undefined
  };
}

async function ensureAuthProfile(
  client: NonNullable<typeof supabase>,
  user: AuthUserLike,
  fallback: Partial<UserProfile> = {}
): Promise<UserProfile> {
  const { data: existing, error: readError } = await client
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (readError) throw readError;
  if (existing) return profileFromRow(existing);

  // This repairs accounts that were created before the profile trigger/migration existed.
  // RLS still limits the insert to the currently authenticated user's own id.
  const profile = profileFromAuthUser(user, fallback);
  const { data: inserted, error: insertError } = await client
    .from("profiles")
    .insert(profilePayload(profile))
    .select("*")
    .single();

  if (!insertError && inserted) return profileFromRow(inserted);

  // A concurrent auth-state callback may have created the same profile first.
  const { data: retried, error: retryError } = await client
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (!retryError && retried) return profileFromRow(retried);
  throw insertError ?? retryError ?? new Error("Dein Profil konnte nicht eingerichtet werden.");
}

function friendlyAuthError(error: unknown, action: "signup" | "signin"): string {
  const authError = error as { message?: unknown; code?: unknown };
  const message = typeof authError?.message === "string" ? authError.message : "";
  const code = typeof authError?.code === "string" ? authError.code : "";
  const normalized = (code + " " + message).toLowerCase();

  if (normalized.includes("over_email_send_rate_limit") || normalized.includes("email rate limit") || normalized.includes("email rate exceeded")) {
    return "Supabase hat den Versand von Bestätigungsmails vorübergehend begrenzt. Das Limit gilt für das gesamte Projekt. Prüfe unter Supabase → Authentication → Users, ob das Konto bereits angelegt wurde. Starte vorerst keine weiteren Registrierungsversuche.";
  }
  if (normalized.includes("email_address_not_authorized")) {
    return "Der integrierte Supabase-Mailversand ist nur für freigegebene Team-Adressen gedacht. Für andere E-Mail-Adressen muss ein eigener SMTP-Mailversand eingerichtet oder die E-Mail-Bestätigung für einen begrenzten Prototyp-Test deaktiviert werden.";
  }
  if (normalized.includes("email_not_confirmed")) {
    return "Deine E-Mail-Adresse ist noch nicht bestätigt. Öffne zuerst den Bestätigungslink aus der E-Mail und melde dich danach hier an.";
  }
  if (normalized.includes("invalid_credentials") || normalized.includes("invalid login credentials")) {
    return "E-Mail-Adresse oder Passwort stimmen nicht. Prüfe auch, ob du dein Konto bereits über den Bestätigungslink aktiviert hast.";
  }
  if (normalized.includes("user already registered") || normalized.includes("already been registered")) {
    return "Für diese E-Mail-Adresse gibt es bereits ein Konto. Melde dich über „Anmelden“ an.";
  }
  if (normalized.includes("weak_password") || normalized.includes("password should be")) {
    return "Das Passwort erfüllt die Sicherheitsanforderungen von Supabase nicht. Verwende ein längeres Passwort mit mindestens 8 Zeichen.";
  }
  if (normalized.includes("invalid email") || normalized.includes("email_address_invalid")) {
    return "Bitte gib eine gültige E-Mail-Adresse ein, zum Beispiel name@beispiel.de.";
  }

  return message || (action === "signup"
    ? "Die Registrierung konnte nicht abgeschlossen werden. Bitte prüfe die Supabase-Authentifizierung und versuche es später erneut."
    : "Die Anmeldung war nicht erfolgreich. Bitte prüfe deine Zugangsdaten und die E-Mail-Bestätigung.");
}

export function PlatformProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PlatformState>(readInitial);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const loadPublicListings = useCallback(async () => {
    const client = supabase;
    if (!client) return;
    const { data: rows, error } = await client.from("listings").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    const remoteListings = (rows ?? []).map((row: any) => listingFromRow({
      ...row, provider_name: row.provider_name || "Anbieter"
    }));
    setData((current) => ({ ...current, listings: remoteListings }));
    // Reviews are public, but an older database may not have migration 0005 yet.
    const { data: reviewRows, error: reviewError } = await client.from("reviews").select("*").order("created_at", { ascending: false }).limit(100);
    if (!reviewError && reviewRows) {
      setData((current) => ({ ...current, reviews: reviewRows.map((row: any) => reviewFromRow(row)) }));
    }
  }, []);

  const loadRemote = useCallback(async (profile: UserProfile) => {
    const client = supabase;
    if (!client) return;

    // Load the listings independently first. A failed application/chat query must not
    // make otherwise-public opportunities disappear on another device.
    const { data: listingRows, error: listingError } = await client.from("listings").select("*").order("created_at", { ascending: false });
    if (listingError) throw listingError;
    const remoteListings = (listingRows ?? []).map((row: any) => listingFromRow({
      ...row, provider_name: row.provider_name || "Anbieter"
    }));
    setData((current) => ({ ...current, profile, listings: remoteListings }));
    localStorage.setItem(USER_KEY, JSON.stringify(profile));

    // Do not join private profiles here. The transaction tables already store the
    // display names and their RLS policies are independent from profile visibility.
    const [applications, hours, reports, messages, reviews] = await Promise.all([
      client.from("applications").select("*").order("created_at", { ascending: false }),
      client.from("submitted_hours").select("*").order("created_at", { ascending: false }),
      client.from("reports").select("*").order("created_at", { ascending: false }),
      client.from("application_messages").select("*").order("created_at", { ascending: true }),
      client.from("reviews").select("*").order("created_at", { ascending: false }).limit(100)
    ]);
    if (applications.error) console.warn("Bewerbungen konnten nicht geladen werden:", applications.error.message);
    if (hours.error) console.warn("Stundenmeldungen konnten nicht geladen werden:", hours.error.message);
    if (reports.error) console.warn("Meldungen konnten nicht geladen werden:", reports.error.message);
    if (messages.error) console.warn("Chats konnten nicht geladen werden:", messages.error.message);
    if (reviews.error) console.warn("Bewertungen konnten nicht geladen werden:", reviews.error.message);

    setData((current) => ({
      ...current,
      profile,
      applications: (applications.data ?? []).map((row: any) => applicationFromRow({
        ...row, applicant_name: row.applicant_name || "Engagierte Person"
      })),
      hoursRequests: (hours.data ?? []).map((row: any) => hoursFromRow({
        ...row, volunteer_name: row.volunteer_name || "Engagierte Person"
      })),
      reports: (reports.data ?? []).map((row: any) => ({ id: row.id, listingId: row.listing_id, reporterId: row.reporter_id, reason: row.reason, createdAt: row.created_at, status: row.status })),
      messages: (messages.data ?? []).map((row: any) => messageFromRow(row)),
      reviews: (reviews.data ?? []).map((row: any) => reviewFromRow(row))
    }));
  }, []);

  useEffect(() => {
    const client = supabase;
    if (!client) return;
    // Keep an already-open browser in sync with listings and incoming applications.
    // RLS determines which rows each account is allowed to see.
    const timer = window.setInterval(() => {
      if (data.profile) {
        void loadRemote(data.profile).catch((error) => console.error("Cloud-Daten konnten nicht aktualisiert werden:", error));
      } else {
        void loadPublicListings().catch((error) => console.error("Öffentliche Angebote konnten nicht aktualisiert werden:", error));
      }
    }, 15000);
    return () => window.clearInterval(timer);
  }, [data.profile, loadPublicListings, loadRemote]);

  useEffect(() => {
    const client = supabase;
    if (!client) return;
    let active = true;
    const loadForSession = async (session: { user: AuthUserLike } | null) => {
      if (!session) {
        setData((current) => ({ ...current, profile: null }));
        localStorage.removeItem(USER_KEY);
        try { await loadPublicListings(); } catch (error) { console.error("Öffentliche Angebote konnten nicht geladen werden:", error); }
        return;
      }
      if (!active) return;
      try {
        const profile = await ensureAuthProfile(client, session.user);
        if (active) await loadRemote(profile);
      } catch (error) {
        console.error("Profil oder Cloud-Daten konnten nicht geladen werden:", error);
        if (active) {
          try { await loadPublicListings(); } catch (loadError) { console.error("Öffentliche Angebote konnten nicht geladen werden:", loadError); }
        }
      }
    };

    client.auth.getSession().then(({ data: sessionData }) => {
      if (active) void loadForSession(sessionData.session);
    });
    const { data: listener } = client.auth.onAuthStateChange((_event, session) => {
      if (active) void loadForSession(session);
    });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, [loadPublicListings, loadRemote]);

  const signIn = useCallback(async (email: string, password: string) => {
    setLoading(true);
    try {
      if (supabase) {
        const { data: result, error } = await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password
        });
        if (error) throw new Error(friendlyAuthError(error, "signin"));
        if (!result.user) throw new Error("Supabase hat keinen Benutzer zurückgegeben.");
        const profile = await ensureAuthProfile(supabase, result.user);
        await loadRemote(profile);
        return;
      }
      const normalizedEmail = email.trim().toLowerCase();
      const saved = localStorage.getItem(USER_KEY);
      const currentProfile = saved ? JSON.parse(saved) as UserProfile : null;
      const existing = getDemoProfiles().find((item) => item.email.toLowerCase() === normalizedEmail);
      const profile = existing || (currentProfile && currentProfile.email.toLowerCase() === normalizedEmail
        ? currentProfile
        : { id: id(), email: normalizedEmail, firstName: "Demo", lastName: "Nutzer", city: "Stuttgart", ageGroup: "18-24", role: "volunteer" as Role, interests: ["Sport", "Soziales"], skills: ["Teamarbeit"], availability: ["Nachmittags"], experience: "", preferredHours: 4 });
      setData((current) => ({ ...current, profile }));
      saveDemoProfile(profile);
    } catch (error) {
      if (error instanceof Error && error.message !== "Invalid login credentials") throw error;
      throw new Error(friendlyAuthError(error, "signin"));
    } finally { setLoading(false); }
  }, [loadRemote]);

  const signUp = useCallback(async (input: Omit<UserProfile, "id"> & { password: string }) => {
    setLoading(true);
    try {
      const { password, ...details } = input;
      const normalizedEmail = details.email.trim().toLowerCase();
      if (supabase) {
        const { data: result, error } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            data: {
              firstName: details.firstName.trim(),
              lastName: details.lastName.trim(),
              city: details.city.trim(),
              ageGroup: details.ageGroup,
              role: details.role === "provider" ? "provider" : "volunteer",
              interests: details.interests,
              skills: details.skills,
              availability: details.availability,
              experience: details.experience,
              preferredHours: details.preferredHours,
              providerName: details.providerName ?? null,
              providerDescription: details.providerDescription ?? null
            }
          }
        });
        if (error) throw new Error(friendlyAuthError(error, "signup"));
        if (!result.user) throw new Error("Supabase hat keinen Benutzer zurückgegeben.");
        if (result.user.identities?.length === 0) {
          throw new Error("Für diese E-Mail-Adresse gibt es möglicherweise bereits ein Konto. Bitte melde dich an.");
        }

        // With Confirm Email enabled Supabase intentionally returns no session.
        // The user must confirm the email before the app can create a signed-in session.
        if (!result.session) return { requiresEmailConfirmation: true };

        const profile = await ensureAuthProfile(supabase, result.user, details);
        await loadRemote(profile);
        return { requiresEmailConfirmation: false };
      }

      const profile: UserProfile = { ...details, email: normalizedEmail, id: id() };
      setData((current) => ({ ...current, profile }));
      saveDemoProfile(profile);
      return { requiresEmailConfirmation: false };
    } catch (error) {
      if (error instanceof Error && error.message !== "Invalid login credentials") throw error;
      throw new Error(friendlyAuthError(error, "signup"));
    } finally { setLoading(false); }
  }, [loadRemote]);

  const signOut = useCallback(async () => {
    if (supabase) {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    }
    // Signing out must never delete shared demo records or the demo account itself.
    setData((current) => ({ ...current, profile: null }));
    localStorage.removeItem(USER_KEY);
  }, []);

  const updateProfile = useCallback(async (changes: Partial<UserProfile>) => {
    if (!data.profile) throw new Error("Bitte melde dich zuerst an.");
    const updated = { ...data.profile, ...changes };
    if (supabase) {
      const { error } = await supabase.from("profiles").update(profilePayload(updated)).eq("id", updated.id);
      if (error) throw error;
    }
    setData((current) => ({ ...current, profile: updated }));
    if (supabase) localStorage.setItem(USER_KEY, JSON.stringify(updated));
    else saveDemoProfile(updated);
  }, [data.profile]);

  const createListing = useCallback(async (input: Omit<Listing, "id" | "createdAt" | "views" | "providerId" | "providerName" | "status" | "demo">) => {
    const user = data.profile;
    if (!user) throw new Error("Bitte melde dich zuerst an, um eine Ehrenamtsposition zu veröffentlichen.");
    let record: Listing = {
      ...input, id: id(), createdAt: new Date().toISOString(), views: 0, providerId: user.id,
      providerName: user.providerName || [user.firstName, user.lastName].join(" "), status: "active", demo: !supabase
    };
    if (supabase) {
      const { data: row, error } = await supabase.from("listings").insert({
        provider_id: user.id, title: input.title, description: input.description, category: input.category,
        city: input.city, image_url: input.image, commitment: input.commitment, period_start: input.periodStart,
        period_end: input.periodEnd, skills: input.skills, requirements: input.requirements, slots: input.slots, status: "active"
      }).select().single();
      if (error) throw error;
      record = { ...record, id: row.id, demo: false, createdAt: row.created_at };
    }
    setData((current) => ({ ...current, listings: [record, ...current.listings] }));
  }, [data.profile]);

  const updateListing = useCallback(async (listingId: string, changes: Partial<Listing>) => {
    const listing = data.listings.find((item) => item.id === listingId);
    if (!listing || !data.profile || (listing.providerId !== data.profile.id && data.profile.role !== "admin")) throw new Error("Keine Berechtigung für dieses Inserat.");
    if (supabase && !listing.demo) {
      const payload: Record<string, unknown> = {};
      if (changes.status) payload.status = changes.status;
      if (changes.title) payload.title = changes.title;
      if (changes.description) payload.description = changes.description;
      if (changes.slots) payload.slots = changes.slots;
      const { error } = await supabase.from("listings").update(payload).eq("id", listingId);
      if (error) throw error;
    }
    setData((current) => ({ ...current, listings: current.listings.map((item) => item.id === listingId ? { ...item, ...changes } : item) }));
  }, [data.listings, data.profile]);

  const removeListing = useCallback(async (listingId: string) => {
    // Soft-delete so applications and verified-hour history remain intact.
    await updateListing(listingId, { status: "removed" });
  }, [updateListing]);

  const applyToListing = useCallback(async (listingId: string, message: string) => {
    const user = data.profile;
    const listing = data.listings.find((item) => item.id === listingId);
    if (!user || !listing) throw new Error("Angebot oder Profil nicht gefunden.");
    if (user.id === listing.providerId) throw new Error("Auf das eigene Angebot kannst du dich nicht bewerben.");
    if (data.applications.some((app) => app.listingId === listingId && app.applicantId === user.id)) throw new Error("Du hast dich bereits beworben.");
    let app: Application = { id: id(), listingId, applicantId: user.id, applicantName: [user.firstName, user.lastName].join(" "), message, status: "pending", createdAt: new Date().toISOString(), providerId: listing.providerId };
    if (supabase && !listing.demo) {
      const { data: row, error } = await supabase.from("applications").insert({
        listing_id: listingId, applicant_id: user.id, provider_id: listing.providerId, message, status: "pending"
      }).select().single();
      if (error) throw error;
      app = { ...app, id: row.id, createdAt: row.created_at };
    }
    setData((current) => ({ ...current, applications: [app, ...current.applications] }));
  }, [data.profile, data.listings, data.applications]);

  const setApplicationStatus = useCallback(async (applicationId: string, status: ApplicationStatus) => {
    const app = data.applications.find((item) => item.id === applicationId);
    if (!app || !data.profile || (app.providerId !== data.profile.id && data.profile.role !== "admin")) throw new Error("Keine Berechtigung.");
    if (supabase && !data.listings.find((listing) => listing.id === app.listingId)?.demo) {
      const { error } = await supabase.from("applications").update({ status }).eq("id", applicationId);
      if (error) throw error;
    }
    setData((current) => ({ ...current, applications: current.applications.map((item) => item.id === applicationId ? { ...item, status } : item) }));
  }, [data.applications, data.profile, data.listings]);

  const submitHours = useCallback(async (applicationId: string, hours: number, period: string, note: string) => {
    const app = data.applications.find((item) => item.id === applicationId);
    if (!app || !data.profile || app.applicantId !== data.profile.id || app.status !== "accepted") throw new Error("Nur angenommene Bewerbungen können Stunden einreichen.");
    if (!Number.isFinite(hours) || hours <= 0 || hours > 100) throw new Error("Bitte eine gültige Stundenzahl zwischen 0 und 100 angeben.");
    if (data.hoursRequests.some((request) => request.applicationId === applicationId && request.period === period)) throw new Error("Für diesen Zeitraum liegt bereits eine Stundenmeldung vor.");
    let request: HoursRequest = {
      id: id(), applicationId, listingId: app.listingId, userId: app.applicantId, userName: app.applicantName,
      providerId: app.providerId, hours, period, note, status: "pending", createdAt: new Date().toISOString()
    };
    const listing = data.listings.find((item) => item.id === app.listingId);
    if (supabase && listing && !listing.demo) {
      const { data: row, error } = await supabase.from("submitted_hours").insert({
        application_id: applicationId, listing_id: app.listingId, volunteer_id: app.applicantId,
        provider_id: app.providerId, hours, period, note, status: "pending"
      }).select().single();
      if (error) throw error;
      request = { ...request, id: row.id, createdAt: row.created_at };
    }
    setData((current) => ({ ...current, hoursRequests: [request, ...current.hoursRequests] }));
  }, [data.applications, data.profile, data.hoursRequests, data.listings]);

  const decideHours = useCallback(async (requestId: string, approved: boolean) => {
    const request = data.hoursRequests.find((item) => item.id === requestId);
    if (!request || !data.profile || (request.providerId !== data.profile.id && data.profile.role !== "admin")) throw new Error("Nur der zuständige Anbieter kann Stunden bestätigen.");
    const listing = data.listings.find((item) => item.id === request.listingId);
    if (supabase && listing && !listing.demo) {
      const { error } = await supabase.rpc("decide_submitted_hours", { p_submission_id: requestId, p_approved: approved });
      if (error) throw error;
    }
    setData((current) => ({
      ...current,
      hoursRequests: current.hoursRequests.map((item) => item.id === requestId ? { ...item, status: approved ? "verified" : "rejected", verifiedAt: approved ? new Date().toISOString() : undefined } : item),
      applications: approved ? current.applications.map((item) => item.id === request.applicationId ? { ...item, status: "completed" } : item) : current.applications
    }));
  }, [data.hoursRequests, data.profile, data.listings]);

  const reportListing = useCallback(async (listingId: string, reason: string) => {
    if (!data.profile) throw new Error("Bitte melde dich zuerst an.");
    const report: Report = { id: id(), listingId, reporterId: data.profile.id, reason, createdAt: new Date().toISOString(), status: "open" };
    const listing = data.listings.find((item) => item.id === listingId);
    if (supabase && listing && !listing.demo) {
      const { error } = await supabase.from("reports").insert({ listing_id: listingId, reporter_id: data.profile.id, reason });
      if (error) throw error;
    }
    setData((current) => ({ ...current, reports: [report, ...current.reports] }));
  }, [data.profile, data.listings]);

  const sendMessage = useCallback(async (applicationId: string, body: string) => {
    const user = data.profile;
    const app = data.applications.find((item) => item.id === applicationId);
    const cleanBody = body.trim();
    if (!user || !app || (app.applicantId !== user.id && app.providerId !== user.id)) throw new Error("Nur Bewerber und zuständiger Anbieter können diesen Chat nutzen.");
    if (!cleanBody || cleanBody.length > 2000) throw new Error("Eine Nachricht muss zwischen 1 und 2000 Zeichen lang sein.");
    let message: ApplicationMessage = { id: id(), applicationId, senderId: user.id, body: cleanBody, createdAt: new Date().toISOString() };
    if (supabase) {
      const { data: row, error } = await supabase.from("application_messages").insert({
        application_id: applicationId, sender_id: user.id, body: cleanBody
      }).select().single();
      if (error) throw error;
      message = messageFromRow(row);
    }
    setData((current) => ({ ...current, messages: [...current.messages, message] }));
  }, [data.profile, data.applications]);

  const refreshMessages = useCallback(async () => {
    if (!supabase) return;
    const { data: rows, error } = await supabase.from("application_messages").select("*").order("created_at", { ascending: true });
    if (error) throw error;
    setData((current) => ({ ...current, messages: (rows ?? []).map((row: any) => messageFromRow(row)) }));
  }, []);

  const createReview = useCallback(async (applicationId: string, rating: number, comment: string) => {
    const user = data.profile;
    const app = data.applications.find((item) => item.id === applicationId);
    const listing = app && data.listings.find((item) => item.id === app.listingId);
    if (!user || !app || !listing || (app.applicantId !== user.id && app.providerId !== user.id)) throw new Error("Diese Bewerbung gehört nicht zu deinem Konto.");
    if (app.status !== "completed") throw new Error("Eine Bewertung ist erst nach abgeschlossenem Einsatz möglich.");
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new Error("Bitte eine Bewertung zwischen 1 und 5 Sternen auswählen.");
    const commentText = comment.trim();
    if (commentText.length > 1000) throw new Error("Der Kommentar darf höchstens 1000 Zeichen lang sein.");
    if (data.reviews.some((item) => item.applicationId === applicationId && item.reviewerId === user.id)) throw new Error("Du hast diesen Einsatz bereits bewertet.");
    const revieweeId = user.id === app.applicantId ? app.providerId : app.applicantId;
    let review: Review = {
      id: id(), applicationId, listingId: app.listingId, reviewerId: user.id, revieweeId,
      reviewerName: [user.firstName, user.lastName].filter(Boolean).join(" "),
      revieweeName: user.id === app.applicantId ? listing.providerName : app.applicantName,
      listingTitle: listing.title, rating, comment: commentText, createdAt: new Date().toISOString()
    };
    if (supabase && !listing.demo) {
      const { data: row, error } = await supabase.from("reviews").insert({
        application_id: applicationId, listing_id: app.listingId, reviewer_id: user.id,
        reviewee_id: revieweeId, rating, comment: commentText
      }).select().single();
      if (error) throw error;
      review = reviewFromRow(row);
    }
    setData((current) => ({ ...current, reviews: [review, ...current.reviews] }));
  }, [data.profile, data.applications, data.listings, data.reviews]);

  const removeReview = useCallback(async (reviewId: string) => {
    if (data.profile?.role !== "admin") throw new Error("Nur Administratoren dürfen Bewertungen entfernen.");
    if (supabase) {
      const { error } = await supabase.from("reviews").delete().eq("id", reviewId);
      if (error) throw error;
    }
    setData((current) => ({ ...current, reviews: current.reviews.filter((item) => item.id !== reviewId) }));
  }, [data.profile]);

  const reviewReport = useCallback(async (reportId: string) => {
    if (data.profile?.role !== "admin") throw new Error("Nur Administratoren dürfen Meldungen bearbeiten.");
    if (supabase) {
      const { error } = await supabase.from("reports").update({ status: "reviewed" }).eq("id", reportId);
      if (error) throw error;
    }
    setData((current) => ({ ...current, reports: current.reports.map((item) => item.id === reportId ? { ...item, status: "reviewed" } : item) }));
  }, [data.profile]);

  const deleteAccount = useCallback(async () => {
    if (!data.profile) return;
    if (supabase) throw new Error("Die Kontolöschung muss aus Sicherheitsgründen über eine geschützte Edge Function im Supabase-Projekt erfolgen. Siehe README.");
    setData((current) => ({ ...current, profile: null }));
    localStorage.removeItem(USER_KEY);
  }, [data.profile]);

  const value = useMemo<PlatformContextValue>(() => ({
    ...data, loading, mode: isSupabaseConfigured ? "supabase" : "demo",
    signIn, signUp, signOut, updateProfile, createListing, updateListing, removeListing, applyToListing,
    setApplicationStatus, submitHours, decideHours, reportListing, sendMessage, refreshMessages, createReview, removeReview, reviewReport, deleteAccount
  }), [data, loading, signIn, signUp, signOut, updateProfile, createListing, updateListing, removeListing, applyToListing, setApplicationStatus, submitHours, decideHours, reportListing, sendMessage, refreshMessages, createReview, removeReview, reviewReport, deleteAccount]);

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
}

export function usePlatform() {
  const context = useContext(PlatformContext);
  if (!context) throw new Error("usePlatform muss innerhalb von PlatformProvider verwendet werden.");
  return context;
}