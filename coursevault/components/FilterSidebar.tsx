"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { getCourses } from "@/lib/actions/courses";

const SEMESTERS = ["WS26", "SS26", "WS25", "SS25", "WS24", "SS24", "older"];
const MATERIAL_TYPES = ["notes", "slides", "exam", "cheatsheet", "assignment", "code", "other"];
const FILE_TYPES = ["pdf", "image", "document", "code", "other"];
const EXAM_TYPES = ["final", "midterm", "quiz", "assignment", "unknown"];
const SORT_OPTIONS = [
  { value: "score", label: "Highest Score" },
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "downloads", label: "Most Downloaded" },
];

export default function FilterSidebar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [courses, setCourses] = useState<Array<{ id: string; name: string }>>([]);

  useEffect(() => {
    const loadCourses = async () => {
      const data = await getCourses();
      setCourses((data || []).map((c) => ({ id: c.id, name: c.name })));
    };
    loadCourses();
  }, []);

  const selectedCourse = searchParams.get("course") || "all";
  const selectedSemester = searchParams.get("semester") || "all";
  const selectedMaterialType = searchParams.get("materialType") || "all";
  const selectedFileType = searchParams.get("fileType") || "all";
  const selectedExamType = searchParams.get("examType") || "all";
  const sortBy = searchParams.get("sort") || "score";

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
    <aside className="w-full lg:w-64 shrink-0 space-y-6">
      <div className="filter-section">
        <Label className="filter-label">Course</Label>
        <Select value={selectedCourse} onValueChange={(value) => updateParams("course", value)}>
          <SelectTrigger>
            <SelectValue placeholder="All Courses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Courses</SelectItem>
            {courses.map((course) => (
              <SelectItem key={course.id} value={course.id}>
                {course.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="filter-section">
        <Label className="filter-label">Semester</Label>
        <Select value={selectedSemester} onValueChange={(value) => updateParams("semester", value)}>
          <SelectTrigger>
            <SelectValue placeholder="All Semesters" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Semesters</SelectItem>
            {SEMESTERS.map((sem) => (
              <SelectItem key={sem} value={sem}>
                {sem}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="filter-section">
        <Label className="filter-label">Material Type</Label>
        <Select value={selectedMaterialType} onValueChange={(value) => updateParams("materialType", value)}>
          <SelectTrigger>
            <SelectValue placeholder="All Types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            {MATERIAL_TYPES.map((type) => (
              <SelectItem key={type} value={type} className="capitalize">
                {type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="filter-section">
        <Label className="filter-label">File Type</Label>
        <Select value={selectedFileType} onValueChange={(value) => updateParams("fileType", value)}>
          <SelectTrigger>
            <SelectValue placeholder="All File Types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All File Types</SelectItem>
            {FILE_TYPES.map((type) => (
              <SelectItem key={type} value={type} className="capitalize">
                {type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="filter-section">
        <Label className="filter-label">Exam Type</Label>
        <Select value={selectedExamType} onValueChange={(value) => updateParams("examType", value)}>
          <SelectTrigger>
            <SelectValue placeholder="All Exam Types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Exam Types</SelectItem>
            {EXAM_TYPES.map((type) => (
              <SelectItem key={type} value={type} className="capitalize">
                {type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="filter-section pt-4 border-t border-border">
        <Label className="filter-label">Sort By</Label>
        <Select value={sortBy} onValueChange={(value) => updateParams("sort", value)}>
          <SelectTrigger>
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
    </aside>
  );
}

