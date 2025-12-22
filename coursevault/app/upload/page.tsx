"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import { MOCK_COURSES } from "@/lib/mock/courses";

const SEMESTERS = ["WS24", "SS24", "WS23", "SS23", "WS22", "SS22"];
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
  
  const [file, setFile] = useState<File | null>(null);
  const [courseId, setCourseId] = useState("");
  const [semester, setSemester] = useState("");
  const [materialType, setMaterialType] = useState("");
  const [examType, setExamType] = useState("");
  const [description, setDescription] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  const showExamType = materialType === "exam";
  const isFormValid = file && courseId && semester && materialType && (!showExamType || examType);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isFormValid) return;

    setIsUploading(true);

    // Simulate upload - UI only
    setTimeout(() => {
      setIsUploading(false);
      console.log("Upload complete");
      router.push("/");
    }, 2000);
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

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* File Upload */}
          <div className="space-y-2">
            <Label>File</Label>
            <FileUploader onFileSelect={setFile} />
          </div>

          {/* Course */}
          <div className="space-y-2">
            <Label htmlFor="course">Course</Label>
            <Select value={courseId} onValueChange={setCourseId}>
              <SelectTrigger id="course">
                <SelectValue placeholder="Select a course" />
              </SelectTrigger>
              <SelectContent>
                {MOCK_COURSES.map((course) => (
                  <SelectItem key={course.id} value={course.id}>
                    {course.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
                    {sem}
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
      </div>
    </div>
  );
}

