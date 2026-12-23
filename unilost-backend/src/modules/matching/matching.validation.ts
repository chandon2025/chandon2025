import { z } from "zod";
import { MatchStatus } from "../../constants";

export const updateMatchStatusSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    status: z.nativeEnum(MatchStatus),
  }),
});

export const runMatchingSchema = z.object({
  body: z
    .object({
      minScore: z.number().min(0).max(100).optional(),
    })
    .optional(),
});
