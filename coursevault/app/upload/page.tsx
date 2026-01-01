"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Upload, Loader2, PlusCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import FileUploader from "@/components/FileUploader";
import { getCourses } from "@/lib/actions/courses";
import { createMaterial, uploadFileToStorage } from "@/lib/actions/upload";
import { getCurrentUserStatus } from "@/lib/actions/reports";

function buildSemesters(latestYear: number): string[] {
  const out: string[] = [];
  for (let year = latestYear; year >= 2024; year -= 1) {
    const yy = String(year).slice(-2);
    out.push(`WS${yy}`);
    out.push(`SS${yy}`);
  }
  return out;
}

const SEMESTERS = [...buildSemesters(2026), "older"];
const MATERIAL_TYPES = [
  { value: "notes", label: "Notes" },
  { value: "slides", label: "Slides" },
  { value: "exam", label: "Exam" },
  { value: "cheatsheet", label: "Cheatsheet" },
  { value: "assignment", label: "Assignment" },
  { value: "code", label: "Code" },
  { value: "other", label: "Other" },
];
const EXAM_TYPES = [
  { value: "final", label: "Final Exam" },
  { value: "midterm", label: "Midterm" },
  { value: "quiz", label: "Quiz" },
  { value: "assignment", label: "Assignment" },
  { value: "unknown", label: "Unknown" },
];

