export type Locale = "fr" | "ar";

export interface BilingualText {
  fr: string;
  ar: string;
}

export type TextGroup =
  | "topbar"
  | "hero"
  | "sections"
  | "about"
  | "transparency"
  | "don"
  | "parrainage"
  | "benevolat"
  | "contact"
  | "documents"
  | "footer";

export interface SiteTextEntry {
  key: string;
  group: TextGroup;
  label: string;
  fr: string;
  ar: string;
  updatedAt?: string;
}

export interface ImpactMetric {
  id: string;
  value: string;
  label: BilingualText;
  order: number;
}

export interface Pillar {
  id: string;
  number: string;
  title: BilingualText;
  description: BilingualText;
  order: number;
}

export interface ActionItem {
  id: string;
  slug: string;
  category: BilingualText;
  title: BilingualText;
  summary: BilingualText;
  intro: BilingualText;
  bullets: BilingualText[];
  story: BilingualText;
  image: string;
  imageAlt: BilingualText;
  monthlyGoalMad?: number;
  published: boolean;
  order: number;
  updatedAt: string;
}

export interface NewsItem {
  id: string;
  slug: string;
  category: BilingualText;
  date: string; // YYYY-MM-DD
  title: BilingualText;
  excerpt: BilingualText;
  paragraphs: BilingualText[];
  image: string;
  imageAlt: BilingualText;
  featured: boolean;
  published: boolean;
  updatedAt: string;
}

export interface TeamMember {
  id: string;
  name: BilingualText;
  role: BilingualText;
  bio: BilingualText;
  order: number;
}

export interface Testimonial {
  id: string;
  quote: BilingualText;
  author: string;
  role: BilingualText;
  image: string;
  featured: boolean;
  order: number;
}

export interface Partner {
  id: string;
  name: BilingualText;
  type: BilingualText;
  url?: string;
  order: number;
}

export type ChildStatus = "disponible" | "en_cours" | "parraine";

export interface SponsoredChild {
  id: string;
  pseudonym: BilingualText;
  age: number;
  grade: BilingualText;
  city: BilingualText;
  monthlyMad: number;
  status: ChildStatus;
  note: BilingualText;
  quranCircle: boolean;
  updatedAt: string;
}

export interface TransparencySlice {
  id: string;
  label: BilingualText;
  description: BilingualText;
  percentage: number;
  color: string;
  order: number;
}

export interface Milestone {
  id: string;
  year: string;
  description: BilingualText;
  order: number;
}

export interface CityItem {
  id: string;
  name: BilingualText;
  order: number;
}

export interface DonationTier {
  id: string;
  amountMad: number;
  label: BilingualText;
  impact: BilingualText;
  order: number;
}

export type SubmissionType = "don" | "parrainage" | "benevolat" | "contact";
export type SubmissionStatus = "nouveau" | "en_cours" | "traite" | "archive";

export interface Submission {
  id: string;
  reference: string;
  type: SubmissionType;
  status: SubmissionStatus;
  name: string;
  email: string;
  phone: string;
  city?: string;
  subject?: string;
  amountMad?: number;
  frequency?: "ponctuel" | "mensuel";
  cause?: string;
  childId?: string;
  childName?: string;
  availability?: string;
  pole?: string;
  message: string;
  adminNote: string;
  createdAt: string;
  updatedAt: string;
}

export interface MediaAsset {
  id: string;
  name: string;
  url: string; // /photos/... or data:image/... or https://...
  alt: BilingualText;
  source: "builtin" | "upload" | "external";
  mimeType?: string;
  sizeBytes?: number;
  createdAt: string;
}

export type UserRole = "admin" | "editeur";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  active: boolean;
  passwordHash: string; // `${salt}:${scryptHex}`
  createdAt: string;
  lastLoginAt?: string;
}

export type PublicAdminUser = Omit<AdminUser, "passwordHash">;

export interface AuditEntry {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: "create" | "update" | "delete" | "sync" | "auth" | "import";
  section: string;
  summary: string;
  createdAt: string;
}

export interface GoogleSheetsConfig {
  spreadsheetId: string;
  tabName: string;
  driveFolderId: string;
  csvUrl: string;
  autoPullEnabled: boolean;
  lastSyncAt?: string;
  lastSyncDirection?: "pull" | "push" | "csv_pull";
  lastSyncCount?: number;
  lastSyncStatus?: "ok" | "error";
  lastSyncMessage?: string;
}

export interface SiteDatabase {
  version: number;
  updatedAt: string;
  texts: SiteTextEntry[];
  metrics: ImpactMetric[];
  pillars: Pillar[];
  actions: ActionItem[];
  news: NewsItem[];
  team: TeamMember[];
  testimonials: Testimonial[];
  partners: Partner[];
  children: SponsoredChild[];
  transparency: TransparencySlice[];
  milestones: Milestone[];
  cities: CityItem[];
  donationTiers: DonationTier[];
  submissions: Submission[];
  media: MediaAsset[];
  users: AdminUser[];
  audit: AuditEntry[];
  sheets: GoogleSheetsConfig;
}

export interface PublicSiteData {
  updatedAt: string;
  texts: Record<string, BilingualText>;
  textsCount: number;
  metrics: ImpactMetric[];
  pillars: Pillar[];
  actions: ActionItem[];
  news: NewsItem[];
  team: TeamMember[];
  testimonials: Testimonial[];
  partners: Partner[];
  children: SponsoredChild[];
  transparency: TransparencySlice[];
  milestones: Milestone[];
  cities: CityItem[];
  donationTiers: DonationTier[];
  sheets: {
    spreadsheetId: string;
    tabName: string;
    driveFolderId: string;
    lastSyncAt?: string;
    lastSyncStatus?: "ok" | "error";
    lastSyncCount?: number;
    configuredRead: boolean;
    configuredWrite: boolean;
  };
}
