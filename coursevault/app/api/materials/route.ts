"use server";

import { NextResponse } from "next/server";
import { getMaterials } from "@/lib/actions/materials";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const searchQuery = searchParams.get("q") || "";
  const offset = Number(searchParams.get("offset") || "0");
  const limit = Number(searchParams.get("limit") || "20");

  const materials = await getMaterials({ searchQuery, offset, limit });
  return NextResponse.json({ items: materials, hasMore: materials.length === limit });
}
