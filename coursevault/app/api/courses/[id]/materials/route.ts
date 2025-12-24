"use server";

import { NextResponse } from "next/server";
import { getMaterialsByCourse } from "@/lib/actions/materials";

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const { searchParams } = new URL(request.url);
  const offset = Number(searchParams.get("offset") || "0");
  const limit = Number(searchParams.get("limit") || "20");
  const courseId = params.id;

  const materials = await getMaterialsByCourse(courseId, limit, offset);
  return NextResponse.json({ items: materials, hasMore: materials.length === limit });
}
