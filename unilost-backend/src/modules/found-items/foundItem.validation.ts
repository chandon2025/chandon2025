import { z } from "zod";
import { ItemStatus } from "../../constants";

const contactInfoSchema = z.object({
  name: z.string().trim().max(120).optional(),
  email: z.string().trim().email().optional(),
  phone: z.string().trim().max(30).optional(),
  preferredMethod: z.enum(["email", "phone", "in_app"]).optional(),
});

const imageInputSchema = z.object({
  url: z.string().url(),
  publicId: z.string().min(1),
});

export const createFoundItemSchema = z.object({
  body: z.object({
    title: z.string().trim().min(2).max(140),
    description: z.string().trim().min(5).max(2000),
    category: z.string().trim().min(2).max(80),
    foundLocation: z.string().trim().min(2).max(200),
    foundDate: z.coerce.date(),
    images: z.array(imageInputSchema).max(5).optional(),
    contactInformation: contactInfoSchema.optional(),
  }),
});

export const updateFoundItemSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    title: z.string().trim().min(2).max(140).optional(),
    description: z.string().trim().min(5).max(2000).optional(),
    category: z.string().trim().min(2).max(80).optional(),
    foundLocation: z.string().trim().min(2).max(200).optional(),
    foundDate: z.coerce.date().optional(),
    contactInformation: contactInfoSchema.optional(),
  }),
});

export const updateFoundItemStatusSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    status: z.nativeEnum(ItemStatus),
  }),
});

export const archiveFoundItemSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    isArchived: z.boolean().default(true),
  }),
});

export const deleteFoundImageSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    publicId: z.string().min(1),
  }),
});
