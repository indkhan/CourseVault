"use server";

import { createClient } from "@/lib/supabase/server";
import {
  ExamType,
  Material,
  MaterialType,
  MaterialWithCourse,
  MaterialWithVote,
} from "@/types/database";
import { revalidatePath } from "next/cache";
import type { Database } from "@/types/supabase";
import { deleteFile } from "./upload";

export type MaterialFilters = {
  semester?: string;
  materialType?: MaterialType | "all";
  examType?: ExamType | "all";
  fileType?: string | "all";
  courseId?: string | "all";
  sort?: "score" | "newest" | "oldest" | "downloads";
};

const MODERN_SEMESTERS = ["WS26", "SS26", "WS25", "SS25", "WS24", "SS24", "WS23", "SS23"];

function applyFileTypeFilter(query: any, fileType?: string | "all") {
  if (!fileType || fileType === "all") return query;
  switch (fileType) {
    case "pdf":
      return query.ilike("file_type", "application/pdf%");
    case "image":
      return query.ilike("file_type", "image/%");
    case "document":
      return query.or(
        "file_type.ilike.application/msword%,file_type.ilike.application/vnd.openxmlformats-officedocument%",
      );
    case "code":
      return query.or("file_type.ilike.text/%json,file_type.ilike.application/%javascript%");
    case "other":
      return query.not("file_type", "ilike", "application/pdf%");
    default:
      return query;
  }
}

