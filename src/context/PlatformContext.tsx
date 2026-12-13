import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { initialDemoState } from "../data/demo";
import { isSupabaseConfigured, supabase } from "../lib/supabase";
import type { Application, ApplicationStatus, HoursRequest, Listing, ListingStatus, PlatformState, Report, Role, UserProfile } from "../types";

type PlatformContextValue = PlatformState & {
  loading: boolean;
  mode: "demo" | "supabase";
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (input: Omit<UserProfile, "id"> & { password: string }) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (input: Partial<UserProfile>) => Promise<void>;
  createListing: (input: Omit<Listing, "id" | "createdAt" | "views" | "providerId" | "providerName" | "status" | "demo">) => Promise<void>;
  updateListing: (id: string, changes: Partial<Listing>) => Promise<void>;
  applyToListing: (listingId: string, message: string) => Promise<void>;
  setApplicationStatus: (id: string, status: ApplicationStatus) => Promise<void>;
  submitHours: (applicationId: string, hours: number, period: string, note: string) => Promise<void>;
  decideHours: (id: string, approved: boolean) => Promise<void>;
  reportListing: (listingId: string, reason: string) => Promise<void>;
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
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved) as PlatformState;
  } catch { /* start with fresh demo records */ }
  return initialDemoState();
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

