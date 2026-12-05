import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { apiError, invalidResource } from "@/lib/http";
import { getResourceById, isResourceName } from "@/services/records";
import {
  applyAction,
  patchResource,
  removeResource,
} from "@/services/procurement";
export const runtime = "nodejs";
type Context = { params: Promise<{ resource: string; id: string }> };
export async function GET(_request: NextRequest, { params }: Context) {
  try {
    const { resource, id } = await params;
    if (!isResourceName(resource)) return invalidResource();
    await connectDB();
    const data = await getResourceById(resource, id);
    return data
      ? NextResponse.json({ data })
      : NextResponse.json({ error: "Record not found." }, { status: 404 });
  } catch (error) {
    return apiError(error);
  }
}
export async function PATCH(request: NextRequest, { params }: Context) {
  try {
    const { resource, id } = await params;
    if (!isResourceName(resource)) return invalidResource();
    await connectDB();
    const body = (await request.json()) as Record<string, unknown>;
    const data =
      typeof body.action === "string"
        ? await applyAction(resource, id, body)
        : await patchResource(resource, id, body);
    return NextResponse.json({ data });
  } catch (error) {
    return apiError(error);
  }
}
export async function DELETE(_request: NextRequest, { params }: Context) {
  try {
    const { resource, id } = await params;
    if (!isResourceName(resource)) return invalidResource();
    await connectDB();
    const data = await removeResource(resource, id);
    return NextResponse.json({ data });
  } catch (error) {
    return apiError(error);
  }
}
