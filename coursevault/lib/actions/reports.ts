"use server";

import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/supabase";

export async function submitReport(
  targetType: 'material' | 'comment',
  targetId: string,
  reason: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Not authenticated" };
  }

  const insertPayload: Database["public"]["Tables"]["reports"]["Insert"] = {
    reporter_id: user.id,
    target_type: targetType,
    target_id: targetId,
    reason: reason,
  };

  const { error } = await supabase.from("reports").insert(insertPayload);

  if (error) {
    console.error("Error creating report:", error);
    return { success: false, error: error.message };
  }

  return { success: true };
}
