"use server";

import { createClient } from "@/lib/supabase/server";
import type { Theme } from "@/components/ThemeProvider";

/**
 * Fetch the user's theme preference from the database.
 * Returns null if user is not logged in or theme is not set.
 */
export async function getUserTheme(): Promise<Theme | null> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const { data, error } = await supabase
    .from("users")
    .select("theme")
    .eq("id", user.id)
    .single();

  if (error || !data?.theme) return null;

  const validThemes: Theme[] = ["light", "dark", "system"];
  return validThemes.includes(data.theme as Theme) ? (data.theme as Theme) : null;
}

/**
 * Persist the user's theme preference to the database.
 * Fails silently if user is not logged in or DB update fails.
 * Returns true on success, false on failure.
 */
export async function setUserTheme(theme: Theme): Promise<boolean> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return false;

  const validThemes: Theme[] = ["light", "dark", "system"];
  if (!validThemes.includes(theme)) return false;

  const { error } = await supabase
    .from("users")
    .update({ theme })
    .eq("id", user.id);

  return !error;
}
