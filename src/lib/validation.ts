import { z } from "zod";

export const bilingualSchema = z.object({
  fr: z.string().trim().max(4000),
  ar: z.string().trim().max(4000),
});

export const textGroupSchema = z.enum([
  "topbar",
  "hero",
  "sections",
  "about",
  "transparency",
  "don",
  "parrainage",
  "benevolat",
  "contact",
  "documents",
  "footer",
]);

export const siteTextEntrySchema = z.object({
  key: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-zA-Z0-9_.-]+$/, "Clé invalide (lettres, chiffres, _ . - uniquement)"),
  group: textGroupSchema,
  label: z.string().trim().min(1).max(160),
  fr: z.string().max(4000),
  ar: z.string().max(4000),
});

export const actionSchema = z.object({
  id: z.string().optional(),
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/),
  category: bilingualSchema,
  title: bilingualSchema.refine((v) => v.fr.length > 0, "Titre français requis"),
  summary: bilingualSchema,
  intro: bilingualSchema,
  bullets: z.array(bilingualSchema).max(12),
  story: bilingualSchema,
  image: z.string().trim().min(1).max(2000),
  imageAlt: bilingualSchema,
  monthlyGoalMad: z.number().int().min(0).max(10000000).optional(),
  published: z.boolean(),
  order: z.number().int().min(0).max(999).optional(),
});

export const newsSchema = z.object({
  id: z.string().optional(),
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/),
  category: bilingualSchema,
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  title: bilingualSchema.refine((v) => v.fr.length > 0, "Titre français requis"),
  excerpt: bilingualSchema,
  paragraphs: z.array(bilingualSchema).min(1).max(30),
  image: z.string().trim().min(1).max(2000),
  imageAlt: bilingualSchema,
  featured: z.boolean(),
  published: z.boolean(),
});

export const teamMemberSchema = z.object({
  id: z.string().optional(),
  name: bilingualSchema.refine((v) => v.fr.length > 0, "Prénom requis"),
  role: bilingualSchema,
  bio: bilingualSchema,
  order: z.number().int().min(0).max(999).optional(),
});

export const testimonialSchema = z.object({
  id: z.string().optional(),
  quote: bilingualSchema.refine((v) => v.fr.length > 0, "Citation requise"),
  author: z.string().trim().min(1).max(120),
  role: bilingualSchema,
  image: z.string().trim().min(1).max(2000),
  featured: z.boolean(),
  order: z.number().int().min(0).max(999).optional(),
});

export const partnerSchema = z.object({
  id: z.string().optional(),
  name: bilingualSchema.refine((v) => v.fr.length > 0, "Nom requis"),
  type: bilingualSchema,
  url: z.string().trim().max(500).optional(),
  order: z.number().int().min(0).max(999).optional(),
});

export const childSchema = z.object({
  id: z.string().optional(),
  pseudonym: bilingualSchema.refine((v) => v.fr.length > 0, "Prénom fictif requis"),
  age: z.number().int().min(1).max(22),
  grade: bilingualSchema,
  city: bilingualSchema,
  monthlyMad: z.number().int().min(50).max(20000),
  status: z.enum(["disponible", "en_cours", "parraine"]),
  note: bilingualSchema,
  quranCircle: z.boolean(),
});

export const metricSchema = z.object({
  id: z.string(),
  value: z.string().trim().min(1).max(40),
  label: bilingualSchema,
  order: z.number().int().min(0).max(999),
});

export const pillarSchema = z.object({
  id: z.string(),
  number: z.string().trim().min(1).max(10),
  title: bilingualSchema,
  description: bilingualSchema,
  order: z.number().int().min(0).max(999),
});

export const transparencySliceSchema = z.object({
  id: z.string(),
  label: bilingualSchema,
  description: bilingualSchema,
  percentage: z.number().min(0).max(100),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  order: z.number().int().min(0).max(999),
});

export const milestoneSchema = z.object({
  id: z.string(),
  year: z.string().trim().min(2).max(20),
  description: bilingualSchema,
  order: z.number().int().min(0).max(999),
});

export const citySchema = z.object({
  id: z.string(),
  name: bilingualSchema,
  order: z.number().int().min(0).max(999),
});

export const donationTierSchema = z.object({
  id: z.string(),
  amountMad: z.number().int().min(10).max(1000000),
  label: bilingualSchema,
  impact: bilingualSchema,
  order: z.number().int().min(0).max(999),
});

export const submissionInputSchema = z.object({
  type: z.enum(["don", "parrainage", "benevolat", "contact"]),
  name: z.string().trim().min(2, "Nom requis").max(120),
  email: z.string().trim().email("Email invalide").max(160).or(z.literal("")),
  phone: z.string().trim().min(6, "Téléphone requis").max(40),
  city: z.string().trim().max(100).optional(),
  subject: z.string().trim().max(160).optional(),
  amountMad: z.number().int().min(10).max(10000000).optional(),
  frequency: z.enum(["ponctuel", "mensuel"]).optional(),
  cause: z.string().trim().max(120).optional(),
  childId: z.string().trim().max(100).optional(),
  childName: z.string().trim().max(120).optional(),
  availability: z.string().trim().max(160).optional(),
  pole: z.string().trim().max(120).optional(),
  message: z.string().trim().max(3000).optional().default(""),
});

export const userCreateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(160),
  password: z.string().min(8, "8 caractères minimum").max(128),
  role: z.enum(["admin", "editeur"]),
  active: z.boolean().default(true),
});

export const userUpdateSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  role: z.enum(["admin", "editeur"]).optional(),
  active: z.boolean().optional(),
  password: z.string().min(8, "8 caractères minimum").max(128).optional().or(z.literal("")),
});

export const sheetsConfigSchema = z.object({
  spreadsheetId: z.string().trim().max(200),
  tabName: z.string().trim().min(1).max(120),
  driveFolderId: z.string().trim().max(200),
  csvUrl: z
    .string()
    .trim()
    .max(1000)
    .refine((v) => !v || v.startsWith("https://"), "L'URL CSV doit commencer par https://"),
  autoPullEnabled: z.boolean(),
});
