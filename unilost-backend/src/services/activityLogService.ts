import { ActivityLogModel } from "../modules/admin/activityLog.model";

export async function logAdminAction(payload: {
  actorId: string;
  action: string;
  targetType?: string;
  targetId?: string;
  details?: Record<string, unknown>;
}) {
  try {
    await ActivityLogModel.create(payload);
  } catch {
    // Non-blocking audit log
  }
}
