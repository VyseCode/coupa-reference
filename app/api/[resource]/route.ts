import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { apiError, invalidResource } from "@/lib/http";
import { isResourceName, listResource } from "@/services/records";
import { createResource } from "@/services/procurement";
export const runtime = "nodejs";
type Context = { params: Promise<{ resource: string }> };
export async function GET(request: NextRequest, { params }: Context) {
  try {
    const { resource } = await params;
    if (!isResourceName(resource)) return invalidResource();
    await connectDB();
    return NextResponse.json(
      await listResource(resource, request.nextUrl.searchParams),
    );
  } catch (error) {
    return apiError(error);
  }
}
export async function POST(request: NextRequest, { params }: Context) {
  try {
    const { resource } = await params;
    if (!isResourceName(resource)) return invalidResource();
    await connectDB();
    const data = await createResource(resource, await request.json());
    return NextResponse.json({ data }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
