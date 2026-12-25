
import { NextResponse } from "next/server";
import { deleteAdminSession } from "@/lib/auth";

function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");

  if (!origin) return false;

  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  try {
    if (!isSameOrigin(request)) {
      return NextResponse.json(
        { message: "Request origin not allowed." },
        {
          status: 403,
          headers: { "Cache-Control": "no-store" },
        }
      );
    }

    await deleteAdminSession();

    return NextResponse.json(
      {
        success: true,
        message: "Logged out successfully.",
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
    console.error("Admin logout error:", error);

    return NextResponse.json(
      { message: "Unable to log out. Please try again." },
      {
        status: 500,
        headers: { "Cache-Control": "no-store" },
      }
    );
  }
}
