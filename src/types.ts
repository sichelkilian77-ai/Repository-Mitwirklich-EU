export const CATEGORIES = [
  "Sport",
  "Soziales",
  "Umwelt & Nachhaltigkeit",
  "Bildung & Nachhilfe",
  "Kultur & Veranstaltungen",
  "Tiere",
  "Gesundheit & Pflege",
  "Nachbarschaftshilfe",
  "Sonstiges"
] as const;

export type Category = typeof CATEGORIES[number];
export type Role = "volunteer" | "provider" | "admin";
export type ListingStatus = "active" | "paused" | "filled" | "removed";
export type ApplicationStatus = "pending" | "accepted" | "rejected" | "completed";
export type HoursStatus = "pending" | "verified" | "rejected";

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  city: string;
  ageGroup: string;
  role: Role;
  interests: string[];
  skills: string[];
  availability: string[];
  experience: string;
  preferredHours: number;
  providerName?: string;
  providerDescription?: string;
  website?: string;
  avatarUrl?: string;
}

export interface Listing {
  id: string;
  title: string;
  description: string;
  category: Category;
  city: string;
  image: string;
  commitment: string;
  periodStart: string;
  periodEnd: string;
  skills: string[];
  requirements: string;
  slots: number;
  providerId: string;
  providerName: string;
  createdAt: string;
  status: ListingStatus;
  demo: boolean;
  views: number;
}

export interface Application {
  id: string;
  listingId: string;
  applicantId: string;
  applicantName: string;
  message: string;
  status: ApplicationStatus;
  createdAt: string;
  providerId: string;
}

export interface ApplicationMessage {
  id: string;
  applicationId: string;
  senderId: string;
  body: string;
  createdAt: string;
}

export interface Review {
  id: string;
  applicationId: string;
  listingId: string;
  reviewerId: string;
  revieweeId: string;
  reviewerName: string;
  revieweeName: string;
  listingTitle: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface HoursRequest {
  id: string;
  applicationId: string;
  listingId: string;
  userId: string;
  userName: string;
  providerId: string;
  hours: number;
  period: string;
  note: string;
  status: HoursStatus;
  createdAt: string;
  verifiedAt?: string;
}

export interface Report {
  id: string;
  listingId: string;
  reporterId: string;
  reason: string;
  createdAt: string;
  status: "open" | "reviewed";
}

export interface PlatformState {
  profile: UserProfile | null;
  listings: Listing[];
  applications: Application[];
  hoursRequests: HoursRequest[];
  reports: Report[];
  messages: ApplicationMessage[];
  reviews: Review[];
}

export interface MatchResult {
  listing: Listing;
  score: number;
  reasons: string[];
}