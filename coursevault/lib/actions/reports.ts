"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { ReportWithDetails } from "@/types/database";

// Create a report for a material
export async function createMaterialReport(
  materialId: string,
  reason: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Not authenticated" };
  }

  const { error } = await supabase.from("reports").insert({
    reporter_id: user.id,
    target_type: "material",
    target_id: materialId,
    reason,
  });

  if (error) {
    console.error("Error creating material report:", error);
    return { success: false, error: error.message };
  }

  revalidatePath("/material/[id]");
  return { success: true };
}

// Create a report for a comment
export async function createCommentReport(
  commentId: string,
  reason: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Not authenticated" };
  }

  const { error } = await supabase.from("reports").insert({
    reporter_id: user.id,
    target_type: "comment",
    target_id: commentId,
    reason,
  });

  if (error) {
    console.error("Error creating comment report:", error);
    return { success: false, error: error.message };
  }

  revalidatePath("/material/[id]");
  return { success: true };
}

// Get current user's role and ban status
export async function getCurrentUserStatus(): Promise<{
  role: "user" | "moderator" | "admin";
  is_banned: boolean;
} | null> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data, error } = await supabase
    .from("users")
    .select("role, is_banned")
    .eq("id", user.id)
    .single();

  if (error || !data) return null;

  return {
    role: (data.role as "user" | "moderator" | "admin") || "user",
    is_banned: data.is_banned ?? false,
  };
}

// Get all reports (moderator/admin only)
export async function getReports(): Promise<ReportWithDetails[]> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  // Check if user is moderator or admin
  const { data: userData } = await supabase
    .from("users")
    .select("role, is_banned")
    .eq("id", user.id)
    .single();

  if (!userData || userData.is_banned) return [];
  if (userData.role !== "moderator" && userData.role !== "admin") return [];

  // Fetch all reports
  const { data: reports, error } = await supabase
    .from("reports")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !reports) {
    console.error("Error fetching reports:", error);
    return [];
  }

  // Enrich reports with details
  const enrichedReports: ReportWithDetails[] = [];

  for (const report of reports) {
    // Get reporter email
    const { data: reporter } = await supabase
      .from("users")
      .select("email")
      .eq("id", report.reporter_id)
      .single();

    const base: ReportWithDetails = {
      id: report.id,
      reporter_id: report.reporter_id,
      target_type: report.target_type as "material" | "comment",
      target_id: report.target_id,
      reason: report.reason,
      created_at: report.created_at,
      reporter_email: reporter?.email || "Unknown",
    };

    if (report.target_type === "material") {
      const { data: material } = await supabase
        .from("materials")
        .select("id, title")
        .eq("id", report.target_id)
        .single();

      base.material_id = material?.id;
      base.material_title = material?.title || "[Deleted Material]";
    } else if (report.target_type === "comment") {
      const { data: comment } = await supabase
        .from("comments")
        .select("id, content, material_id")
        .eq("id", report.target_id)
        .single();

      base.comment_content = comment?.content || "[Deleted Comment]";
      base.comment_material_id = comment?.material_id;
    }

    enrichedReports.push(base);
  }

  return enrichedReports;
}

// Approve report (delete report only, keep content)
export async function approveReport(
  reportId: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Not authenticated" };
  }

  // Check if user is moderator or admin
  const { data: userData } = await supabase
    .from("users")
    .select("role, is_banned")
    .eq("id", user.id)
    .single();

  if (!userData || userData.is_banned) {
    return { success: false, error: "Not authorized" };
  }
  if (userData.role !== "moderator" && userData.role !== "admin") {
    return { success: false, error: "Not authorized" };
  }

  // Delete the report
  const { error } = await supabase.from("reports").delete().eq("id", reportId);

  if (error) {
    console.error("Error approving report:", error);
    return { success: false, error: error.message };
  }

  revalidatePath("/admin/reports");
  return { success: true };
}

// Remove reported content (delete content + all related reports)
export async function removeReportedContent(
  reportId: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Not authenticated" };
  }

  // Check if user is moderator or admin
  const { data: userData } = await supabase
    .from("users")
    .select("role, is_banned")
    .eq("id", user.id)
    .single();

  if (!userData || userData.is_banned) {
    return { success: false, error: "Not authorized" };
  }
  if (userData.role !== "moderator" && userData.role !== "admin") {
    return { success: false, error: "Not authorized" };
  }

  // Get report details
  const { data: report } = await supabase
    .from("reports")
    .select("*")
    .eq("id", reportId)
    .single();

  if (!report) {
    return { success: false, error: "Report not found" };
  }

  // Delete the content based on target_type
  if (report.target_type === "material") {
    // Delete all reports for this material first
    await supabase
      .from("reports")
      .delete()
      .eq("target_type", "material")
      .eq("target_id", report.target_id);

    // Delete the material
    const { error: deleteError } = await supabase
      .from("materials")
      .delete()
      .eq("id", report.target_id);

    if (deleteError) {
      console.error("Error deleting material:", deleteError);
      // Material might already be deleted, just clean up the report
    }
  } else if (report.target_type === "comment") {
    // Delete all reports for this comment first
    await supabase
      .from("reports")
      .delete()
      .eq("target_type", "comment")
      .eq("target_id", report.target_id);

    // Delete the comment
    const { error: deleteError } = await supabase
      .from("comments")
      .delete()
      .eq("id", report.target_id);

    if (deleteError) {
      console.error("Error deleting comment:", deleteError);
      // Comment might already be deleted
    }
  }

  // Ensure the original report is deleted (in case it wasn't caught above)
  await supabase.from("reports").delete().eq("id", reportId);

  revalidatePath("/admin/reports");
  return { success: true };
}
