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

export const createLostItemSchema = z.object({
  body: z.object({
    title: z.string().trim().min(2).max(140),
    description: z.string().trim().min(5).max(2000),
    category: z.string().trim().min(2).max(80),
    location: z.string().trim().min(2).max(200),
    lostDate: z.coerce.date(),
    images: z.array(imageInputSchema).max(5).optional(),
    contactInformation: contactInfoSchema.optional(),
  }),
});

export const updateLostItemSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    title: z.string().trim().min(2).max(140).optional(),
    description: z.string().trim().min(5).max(2000).optional(),
    category: z.string().trim().min(2).max(80).optional(),
    location: z.string().trim().min(2).max(200).optional(),
    lostDate: z.coerce.date().optional(),
    contactInformation: contactInfoSchema.optional(),
  }),
});

export const updateLostItemStatusSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    status: z.nativeEnum(ItemStatus),
  }),
});

export const archiveLostItemSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    isArchived: z.boolean().default(true),
  }),
});

export const deleteImageSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    publicId: z.string().min(1),
  }),
});
