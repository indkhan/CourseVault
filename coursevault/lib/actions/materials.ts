"use server";

import { createClient } from "@/lib/supabase/server";
import { Material, MaterialWithCourse, MaterialWithVote } from "@/types/database";
import { revalidatePath } from "next/cache";

export async function getMaterials(): Promise<MaterialWithCourse[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("materials")
    .select(`
      *,
      courses!inner(name)
    `)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching materials:", error);
    return [];
  }

  return (data || []).map((item: any) => ({
    ...item,
    course_name: item.courses.name,
  }));
}

export async function getMaterialsByCourse(courseId: string): Promise<MaterialWithCourse[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("materials")
    .select(`
      *,
      courses!inner(name)
    `)
    .eq("course_id", courseId);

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

  if (error) {
    console.error("Error fetching material:", error);
    return null;
  }

  return {
    ...data,
    course_name: data.courses.name,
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

  if (materialError || !material) {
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

  return {
    ...material,
    course_name: material.courses.name,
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
