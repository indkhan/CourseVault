"use server";

import { createClient } from "@/lib/supabase/server";
import { Course } from "@/types/database";

export async function getCourses(): Promise<Course[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("courses")
    .select("*")
    .order("name");

  if (error) {
    console.error("Error fetching courses:", error);
    return [];
  }

  return (data || []).map((c) => ({
    id: c.id,
    name: c.name,
    created_at: c.created_at ?? "",
  }));
}

export async function getCourseById(id: string): Promise<Course | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("courses")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    console.error("Error fetching course:", error);
    return null;
  }

  return {
    id: data.id,
    name: data.name,
    created_at: data.created_at ?? "",
  };
}

export async function getCoursesWithMaterialCount(): Promise<Array<Course & { materialCount: number }>> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("courses")
    .select(`
      *,
      materials:materials(count)
    `)
    .order("name");

  if (error) {
    console.error("Error fetching courses with counts:", error);
    return [];
  }

  return (data || []).map((course: any) => ({
    id: course.id,
    name: course.name,
    created_at: course.created_at,
    materialCount: course.materials[0]?.count || 0,
  }));
}
