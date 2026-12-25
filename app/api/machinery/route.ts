import { NextRequest, NextResponse } from "next/server";

import dbConnect from "@/lib/mongodb";
import Machinery, {
  MACHINERY_CATEGORIES,
} from "@/models/Machinery";

export async function GET(request: NextRequest) {
  // Keep request-specific URL access outside the try/catch.
  // Required for Next.js Cache Components.
  const category = request.nextUrl.searchParams.get("category");

  const headers = {
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  };

  try {
    if (
      !category ||
      !MACHINERY_CATEGORIES.includes(
        category as (typeof MACHINERY_CATEGORIES)[number]
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "A valid machinery category is required.",
        },
        {
          status: 400,
          headers,
        }
      );
    }

    await dbConnect();

    const machinery = await Machinery.find({ category })
      .select(
        "name price category image specifications status createdAt"
      )
      .sort({
        status: 1,
        createdAt: -1,
      })
      .lean();

    return NextResponse.json(
      {
        success: true,
        machinery,
      },
      {
        headers,
      }
    );
  } catch (error) {
    console.error("Public machinery fetch error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Could not load machinery products.",
      },
      {
        status: 500,
        headers,
      }
    );
  }
}