export default function UploadPage() {
  const router = useRouter();
  const [authChecking, setAuthChecking] = useState(true);
  const [isBanned, setIsBanned] = useState(false);
  const [courses, setCourses] = useState<Array<{ id: string; name: string }>>([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [coursesError, setCoursesError] = useState<string>("");
  
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [courseId, setCourseId] = useState("");
  const [semester, setSemester] = useState("");
  const [materialType, setMaterialType] = useState("");
  const [examType, setExamType] = useState("");
  const [description, setDescription] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string>("");

  useEffect(() => {
    const checkAuth = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/auth?next=/upload&notice=login_required");
        return;
      }
      // Check if user is banned
      const status = await getCurrentUserStatus();
      if (status?.is_banned) {
        setIsBanned(true);
      }
      setAuthChecking(false);
    };
    checkAuth();
  }, [router]);

  useEffect(() => {
    if (authChecking) return;

    let cancelled = false;
    const load = async () => {
      try {
        setCoursesLoading(true);
        setCoursesError("");
        const data = await getCourses();
        if (!cancelled) {
          setCourses((data || []).map((c) => ({ id: c.id, name: c.name })));
        }
      } catch {
        if (!cancelled) {
          setCoursesError("Failed to load courses");
        }
      } finally {
        if (!cancelled) {
          setCoursesLoading(false);
        }
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [authChecking]);

  if (authChecking) {
    return (
      <div className="page-container py-8 flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const showExamType = materialType === "exam";
  const isFormValid = file && courseId && semester && materialType && title.trim() && (!showExamType || examType);

  const courseSelectPlaceholder = (() => {
    if (coursesLoading) return "Loading courses...";
    if (coursesError) return "Failed to load courses";
    if (!courses.length) return "No courses available";
    return "Select a course";
  })();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError("");

    if (!isFormValid) return;
    if (!file) return;

    setIsUploading(true);

    try {
      const materialId = crypto.randomUUID();

      const uploadRes = await uploadFileToStorage(file, materialId);
      if (!uploadRes.success || !uploadRes.path) {
        setUploadError(uploadRes.error || "Failed to upload file");
        return;
      }

      const createRes = await createMaterial({
        id: materialId,
        courseId,
        title: title.trim(),
        fileName: file.name,
        fileType: file.type || "application/octet-stream",
        materialType: materialType as any,
        examType: showExamType ? (examType as any) : null,
        semester,
        description: description || undefined,
        storagePath: uploadRes.path,
      });

      if (!createRes.success) {
        setUploadError(createRes.error || "Failed to create material record");
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setUploadError("Upload failed");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="page-container py-8">
      {/* Back Link */}
      <Link 
        href="/" 
        className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        <span className="text-sm">Back to home</span>
      </Link>

      <div className="max-w-xl mx-auto">
        <h1 className="text-2xl font-semibold text-foreground mb-2">Upload Material</h1>
        <p className="text-muted-foreground mb-8">
          Share your notes, exams, or other course materials with fellow students.
        </p>

        {isBanned ? (
          <div className="p-6 rounded-lg border border-destructive/20 bg-destructive/5 text-center">
            <p className="text-destructive font-medium">Your account is restricted</p>
            <p className="text-sm text-muted-foreground mt-2">
              You are not allowed to upload materials at this time.
            </p>
          </div>
        ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          {/* File Upload */}
          <div className="space-y-2">
            <Label>File</Label>
            <FileUploader onFileSelect={setFile} />
          </div>

          {/* Course */}
          <div className="space-y-2">
            <Label htmlFor="course">Course</Label>
            <Select
              value={courseId}
              onValueChange={(value) => {
                if (value === "suitable-course") {
                  router.push("/course-request");
                  return;
                }
                setCourseId(value);
              }}
            >
              <SelectTrigger id="course">
                <SelectValue placeholder={courseSelectPlaceholder} />
              </SelectTrigger>
              <SelectContent className="max-h-64 overflow-y-auto">
                {courses.map((course) => (
                  <SelectItem key={course.id} value={course.id}>
                    {course.name}
                  </SelectItem>
                ))}
                <div className="px-2 py-1">
                  <p className="text-xs text-muted-foreground">Missing course?</p>
                </div>
                <SelectItem value="suitable-course" className="text-primary">
                  <div className="flex items-center gap-2">
                    <PlusCircle className="h-4 w-4" />
                    <span>Suitable Course – not there</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
            {coursesError && (
              <p className="text-sm text-destructive">{coursesError}</p>
            )}
          </div>

          {/* Semester */}
          <div className="space-y-2">
            <Label htmlFor="semester">Semester</Label>
            <Select value={semester} onValueChange={setSemester}>
              <SelectTrigger id="semester">
                <SelectValue placeholder="Select semester" />
              </SelectTrigger>
              <SelectContent>
                {SEMESTERS.map((sem) => (
                  <SelectItem key={sem} value={sem}>
                    {sem === "older" ? "Older" : sem}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Material Type */}
          <div className="space-y-2">
            <Label htmlFor="materialType">Material Type</Label>
            <Select value={materialType} onValueChange={setMaterialType}>
              <SelectTrigger id="materialType">
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                {MATERIAL_TYPES.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Exam Type (conditional) */}
          {showExamType && (
            <div className="space-y-2 animate-fade-in">
              <Label htmlFor="examType">Exam Type</Label>
              <Select value={examType} onValueChange={setExamType}>
                <SelectTrigger id="examType">
                  <SelectValue placeholder="Select exam type" />
                </SelectTrigger>
                <SelectContent>
                  {EXAM_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Description */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="description">Description (optional)</Label>
              <span className="text-xs text-muted-foreground">
                {description.length}/200
              </span>
            </div>
            <Textarea
              id="description"
              placeholder="Brief description of the material..."
              value={description}
              onChange={(e) => setDescription(e.target.value.slice(0, 200))}
              rows={3}
            />
          </div>

          {/* Submit */}
          {uploadError && (
            <p className="text-sm text-destructive">{uploadError}</p>
          )}
          <Button 
            type="submit" 
            className="w-full" 
            disabled={!isFormValid || isUploading}
          >
            {isUploading ? (
              "Uploading..."
            ) : (
              <>
                <Upload className="h-4 w-4 mr-2" />
                Upload Material
              </>
            )}
          </Button>
        </form>
        )}
      </div>
    </div>
  );
}

