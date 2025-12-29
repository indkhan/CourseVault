import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getCourseById } from "@/lib/actions/courses";
import { getMaterialsByCourse, type CourseMaterialFilters } from "@/lib/actions/materials";
import CourseFilters from "@/components/CourseFilters";
import CourseSearchBar from "@/components/CourseSearchBar";
import InfiniteMaterialsList from "@/components/InfiniteMaterialsList";

interface CoursePageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    semester?: string;
    materialType?: string;
    examType?: string;
    fileType?: string;
    sort?: "score" | "newest" | "oldest" | "downloads";
    search?: string;
  }>;
}

export default async function CoursePage({ params, searchParams }: CoursePageProps) {
  const { id } = await params;
  const paramsObj = await searchParams;
  const sanitize = <T extends readonly string[]>(value: string | undefined, allowed: T): T[number] | undefined =>
    value && (allowed as readonly string[]).includes(value) ? (value as T[number]) : undefined;

  const allowedSemesters = ["WS26", "SS26", "WS25", "SS25", "WS24", "SS24", "WS23", "SS23", "older"] as const;
  const allowedMaterialTypes = ["notes", "slides", "exam", "cheatsheet", "assignment", "code", "other", "all"] as const;
  const allowedExamTypes = ["final", "midterm", "quiz", "assignment", "unknown", "all"] as const;
  const allowedFileTypes = ["pdf", "image", "document", "code", "other", "all"] as const;
  const allowedSort = ["score", "newest", "oldest", "downloads"] as const;

  const filters = {
    semester: sanitize(paramsObj.semester, allowedSemesters),
    materialType: sanitize(paramsObj.materialType, allowedMaterialTypes),
    examType: sanitize(paramsObj.examType, allowedExamTypes),
    fileType: sanitize(paramsObj.fileType, allowedFileTypes),
    sort: sanitize(paramsObj.sort, allowedSort),
    search: paramsObj.search,
  } satisfies CourseMaterialFilters;

  const course = await getCourseById(id);
  const courseMaterials = await getMaterialsByCourse(id, 20, 0, filters);

  if (!course) {
    return (
      <div className="page-container py-8">
        <h1 className="text-2xl font-semibold text-foreground">Course not found</h1>
      </div>
    );
  }

  return (
    <div className="page-container py-8">
      {/* Back Link */}
      <Link 
        href="/" 
        className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        <span className="text-sm">Back to courses</span>
      </Link>

      {/* Course Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-semibold text-foreground">
          {course.name}
        </h1>
        <div className="flex items-center gap-2 mt-2 text-muted-foreground">
          <FileText className="h-4 w-4" />
          <span>{courseMaterials.length} materials</span>
        </div>
      </div>

      {/* Filters Row */}
      <CourseFilters />

      {/* Search + Upload row */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between mb-6">
        <CourseSearchBar />
        <Button className="md:shrink-0" asChild>
          <Link href="/upload">Upload Material</Link>
        </Button>
      </div>

      {/* Materials List */}
      {courseMaterials.length > 0 ? (
        <InfiniteMaterialsList
          initialItems={courseMaterials}
          fetchUrl={`/api/courses/${id}/materials`}
          pageSize={20}
          additionalParams={{
            semester: filters.semester,
            materialType: filters.materialType,
            examType: filters.examType,
            fileType: filters.fileType,
            sort: filters.sort,
            search: filters.search,
          }}
        />
      ) : (
        <div className="text-center py-16 space-y-3">
          <FileText className="h-12 w-12 mx-auto text-muted-foreground" />
          <h3 className="text-lg font-medium text-foreground">No materials found</h3>
          <p className="text-muted-foreground">
            Be the first to upload materials for this course!
          </p>
          <Button className="mt-2" asChild>
            <Link href="/upload">Upload Material</Link>
          </Button>
        </div>
      )}
    </div>
  );
}

