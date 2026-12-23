import mongoose from "mongoose";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { connectDatabase, disconnectDatabase } from "../config/database";
import { createApp } from "../app";
import { UserRole } from "../constants";
import { UserModel } from "../modules/users/user.model";

const TEST_DB_URI =
  process.env.TEST_MONGODB_URI || "mongodb://127.0.0.1:27017/unilost_test";
const app = createApp();
const API = "/api/v1";

let student1Token = "";
let student1Refresh = "";
let student2Token = "";
let adminToken = "";
let lostItemId = "";
let foundItemId = "";
let claimId = "";
let notificationId = "";

const student1 = {
  fullName: "Maya Chen",
  email: "maya.test@northbridge.edu",
  studentId: "NB-TEST-001",
  university: "Northbridge University",
  department: "Design & Media",
  semester: "Spring 2025",
  phoneNumber: "+15550182640",
  password: "Password123",
};

const student2 = {
  fullName: "Jordan Rivera",
  email: "jordan.test@northbridge.edu",
  studentId: "NB-TEST-002",
  university: "Northbridge University",
  department: "Computer Science",
  semester: "Spring 2025",
  phoneNumber: "+15550193341",
  password: "Password123",
};

const adminUser = {
  fullName: "Campus Admin",
  email: "admin.test@northbridge.edu",
  studentId: "NB-ADMIN-001",
  university: "Northbridge University",
  department: "Operations",
  semester: "Staff",
  phoneNumber: "+15550100001",
  password: "Password123",
};

