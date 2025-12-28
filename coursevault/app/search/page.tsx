import { Search } from "lucide-react";
import { getMaterials } from "@/lib/actions/materials";
import FilterSidebar from "@/components/FilterSidebar";
import InfiniteMaterialsList from "@/components/InfiniteMaterialsList";

interface SearchPageProps {
  searchParams: Promise<{
    q?: string;
    course?: string;
    semester?: string;
    materialType?: string;
    examType?: string;
    fileType?: string;
    sort?: "score" | "newest" | "oldest" | "downloads";
  }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const sanitize = <T extends readonly string[]>(value: string | undefined, allowed: T): T[number] | undefined =>
    value && (allowed as readonly string[]).includes(value) ? (value as T[number]) : undefined;

  const allowedSemesters = ["WS26", "SS26", "WS25", "SS25", "WS24", "SS24", "WS23", "SS23", "older"] as const;
  const allowedMaterialTypes = ["notes", "slides", "exam", "cheatsheet", "assignment", "code", "other", "all"] as const;
  const allowedExamTypes = ["final", "midterm", "quiz", "assignment", "unknown", "all"] as const;
  const allowedFileTypes = ["pdf", "image", "document", "code", "other", "all"] as const;
  const allowedSort = ["score", "newest", "oldest", "downloads"] as const;

  const query = params.q || "";
  const filters = {
    courseId: params.course || undefined,
    semester: sanitize(params.semester, allowedSemesters),
    materialType: sanitize(params.materialType, allowedMaterialTypes),
    examType: sanitize(params.examType, allowedExamTypes),
    fileType: sanitize(params.fileType, allowedFileTypes),
    sort: sanitize(params.sort, allowedSort),
  } as const;

  const materials = await getMaterials({
    searchQuery: query,
    limit: 20,
    offset: 0,
    filters,
  });

  return (
    <div className="page-container py-8">
      {/* Search Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-muted-foreground mb-2">
          <Search className="h-4 w-4" />
          <span className="text-sm">Search results for</span>
        </div>
        <h1 className="text-2xl font-semibold text-foreground">"{query}"</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {materials.length} {materials.length === 1 ? 'result' : 'results'} found
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Filter Sidebar */}
        <FilterSidebar />

        {/* Results */}
        {materials.length > 0 ? (
          <InfiniteMaterialsList
            initialItems={materials}
            fetchUrl="/api/materials"
            query={query}
            pageSize={20}
            additionalParams={{
              course: filters.courseId,
              semester: filters.semester,
              materialType: filters.materialType,
              examType: filters.examType,
              fileType: filters.fileType,
              sort: filters.sort,
            }}
          />
        ) : (
          <div className="flex-1 text-center py-16">
            <Search className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium text-foreground">No results found</h3>
            <p className="text-muted-foreground mt-1">
              Try adjusting your search or filters
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

