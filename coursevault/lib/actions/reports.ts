"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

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

  const { error } = await supabase.from("reports").insert({
    material_id: materialId,
    reporter_id: user.id,
    reason,
    comment: comment || null,
  });

  if (error) {
    console.error("Error creating report:", error);
    return { success: false, error: error.message };
  }

  revalidatePath("/material/[id]");
  return { success: true };
}
