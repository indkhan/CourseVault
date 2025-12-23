"use server";

import { createClient } from "@/lib/supabase/server";
import { MaterialType, ExamType } from "@/types/database";
import { revalidatePath } from "next/cache";

export interface UploadMaterialData {
  id?: string;
  courseId: string;
  fileName: string;
  fileType: string;
  materialType: MaterialType;
  examType?: ExamType | null;
  semester: string;
  description?: string;
  storagePath: string;
}

export async function createMaterial(
  data: UploadMaterialData
): Promise<{ success: boolean; materialId?: string; error?: string }> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Not authenticated" };
  }

  const { data: material, error } = await supabase
    .from("materials")
    .insert({
      id: data.id,
      course_id: data.courseId,
      uploader_id: user.id,
      file_name: data.fileName,
      file_type: data.fileType,
      material_type: data.materialType,
      exam_type: data.examType || null,
      semester: data.semester,
      description: data.description || null,
      storage_path: data.storagePath,
      upvotes: 0,
      downvotes: 0,
      downloads: 0,
    })
    .select()
    .single();

  if (error) {
    console.error("Error creating material:", error);
    return { success: false, error: error.message };
  }

  revalidatePath("/");
  revalidatePath("/course/[id]");
  revalidatePath("/search");

  return { success: true, materialId: material.id };
}

export async function uploadFileToStorage(
  file: File,
  materialId: string
): Promise<{ success: boolean; path?: string; error?: string }> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Not authenticated" };
  }

  const fileExt = file.name.split(".").pop();
  const filePath = `${user.id}/${materialId}.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from("materials")
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    console.error("Error uploading file:", uploadError);
    return { success: false, error: uploadError.message };
  }

  return { success: true, path: filePath };
}

export async function getFileUrl(storagePath: string): Promise<string | null> {
  const supabase = await createClient();

  const { data } = supabase.storage
    .from("materials")
    .getPublicUrl(storagePath);

  return data?.publicUrl || null;
}
