import mongoose, { type ClientSession } from "mongoose";
import { ClaimModel } from "./claim.model";
import {
  ClaimStatus,
  ItemStatus,
  ItemType,
  NotificationType,
  UserRole,
} from "../../constants";
import { ApiError } from "../../utils/ApiError";
import {
  isTransactionUnsupportedError,
  isValidObjectId,
} from "../../utils/sanitize";
import { buildPaginationMeta, parsePagination } from "../../utils/pagination";
import { uploadMultipleBuffers } from "../../services/cloudinaryService";
import { LostItemModel } from "../lost-items/lostItem.model";
import { FoundItemModel } from "../found-items/foundItem.model";
import { createNotification } from "../notifications/notification.service";
import type { AuthenticatedUser } from "../../types";

async function resolveItemAndOwner(itemType: ItemType, itemId: string) {
  if (!isValidObjectId(itemId)) throw ApiError.badRequest("Invalid item ID");

  if (itemType === ItemType.LOST) {
    const item = await LostItemModel.findById(itemId);
    if (!item) throw ApiError.notFound("Lost item not found");
    return { item, ownerId: item.userId.toString(), title: item.title, status: item.status };
  }

  const item = await FoundItemModel.findById(itemId);
  if (!item) throw ApiError.notFound("Found item not found");
  return { item, ownerId: item.finderId.toString(), title: item.title, status: item.status };
}

export async function createClaim(
  actor: AuthenticatedUser,
  payload: {
    itemType: ItemType;
    itemId: string;
    description: string;
    proofImages?: { url: string; publicId: string }[];
    additionalInformation?: string;
  },
  files: Express.Multer.File[] = []
) {
  const { ownerId, title, status } = await resolveItemAndOwner(
    payload.itemType,
    payload.itemId
  );

  if (ownerId === actor.id) {
    throw ApiError.badRequest("You cannot submit a claim for your own item");
  }

  if (status === ItemStatus.RETURNED || status === ItemStatus.CLOSED) {
    throw ApiError.badRequest("This item is already returned or closed");
  }

  const duplicate = await ClaimModel.findOne({
    itemType: payload.itemType,
    itemId: payload.itemId,
    claimantId: actor.id,
    status: { $in: [ClaimStatus.PENDING, ClaimStatus.APPROVED] },
  });

  if (duplicate) {
    throw ApiError.conflict("You already have an active claim for this item");
  }

  const uploaded = files.length ? await uploadMultipleBuffers(files, "claims") : [];
  const proofImages = [...(payload.proofImages ?? []), ...uploaded].slice(0, 5);

  const claim = await ClaimModel.create({
    itemType: payload.itemType,
    itemId: payload.itemId,
    claimantId: actor.id,
    ownerId,
    description: payload.description,
    proofImages,
    additionalInformation: payload.additionalInformation,
    status: ClaimStatus.PENDING,
  });

  await createNotification({
    recipientId: ownerId,
    type: NotificationType.NEW_CLAIM,
    title: "New claim request",
    message: `${actor.fullName} submitted a claim for "${title}".`,
    relatedItemType: "claim",
    relatedItemId: claim._id.toString(),
  }).catch(() => undefined);

  return claim.populate([
    { path: "claimantId", select: "fullName email department avatar" },
    { path: "ownerId", select: "fullName email department avatar" },
  ]);
}

export async function listMyClaims(userId: string, query: Record<string, unknown>) {
  const { page, limit, skip } = parsePagination(query, 12);
  const filter: Record<string, unknown> = { claimantId: userId };
  if (typeof query.status === "string" && query.status.trim()) {
    filter.status = query.status.trim();
  }

  const [items, total] = await Promise.all([
    ClaimModel.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("ownerId", "fullName email department avatar"),
    ClaimModel.countDocuments(filter),
  ]);

  return { items, meta: buildPaginationMeta(page, limit, total) };
}

