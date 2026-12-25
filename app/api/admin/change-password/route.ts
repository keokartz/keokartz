
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { createHash } from "node:crypto";
import { z } from "zod";

import dbConnect from "@/lib/mongodb";
import Admin from "@/models/Admin";
import Session from "@/models/Session";
import LoginAttempt from "@/models/LoginAttempt";
import { deleteAdminSession, requireAdmin } from "@/lib/auth";

const MAX_BODY_BYTES = 2048;
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const RETENTION_MS = 30 * 24 * 60 * 60 * 1000;

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1).max(128),
    newPassword: z.string().min(8).max(128),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (new TextEncoder().encode(data.newPassword).length > 72) {
      ctx.addIssue({
        code: "custom",
        path: ["newPassword"],
        message: "New password must not exceed 72 UTF-8 bytes.",
      });
    }
  });

function response(
  message: string,
  status: number,
  headers?: Record<string, string>
) {
  return NextResponse.json(
    { success: false, message },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
        ...headers,
      },
    }
  );
}

function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");

  if (!origin) return false;

  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

function getAttemptKey(adminId: string) {
  return createHash("sha256")
    .update(`password-change:${adminId}`)
    .digest("hex");
}

async function getPasswordChangeBlock(key: string) {
  const attempt = await LoginAttempt.findOne({ key }).lean();

  if (!attempt || attempt.count < MAX_ATTEMPTS) {
    return null;
  }

  // Support existing records created by the previous implementation.
  const blockedUntil = attempt.blockedUntil
    ? new Date(attempt.blockedUntil)
    : new Date(
        new Date(attempt.windowStartedAt).getTime() + WINDOW_MS
      );

  const remainingMs = blockedUntil.getTime() - Date.now();

  if (remainingMs <= 0) {
    return null;
  }

  return Math.max(1, Math.ceil(remainingMs / 1000));
}

async function recordFailedPasswordAttempt(key: string) {
  const now = new Date();
  const cutoff = new Date(now.getTime() - WINDOW_MS);
  const expiresAt = new Date(now.getTime() + RETENTION_MS);

  const pipeline = [
    // Stage 1: Determine whether the current window or lockout expired.
    {
      $set: {
        _activeBlock: {
          $gt: [
            { $ifNull: ["$blockedUntil", new Date(0)] },
            now,
          ],
        },

        _resetWindow: {
          $or: [
            {
              $eq: [
                { $ifNull: ["$windowStartedAt", null] },
                null,
              ],
            },
            {
              $lte: ["$windowStartedAt", cutoff],
            },
            {
              $and: [
                {
                  $ne: [
                    { $ifNull: ["$blockedUntil", null] },
                    null,
                  ],
                },
                {
                  $lte: ["$blockedUntil", now],
                },
              ],
            },
          ],
        },
      },
    },

    // Stage 2: Capture the previous attempt count.
    {
      $set: {
        _previousCount: {
          $cond: [
            "$_resetWindow",
            0,
            { $ifNull: ["$count", 0] },
          ],
        },
      },
    },

    // Stage 3: Atomically increment the count, capped at five.
    {
      $set: {
        count: {
          $cond: [
            "$_activeBlock",
            "$_previousCount",
            {
              $min: [
                { $add: ["$_previousCount", 1] },
                MAX_ATTEMPTS,
              ],
            },
          ],
        },

        windowStartedAt: {
          $cond: [
            "$_activeBlock",
            "$windowStartedAt",
            {
              $cond: [
                "$_resetWindow",
                now,
                "$windowStartedAt",
              ],
            },
          ],
        },
      },
    },

    // Stage 4: Store the actual cooldown expiry.
    {
      $set: {
        blockedUntil: {
          $cond: [
            "$_activeBlock",
            "$blockedUntil",
            {
              $cond: [
                {
                  $gte: ["$count", MAX_ATTEMPTS],
                },
                {
                  $add: [now, WINDOW_MS],
                },
                null,
              ],
            },
          ],
        },

        expiresAt: {
          $cond: [
            "$_activeBlock",
            "$expiresAt",
            expiresAt,
          ],
        },

        lockoutLevel: {
          $ifNull: ["$lockoutLevel", 0],
        },

        createdAt: {
          $ifNull: ["$createdAt", now],
        },
      },
    },

    // Stage 5: Remove temporary fields.
    {
      $unset: [
        "_activeBlock",
        "_resetWindow",
        "_previousCount",
      ],
    },
  ];

  try {
    await LoginAttempt.findOneAndUpdate(
      { key },
      pipeline,
      {
        upsert: true,
        returnDocument: "after",
        updatePipeline: true,
      }
    );
  } catch (error) {
    // Handle simultaneous first-time inserts.
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      await LoginAttempt.findOneAndUpdate(
        { key },
        pipeline,
        {
          returnDocument: "after",
          updatePipeline: true,
        }
      );

      return;
    }

    throw error;
  }
}

