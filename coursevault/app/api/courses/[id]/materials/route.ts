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
  const sanitize = <T extends readonly string[]>(value: string | null, allowed: T): T[number] | undefined =>
    value && (allowed as readonly string[]).includes(value) ? (value as T[number]) : undefined;

  const allowedSemesters = ["WS26", "SS26", "WS25", "SS25", "WS24", "SS24", "WS23", "SS23", "older"] as const;
  const allowedMaterialTypes = ["notes", "slides", "exam", "cheatsheet", "assignment", "code", "other", "all"] as const;
  const allowedExamTypes = ["final", "midterm", "quiz", "assignment", "unknown", "all"] as const;
  const allowedFileTypes = ["pdf", "image", "document", "code", "other", "all"] as const;
  const allowedSort = ["score", "newest", "oldest", "downloads"] as const;

  const filters = {
    semester: sanitize(searchParams.get("semester"), allowedSemesters),
    materialType: sanitize(searchParams.get("materialType"), allowedMaterialTypes),
    examType: sanitize(searchParams.get("examType"), allowedExamTypes),
    fileType: sanitize(searchParams.get("fileType"), allowedFileTypes),
    sort: sanitize(searchParams.get("sort"), allowedSort),
    search: searchParams.get("search") || undefined,
  } as const;

  const materials = await getMaterialsByCourse(id, limit, offset, filters);
  return NextResponse.json({ items: materials, hasMore: materials.length === limit });
}