export async function listReceivedClaims(
  userId: string,
  query: Record<string, unknown>
) {
  const { page, limit, skip } = parsePagination(query, 12);
  const filter: Record<string, unknown> = { ownerId: userId };
  if (typeof query.status === "string" && query.status.trim()) {
    filter.status = query.status.trim();
  }

  const [items, total] = await Promise.all([
    ClaimModel.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("claimantId", "fullName email department avatar"),
    ClaimModel.countDocuments(filter),
  ]);

  return { items, meta: buildPaginationMeta(page, limit, total) };
}

export async function getClaimById(id: string, actor: AuthenticatedUser) {
  if (!isValidObjectId(id)) throw ApiError.badRequest("Invalid claim ID");
  const claim = await ClaimModel.findById(id)
    .populate("claimantId", "fullName email department avatar")
    .populate("ownerId", "fullName email department avatar");
  if (!claim) throw ApiError.notFound("Claim not found");

  const isInvolved =
    claim.claimantId._id.toString() === actor.id ||
    claim.ownerId._id.toString() === actor.id;
  const isAdmin =
    actor.role === UserRole.ADMIN || actor.role === UserRole.SUPER_ADMIN;

  if (!isInvolved && !isAdmin) {
    throw ApiError.forbidden("You do not have access to this claim");
  }

  return claim;
}

async function applyApproval(
  claimId: string,
  actor: AuthenticatedUser,
  reviewNote: string | undefined,
  session?: ClientSession
) {
  const claim = await ClaimModel.findById(claimId).session(session ?? null);
  if (!claim) throw ApiError.notFound("Claim not found");

  if (claim.claimantId.toString() === actor.id) {
    throw ApiError.forbidden("You cannot approve your own claim");
  }

  const isOwner = claim.ownerId.toString() === actor.id;
  const isAdmin =
    actor.role === UserRole.ADMIN || actor.role === UserRole.SUPER_ADMIN;
  if (!isOwner && !isAdmin) {
    throw ApiError.forbidden("Only the item owner or an admin can approve this claim");
  }

  if (claim.status !== ClaimStatus.PENDING) {
    throw ApiError.badRequest(`Claim is already ${claim.status.toLowerCase()}`);
  }

  claim.status = ClaimStatus.APPROVED;
  claim.reviewedBy = new mongoose.Types.ObjectId(actor.id);
  claim.reviewedAt = new Date();
  if (reviewNote) claim.reviewNote = reviewNote;
  await claim.save({ session });

  // Update item status to Returned inside the same transaction
  if (claim.itemType === ItemType.LOST) {
    await LostItemModel.findByIdAndUpdate(
      claim.itemId,
      { $set: { status: ItemStatus.RETURNED } },
      { session }
    );
  } else {
    await FoundItemModel.findByIdAndUpdate(
      claim.itemId,
      { $set: { status: ItemStatus.RETURNED } },
      { session }
    );
  }

  // Reject any other competing pending claims for the same item
  const competingClaims = await ClaimModel.find({
    _id: { $ne: claim._id },
    itemType: claim.itemType,
    itemId: claim.itemId,
    status: ClaimStatus.PENDING,
  }).session(session ?? null);

  if (competingClaims.length > 0) {
    await ClaimModel.updateMany(
      {
        _id: { $ne: claim._id },
        itemType: claim.itemType,
        itemId: claim.itemId,
        status: ClaimStatus.PENDING,
      },
      {
        $set: {
          status: ClaimStatus.REJECTED,
          reviewNote: "Another claim was approved for this item.",
          reviewedAt: new Date(),
        },
      },
      { session }
    );
  }

  return { claim, competingClaimantIds: competingClaims.map((c) => c.claimantId.toString()) };
}