describe("UniLost Backend Integration Tests", () => {
  beforeAll(async () => {
    await connectDatabase(TEST_DB_URI);
    await mongoose.connection.dropDatabase();
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await disconnectDatabase();
  });

  it("GET /health returns ok", async () => {
    const res = await request(app).get(`${API}/health`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe("ok");
  });

  it("registers users, hides password/refreshTokens, and supports refresh token rotation", async () => {
    const r1 = await request(app).post(`${API}/auth/register`).send(student1);
    expect(r1.status).toBe(201);
    expect(r1.body.data.user.password).toBeUndefined();
    expect(r1.body.data.user.refreshTokens).toBeUndefined();
    student1Token = r1.body.data.accessToken;
    student1Refresh = r1.body.data.refreshToken;

    const r2 = await request(app).post(`${API}/auth/register`).send(student2);
    expect(r2.status).toBe(201);
    student2Token = r2.body.data.accessToken;

    const rAdmin = await request(app).post(`${API}/auth/register`).send(adminUser);
    expect(rAdmin.status).toBe(201);
    await UserModel.findOneAndUpdate(
      { email: adminUser.email },
      { $set: { role: UserRole.ADMIN } }
    );
    const adminLogin = await request(app).post(`${API}/auth/login`).send({
      email: adminUser.email,
      password: adminUser.password,
    });
    expect(adminLogin.status).toBe(200);
    adminToken = adminLogin.body.data.accessToken;

    // Duplicate email rejected
    const dup = await request(app).post(`${API}/auth/register`).send(student1);
    expect(dup.status).toBe(409);

    // Refresh token rotation works and invalidates old token
    const refreshed = await request(app)
      .post(`${API}/auth/refresh-token`)
      .send({ refreshToken: student1Refresh });
    expect(refreshed.status).toBe(200);
    expect(refreshed.body.data.accessToken).toBeTruthy();
    student1Token = refreshed.body.data.accessToken;
    const oldRefresh = student1Refresh;
    student1Refresh = refreshed.body.data.refreshToken;

    const reused = await request(app)
      .post(`${API}/auth/refresh-token`)
      .send({ refreshToken: oldRefresh });
    expect(reused.status).toBe(401);

    // Re-login to establish a clean active session after reuse defense
    const loginAgain = await request(app).post(`${API}/auth/login`).send({
      email: student1.email,
      password: student1.password,
    });
    expect(loginAgain.status).toBe(200);
    student1Token = loginAgain.body.data.accessToken;
  });

  it("handles Lost Item CRUD, filtering, and ownership rules", async () => {
    const createRes = await request(app)
      .post(`${API}/lost-items`)
      .set("Authorization", `Bearer ${student1Token}`)
      .send({
        title: "Sony wireless headphones",
        description: "Black over-ear Sony headphones with soft carrying pouch",
        category: "Electronics",
        location: "Library 2nd floor",
        lostDate: "2025-05-19T10:00:00.000Z",
      });

    expect(createRes.status).toBe(201);
    lostItemId = createRes.body.data.item._id;

    // Search & filter
    const listRes = await request(app).get(
      `${API}/lost-items?search=Sony&category=Electronics&page=1&limit=10`
    );
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.length).toBe(1);
    expect(listRes.body.meta.total).toBe(1);

    // Unauthorized edit by another student is forbidden
    const forbidden = await request(app)
      .patch(`${API}/lost-items/${lostItemId}`)
      .set("Authorization", `Bearer ${student2Token}`)
      .send({ title: "Hijacked title" });
    expect(forbidden.status).toBe(403);

    // Owner edit succeeds
    const edited = await request(app)
      .patch(`${API}/lost-items/${lostItemId}`)
      .set("Authorization", `Bearer ${student1Token}`)
      .send({ location: "Library 2nd floor quiet zone" });
    expect(edited.status).toBe(200);
  });

  it("handles Found Item CRUD and automatically generates smart matches & notifications", async () => {
    const foundRes = await request(app)
      .post(`${API}/found-items`)
      .set("Authorization", `Bearer ${student2Token}`)
      .send({
        title: "Sony wireless headphones black",
        description: "Found black over-ear Sony headphones in soft carrying pouch",
        category: "Electronics",
        location: "Library 2nd floor",
        foundLocation: "Library 2nd floor quiet zone",
        foundDate: "2025-05-19T14:00:00.000Z",
      });

    expect(foundRes.status).toBe(201);
    foundItemId = foundRes.body.data.item._id;

    // Verify smart match was created automatically without duplicates
    const matchesRes = await request(app)
      .get(`${API}/matching`)
      .set("Authorization", `Bearer ${student1Token}`);
    expect(matchesRes.status).toBe(200);
    expect(matchesRes.body.data.length).toBe(1);
    expect(matchesRes.body.data[0].score).toBeGreaterThanOrEqual(70);

    // Re-running matching batch does not duplicate
    const batch = await request(app)
      .post(`${API}/matching/run`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(batch.status).toBe(200);

    const matchesAfter = await request(app)
      .get(`${API}/matching`)
      .set("Authorization", `Bearer ${student1Token}`);
    expect(matchesAfter.body.data.length).toBe(1);
  });

  it("enforces Claim Request validation, duplicate prevention, approval flow & notifications", async () => {
    // Student1 claims student2's found item
    const claimRes = await request(app)
      .post(`${API}/claims`)
      .set("Authorization", `Bearer ${student1Token}`)
      .send({
        itemType: "found",
        itemId: foundItemId,
        description: "Serial ends with 9921 and small scratch on the left earcup.",
      });
    expect(claimRes.status).toBe(201);
    claimId = claimRes.body.data.claim._id;

    // Duplicate active claim blocked
    const dupClaim = await request(app)
      .post(`${API}/claims`)
      .set("Authorization", `Bearer ${student1Token}`)
      .send({
        itemType: "found",
        itemId: foundItemId,
        description: "Trying to submit duplicate claim for same item.",
      });
    expect(dupClaim.status).toBe(409);

    // Claimant cannot approve their own claim
    const selfApprove = await request(app)
      .patch(`${API}/claims/${claimId}/approve`)
      .set("Authorization", `Bearer ${student1Token}`)
      .send({});
    expect(selfApprove.status).toBe(403);

    // Finder (owner) approves claim -> item becomes Returned
    const approveRes = await request(app)
      .patch(`${API}/claims/${claimId}/approve`)
      .set("Authorization", `Bearer ${student2Token}`)
      .send({ reviewNote: "Confirmed serial number at desk." });
    expect(approveRes.status).toBe(200);
    expect(approveRes.body.data.claim.status).toBe("Approved");

    const foundCheck = await request(app).get(`${API}/found-items/${foundItemId}`);
    expect(foundCheck.body.data.item.status).toBe("Returned");

    // Notifications created & readable
    const notifRes = await request(app)
      .get(`${API}/notifications`)
      .set("Authorization", `Bearer ${student1Token}`);
    expect(notifRes.status).toBe(200);
    expect(notifRes.body.data.notifications.length).toBeGreaterThanOrEqual(1);
    notificationId = notifRes.body.data.notifications[0]._id;

    const readRes = await request(app)
      .patch(`${API}/notifications/${notificationId}/read`)
      .set("Authorization", `Bearer ${student1Token}`);
    expect(readRes.status).toBe(200);
    expect(readRes.body.data.notification.isRead).toBe(true);

    const markAll = await request(app)
      .patch(`${API}/notifications/mark-all-read`)
      .set("Authorization", `Bearer ${student1Token}`);
    expect(markAll.status).toBe(200);
  });

  it("enforces Admin role authorization and returns analytics", async () => {
    const studentDenied = await request(app)
      .get(`${API}/admin/analytics`)
      .set("Authorization", `Bearer ${student1Token}`);
    expect(studentDenied.status).toBe(403);

    const adminOk = await request(app)
      .get(`${API}/admin/analytics`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(adminOk.status).toBe(200);
    expect(adminOk.body.data.users.total).toBe(3);
    expect(adminOk.body.data.items.total).toBe(2);
    expect(adminOk.body.data.claims.approved).toBe(1);
  });
});
