
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { z } from "zod";

import dbConnect from "@/lib/mongodb";
import Machinery, {
  MACHINERY_CATEGORIES,
} from "@/models/Machinery";
import { requireAdmin } from "@/lib/auth";
import cloudinary from "@/lib/cloudinary";

type RouteContext = {
  params: Promise<{ id: string }>;
};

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

const updateSchema = z
  .object({
    name: z.string().trim().min(2).max(150).optional(),
    price: z
      .string()
      .trim()
      .regex(/^\d+(?:\.\d{1,2})?$/, "Price must contain numbers only.")
      .optional(),
    category: z.enum(MACHINERY_CATEGORIES).optional(),
    image: imageSchema.optional(),
    specifications: z
      .array(specificationSchema)
      .length(4)
      .optional(),
    status: z.enum(["available", "out-of-stock"]).optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0);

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

async function authorize(request: NextRequest) {
  if (!isSameOrigin(request)) return false;

  const admin = await requireAdmin();
  return Boolean(admin);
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
 * Deletes only images in the machinery folder that are not referenced
 * by any remaining machinery document.
 *
 * Call this only after the image has been verified or after it was
 * previously stored in a trusted Machinery document.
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

export async function PATCH(
  request: NextRequest,
  { params }: RouteContext
) {
  let verifiedNewPublicId: string | null = null;

  try {
    if (!(await authorize(request))) {
      return jsonResponse(
        { success: false, message: "Unauthorized or invalid origin." },
        403
      );
    }

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return jsonResponse(
        { success: false, message: "Invalid machinery ID." },
        400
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

    const parsed = updateSchema.safeParse(body);

    if (!parsed.success) {
      return jsonResponse(
        { success: false, message: "Invalid product details." },
        400
      );
    }

    await dbConnect();

    const existing = await Machinery.findById(id);

    if (!existing) {
      return jsonResponse(
        { success: false, message: "Machinery not found." },
        404
      );
    }

    const oldPublicId = existing.image.publicId;
    const newImage = parsed.data.image;

    if (newImage && newImage.publicId !== oldPublicId) {
      // Verify first. Do not set this cleanup candidate until verification
      // has succeeded.
      try {
        await verifyCloudinaryImage(newImage);
        verifiedNewPublicId = newImage.publicId;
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
    } else if (newImage) {
      // If the same publicId is being submitted, verify it as well.
      try {
        await verifyCloudinaryImage(newImage);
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
    }

    const updated = await Machinery.findByIdAndUpdate(
      id,
      { $set: parsed.data },
      { returnDocument: "after", runValidators: true }
    );

    if (!updated) {
      if (verifiedNewPublicId) {
        await cleanupCloudinaryImageIfUnused(verifiedNewPublicId);
        verifiedNewPublicId = null;
      }

      return jsonResponse(
        { success: false, message: "Machinery not found." },
        404
      );
    }

    const imageWasReplaced =
      Boolean(newImage && newImage.publicId !== oldPublicId);

    // MongoDB now references the new image. Do not clean it up if a later
    // operation fails.
    verifiedNewPublicId = null;

    if (imageWasReplaced) {
      await cleanupCloudinaryImageIfUnused(oldPublicId);
    }

    return jsonResponse({
      success: true,
      message: "Machinery updated successfully.",
      machinery: updated,
    });
  } catch (error) {
    if (verifiedNewPublicId) {
      await cleanupCloudinaryImageIfUnused(verifiedNewPublicId);
    }

    console.error("Update machinery error:", error);

    return jsonResponse(
      { success: false, message: "Could not update machinery." },
      500
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    if (!(await authorize(request))) {
      return jsonResponse(
        { success: false, message: "Unauthorized or invalid origin." },
        403
      );
    }

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return jsonResponse(
        { success: false, message: "Invalid machinery ID." },
        400
      );
    }

    await dbConnect();

    const product = await Machinery.findByIdAndDelete(id);

    if (!product) {
      return jsonResponse(
        { success: false, message: "Machinery not found." },
        404
      );
    }

    // The document is deleted first. The helper checks whether another
    // machinery document still uses the same Cloudinary image.
    await cleanupCloudinaryImageIfUnused(product.image.publicId);

    return jsonResponse({
      success: true,
      message: "Machinery deleted successfully.",
    });
  } catch (error) {
    console.error("Delete machinery error:", error);

    return jsonResponse(
      { success: false, message: "Could not delete machinery." },
      500
    );
  }
}

export async function GET(
  _request: NextRequest,
  { params }: RouteContext
) {
  try {
    const admin = await requireAdmin();

    if (!admin) {
      return jsonResponse(
        { success: false, message: "Unauthorized." },
        401
      );
    }

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return jsonResponse(
        { success: false, message: "Invalid machinery ID." },
        400
      );
    }

    await dbConnect();

    const product = await Machinery.findById(id).lean();

    if (!product) {
      return jsonResponse(
        { success: false, message: "Machinery not found." },
        404
      );
    }

    return jsonResponse({
      success: true,
      machinery: product,
    });
  } catch (error) {
    console.error("Fetch machinery error:", error);

    return jsonResponse(
      { success: false, message: "Could not fetch machinery." },
      500
    );
  }
}
