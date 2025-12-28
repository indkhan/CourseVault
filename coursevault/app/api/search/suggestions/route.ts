"use server";

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

type CourseSuggestion = { type: "course"; id: string; name: string };
type MaterialSuggestion = {
  type: "material";
  id: string;
  title: string;
  course_name: string;
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim();

  if (!q) {
    return NextResponse.json({ items: [] });
  }

  const supabase = await createClient();
  const term = `%${q}%`;

  const [coursesRes, materialsRes] = await Promise.all([
    supabase
      .from("courses")
      .select("id,name")
      .ilike("name", term)
      .order("name")
      .limit(6),
    supabase
      .from("materials")
      .select(
        `
        id,
        title,
        file_name,
        courses!inner(name)
      `
      )
      .or(`title.ilike.${term},file_name.ilike.${term}`)
      .order("created_at", { ascending: false })
      .limit(6),
  ]);

  const courseItems: CourseSuggestion[] =
    coursesRes.data?.map((c) => ({
      type: "course" as const,
      id: c.id,
      name: c.name,
    })) || [];

  const materialItems: MaterialSuggestion[] =
    materialsRes.data?.map((m: any) => ({
      type: "material" as const,
      id: m.id,
      title: m.title || m.file_name,
      course_name: m.courses?.name || "",
    })) || [];

  // Merge with a max of 6 overall, preferring courses first then materials
  const combined = [...courseItems, ...materialItems].slice(0, 6);

  return NextResponse.json({ items: combined });
}
