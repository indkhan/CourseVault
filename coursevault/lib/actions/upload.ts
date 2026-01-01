"use server";

import { createClient } from "@/lib/supabase/server";
import { MaterialType, ExamType } from "@/types/database";
import type { Database } from "@/types/supabase";
import { revalidatePath } from "next/cache";

const MATERIALS_BUCKET = process.env.SUPABASE_MATERIALS_BUCKET || "materials";

export interface UploadMaterialData {
  id?: string;
  courseId: string;
  title: string;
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

  const materialId = data.id ?? crypto.randomUUID();

  const insertPayload: Database["public"]["Tables"]["materials"]["Insert"] = {
    id: materialId,
    course_id: data.courseId,
    uploader_id: user.id,
    title: data.title,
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
  };

  const { data: material, error } = await supabase
    .from("materials")
    .insert(insertPayload)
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
    .from(MATERIALS_BUCKET)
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

  const isPublicBucket = process.env.NEXT_PUBLIC_SUPABASE_MATERIALS_PUBLIC === "true";

  if (!isPublicBucket) {
    const { data: signedData, error: signedError } = await supabase.storage
      .from(MATERIALS_BUCKET)
      .createSignedUrl(storagePath, 60 * 60);

    if (!signedError && signedData?.signedUrl) {
      return signedData.signedUrl;
    }
  }

  const { data } = supabase.storage.from(MATERIALS_BUCKET).getPublicUrl(storagePath);
  return data?.publicUrl || null;
}

export async function deleteFile(storagePath: string): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  const { error } = await supabase.storage
    .from(MATERIALS_BUCKET)
    .remove([storagePath]);

  if (error) {
    console.error("Error deleting file from storage:", error);
    return { success: false, error: error.message };
  }

  return { success: true };
}
