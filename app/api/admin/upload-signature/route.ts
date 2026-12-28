
import { NextRequest, NextResponse } from "next/server";

import { requireAdmin } from "@/lib/auth";
import cloudinary from "@/lib/cloudinary";

const ALLOWED_FORMATS = "jpg,jpeg,png,webp,heic,heif";

function jsonResponse(body: object, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
    },
  });
}

function isSameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");

  if (!origin) return false;

  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  try {
    // Reject requests from other origins.
    if (!isSameOrigin(request)) {
      return jsonResponse(
        { success: false, message: "Invalid request origin." },
        403
      );
    }

    // Only authenticated administrators can obtain signatures.
    const admin = await requireAdmin();

    if (!admin) {
      return jsonResponse(
        { success: false, message: "Unauthorized." },
        401
      );
    }

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
      console.error("Cloudinary environment variables are missing.");

      return jsonResponse(
        { success: false, message: "Upload service is unavailable." },
        500
      );
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const folder = "keokartz/machinery";

    const signatureParams = {
      timestamp,
      folder,
      allowed_formats: ALLOWED_FORMATS,
    };

    const signature = cloudinary.utils.api_sign_request(
      signatureParams,
      apiSecret
    );

    return jsonResponse({
      success: true,
      signature,
      timestamp,
      folder,
      allowedFormats: ALLOWED_FORMATS,
      cloudName,
      apiKey,
    });
  } catch (error) {
    console.error("Cloudinary signature generation error:", error);

    return jsonResponse(
      { success: false, message: "Could not authorize image upload." },
      500
    );
  }
}
