"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function CourseSearchBar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get("search") || "";

  const [searchInput, setSearchInput] = useState(initialSearch);
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    setSearchInput(initialSearch);
  }, [initialSearch]);

  const handleChange = (value: string) => {
    setSearchInput(value);
    setIsPending(true);
    const params = new URLSearchParams(searchParams.toString());
    if (value.trim()) {
      params.set("search", value.trim());
    } else {
      params.delete("search");
    }
    router.replace(`?${params.toString()}`);
    setIsPending(false);
  };

  return (
    <div className="relative w-full max-w-xl">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
      <Input
        type="text"
        placeholder="Search materials in this course..."
        value={searchInput}
        onChange={(e) => handleChange(e.target.value)}
        className="pl-9"
        aria-busy={isPending}
      />
    </div>
  );
}
