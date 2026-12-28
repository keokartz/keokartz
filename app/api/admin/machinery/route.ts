
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import dbConnect from "@/lib/mongodb";
import Machinery, {
  MACHINERY_CATEGORIES,
} from "@/models/Machinery";
import { requireAdmin } from "@/lib/auth";
import cloudinary from "@/lib/cloudinary";

const MAX_BODY_BYTES = 16 * 1024;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const ALLOWED_FORMATS = [
  "jpg",
  "jpeg",
  "png",
  "webp",
  "heic",
  "heif",
];

const imageSchema = z
  .object({
    url: z.string().url(),
    publicId: z
      .string()
      .min(1)
      .max(200)
      .startsWith("keokartz/machinery/"),
  })
  .strict();

const specificationSchema = z
  .object({
    label: z.string().trim().min(1).max(50),
    value: z.string().trim().min(1).max(100),
  })
  .strict();

const machinerySchema = z
  .object({
    name: z.string().trim().min(2).max(150),
    price: z
      .string()
      .trim()
      .regex(/^\d+(?:\.\d{1,2})?$/, "Price must contain numbers only."),
    category: z.enum(MACHINERY_CATEGORIES),
    image: imageSchema,
    specifications: z.array(specificationSchema).length(4),
    status: z.enum(["available", "out-of-stock"]),
  })
  .strict();

function jsonResponse(body: object, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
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

async function readJsonBody(request: NextRequest): Promise<unknown> {
  const contentType = request.headers.get("content-type") || "";
  const mediaType = contentType.split(";")[0].trim().toLowerCase();

  if (mediaType !== "application/json") {
    throw new Error("INVALID_CONTENT_TYPE");
  }

  const contentLength = Number(
    request.headers.get("content-length") || 0
  );

  if (
    !Number.isFinite(contentLength) ||
    contentLength < 0 ||
    contentLength > MAX_BODY_BYTES
  ) {
    throw new Error("BODY_TOO_LARGE");
  }

  const rawBody = await request.text();

  if (new TextEncoder().encode(rawBody).length > MAX_BODY_BYTES) {
    throw new Error("BODY_TOO_LARGE");
  }

  try {
    return JSON.parse(rawBody);
  } catch {
    throw new Error("INVALID_JSON");
  }
}

async function verifyCloudinaryImage(
  image: z.infer<typeof imageSchema>
) {
  const suppliedUrl = new URL(image.url);
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;

  if (
    !cloudName ||
    suppliedUrl.protocol !== "https:" ||
    suppliedUrl.hostname !== "res.cloudinary.com" ||
    suppliedUrl.pathname.split("/")[1] !== cloudName ||
    !suppliedUrl.pathname.includes("/image/upload/") ||
    suppliedUrl.username ||
    suppliedUrl.password ||
    suppliedUrl.port ||
    suppliedUrl.search ||
    suppliedUrl.hash
  ) {
    throw new Error("INVALID_IMAGE_URL");
  }

  const resource = await cloudinary.api.resource(image.publicId, {
    resource_type: "image",
  });

  const resourceUrl = new URL(resource.secure_url);

  if (
    resource.public_id !== image.publicId ||
    !resource.public_id.startsWith("keokartz/machinery/") ||
    resource.resource_type !== "image" ||
    resourceUrl.protocol !== "https:" ||
    resourceUrl.hostname !== "res.cloudinary.com" ||
    resourceUrl.origin !== suppliedUrl.origin ||
    resourceUrl.pathname !== suppliedUrl.pathname
  ) {
    throw new Error("IMAGE_RESOURCE_MISMATCH");
  }

  if (
    !ALLOWED_FORMATS.includes(
      String(resource.format).toLowerCase()
    ) ||
    !Number.isFinite(resource.bytes) ||
    resource.bytes <= 0 ||
    resource.bytes > MAX_IMAGE_BYTES
  ) {
    throw new Error("IMAGE_RESTRICTIONS_FAILED");
  }
}

/**
 * Deletes an image only when no machinery record references it.
 * Call this only for an image whose Cloudinary resource has already
 * been successfully verified by this server.
 */
async function cleanupCloudinaryImageIfUnused(publicId: string) {
  if (!publicId.startsWith("keokartz/machinery/")) return;

  try {
    const referenced = await Machinery.exists({
      "image.publicId": publicId,
    });

    if (referenced) {
      console.warn(
        "Skipped Cloudinary cleanup because the image is still referenced:",
        publicId
      );
      return;
    }

    await cloudinary.uploader.destroy(publicId, {
      resource_type: "image",
      invalidate: true,
    });
  } catch (error) {
    console.error("Cloudinary cleanup failed:", error);
  }
}

export async function GET() {
  try {
    const admin = await requireAdmin();

    if (!admin) {
      return jsonResponse(
        { success: false, message: "Unauthorized." },
        401
      );
    }

    await dbConnect();

    const machinery = await Machinery.find({})
      .sort({ createdAt: -1 })
      .lean();

    return jsonResponse({
      success: true,
      machinery,
    });
  } catch (error) {
    console.error("Fetch machinery error:", error);

    return jsonResponse(
      { success: false, message: "Could not fetch machinery." },
      500
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!isSameOrigin(request)) {
      return jsonResponse(
        { success: false, message: "Invalid request origin." },
        403
      );
    }

    const admin = await requireAdmin();

    if (!admin) {
      return jsonResponse(
        { success: false, message: "Unauthorized." },
        401
      );
    }

    let body: unknown;

    try {
      body = await readJsonBody(request);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "";

      if (message === "INVALID_CONTENT_TYPE") {
        return jsonResponse(
          { success: false, message: "Invalid request format." },
          415
        );
      }

      if (message === "BODY_TOO_LARGE") {
        return jsonResponse(
          { success: false, message: "Request is too large." },
          413
        );
      }

      return jsonResponse(
        { success: false, message: "Invalid request body." },
        400
      );
    }

    const parsed = machinerySchema.safeParse(body);

    if (!parsed.success) {
      return jsonResponse(
        {
          success: false,
          message: "Please check the product details.",
          errors: parsed.error.flatten(),
        },
        400
      );
    }

    await dbConnect();

    // Do not delete anything if verification fails. The publicId came
    // from the request and has not yet been trusted.
    try {
      await verifyCloudinaryImage(parsed.data.image);
    } catch (error) {
      console.error("Cloudinary image verification failed:", error);

      return jsonResponse(
        {
          success: false,
          message:
            "The uploaded image is invalid or does not meet the upload requirements.",
        },
        400
      );
    }

    try {
      const product = await Machinery.create(parsed.data);

      return jsonResponse(
        {
          success: true,
          message: "Machinery added successfully.",
          machinery: product,
        },
        201
      );
    } catch (error) {
      // Verification succeeded, but the database write failed.
      // The helper still checks whether another record uses this image.
      await cleanupCloudinaryImageIfUnused(
        parsed.data.image.publicId
      );

      throw error;
    }
  } catch (error) {
    console.error("Create machinery error:", error);

    return jsonResponse(
      { success: false, message: "Could not add machinery." },
      500
    );
  }
}
