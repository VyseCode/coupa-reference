import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
export const runtime = "nodejs";
export async function GET() {
  try {
    await connectDB();
    return NextResponse.json({
      status: "ok",
      database: "connected",
      demo: true,
    });
  } catch {
    return NextResponse.json(
      { status: "error", database: "unavailable" },
      { status: 503 },
    );
  }
}
