"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import UserNav from "@/components/UserNav";

export default function Header() {
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<
    Array<{ type: "course" | "material"; id: string; title?: string; name?: string; course_name?: string }>
  >([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSearch = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
      setOpen(false);
    }
  };

  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) {
      setSuggestions([]);
      setOpen(false);
      return;
    }
    setLoading(true);
    const handle = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search/suggestions?q=${encodeURIComponent(q)}`, { cache: "no-store" });
        if (!res.ok) throw new Error();
        const data = await res.json();
        setSuggestions(data.items || []);
        setOpen(true);
      } catch {
        setSuggestions([]);
        setOpen(false);
      } finally {
        setLoading(false);
      }
    }, 200);
    return () => clearTimeout(handle);
  }, [searchQuery]);

  const visible = open && suggestions.length > 0;

  const handleSelect = (item: { type: "course" | "material"; id: string }) => {
    setOpen(false);
    if (item.type === "course") {
      router.push(`/course/${item.id}`);
    } else {
      router.push(`/material/${item.id}`);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="page-container flex h-16 items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-sm">CV</span>
          </div>
          <span className="font-semibold text-foreground hidden sm:inline">CourseVault</span>
        </Link>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="flex-1 max-w-xl">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search courses, notes, exams…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => suggestions.length && setOpen(true)}
              className="pl-10 bg-secondary border-0 focus-visible:ring-1 focus-visible:ring-primary"
            />
            <div
              className={cn(
                "absolute left-0 right-0 top-full mt-2 rounded-lg border border-border bg-background/70 backdrop-blur-md shadow-xl overflow-hidden z-30",
                !visible && "hidden"
              )}
            >
              <div className="max-h-80 overflow-y-auto divide-y divide-border">
                {suggestions.map((item) => (
                  <button
                    type="button"
                    key={`${item.type}-${item.id}`}
                    className="w-full text-left px-3 py-2 hover:bg-muted/50 transition-colors"
                    onClick={() => handleSelect(item)}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="font-medium text-foreground text-sm">
                          {item.type === "course" ? item.name : item.title}
                        </p>
                        {item.type === "material" && (
                          <p className="text-xs text-muted-foreground">{item.course_name}</p>
                        )}
                      </div>
                      <span className="text-[10px] uppercase text-muted-foreground">{item.type}</span>
                    </div>
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between px-3 py-2 border-t border-border text-xs text-muted-foreground">
                <span>{loading ? "Searching..." : "Show all results"}</span>
                <button
                  type="button"
                  className="text-primary font-medium"
                  onClick={() => handleSearch()}
                >
                  View all
                </button>
              </div>
            </div>
          </div>
        </form>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/settings">
              <Settings className="h-5 w-5" />
            </Link>
          </Button>
          <UserNav />
        </div>
      </div>
    </header>
  );
}

