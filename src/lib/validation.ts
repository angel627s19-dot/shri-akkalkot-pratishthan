import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  rememberMe: z.boolean().optional().default(false),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().trim().email("Please enter a valid email address"),
  phone: z.string().trim().min(7, "Please enter a valid phone number").max(20).optional().or(z.literal("")),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10, "Invalid reset token"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
});

export const pageSchema = z.object({
  title: z.string().trim().min(2, "Page title is required").max(180),
  slug: z
    .string()
    .trim()
    .min(2, "Page URL slug is required")
    .max(140)
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens"),
  content: z.string().min(10, "Page content is required"),
  excerpt: z.string().max(400).optional().nullable(),
  categoryId: z.string().optional().nullable(),
  status: z.enum(["PUBLISHED", "DRAFT", "ARCHIVED"]).default("DRAFT"),
  showInMenu: z.boolean().default(false),
  menuOrder: z.number().int().min(0).default(0),
  featuredImage: z.string().optional().nullable(),
  bannerImage: z.string().optional().nullable(),
  metaTitle: z.string().max(180).optional().nullable(),
  metaDescription: z.string().max(400).optional().nullable(),
  keywords: z.string().max(400).optional().nullable(),
});

export const eventSchema = z.object({
  title: z.string().trim().min(3, "Event title is required").max(180),
  marathiTitle: z.string().max(180).optional().nullable(),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(140)
    .regex(/^[a-z0-9-]+$/),
  description: z.string().trim().min(10, "Description is required"),
  category: z
    .enum(["UPCOMING_EVENT", "ANNUAL_FESTIVAL", "SPECIAL_POOJA", "CULTURAL_PROGRAM", "NOTICE"])
    .default("UPCOMING_EVENT"),
  eventDate: z.string().min(4, "Event date is required"),
  endDate: z.string().optional().nullable(),
  startTime: z.string().trim().min(2, "Start time is required"),
  endTime: z.string().optional().nullable(),
  location: z.string().trim().min(2).max(200).default("Swami Samarth Math, Sangli"),
  imageUrl: z.string().optional().nullable(),
  registrationEnabled: z.boolean().default(true),
  maxParticipants: z.number().int().positive().optional().nullable(),
  isPublished: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
});

export const eventRegistrationSchema = z.object({
  eventId: z.string().min(1),
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  email: z.string().trim().email("Valid email is required"),
  phone: z.string().trim().min(7, "Valid phone number is required").max(20),
  devoteesCount: z.coerce.number().int().min(1).max(25).default(1),
  notes: z.string().max(400).optional().nullable(),
});

export const donationOrderSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  email: z.string().trim().email("Valid email is required"),
  phone: z.string().trim().min(7, "Valid phone number is required").max(20),
  address: z.string().max(300).optional().nullable(),
  panNumber: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^([A-Z]{5}[0-9]{4}[A-Z])?$/, "Invalid PAN format")
    .optional()
    .or(z.literal("")),
  amountRupees: z.coerce.number().int().min(11, "Minimum donation is ₹11").max(10000000),
  category: z.enum(["MANDIR_SEVA", "ANNADAN_SEVA", "POOJA_SEVA", "GENERAL_FUND", "UTSAV_NIDHI"]),
  paymentMode: z.enum(["UPI", "RAZORPAY", "CARD", "NET_BANKING"]).default("RAZORPAY"),
  isAnonymous: z.boolean().optional().default(false),
  notes: z.string().max(400).optional().nullable(),
});

export const volunteerSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  email: z.string().trim().email("Valid email is required"),
  phone: z.string().trim().min(7, "Valid phone number is required").max(20),
  initiative: z.enum([
    "ANNADAN_SEVA",
    "TEMPLE_SEVA",
    "BLOOD_DONATION",
    "EDUCATION_SUPPORT",
    "EVENT_SUPPORT",
  ]),
  roleTitle: z.string().trim().min(2).max(100).optional().default("Sevadhari"),
  status: z.enum(["ACTIVE", "PENDING", "INACTIVE"]).optional(),
  serviceHours: z.coerce.number().int().min(0).max(10000).optional(),
  message: z.string().max(1000).optional().nullable(),
  photoUrl: z.string().optional().nullable(),
});

export const contactSchema = z.object({
  fullName: z.string().trim().min(2, "Name is required").max(120),
  email: z.string().trim().email("Valid email is required"),
  phone: z.string().max(20).optional().nullable(),
  subject: z.string().trim().min(3, "Subject is required").max(200),
  message: z.string().trim().min(5, "Message must be at least 5 characters").max(2000),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  name: z.string().max(100).optional(),
});

export const adminUserSchema = z.object({
  name: z.string().trim().min(2, "Full name is required").max(120),
  email: z.string().trim().email("Valid email is required"),
  phone: z.string().trim().min(7, "Mobile number is required").max(20),
  roleName: z.string().min(2, "Role is required"),
  status: z.enum(["ACTIVE", "BLOCKED", "PENDING"]).default("ACTIVE"),
  avatarUrl: z.string().optional().nullable(),
  password: z.string().min(8).optional().or(z.literal("")),
});
