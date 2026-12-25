
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { isIP } from "net";
import { z } from "zod";

import dbConnect from "@/lib/mongodb";
import Admin from "@/models/Admin";
import { createAdminSession } from "@/lib/auth";

import {
  ensureLoginAttemptIndexes,
  getLoginBlock,
  recordFailedLogin,
  clearAccountFailures,
} from "@/lib/login-rate-limit";

const loginSchema = z
  .object({
    email: z.string().email().max(254),
    password: z.string().min(1).max(128),
  })
  .strict();

const MAX_BODY_BYTES = 2048;

const dummyPasswordHashPromise = bcrypt.hash(
  "keokartz-invalid-login-timing-only",
  12
);

function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");

  if (!origin) return false;

  try {
    return (
      new URL(origin).origin ===
      new URL(request.url).origin
    );
  } catch {
    return false;
  }
}

function getClientIp(request: Request): string | null {
  // Vercel provides the client IP through x-real-ip.
  const value = request.headers.get("x-real-ip");

  if (!value) return null;

  const ip = value.trim();

  return isIP(ip) ? ip : null;
}

function errorResponse(message: string, status: number) {
  return NextResponse.json(
    { message },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
      },
    }
  );
}

export async function POST(request: Request) {
  try {
    // Reject cross-origin browser requests.
    if (!isSameOrigin(request)) {
      return errorResponse(
        "Request origin not allowed.",
        403
      );
    }

    // Accept only JSON requests.
    const contentType = request.headers.get("content-type") || "";
    const mediaType = contentType.split(";")[0].trim().toLowerCase();

    if (mediaType !== "application/json") {
      return errorResponse(
        "Invalid request format.",
        415
      );
    }

    const contentLength = Number(
      request.headers.get("content-length") || 0
    );

    if (
      !Number.isFinite(contentLength) ||
      contentLength < 0 ||
      contentLength > MAX_BODY_BYTES
    ) {
      return errorResponse(
        "Request is too large.",
        413
      );
    }

    const rawBody = await request.text();

    if (
      new TextEncoder().encode(rawBody).length >
      MAX_BODY_BYTES
    ) {
      return errorResponse(
        "Request is too large.",
        413
      );
    }

    let body: unknown;

    try {
      body = JSON.parse(rawBody);
    } catch {
      return errorResponse(
        "Invalid email or password.",
        400
      );
    }

    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse(
        "Invalid email or password.",
        400
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const password = parsed.data.password;

    const ip = getClientIp(request);

    if (!ip && process.env.NODE_ENV === "production") {
      return errorResponse(
        "Unable to verify the login request. Please try again.",
        503
      );
    }

    const clientIp = ip || "local-development";

    await dbConnect();
    await ensureLoginAttemptIndexes();

    // Check account and IP lockouts before password verification.
    const block = await getLoginBlock(email, clientIp);

    if (block.blocked) {
      return NextResponse.json(
        {
          message:
            "Too many failed login attempts. Please try again later.",
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(block.retryAfter),
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff",
            "X-Frame-Options": "DENY",
          },
        }
      );
    }

    const admin = await Admin.findOne({ email }).select(
      "+passwordHash"
    );

    // Perform bcrypt comparison even when the account doesn't exist.
    const passwordHash =
      admin?.passwordHash ||
      (await dummyPasswordHashPromise);

    const passwordMatches = await bcrypt.compare(
      password,
      passwordHash
    );

    if (!admin || !passwordMatches) {
      await recordFailedLogin(email, clientIp);

      return errorResponse(
        "Invalid email or password.",
        401
      );
    }

    // Clear the account's previous failures after valid credentials.
    await clearAccountFailures(email);

    // Create the authenticated session.
    await createAdminSession(admin._id.toString());

    return NextResponse.json(
      {
        success: true,
        message: "Login successful.",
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
    console.error("Admin login error:", error);

    return errorResponse(
      "Unable to sign in. Please try again.",
      503
    );
  }
}
