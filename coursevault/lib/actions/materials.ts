"use server";

import { createClient } from "@/lib/supabase/server";
import { Material, MaterialWithCourse, MaterialWithVote } from "@/types/database";
import { revalidatePath } from "next/cache";

export async function getMaterials({
  limit = 50,
  searchQuery = "",
  offset = 0,
}: { limit?: number; searchQuery?: string; offset?: number } = {}): Promise<MaterialWithCourse[]> {
  const supabase = await createClient();

  let query = supabase
    .from("materials")
    .select(
      `
      id,
      course_id,
      file_name,
      file_type,
      material_type,
      exam_type,
      semester,
      description,
      storage_path,
      upvotes,
      downvotes,
      downloads,
      created_at,
      courses!inner(name)
    `
    , { count: "exact" })
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (searchQuery) {
    const term = `%${searchQuery}%`;
    query = query.or(
      `file_name.ilike.${term},description.ilike.${term},courses.name.ilike.${term}`
    );
  }

  const { data, error } = await query;

  if (error) {
    console.error("Error fetching materials:", error);
    return [];
  }

  return (data || []).map((item: any) => ({
    ...item,
    course_name: item.courses.name,
  }));
}

export async function getMaterialsByCourse(
  courseId: string,
  limit = 50,
  offset = 0
): Promise<MaterialWithCourse[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("materials")
    .select(
      `
      id,
      course_id,
      file_name,
      file_type,
      material_type,
      exam_type,
      semester,
      description,
      storage_path,
      upvotes,
      downvotes,
      downloads,
      created_at,
      courses!inner(name)
    `
    )
    .eq("course_id", courseId)
    .range(offset, offset + limit - 1);

  if (error) {
    console.error("Error fetching materials by course:", error);
    return [];
  }

  // Sort by score (upvotes - downvotes) descending
  return (data || [])
    .map((item: any) => ({
      ...item,
      course_name: item.courses.name,
    }))
    .sort((a, b) => (b.upvotes - b.downvotes) - (a.upvotes - a.downvotes));
}

export async function getMaterialById(id: string): Promise<MaterialWithCourse | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("materials")
    .select(`
      *,
      courses!inner(name)
    `)
    .eq("id", id)
    .single();

  if (error || !data?.course_id) {
    console.error("Error fetching material:", error);
    return null;
  }

  const { courses, ...rest } = data;

  return {
    ...rest,
    course_id: data.course_id ?? "",
    uploader_id: data.uploader_id ?? "",
    created_at: data.created_at ?? "",
    updated_at: data.updated_at ?? "",
    upvotes: data.upvotes ?? 0,
    downvotes: data.downvotes ?? 0,
    downloads: data.downloads ?? 0,
    course_name: courses?.name ?? "",
  };
}

export async function getMaterialWithUserVote(
  materialId: string,
  userId: string | null
): Promise<MaterialWithVote | null> {
  const supabase = await createClient();

  const { data: material, error: materialError } = await supabase
    .from("materials")
    .select(`
      *,
      courses!inner(name)
    `)
    .eq("id", materialId)
    .single();

  if (materialError || !material || !material.course_id) {
    console.error("Error fetching material:", materialError);
    return null;
  }

  let userVote = null;
  if (userId) {
    const { data: voteData } = await supabase
      .from("votes")
      .select("value")
      .eq("material_id", materialId)
      .eq("user_id", userId)
      .single();

    userVote = voteData?.value || null;
  }

  const { courses, ...rest } = material;

  return {
    ...rest,
    course_id: material.course_id ?? "",
    uploader_id: material.uploader_id ?? "",
    created_at: material.created_at ?? "",
    updated_at: material.updated_at ?? "",
    upvotes: material.upvotes ?? 0,
    downvotes: material.downvotes ?? 0,
    downloads: material.downloads ?? 0,
    course_name: courses?.name ?? "",
    user_vote: userVote,
  };
}

export async function incrementDownloadCount(materialId: string): Promise<void> {
  const supabase = await createClient();

  const { error } = await supabase.rpc("increment_downloads", {
    material_id: materialId,
  });

  if (error) {
    console.error("Error incrementing download count:", error);
  }

  revalidatePath("/material/[id]");
}
