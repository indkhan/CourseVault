"use server";

import { createClient, createAdminClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { Database } from "@/types/supabase";

async function isAdmin(): Promise<boolean> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return false;

  const { data } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id)
    .single();

  return data?.role === "admin";
}

export async function getReports(): Promise<any[]> {
  if (!(await isAdmin())) {
    throw new Error("Unauthorized: Admin access required");
  }

  const supabase = await createAdminClient();

  const { data, error } = await supabase
    .from("reports")
    .select(`
      *,
      materials!inner(file_name, course_id),
      users!reporter_id(email, display_name)
    `)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching reports:", error);
    return [];
  }

  return data || [];
}

export async function deleteMaterial(
  materialId: string
): Promise<{ success: boolean; error?: string }> {
  if (!(await isAdmin())) {
    return { success: false, error: "Unauthorized: Admin access required" };
  }

  const supabase = await createAdminClient();

  const { error } = await supabase
    .from("materials")
    .delete()
    .eq("id", materialId);

  if (error) {
    console.error("Error deleting material:", error);
    return { success: false, error: error.message };
  }

  revalidatePath("/");
  revalidatePath("/course/[id]");
  revalidatePath("/search");

  return { success: true };
}

export async function createCourse(
  name: string
): Promise<{ success: boolean; courseId?: string; error?: string }> {
  if (!(await isAdmin())) {
    return { success: false, error: "Unauthorized: Admin access required" };
  }

  const supabase = await createAdminClient();

  const { data, error } = await supabase
    .from("courses")
    .insert({ name })
    .select()
    .single();

  if (error) {
    console.error("Error creating course:", error);
    return { success: false, error: error.message };
  }

  revalidatePath("/");

  return { success: true, courseId: data.id };
}

export async function updateCourse(
  courseId: string,
  name: string
): Promise<{ success: boolean; error?: string }> {
  if (!(await isAdmin())) {
    return { success: false, error: "Unauthorized: Admin access required" };
  }

  const supabase = await createAdminClient();

  const { error } = await supabase
    .from("courses")
    .update({ name })
    .eq("id", courseId);

  if (error) {
    console.error("Error updating course:", error);
    return { success: false, error: error.message };
  }

  revalidatePath("/");
  revalidatePath("/course/[id]");

  return { success: true };
}

export async function deleteCourse(
  courseId: string
): Promise<{ success: boolean; error?: string }> {
  if (!(await isAdmin())) {
    return { success: false, error: "Unauthorized: Admin access required" };
  }

  const supabase = await createAdminClient();

  const { error } = await supabase
    .from("courses")
    .delete()
    .eq("id", courseId);

  if (error) {
    console.error("Error deleting course:", error);
    return { success: false, error: error.message };
  }

  revalidatePath("/");

  return { success: true };
}

export async function updateMaterialMetadata(
  materialId: string,
  updates: {
    file_name?: string;
    description?: string;
    material_type?: string;
    exam_type?: string | null;
    semester?: string;
  }
): Promise<{ success: boolean; error?: string }> {
  if (!(await isAdmin())) {
    return { success: false, error: "Unauthorized: Admin access required" };
  }

  const supabase = await createAdminClient();

  const updatePayload: Database["public"]["Tables"]["materials"]["Update"] = {
    file_name: updates.file_name,
    description: updates.description,
    material_type: updates.material_type as Database["public"]["Enums"]["material_type"] | undefined,
    exam_type: updates.exam_type as Database["public"]["Enums"]["exam_type"] | null | undefined,
    semester: updates.semester,
  };

  const { error } = await supabase.from("materials").update(updatePayload).eq("id", materialId);

  if (error) {
    console.error("Error updating material:", error);
    return { success: false, error: error.message };
  }

  revalidatePath("/material/[id]");
  revalidatePath("/course/[id]");
  revalidatePath("/search");

  return { success: true };
}

// User management types
export type UserWithStatus = {
  id: string;
  email: string;
  display_name: string | null;
  role: "user" | "moderator" | "admin";
  is_banned: boolean;
  created_at: string | null;
};

// Get all users (admin only)
export async function getAllUsers(): Promise<UserWithStatus[]> {
  if (!(await isAdmin())) {
    return [];
  }

  const supabase = await createAdminClient();

  const { data, error } = await supabase
    .from("users")
    .select("id, email, display_name, role, is_banned, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching users:", error);
    return [];
  }

  return (data || []).map((u) => ({
    id: u.id,
    email: u.email,
    display_name: u.display_name,
    role: (u.role as "user" | "moderator" | "admin") || "user",
    is_banned: u.is_banned ?? false,
    created_at: u.created_at,
  }));
}

// Update user role (admin only)
export async function updateUserRole(
  userId: string,
  role: "user" | "moderator" | "admin"
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Not authenticated" };
  }

  if (!(await isAdmin())) {
    return { success: false, error: "Unauthorized: Admin access required" };
  }

  // Prevent admin from demoting themselves
  if (userId === user.id) {
    return { success: false, error: "You cannot change your own role" };
  }

  const adminClient = await createAdminClient();

  const { error } = await adminClient
    .from("users")
    .update({ role })
    .eq("id", userId);

  if (error) {
    console.error("Error updating user role:", error);
    return { success: false, error: error.message };
  }

  revalidatePath("/admin/users");
  return { success: true };
}

// Toggle user ban status (admin only)
export async function toggleUserBan(
  userId: string,
  isBanned: boolean
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Not authenticated" };
  }

  if (!(await isAdmin())) {
    return { success: false, error: "Unauthorized: Admin access required" };
  }

  // Prevent admin from banning themselves
  if (userId === user.id) {
    return { success: false, error: "You cannot ban yourself" };
  }

  const adminClient = await createAdminClient();

  const { error } = await adminClient
    .from("users")
    .update({ is_banned: isBanned })
    .eq("id", userId);

  if (error) {
    console.error("Error toggling user ban:", error);
    return { success: false, error: error.message };
  }

  revalidatePath("/admin/users");
  return { success: true };
}
