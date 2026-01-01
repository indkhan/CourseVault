"use client";

import { useThemeSync } from "@/hooks/useThemeSync";

/**
 * Client component that syncs theme from database after login.
 * Renders nothing; just provides the sync behavior.
 */
export function ThemeSyncProvider({ children }: { children: React.ReactNode }) {
  useThemeSync();
  return <>{children}</>;
}
