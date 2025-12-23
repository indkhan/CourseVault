"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function getUserSettings() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data } = await supabase
    .from("users")
    .select("email, display_name, is_anonymous")
    .eq("id", user.id)
    .single();

  return data;
}

export async function updateUserSettings(
  displayName: string,
  isAnonymous: boolean
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Not authenticated" };
  }

  const { error } = await supabase
    .from("users")
    .update({
      display_name: displayName,
      is_anonymous: isAnonymous,
    })
    .eq("id", user.id);

  if (error) {
    console.error("Error updating user settings:", error);
    return { success: false, error: error.message };
  }

  revalidatePath("/settings");
  return { success: true };
}

export async function deleteAccount(): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Not authenticated" };
  }

  // Delete user's votes
  await supabase.from("votes").delete().eq("user_id", user.id);

  // Delete user's materials (this will also delete associated votes via cascade if set up)
  await supabase.from("materials").delete().eq("uploader_id", user.id);

  // Delete user's reports
  await supabase.from("reports").delete().eq("reporter_id", user.id);

  // Delete user record from public.users
  const { error: userError } = await supabase.from("users").delete().eq("id", user.id);

  if (userError) {
    console.error("Error deleting user record:", userError);
    return { success: false, error: userError.message };
  }

  // Sign out the user
  await supabase.auth.signOut();

  return { success: true };
}