export async function getMaterials({
  limit = 50,
  searchQuery = "",
  offset = 0,
  filters = {},
}: {
  limit?: number;
  searchQuery?: string;
  offset?: number;
  filters?: MaterialFilters;
} = {}): Promise<MaterialWithCourse[]> {
  const supabase = await createClient();

  const { semester, materialType, examType, fileType, courseId, sort = "score" } = filters;

  let query = supabase
    .from("materials")
    .select(
      `
      id,
      course_id,
      file_name,
      title,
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
    .range(offset, offset + limit - 1);

  if (searchQuery) {
    const term = `%${searchQuery}%`;

    // Include matches by course name by first finding matching course ids
    const { data: matchedCourses } = await supabase
      .from("courses")
      .select("id")
      .ilike("name", term)
    const courseIds = matchedCourses?.map((c) => c.id) ?? [];

    const orParts = [
      `title.ilike.${term}`,
      `file_name.ilike.${term}`,
      `description.ilike.${term}`,
    ];

    if (courseIds.length) {
      orParts.push(`course_id.in.(${courseIds.join(",")})`);
    }

    query = query.or(orParts.join(","));
  }

  if (semester && semester !== "all") {
    if (semester === "older") {
      query = query.not("semester", "in", `(${MODERN_SEMESTERS.join(",")})`);
    } else {
      query = query.eq("semester", semester);
    }
  }

  if (materialType && materialType !== "all") {
    const allowed = ["notes", "slides", "exam", "cheatsheet", "assignment", "code", "other"] as const;
    if (allowed.includes(materialType as MaterialType)) {
      query = query.eq("material_type", materialType as MaterialType);
    }
  }

  if (examType && examType !== "all") {
    const allowed = ["final", "midterm", "quiz", "assignment", "unknown"] as const;
    if (allowed.includes(examType as ExamType)) {
      query = query.eq("exam_type", examType as ExamType);
    }
  }

  if (courseId && courseId !== "all") {
    query = query.eq("course_id", courseId);
  }

  query = applyFileTypeFilter(query, fileType);

  switch (sort) {
    case "newest":
      query = query.order("created_at", { ascending: false });
      break;
    case "oldest":
      query = query.order("created_at", { ascending: true });
      break;
    case "downloads":
      query = query.order("downloads", { ascending: false });
      break;
    default:
      query = query.order("created_at", { ascending: false });
  }

  const { data, error } = await query;

  if (error) {
    console.error("Error fetching materials:", error);
    return [];
  }

  return (data || [])
    .map((item: any) => ({
      ...item,
      title: item.title ?? item.file_name,
      course_name: item.courses.name,
    }))
    .sort((a, b) => {
      if (sort === "score") {
        return (b.upvotes - b.downvotes) - (a.upvotes - a.downvotes);
      }
      if (sort === "downloads") {
        return b.downloads - a.downloads;
      }
      return 0;
    });
}

export type CourseMaterialFilters = {
  semester?: string;
  materialType?: MaterialType | "all";
  examType?: ExamType | "all";
  fileType?: string | "all";
  sort?: "score" | "newest" | "oldest" | "downloads";
  search?: string;
};

export async function getMaterialsByCourse(
  courseId: string,
  limit = 50,
  offset = 0,
  filters: CourseMaterialFilters = {}
): Promise<MaterialWithCourse[]> {
  const supabase = await createClient();

  const { semester, materialType, examType, fileType, sort = "score", search } = filters;

  let query = supabase
    .from("materials")
    .select(
      `
      id,
      course_id,
      file_name,
      title,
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
    .eq("course_id", courseId);

  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    query = query.or(`title.ilike.${term},file_name.ilike.${term},description.ilike.${term}`);
  }

  if (semester && semester !== "all") {
    if (semester === "older") {
      query = query.not("semester", "in", `(${MODERN_SEMESTERS.join(",")})`);
    } else {
      query = query.eq("semester", semester);
    }
  }

  if (materialType && materialType !== "all") {
    const allowed = ["notes", "slides", "exam", "cheatsheet", "assignment", "code", "other"] as const;
    if (allowed.includes(materialType as MaterialType)) {
      query = query.eq("material_type", materialType as MaterialType);
    }
  }

  if (examType && examType !== "all") {
    const allowed = ["final", "midterm", "quiz", "assignment", "unknown"] as const;
    if (allowed.includes(examType as ExamType)) {
      query = query.eq("exam_type", examType as ExamType);
    }
  }

  query = applyFileTypeFilter(query, fileType);

  switch (sort) {
    case "newest":
      query = query.order("created_at", { ascending: false });
      break;
    case "oldest":
      query = query.order("created_at", { ascending: true });
      break;
    case "downloads":
      query = query.order("downloads", { ascending: false });
      break;
    default:
      // score handled after fetch
      query = query.order("created_at", { ascending: false });
  }

  const { data, error } = await query.range(offset, offset + limit - 1);

  if (error) {
    console.error("Error fetching materials by course:", error);
    return [];
  }

  // Sort by score (upvotes - downvotes) descending
  return (data || [])
    .map((item: any) => ({
      ...item,
      title: item.title ?? item.file_name,
      course_name: item.courses.name,
    }))
    .sort((a, b) => {
      if (sort === "score") {
        return (b.upvotes - b.downvotes) - (a.upvotes - a.downvotes);
      }
      if (sort === "downloads") {
        return b.downloads - a.downloads;
      }
      return 0;
    });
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

  type MaterialRow = Database["public"]["Tables"]["materials"]["Row"] & { title?: string | null; courses: { name: string } };
  const row = data as MaterialRow;
  const { courses, ...rest } = row;

  return {
    ...rest,
    title: row.title ?? row.file_name ?? "",
    course_id: row.course_id ?? "",
    uploader_id: row.uploader_id ?? "",
    created_at: row.created_at ?? "",
    updated_at: row.updated_at ?? "",
    upvotes: row.upvotes ?? 0,
    downvotes: row.downvotes ?? 0,
    downloads: row.downloads ?? 0,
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

  type MaterialRow = Database["public"]["Tables"]["materials"]["Row"] & { title?: string | null; courses: { name: string } };
  const row = material as MaterialRow;
  const { courses, ...rest } = row;

  return {
    ...rest,
    title: row.title ?? row.file_name ?? "",
    course_id: row.course_id ?? "",
    uploader_id: row.uploader_id ?? "",
    created_at: row.created_at ?? "",
    updated_at: row.updated_at ?? "",
    upvotes: row.upvotes ?? 0,
    downvotes: row.downvotes ?? 0,
    downloads: row.downloads ?? 0,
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

export async function deleteUserMaterial(
  materialId: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Not authenticated" };
  }

  // Verify ownership
  const { data: material } = await supabase
    .from("materials")
    .select("uploader_id, storage_path")
    .eq("id", materialId)
    .single();

  if (!material) {
    return { success: false, error: "Material not found" };
  }

  if (material.uploader_id !== user.id) {
    return { success: false, error: "You can only delete your own materials" };
  }

  // Delete from storage first
  if (material.storage_path) {
    const deleteResult = await deleteFile(material.storage_path);
    if (!deleteResult.success) {
      console.error("Failed to delete file from storage, continuing with DB deletion");
    }
  }

  // Delete from database (cascade will handle votes, reports, comments)
  const { error } = await supabase
    .from("materials")
    .delete()
    .eq("id", materialId);

  if (error) {
    console.error("Error deleting material:", error);
    return { success: false, error: error.message };
  }

  revalidatePath("/profile");
  revalidatePath("/");
  revalidatePath("/course/[id]");
  revalidatePath("/search");

  return { success: true };
}
