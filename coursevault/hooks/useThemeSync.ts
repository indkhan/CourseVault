"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";
import { createBrowserClient } from "@supabase/ssr";
import { getUserTheme } from "@/lib/actions/theme";
import type { Theme } from "@/components/ThemeProvider";

/**
 * Hook that syncs the user's theme preference from the database after login.
 * - On login: fetches theme from DB and applies it
 * - On logout: keeps current browser theme (no action needed)
 * - Never blocks UI; database fetch is async
 */
export function useThemeSync() {
  const { setTheme } = useTheme();
  const hasSynced = useRef(false);

  useEffect(() => {
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    const syncThemeFromDB = async () => {
      try {
        const dbTheme = await getUserTheme();
        if (dbTheme) {
          setTheme(dbTheme);
        }
      } catch {
        // Fail silently; browser theme remains source of truth
      }
    };

    // Initial sync if user is already logged in
    supabase.auth.getUser().then(({ data }) => {
      if (data.user && !hasSynced.current) {
        hasSynced.current = true;
        syncThemeFromDB();
      }
    });

    // Listen for auth state changes (login/logout)
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session?.user) {
        hasSynced.current = true;
        syncThemeFromDB();
      } else if (event === "SIGNED_OUT") {
        hasSynced.current = false;
        // Keep current theme; don't reset on logout
      }
    });

    return () => sub?.subscription.unsubscribe();
  }, [setTheme]);
}
