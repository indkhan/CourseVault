"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { Database } from "@/types/supabase";

export async function createReport(
  materialId: string,
  reason: string,
  comment?: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Not authenticated" };
  }

  const insertPayload: Database["public"]["Tables"]["reports"]["Insert"] = {
    material_id: materialId,
    reporter_id: user.id,
    reason: reason as Database["public"]["Enums"]["report_reason"],
    comment: comment || null,
  };

  const { error } = await supabase.from("reports").insert(insertPayload);

  if (error) {
    console.error("Error creating report:", error);
    return { success: false, error: error.message };
  }

  revalidatePath("/material/[id]");
  return { success: true };
}

// Report a specific comment (stored in reports table with material_id + note)
export async function createCommentReport(
  materialId: string,
  commentId: string,
  reason: string,
  note?: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Not authenticated" };
  }

  const insertPayload: Database["public"]["Tables"]["reports"]["Insert"] = {
    material_id: materialId,
    reporter_id: user.id,
    reason: reason as Database["public"]["Enums"]["report_reason"],
    comment: note ? `Comment ${commentId}: ${note}` : `Comment ${commentId}`,
  };

  const { error } = await supabase.from("reports").insert(insertPayload);

  if (error) {
    console.error("Error creating comment report:", error);
    return { success: false, error: error.message };
  }

  revalidatePath("/material/[id]");
  return { success: true };
}