async function clearPasswordChangeAttempts(key: string) {
  await LoginAttempt.deleteOne({ key });
}

export async function POST(request: Request) {
  try {
    if (!isSameOrigin(request)) {
      return response("Request origin not allowed.", 403);
    }

    const contentType = request.headers.get("content-type") || "";
    const mediaType = contentType.split(";")[0].trim().toLowerCase();

    if (mediaType !== "application/json") {
      return response("Invalid request format.", 415);
    }

    const contentLength = Number(
      request.headers.get("content-length") || 0
    );

    if (
      !Number.isFinite(contentLength) ||
      contentLength < 0 ||
      contentLength > MAX_BODY_BYTES
    ) {
      return response("Request is too large.", 413);
    }

    const rawBody = await request.text();

    if (new TextEncoder().encode(rawBody).length > MAX_BODY_BYTES) {
      return response("Request is too large.", 413);
    }

    let body: unknown;

    try {
      body = JSON.parse(rawBody);
    } catch {
      return response("Invalid request body.", 400);
    }

    const parsed = passwordSchema.safeParse(body);

    if (!parsed.success) {
      return response(
        "Check your passwords. New passwords must be 8–128 characters and no more than 72 UTF-8 bytes.",
        400
      );
    }

    const currentAdmin = await requireAdmin();

    if (!currentAdmin) {
      return response("Unauthorized.", 401);
    }

    await dbConnect();

    const attemptKey = getAttemptKey(currentAdmin.id);

    // Block repeated incorrect current-password attempts.
    const retryAfter = await getPasswordChangeBlock(attemptKey);

    if (retryAfter !== null) {
      return response(
        "Too many incorrect password attempts. Please try again later.",
        429,
        { "Retry-After": String(retryAfter) }
      );
    }

    const mongoSession = await mongoose.startSession();

    let result: { status: number; message: string } = {
      status: 500,
      message: "Unable to change password.",
    };

    let incorrectCurrentPassword = false;

    try {
      await mongoSession.withTransaction(async () => {
        const admin = await Admin.findById(currentAdmin.id)
          .select("+passwordHash")
          .session(mongoSession);

        if (!admin) {
          result = {
            status: 401,
            message: "Unauthorized.",
          };
          return;
        }

        const matches = await bcrypt.compare(
          parsed.data.currentPassword,
          admin.passwordHash
        );

        if (!matches) {
          incorrectCurrentPassword = true;

          result = {
            status: 400,
            message: "Current password is incorrect.",
          };
          return;
        }

        const samePassword = await bcrypt.compare(
          parsed.data.newPassword,
          admin.passwordHash
        );

        if (samePassword) {
          result = {
            status: 400,
            message: "Choose a different password.",
          };
          return;
        }

        admin.passwordHash = await bcrypt.hash(
          parsed.data.newPassword,
          12
        );

        await admin.save({ session: mongoSession });

        await Session.deleteMany(
          { adminId: admin._id },
          { session: mongoSession }
        );

        result = {
          status: 200,
          message: "Password changed. Please sign in again.",
        };
      });
    } finally {
      await mongoSession.endSession();
    }

    if (incorrectCurrentPassword) {
      await recordFailedPasswordAttempt(attemptKey);
    }

    if (result.status !== 200) {
      return response(result.message, result.status);
    }

    // A successful password change clears the failed-attempt record.
    await clearPasswordChangeAttempts(attemptKey);

    // All database sessions have already been revoked.
    await deleteAdminSession();

    return NextResponse.json(
      {
        success: true,
        message: result.message,
      },
      {
        headers: {
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff",
          "X-Frame-Options": "DENY",
        },
      }
    );
  } catch (error) {
    console.error("Password change error:", error);

    return response(
      "Unable to change password. Please try again.",
      500
    );
  }
}
