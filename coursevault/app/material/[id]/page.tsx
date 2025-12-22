import Link from "next/link";
import { ArrowLeft, Download, Flag, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MOCK_MATERIALS } from "@/lib/mock/materials";
import VoteControls from "@/components/VoteControls";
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
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  const handleDownload = () => {
    console.log("Download:", material.id);
  };

  const handleReport = (reason: string, comment: string) => {
    console.log("Report:", reason, comment);
    setIsReportModalOpen(false);
  };

  return (
    <div className="page-container py-8">
      {/* Back Link */}
      <Link 
        href={`/course/${material.courseId}`}
        className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        <span className="text-sm">Back to {material.courseName}</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Preview Panel */}
        <div className="lg:col-span-2">
          <Card className="border-border overflow-hidden">
            <CardContent className="p-0">
              <div className="bg-secondary/50 aspect-[4/3] flex items-center justify-center">
                <div className="text-center p-8">
                  <FileText className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">PDF Preview</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    (Preview would render here)
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Metadata Panel */}
        <div className="space-y-6">
          <Card className="border-border">
            <CardContent className="p-6">
              <h1 className="text-xl font-semibold text-foreground mb-4">
                {material.fileName}
              </h1>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Course</span>
                  <Link 
                    href={`/course/${material.courseId}`}
                    className="text-foreground hover:text-primary transition-colors"
                  >
                    {material.courseName}
                  </Link>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Semester</span>
                  <span className="text-foreground">{material.semester}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Type</span>
                  <span className="badge-material capitalize">{material.materialType}</span>
                </div>
                {material.examType && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Exam Type</span>
                    <span className="badge-material bg-accent text-accent-foreground capitalize">
                      {material.examType}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Downloads</span>
                  <span className="text-foreground">{material.downloadCount || 0}</span>
                </div>
              </div>

              {material.description && (
                <div className="mt-6 pt-6 border-t border-border">
                  <p className="text-sm text-muted-foreground">
                    {material.description}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Vote Controls */}
          <VoteControls 
            initialUpvotes={material.upvotes}
            initialDownvotes={material.downvotes}
          />

          {/* Actions */}
          <div className="space-y-3">
            <Button onClick={handleDownload} className="w-full" size="lg">
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
            <Button 
              variant="outline" 
              onClick={() => setIsReportModalOpen(true)}
              className="w-full"
            >
              <Flag className="h-4 w-4 mr-2" />
              Report
            </Button>
          </div>
        </div>
      </div>

      <ReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        onSubmit={handleReport}
        materialName={material.fileName}
      />
    </div>
  );
}

