
import "server-only";

import { connection } from "next/server";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";

import dbConnect from "@/lib/mongodb";
import Admin from "@/models/Admin";
import Session from "@/models/Session";

const COOKIE_NAME = "keokartz_admin_session";
const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000;

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function createAdminSession(adminId: string) {
  await dbConnect();

  const token = randomBytes(32).toString("hex");
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_DURATION);

  await Session.create({
    adminId,
    tokenHash,
    expiresAt,
  });

  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    expires: expiresAt,
  });
}

export async function getCurrentAdmin() {
  await connection();

  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!token) return null;

  await dbConnect();

  const session = await Session.findOne({
    tokenHash: hashToken(token),
    expiresAt: { $gt: new Date() },
  });

  if (!session) return null;

  const admin = await Admin.findById(session.adminId).select(
    "_id email role"
  );

  if (!admin) {
    await Session.deleteOne({ _id: session._id });
    return null;
  }

  return {
    id: admin._id.toString(),
    email: admin.email,
    role: admin.role,
  };
}


export async function deleteAdminSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  // Clear the browser cookie immediately.
  cookieStore.delete(COOKIE_NAME);

  // Revoke the corresponding database session.
  if (token) {
    await dbConnect();

    await Session.deleteOne({
      tokenHash: hashToken(token),
    }).maxTimeMS(5000);
  }
}


export async function requireAdmin() {
  const admin = await getCurrentAdmin();

  if (!admin || admin.role !== "admin") {
    return null;
  }

  return admin;
}
