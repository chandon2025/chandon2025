import mongoose from "mongoose";
import { ReportModel } from "./report.model";
import type { ReportStatus, ReportTargetType } from "../../constants";
import { ApiError } from "../../utils/ApiError";
import { isValidObjectId } from "../../utils/sanitize";
import { buildPaginationMeta, parsePagination } from "../../utils/pagination";

export async function createReport(
  reporterId: string,
  payload: {
    targetType: ReportTargetType;
    targetId: string;
    reason: string;
    details?: string;
  }
) {
  if (!isValidObjectId(payload.targetId)) {
    throw ApiError.badRequest("Invalid target ID");
  }
  return ReportModel.create({
    reporterId,
    targetType: payload.targetType,
    targetId: payload.targetId,
    reason: payload.reason,
    details: payload.details,
  });
}

export async function listReports(query: Record<string, unknown>) {
  const { page, limit, skip } = parsePagination(query, 20);
  const filter: Record<string, unknown> = {};
  if (typeof query.status === "string" && query.status.trim()) {
    filter.status = query.status.trim();
  }
  if (typeof query.targetType === "string" && query.targetType.trim()) {
    filter.targetType = query.targetType.trim();
  }

  const [items, total] = await Promise.all([
    ReportModel.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("reporterId", "fullName email role")
      .populate("reviewedBy", "fullName email role"),
    ReportModel.countDocuments(filter),
  ]);

  return { items, meta: buildPaginationMeta(page, limit, total) };
}

export async function updateReportStatus(
  id: string,
  reviewerId: string,
  status: ReportStatus,
  resolutionNote?: string
) {
  if (!isValidObjectId(id)) throw ApiError.badRequest("Invalid report ID");
  const report = await ReportModel.findByIdAndUpdate(
    id,
    {
      $set: {
        status,
        resolutionNote,
        reviewedBy: new mongoose.Types.ObjectId(reviewerId),
        reviewedAt: new Date(),
      },
    },
    { new: true }
  );
  if (!report) throw ApiError.notFound("Report not found");
  return report;
}
