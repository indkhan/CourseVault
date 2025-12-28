"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Suggestion =
  | { type: "course"; id: string; name: string }
  | { type: "material"; id: string; title: string; course_name: string };

export default function SearchForm() {
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSearch = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setOpen(false);
    }
  };

  // Debounced fetch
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

  const handleSelect = (item: Suggestion) => {
    setOpen(false);
    if (item.type === "course") {
      router.push(`/course/${item.id}`);
    } else {
      router.push(`/material/${item.id}`);
    }
  };

  return (
    <form onSubmit={handleSearch} className="mt-8">
      <div className="relative max-w-xl mx-auto">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search courses, notes, exams…"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => suggestions.length && setOpen(true)}
          className="pl-12 pr-4 py-6 text-base bg-background border-border focus-visible:ring-2 focus-visible:ring-primary/20"
        />

        <div
          className={cn(
            "absolute left-0 right-0 top-full mt-2 rounded-lg border border-border bg-background/70 backdrop-blur-md shadow-xl overflow-hidden z-20",
            !visible && "hidden"
          )}
        >
          <div className="max-h-80 overflow-y-auto divide-y divide-border">
            {suggestions.map((item) => (
              <button
                type="button"
                key={`${item.type}-${item.id}`}
                className="w-full text-left px-4 py-3 hover:bg-muted/50 transition-colors"
                onClick={() => handleSelect(item)}
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-medium text-foreground">
                      {item.type === "course" ? item.name : item.title}
                    </p>
                    {item.type === "material" && (
                      <p className="text-xs text-muted-foreground">{item.course_name}</p>
                    )}
                  </div>
                  <span className="text-xs uppercase text-muted-foreground">{item.type}</span>
                </div>
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between px-4 py-2 border-t border-border text-sm text-muted-foreground">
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
  );
}

