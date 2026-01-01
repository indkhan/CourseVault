import { Suspense } from "react";
import { getMaterialById } from "@/lib/actions/materials";
import MaterialPageClient from "@/components/MaterialPageClient";
import CommentsSection from "@/components/comments/CommentsSection";
import { Loader2 } from "lucide-react";

interface MaterialPageProps {
  params: Promise<{ id: string }>;
}

export default async function MaterialPage({ params }: MaterialPageProps) {
  const { id } = await params;
  const material = await getMaterialById(id);

  if (!material) {
    return (
      <div className="page-container py-8">
        <h1 className="text-2xl font-semibold text-foreground">Material not found</h1>
      </div>
    );
  }

  return (
    <>
      <MaterialPageClient material={material} />
      <div className="page-container pb-8">
        <div className="border-t border-border pt-8 mt-8">
          <Suspense
            fallback={
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            }
          >
            <CommentsSection materialId={id} />
          </Suspense>
        </div>
      </div>
    </>
  );
}
