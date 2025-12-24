import { NextRequest, NextResponse } from "next/server";
import { getMaterialsByCourse } from "@/lib/actions/materials";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { searchParams } = new URL(request.url);
  const offset = Number(searchParams.get("offset") || "0");
  const limit = Number(searchParams.get("limit") || "20");

  const materials = await getMaterialsByCourse(id, limit, offset);
  return NextResponse.json({ items: materials, hasMore: materials.length === limit });
}
