import { z } from "zod";
import { UserRole } from "../../constants";

export const suspendUserSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    isSuspended: z.boolean(),
    reason: z.string().trim().max(300).optional(),
  }),
});

export const updateUserRoleSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    role: z.nativeEnum(UserRole),
  }),
});
