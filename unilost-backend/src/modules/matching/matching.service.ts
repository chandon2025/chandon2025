import { env } from "../../config/env";
import { ItemStatus, MatchStatus, NotificationType, UserRole } from "../../constants";
import {
  categorySimilarity,
  dateProximityScore,
  getSharedKeywords,
  jaccardSimilarity,
} from "../../helpers/textSimilarity";
import { ApiError } from "../../utils/ApiError";
import { isValidObjectId } from "../../utils/sanitize";
import { buildPaginationMeta, parsePagination } from "../../utils/pagination";
import { LostItemModel } from "../lost-items/lostItem.model";
import { FoundItemModel } from "../found-items/foundItem.model";
import type { ILostItem } from "../lost-items/lostItem.interface";
import type { IFoundItem } from "../found-items/foundItem.interface";
import { createNotification } from "../notifications/notification.service";
import { MatchModel } from "./matching.model";
import type { IMatchBreakdown, IMatchWeights } from "./matching.interface";
import type { AuthenticatedUser } from "../../types";

export interface MatchCandidateInput {
  title: string;
  description: string;
  category: string;
  location: string;
  date: Date;
}

export interface MatchEvaluationResult {
  score: number;
  breakdown: IMatchBreakdown;
  weights: IMatchWeights;
  reasons: string[];
}

export function getConfiguredMatchWeights(): IMatchWeights {
  const weights: IMatchWeights = {
    category: env.MATCH_WEIGHT_CATEGORY,
    title: env.MATCH_WEIGHT_TITLE,
    description: env.MATCH_WEIGHT_DESCRIPTION,
    location: env.MATCH_WEIGHT_LOCATION,
    date: env.MATCH_WEIGHT_DATE,
  };
  return weights;
}

/**
 * Pure weighted similarity scorer (0..100).
 * Produces candidate similarity scores, NOT proof of identity.
 */
export function evaluateMatchScore(
  lost: MatchCandidateInput,
  found: MatchCandidateInput,
  weights: IMatchWeights = getConfiguredMatchWeights(),
  maxDaysWindow: number = env.MATCH_MAX_DAYS_WINDOW
): MatchEvaluationResult {
  const catSim = categorySimilarity(lost.category, found.category);
  const titleSim = jaccardSimilarity(lost.title, found.title);
  const descSim = jaccardSimilarity(lost.description, found.description);
  const locSim = jaccardSimilarity(lost.location, found.location);
  const dateSim = dateProximityScore(lost.date, found.date, maxDaysWindow);

  const weightTotal =
    weights.category +
    weights.title +
    weights.description +
    weights.location +
    weights.date;

  const norm = weightTotal > 0 ? 100 / weightTotal : 1;

  const breakdown: IMatchBreakdown = {
    categoryScore: Math.round(catSim * weights.category * norm * 10) / 10,
    titleScore: Math.round(titleSim * weights.title * norm * 10) / 10,
    descriptionScore: Math.round(descSim * weights.description * norm * 10) / 10,
    locationScore: Math.round(locSim * weights.location * norm * 10) / 10,
    dateScore: Math.round(dateSim * weights.date * norm * 10) / 10,
  };

  const score = Math.min(
    100,
    Math.round(
      breakdown.categoryScore +
        breakdown.titleScore +
        breakdown.descriptionScore +
        breakdown.locationScore +
        breakdown.dateScore
    )
  );

  const reasons: string[] = [];
  if (catSim === 1) {
    reasons.push(`Same category: ${lost.category}`);
  } else if (catSim >= 0.4) {
    reasons.push(`Similar categories (${lost.category} / ${found.category})`);
  }

  const titleKeywords = getSharedKeywords(lost.title, found.title);
  if (titleKeywords.length > 0) {
    reasons.push(`Matching title keywords: ${titleKeywords.join(", ")}`);
  }

  const descKeywords = getSharedKeywords(lost.description, found.description);
  if (descKeywords.length > 0) {
    reasons.push(`Shared description details: ${descKeywords.join(", ")}`);
  }

  if (locSim >= 0.4) {
    reasons.push(`Nearby/similar campus location (${lost.location} vs ${found.location})`);
  }

  const diffDays = Math.abs(lost.date.getTime() - found.date.getTime()) / (1000 * 60 * 60 * 24);
  if (diffDays <= 2) {
    reasons.push("Reported within 48 hours of each other");
  } else if (diffDays <= 7) {
    reasons.push(`Reported within ${Math.ceil(diffDays)} days`);
  }

  if (reasons.length === 0) {
    reasons.push("Partial similarity across item attributes");
  }

  return { score, breakdown, weights, reasons };
}

const EXCLUDED_STATUSES = [ItemStatus.RETURNED, ItemStatus.CLOSED];

