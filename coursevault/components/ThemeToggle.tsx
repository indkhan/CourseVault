"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun, Monitor } from "lucide-react";
import { Button } from "@/components/ui/button";
import { setUserTheme } from "@/lib/actions/theme";
import { createBrowserClient } from "@supabase/ssr";
import type { Theme } from "@/components/ThemeProvider";

const themes: { value: Theme; icon: React.ReactNode; label: string }[] = [
  { value: "light", icon: <Sun className="h-4 w-4" />, label: "Light" },
  { value: "dark", icon: <Moon className="h-4 w-4" />, label: "Dark" },
  { value: "system", icon: <Monitor className="h-4 w-4" />, label: "System" },
];

export default function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    setMounted(true);

    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    supabase.auth.getUser().then(({ data }) => {
      setIsLoggedIn(!!data.user);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsLoggedIn(!!session?.user);
    });

    return () => sub?.subscription.unsubscribe();
  }, []);

  const handleThemeChange = (newTheme: Theme) => {
    setTheme(newTheme);

    if (isLoggedIn) {
      setUserTheme(newTheme).catch(() => {
        // Fail silently; browser theme is source of truth
      });
    }
  };

  if (!mounted) {
    return (
      <div className="flex items-center gap-1 p-1 rounded-lg bg-muted">
        {themes.map((t) => (
          <div
            key={t.value}
            className="p-2 rounded-md opacity-50"
          >
            {t.icon}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1 p-1 rounded-lg bg-muted">
      {themes.map((t) => (
        <Button
          key={t.value}
          variant="ghost"
          size="sm"
          onClick={() => handleThemeChange(t.value)}
          className={`p-2 h-auto ${
            theme === t.value
              ? "bg-background shadow-sm text-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
          title={t.label}
        >
          {t.icon}
        </Button>
      ))}
    </div>
  );
}
