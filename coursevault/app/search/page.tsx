import { Search } from "lucide-react";
import { MOCK_MATERIALS } from "@/lib/mock/materials";
import FilterSidebar from "@/components/FilterSidebar";
import MaterialCard from "@/components/MaterialCard";

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = params.q || "";

  // Render full mock dataset - filtering is UI-only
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
          {MOCK_MATERIALS.length} {MOCK_MATERIALS.length === 1 ? 'result' : 'results'} found
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Filter Sidebar */}
        <FilterSidebar />

        {/* Results */}
        <div className="flex-1 space-y-4">
          {MOCK_MATERIALS.length > 0 ? (
            MOCK_MATERIALS.map((material) => (
              <MaterialCard
                key={material.id}
                material={material}
                onVote={(value) => console.log("Vote:", value)}
                onDownload={() => console.log("Download:", material.id)}
              />
            ))
          ) : (
            <div className="text-center py-16">
              <Search className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium text-foreground">No results found</h3>
              <p className="text-muted-foreground mt-1">
                Try adjusting your search or filters
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

