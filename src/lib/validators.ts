import { z } from "zod";

export const createIssueSchema = z.object({
  title: z.string().trim().min(5, "Title must be at least 5 characters").max(140),
  description: z.string().trim().min(10, "Description must be at least 10 characters").max(3000),
  categoryId: z.string().min(1, "Please select a category"),
  buildingId: z.string().min(1, "Please select a building"),
  campusId: z.string().optional(),
  floor: z.string().trim().max(40).optional().nullable(),
  locationDetail: z.string().trim().max(160).optional().nullable(),
  latitude: z.number().min(-90).max(90).optional().nullable(),
  longitude: z.number().min(-180).max(180).optional().nullable(),
  urgency: z.enum(["LOW", "MEDIUM", "HIGH", "EMERGENCY"]).default("MEDIUM"),
  isImmediateDanger: z.boolean().default(false),
  originalLanguage: z.string().default("en"),
  photos: z
    .array(
      z.object({
        url: z.string().url(),
        publicId: z.string().optional().nullable(),
        caption: z.string().optional().nullable(),
      })
    )
    .max(6)
    .optional(),
});

export const updateIssueSchema = z.object({
  status: z
    .enum([
      "SUBMITTED",
      "UNDER_REVIEW",
      "ASSIGNED",
      "IN_PROGRESS",
      "AWAITING_VERIFICATION",
      "RESOLVED",
      "REOPENED",
    ])
    .optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).optional(),
  note: z.string().trim().max(1000).optional(),
  assignToStaffId: z.string().optional().nullable(),
});

export const workNoteSchema = z.object({
  content: z.string().trim().min(2, "Note cannot be empty").max(1500),
  isInternal: z.boolean().default(false),
});

export const feedbackSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(1000).optional().nullable(),
  resolved: z.boolean().default(true),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(80),
  email: z.string().trim().email("Valid email required"),
  password: z.string().min(6, "Password must be at least 6 characters").max(100),
  department: z.string().trim().max(80).optional(),
  studentId: z.string().trim().max(40).optional(),
});

export const buildingUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  code: z.string().trim().min(1).max(20).optional(),
  type: z.string().trim().min(2).max(40).optional(),
  floors: z.number().int().min(1).max(50).optional(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  description: z.string().trim().max(400).optional().nullable(),
});

export const buildingCreateSchema = z.object({
  campusId: z.string().min(1),
  code: z.string().trim().min(1).max(20),
  name: z.string().trim().min(2).max(120),
  type: z.string().trim().min(2).max(40).default("Academic"),
  floors: z.number().int().min(1).max(50).default(4),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  description: z.string().trim().max(400).optional().nullable(),
});

export const categoryCreateSchema = z.object({
  name: z.string().trim().min(2).max(60),
  slug: z.string().trim().min(2).max(60),
  description: z.string().trim().max(240).optional().nullable(),
  icon: z.string().default("Wrench"),
  color: z.string().default("#14b8a6"),
  impactWeight: z.number().int().min(1).max(5).default(2),
  defaultSlaHours: z.number().int().min(1).max(720).default(48),
});

export const preferenceSchema = z.object({
  language: z.string().min(2).max(10).optional(),
  voiceLanguage: z.string().min(2).max(15).optional(),
  theme: z.enum(["light", "dark", "system"]).optional(),
  emailNotifications: z.boolean().optional(),
  readAloudEnabled: z.boolean().optional(),
  defaultCampusId: z.string().optional().nullable(),
});
