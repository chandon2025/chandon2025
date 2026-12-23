import { z } from "zod";

export const updateProfileSchema = z.object({
  body: z.object({
    fullName: z.string().trim().min(2).max(120).optional(),
    university: z.string().trim().min(2).max(160).optional(),
    department: z.string().trim().min(2).max(120).optional(),
    semester: z.string().trim().min(1).max(60).optional(),
    phoneNumber: z.string().trim().min(6).max(30).optional(),
  }),
});

export const userIdParamSchema = z.object({
  params: z.object({
    id: z.string().min(1),
  }),
});
