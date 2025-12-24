import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getCourseById } from "@/lib/actions/courses";
import { getMaterialsByCourse } from "@/lib/actions/materials";
import CourseFilters from "@/components/CourseFilters";
import InfiniteMaterialsList from "@/components/InfiniteMaterialsList";

interface CoursePageProps {
  params: Promise<{ id: string }>;
}

export default async function CoursePage({ params }: CoursePageProps) {
  const { id } = await params;
  const course = await getCourseById(id);
  const courseMaterials = await getMaterialsByCourse(id, 20, 0);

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

      {/* Upload CTA */}
      <div className="flex justify-end mb-6">
        <Button asChild>
          <Link href="/upload">Upload Material</Link>
        </Button>
      </div>

      {/* Materials List */}
      {courseMaterials.length > 0 ? (
        <InfiniteMaterialsList
          initialItems={courseMaterials}
          fetchUrl={`/api/courses/${id}/materials`}
          pageSize={20}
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