export async function approveClaim(
  id: string,
  actor: AuthenticatedUser,
  reviewNote?: string
) {
  if (!isValidObjectId(id)) throw ApiError.badRequest("Invalid claim ID");

  let result: {
    claim: Awaited<ReturnType<typeof applyApproval>>["claim"];
    competingClaimantIds: string[];
  };

  const session = await mongoose.startSession();
  try {
    session.startTransaction();
    result = await applyApproval(id, actor, reviewNote, session);
    await session.commitTransaction();
  } catch (error) {
    await session.abortTransaction().catch(() => undefined);
    // Standalone MongoDB instances don't support replica-set transactions
    if (isTransactionUnsupportedError(error)) {
      result = await applyApproval(id, actor, reviewNote);
    } else {
      throw error;
    }
  } finally {
    await session.endSession();
  }

  const { claim, competingClaimantIds } = result;

  // Notify claimant, owner, and competing claimants
  await Promise.all([
    createNotification({
      recipientId: claim.claimantId.toString(),
      type: NotificationType.CLAIM_APPROVED,
      title: "Claim approved!",
      message: "Your ownership claim was approved. Coordinate a safe campus handoff.",
      relatedItemType: "claim",
      relatedItemId: claim._id.toString(),
    }).catch(() => undefined),
    createNotification({
      recipientId: claim.ownerId.toString(),
      type: NotificationType.ITEM_RETURNED,
      title: "Item marked as returned",
      message: "The claim has been approved and the item is now marked as Returned.",
      relatedItemType: "claim",
      relatedItemId: claim._id.toString(),
    }).catch(() => undefined),
    ...competingClaimantIds.map((claimantId) =>
      createNotification({
        recipientId: claimantId,
        type: NotificationType.CLAIM_REJECTED,
        title: "Claim closed",
        message: "Another claim was approved for this item.",
        relatedItemType: "claim",
        relatedItemId: claim._id.toString(),
      }).catch(() => undefined)
    ),
  ]);

  return claim;
}

export async function rejectClaim(
  id: string,
  actor: AuthenticatedUser,
  reviewNote?: string
) {
  if (!isValidObjectId(id)) throw ApiError.badRequest("Invalid claim ID");
  const claim = await ClaimModel.findById(id);
  if (!claim) throw ApiError.notFound("Claim not found");

  const isOwner = claim.ownerId.toString() === actor.id;
  const isAdmin =
    actor.role === UserRole.ADMIN || actor.role === UserRole.SUPER_ADMIN;
  if (!isOwner && !isAdmin) {
    throw ApiError.forbidden("Only the item owner or an admin can reject this claim");
  }

  if (claim.status !== ClaimStatus.PENDING) {
    throw ApiError.badRequest(`Claim is already ${claim.status.toLowerCase()}`);
  }

  claim.status = ClaimStatus.REJECTED;
  claim.reviewedBy = new mongoose.Types.ObjectId(actor.id);
  claim.reviewedAt = new Date();
  if (reviewNote) claim.reviewNote = reviewNote;
  await claim.save();

  await createNotification({
    recipientId: claim.claimantId.toString(),
    type: NotificationType.CLAIM_REJECTED,
    title: "Claim rejected",
    message: reviewNote
      ? `Your claim was rejected: ${reviewNote}`
      : "Your claim was rejected after review.",
    relatedItemType: "claim",
    relatedItemId: claim._id.toString(),
  }).catch(() => undefined);

  return claim;
}

export async function cancelClaim(id: string, actor: AuthenticatedUser) {
  if (!isValidObjectId(id)) throw ApiError.badRequest("Invalid claim ID");
  const claim = await ClaimModel.findById(id);
  if (!claim) throw ApiError.notFound("Claim not found");

  if (claim.claimantId.toString() !== actor.id) {
    throw ApiError.forbidden("You can only cancel your own claims");
  }

  if (claim.status !== ClaimStatus.PENDING) {
    throw ApiError.badRequest(`Only pending claims can be cancelled`);
  }

  claim.status = ClaimStatus.CANCELLED;
  await claim.save();
  return claim;
}
