"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function vote(
  materialId: string,
  value: 1 | -1
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Not authenticated" };
  }

  const { data: existingVote } = await supabase
    .from("votes")
    .select("*")
    .eq("material_id", materialId)
    .eq("user_id", user.id)
    .single();

  if (existingVote) {
    if (existingVote.value === value) {
      const { error } = await supabase
        .from("votes")
        .delete()
        .eq("id", existingVote.id);

      if (error) {
        return { success: false, error: error.message };
      }

      await updateMaterialVoteCounts(materialId);
      revalidatePath("/material/[id]");
      revalidatePath("/course/[id]");
      revalidatePath("/search");
      return { success: true };
    } else {
      const { error } = await supabase
        .from("votes")
        .update({ value })
        .eq("id", existingVote.id);

      if (error) {
        return { success: false, error: error.message };
      }

      await updateMaterialVoteCounts(materialId);
      revalidatePath("/material/[id]");
      revalidatePath("/course/[id]");
      revalidatePath("/search");
      return { success: true };
    }
  }

  const { error } = await supabase.from("votes").insert({
    material_id: materialId,
    user_id: user.id,
    value,
  });

  if (error) {
    return { success: false, error: error.message };
  }

  await updateMaterialVoteCounts(materialId);
  revalidatePath("/material/[id]");
  revalidatePath("/course/[id]");
  revalidatePath("/search");
  return { success: true };
}

async function updateMaterialVoteCounts(materialId: string): Promise<void> {
  const supabase = await createClient();

  const { data: votes } = await supabase
    .from("votes")
    .select("value")
    .eq("material_id", materialId);

  if (!votes) return;

  const upvotes = votes.filter((v) => v.value === 1).length;
  const downvotes = votes.filter((v) => v.value === -1).length;

  await supabase
    .from("materials")
    .update({ upvotes, downvotes })
    .eq("id", materialId);
}

export async function getUserVote(
  materialId: string
): Promise<number | null> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data } = await supabase
    .from("votes")
    .select("value")
    .eq("material_id", materialId)
    .eq("user_id", user.id)
    .single();

  return data?.value || null;
}
