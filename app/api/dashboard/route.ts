import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { apiError } from "@/lib/http";
import { getDashboardData } from "@/services/records";
export const runtime = "nodejs";
export async function GET() {
  try {
    await connectDB();
    return NextResponse.json(await getDashboardData());
  } catch (error) {
    return apiError(error);
  }
}
