import { z } from "zod";
import { ReportStatus, ReportTargetType } from "../../constants";

export const createReportSchema = z.object({
  body: z.object({
    targetType: z.nativeEnum(ReportTargetType),
    targetId: z.string().min(1),
    reason: z.string().trim().min(3).max(200),
    details: z.string().trim().max(1000).optional(),
  }),
});

export const updateReportStatusSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    status: z.nativeEnum(ReportStatus),
    resolutionNote: z.string().trim().max(500).optional(),
  }),
});