export function PlatformProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PlatformState>(readInitial);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const loadRemote = useCallback(async (profile: UserProfile) => {
    if (!supabase) return;
    const [listings, applications, hours, reports] = await Promise.all([
      supabase.from("listings").select("*, profiles!listings_provider_id_fkey(provider_name, first_name, last_name)").order("created_at", { ascending: false }),
      supabase.from("applications").select("*, profiles!applications_applicant_id_fkey(first_name,last_name)"),
      supabase.from("submitted_hours").select("*, profiles!submitted_hours_volunteer_id_fkey(first_name,last_name)").order("created_at", { ascending: false }),
      supabase.from("reports").select("*")
    ]);
    if (listings.error) throw listings.error;
    if (applications.error) throw applications.error;
    if (hours.error) throw hours.error;
    if (reports.error) throw reports.error;
    const remoteListings = (listings.data ?? []).map((row: any) => listingFromRow({
      ...row, provider_name: row.provider_name || row.profiles?.provider_name || [row.profiles?.first_name, row.profiles?.last_name].filter(Boolean).join(" ") || "Anbieter"
    }));
    const remoteApps = (applications.data ?? []).map((row: any) => applicationFromRow({
      ...row, applicant_name: row.applicant_name || [row.profiles?.first_name, row.profiles?.last_name].filter(Boolean).join(" ") || "Engagierte Person"
    }));
    const remoteHours = (hours.data ?? []).map((row: any) => hoursFromRow({
      ...row, volunteer_name: row.volunteer_name || [row.profiles?.first_name, row.profiles?.last_name].filter(Boolean).join(" ") || "Engagierte Person"
    }));
    setData((current) => ({
      ...current, profile, listings: [...remoteListings, ...current.listings.filter((item) => item.demo)],
      applications: remoteApps, hoursRequests: remoteHours,
      reports: (reports.data ?? []).map((row: any) => ({ id: row.id, listingId: row.listing_id, reporterId: row.reporter_id, reason: row.reason, createdAt: row.created_at, status: row.status }))
    }));
    localStorage.setItem(USER_KEY, JSON.stringify(profile));
  }, []);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    supabase.auth.getSession().then(async ({ data: sessionData }) => {
      if (!active || !sessionData.session) return;
      const { data: row, error } = await supabase!.from("profiles").select("*").eq("id", sessionData.session.user.id).maybeSingle();
      if (error || !row || !active) return;
      try { await loadRemote(profileFromRow(row)); } catch (e) { console.error("Daten konnten nicht geladen werden", e); }
    });
    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!active || !session) return;
      const { data: row } = await supabase!.from("profiles").select("*").eq("id", session.user.id).maybeSingle();
      if (row && active) {
        try { await loadRemote(profileFromRow(row)); } catch (e) { console.error(e); }
      }
    });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, [loadRemote]);

  const signIn = useCallback(async (email: string, password: string) => {
    setLoading(true);
    try {
      if (supabase) {
        const { data: result, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        const { data: row, error: profileError } = await supabase.from("profiles").select("*").eq("id", result.user.id).single();
        if (profileError) throw profileError;
        await loadRemote(profileFromRow(row));
        return;
      }
      const saved = localStorage.getItem(USER_KEY);
      const currentProfile = saved ? JSON.parse(saved) as UserProfile : null;
      const existing = getDemoProfiles().find((item) => item.email.toLowerCase() === email.toLowerCase());
      const profile = existing || (currentProfile && currentProfile.email.toLowerCase() === email.toLowerCase()
        ? currentProfile
        : { id: id(), email, firstName: "Demo", lastName: "Nutzer", city: "Stuttgart", ageGroup: "18-24", role: "volunteer" as Role, interests: ["Sport", "Soziales"], skills: ["Teamarbeit"], availability: ["Nachmittags"], experience: "", preferredHours: 4 });
      setData((current) => ({ ...current, profile }));
      saveDemoProfile(profile);
    } finally { setLoading(false); }
  }, [loadRemote]);

  const signUp = useCallback(async (input: Omit<UserProfile, "id"> & { password: string }) => {
    setLoading(true);
    try {
      const { password, ...details } = input;
      if (supabase) {
        const { data: result, error } = await supabase.auth.signUp({ email: details.email, password });
        if (error) throw error;
        if (!result.user) throw new Error("Registrierung fehlgeschlagen.");
        const profile: UserProfile = { ...details, id: result.user.id };
        const { error: saveError } = await supabase.from("profiles").insert(profilePayload(profile));
        if (saveError) throw saveError;
        setData((current) => ({ ...current, profile }));
        localStorage.setItem(USER_KEY, JSON.stringify(profile));
      } else {
        const profile: UserProfile = { ...details, id: id() };
        setData((current) => ({ ...current, profile }));
        saveDemoProfile(profile);
      }
    } finally { setLoading(false); }
  }, []);

  const signOut = useCallback(async () => {
    if (supabase) {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    }
    const currentProfile = data.profile;
    if (!currentProfile) {
      localStorage.removeItem(USER_KEY);
      return;
    }
    const deletedId = currentProfile.id;
    setData((current) => ({
      ...current,
      profile: null,
      listings: current.listings.filter((item) => item.providerId !== deletedId),
      applications: current.applications.filter((item) => item.applicantId !== deletedId && item.providerId !== deletedId),
      hoursRequests: current.hoursRequests.filter((item) => item.userId !== deletedId && item.providerId !== deletedId),
      reports: current.reports.filter((item) => item.reporterId !== deletedId)
    }));
    localStorage.setItem(DEMO_USERS_KEY, JSON.stringify(getDemoProfiles().filter((item) => item.id !== deletedId)));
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

  const deleteAccount = useCallback(async () => {
    if (!data.profile) return;
    if (supabase) throw new Error("Die Kontolöschung muss aus Sicherheitsgründen über eine geschützte Edge Function im Supabase-Projekt erfolgen. Siehe README.");
    setData((current) => ({ ...current, profile: null }));
    localStorage.removeItem(USER_KEY);
  }, [data.profile]);

  const value = useMemo<PlatformContextValue>(() => ({
    ...data, loading, mode: isSupabaseConfigured ? "supabase" : "demo",
    signIn, signUp, signOut, updateProfile, createListing, updateListing, applyToListing,
    setApplicationStatus, submitHours, decideHours, reportListing, deleteAccount
  }), [data, loading, signIn, signUp, signOut, updateProfile, createListing, updateListing, applyToListing, setApplicationStatus, submitHours, decideHours, reportListing, deleteAccount]);

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
}

export function usePlatform() {
  const context = useContext(PlatformContext);
  if (!context) throw new Error("usePlatform muss innerhalb von PlatformProvider verwendet werden.");
  return context;
}