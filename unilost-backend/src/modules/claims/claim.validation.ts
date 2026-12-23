import { z } from "zod";
import { ItemType } from "../../constants";

const imageInputSchema = z.object({
  url: z.string().url(),
  publicId: z.string().min(1),
});

export const createClaimSchema = z.object({
  body: z.object({
    itemType: z.nativeEnum(ItemType),
    itemId: z.string().min(1),
    description: z.string().trim().min(10, "Provide clear ownership evidence (at least 10 characters)").max(1500),
    proofImages: z.array(imageInputSchema).max(5).optional(),
    additionalInformation: z.string().trim().max(1000).optional(),
  }),
});

export const reviewClaimSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z
    .object({
      reviewNote: z.string().trim().max(500).optional(),
    })
    .optional(),
});
