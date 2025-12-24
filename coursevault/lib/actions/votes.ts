"use server";

import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/supabase";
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

  const revalidate = async () => {
    const { data: materialMeta } = await supabase
      .from("materials")
      .select("course_id")
      .eq("id", materialId)
      .single();

    revalidatePath(`/material/${materialId}`);
    if (materialMeta?.course_id) {
      revalidatePath(`/course/${materialMeta.course_id}`);
    }
  };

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
      await revalidate();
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
      await revalidate();
      return { success: true };
    }
  }

  const insertPayload: Database["public"]["Tables"]["votes"]["Insert"] = {
    material_id: materialId,
    user_id: user.id,
    value,
  };

  const { error } = await supabase.from("votes").insert(insertPayload);

  if (error) {
    return { success: false, error: error.message };
  }

  await updateMaterialVoteCounts(materialId);
  const { data: materialMeta } = await supabase
    .from("materials")
    .select("course_id")
    .eq("id", materialId)
    .single();

  revalidatePath(`/material/${materialId}`);
  if (materialMeta?.course_id) {
    revalidatePath(`/course/${materialMeta.course_id}`);
  }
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
