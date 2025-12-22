import { MOCK_MATERIALS } from "@/lib/mock/materials";
import MaterialPageClient from "@/components/MaterialPageClient";

interface MaterialPageProps {
  params: Promise<{ id: string }>;
}

export default async function MaterialPage({ params }: MaterialPageProps) {
  const { id } = await params;
  const material = MOCK_MATERIALS.find((m) => m.id === id);

  if (!material) {
    return (
      <div className="page-container py-8">
        <h1 className="text-2xl font-semibold text-foreground">Material not found</h1>
      </div>
    );
  }

  return <MaterialPageClient material={material} />;
 }
