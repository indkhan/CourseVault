"use server";

import { NextResponse } from "next/server";
import { getMaterials } from "@/lib/actions/materials";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const searchQuery = searchParams.get("q") || "";
  const offset = Number(searchParams.get("offset") || "0");
  const limit = Number(searchParams.get("limit") || "20");
  const sanitize = <T extends readonly string[]>(value: string | null, allowed: T): T[number] | undefined =>
    value && (allowed as readonly string[]).includes(value) ? (value as T[number]) : undefined;

  const allowedSemesters = ["WS26", "SS26", "WS25", "SS25", "WS24", "SS24", "WS23", "SS23", "older"] as const;
  const allowedMaterialTypes = ["notes", "slides", "exam", "cheatsheet", "assignment", "code", "other", "all"] as const;
  const allowedExamTypes = ["final", "midterm", "quiz", "assignment", "unknown", "all"] as const;
  const allowedFileTypes = ["pdf", "image", "document", "code", "other", "all"] as const;
  const allowedSort = ["score", "newest", "oldest", "downloads"] as const;

  const courseId = searchParams.get("course") || undefined;
  const semester = sanitize(searchParams.get("semester"), allowedSemesters);
  const materialType = sanitize(searchParams.get("materialType"), allowedMaterialTypes);
  const examType = sanitize(searchParams.get("examType"), allowedExamTypes);
  const fileType = sanitize(searchParams.get("fileType"), allowedFileTypes);
  const sort = sanitize(searchParams.get("sort"), allowedSort);

  const materials = await getMaterials({
    searchQuery,
    offset,
    limit,
    filters: { courseId, semester, materialType, examType, fileType, sort },
  });
  return NextResponse.json({ items: materials, hasMore: materials.length === limit });
}