async function saveMatchAndNotify(
  lostItem: ILostItem,
  foundItem: IFoundItem,
  evaluation: MatchEvaluationResult
) {
  const existing = await MatchModel.findOne({
    lostItemId: lostItem._id,
    foundItemId: foundItem._id,
  });

  if (existing) {
    existing.score = evaluation.score;
    existing.breakdown = evaluation.breakdown;
    existing.weights = evaluation.weights;
    existing.reasons = evaluation.reasons;
    await existing.save();
    return { match: existing, isNew: false };
  }

  const match = await MatchModel.create({
    lostItemId: lostItem._id,
    foundItemId: foundItem._id,
    lostOwnerId: lostItem.userId,
    finderId: foundItem.finderId,
    score: evaluation.score,
    breakdown: evaluation.breakdown,
    weights: evaluation.weights,
    reasons: evaluation.reasons,
    status: MatchStatus.SUGGESTED,
  });

  // Notify both parties about the potential match
  await Promise.all([
    createNotification({
      recipientId: lostItem.userId.toString(),
      type: NotificationType.NEW_MATCH,
      title: "Possible match found",
      message: `Your lost item "${lostItem.title}" may match found item "${foundItem.title}" (${evaluation.score}% similarity).`,
      relatedItemType: "match",
      relatedItemId: match._id.toString(),
    }).catch(() => undefined),
    createNotification({
      recipientId: foundItem.finderId.toString(),
      type: NotificationType.NEW_MATCH,
      title: "Possible owner match",
      message: `Your found item "${foundItem.title}" may match lost report "${lostItem.title}" (${evaluation.score}% similarity).`,
      relatedItemType: "match",
      relatedItemId: match._id.toString(),
    }).catch(() => undefined),
  ]);

  // Mark Open items as Matched if score is high
  if (evaluation.score >= 70) {
    if (lostItem.status === ItemStatus.OPEN) {
      await LostItemModel.findByIdAndUpdate(lostItem._id, {
        $set: { status: ItemStatus.MATCHED },
      });
    }
    if (foundItem.status === ItemStatus.OPEN) {
      await FoundItemModel.findByIdAndUpdate(foundItem._id, {
        $set: { status: ItemStatus.MATCHED },
      });
    }
  }

  return { match, isNew: true };
}

export async function runMatchingForLostItem(
  lostItem: ILostItem,
  minScore: number = env.MATCH_MIN_SCORE
) {
  if (EXCLUDED_STATUSES.includes(lostItem.status) || lostItem.isArchived) {
    return [];
  }

  const candidates = await FoundItemModel.find({
    status: { $nin: EXCLUDED_STATUSES },
    isArchived: false,
    _id: { $ne: lostItem._id },
  });

  const savedMatches = [];
  for (const foundItem of candidates) {
    const evaluation = evaluateMatchScore(
      {
        title: lostItem.title,
        description: lostItem.description,
        category: lostItem.category,
        location: lostItem.location,
        date: lostItem.lostDate,
      },
      {
        title: foundItem.title,
        description: foundItem.description,
        category: foundItem.category,
        location: foundItem.foundLocation,
        date: foundItem.foundDate,
      }
    );

    if (evaluation.score >= minScore) {
      const { match } = await saveMatchAndNotify(lostItem, foundItem, evaluation);
      savedMatches.push(match);
    }
  }

  return savedMatches;
}

export async function runMatchingForFoundItem(
  foundItem: IFoundItem,
  minScore: number = env.MATCH_MIN_SCORE
) {
  if (EXCLUDED_STATUSES.includes(foundItem.status) || foundItem.isArchived) {
    return [];
  }

  const candidates = await LostItemModel.find({
    status: { $nin: EXCLUDED_STATUSES },
    isArchived: false,
    _id: { $ne: foundItem._id },
  });

  const savedMatches = [];
  for (const lostItem of candidates) {
    const evaluation = evaluateMatchScore(
      {
        title: lostItem.title,
        description: lostItem.description,
        category: lostItem.category,
        location: lostItem.location,
        date: lostItem.lostDate,
      },
      {
        title: foundItem.title,
        description: foundItem.description,
        category: foundItem.category,
        location: foundItem.foundLocation,
        date: foundItem.foundDate,
      }
    );

    if (evaluation.score >= minScore) {
      const { match } = await saveMatchAndNotify(lostItem, foundItem, evaluation);
      savedMatches.push(match);
    }
  }

  return savedMatches;
}

export async function runFullMatchingBatch(minScore: number = env.MATCH_MIN_SCORE) {
  const lostItems = await LostItemModel.find({
    status: { $nin: EXCLUDED_STATUSES },
    isArchived: false,
  });

  let processedPairs = 0;
  for (const lostItem of lostItems) {
    const matches = await runMatchingForLostItem(lostItem, minScore);
    processedPairs += matches.length;
  }

  return { lostItemsScanned: lostItems.length, matchesFoundOrUpdated: processedPairs };
}

export async function listMatches(
  actor: AuthenticatedUser,
  query: Record<string, unknown>
) {
  const { page, limit, skip } = parsePagination(query, 12);
  const isAdmin =
    actor.role === UserRole.ADMIN || actor.role === UserRole.SUPER_ADMIN;

  const filter: Record<string, unknown> = isAdmin
    ? {}
    : { $or: [{ lostOwnerId: actor.id }, { finderId: actor.id }] };

  if (typeof query.status === "string" && query.status.trim()) {
    filter.status = query.status.trim();
  }

  const [items, total] = await Promise.all([
    MatchModel.find(filter)
      .sort({ score: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("lostItemId")
      .populate("foundItemId")
      .populate("lostOwnerId", "fullName email department avatar")
      .populate("finderId", "fullName email department avatar"),
    MatchModel.countDocuments(filter),
  ]);

  return {
    items,
    meta: buildPaginationMeta(page, limit, total),
  };
}

export async function updateMatchStatus(
  id: string,
  actor: AuthenticatedUser,
  status: MatchStatus
) {
  if (!isValidObjectId(id)) throw ApiError.badRequest("Invalid match ID");
  const match = await MatchModel.findById(id);
  if (!match) throw ApiError.notFound("Match not found");

  const isInvolved =
    match.lostOwnerId.toString() === actor.id ||
    match.finderId.toString() === actor.id;
  const isAdmin =
    actor.role === UserRole.ADMIN || actor.role === UserRole.SUPER_ADMIN;

  if (!isInvolved && !isAdmin) {
    throw ApiError.forbidden("You do not have permission to update this match");
  }

  match.status = status;
  await match.save();
  return match;
}
