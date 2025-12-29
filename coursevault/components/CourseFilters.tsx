"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Filter, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useEffect, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const SEMESTERS = [
  "all",
  "WS26",
  "SS26",
  "WS25",
  "SS25",
  "WS24",
  "SS24",
  "WS23",
  "SS23",
  "older",
];
const MATERIAL_TYPES = ["all", "notes", "slides", "exam", "cheatsheet", "assignment", "code", "other"];
const EXAM_TYPES = ["all", "final", "midterm", "quiz", "assignment", "unknown"];
const SORT_OPTIONS = [
  { value: "score", label: "Highest Score" },
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "downloads", label: "Most Downloaded" },
];

export default function CourseFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const selectedSemester = searchParams.get("semester") || "all";
  const selectedMaterialType = searchParams.get("materialType") || "all";
  const selectedExamType = searchParams.get("examType") || "all";
  const sortBy = searchParams.get("sort") || "score";
  const searchQuery = searchParams.get("search") || "";

  const [searchInput, setSearchInput] = useState(searchQuery);

  useEffect(() => {
    setSearchInput(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    if (searchInput.trim()) {
      params.set("search", searchInput.trim());
    } else {
      params.delete("search");
    }
    router.push(`?${params.toString()}`);
  }, [searchInput, router, searchParams]);

  const updateParams = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "all") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    router.push(`?${params.toString()}`);
  };

  return (
    <div className="space-y-4 mb-6 pb-6 border-b border-border">
      <div className="flex flex-wrap items-center gap-3">
        <Filter className="h-4 w-4 text-muted-foreground" />
        
        <Select value={selectedSemester} onValueChange={(value) => updateParams("semester", value)}>
          <SelectTrigger className="w-32">
            <SelectValue placeholder="Semester" />
          </SelectTrigger>
          <SelectContent>
            {SEMESTERS.map((sem) => (
              <SelectItem key={sem} value={sem} className="capitalize">
                {sem === "all" ? "All Semesters" : sem}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={selectedMaterialType} onValueChange={(value) => updateParams("materialType", value)}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Material Type" />
          </SelectTrigger>
          <SelectContent>
            {MATERIAL_TYPES.map((type) => (
              <SelectItem key={type} value={type} className="capitalize">
                {type === "all" ? "All Types" : type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={selectedExamType} onValueChange={(value) => updateParams("examType", value)}>
          <SelectTrigger className="w-32">
            <SelectValue placeholder="Exam Type" />
          </SelectTrigger>
          <SelectContent>
            {EXAM_TYPES.map((type) => (
              <SelectItem key={type} value={type} className="capitalize">
                {type === "all" ? "All Exams" : type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="ml-auto">
          <Select value={sortBy} onValueChange={(value) => updateParams("sort", value)}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="relative w-full max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search materials in this course..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className="pl-9"
        />
      </div>
    </div>
  );
}

