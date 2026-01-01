"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Download, Flag, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Material } from "@/types";
import VoteControls from "@/components/VoteControls";
import ReportModal from "@/components/ReportModal";
import { incrementDownloadCount } from "@/lib/actions/materials";
import { getFileUrl } from "@/lib/actions/upload";
import { createMaterialReport, getCurrentUserStatus } from "@/lib/actions/reports";
import { getUserVote } from "@/lib/actions/votes";
import { createClient } from "@/lib/supabase/client";

interface MaterialPageClientProps {
  material: Material;
}

export default function MaterialPageClient({ material }: MaterialPageClientProps) {
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [previewError, setPreviewError] = useState<string>("");
  const [initialUserVote, setInitialUserVote] = useState<1 | -1 | null>(null);
  const [isAuthed, setIsAuthed] = useState<boolean | null>(null);
  const [isBanned, setIsBanned] = useState(false);
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;
    const loadUrl = async () => {
      try {
        setPreviewError("");
        const url = await getFileUrl(material.storage_path);
        if (!cancelled) {
          setFileUrl(url);
        }
      } catch {
        if (!cancelled) {
          setPreviewError("Failed to load preview");
        }
      }
    };

    loadUrl();
    return () => {
      cancelled = true;
    };
  }, [material.storage_path]);

  useEffect(() => {
    let cancelled = false;
    const supabase = createClient();
    const loadAuth = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!cancelled) {
        setIsAuthed(!!user);
        if (!user) {
          const next = encodeURIComponent(`/material/${material.id}`);
          router.push(`/auth?next=${next}&notice=login_required`);
        }
      }
      // Check banned status
      const status = await getCurrentUserStatus();
      if (!cancelled && status?.is_banned) {
        setIsBanned(true);
      }
    };
    loadAuth();

    const loadVote = async () => {
      const v = await getUserVote(material.id);
      if (cancelled) return;
      setInitialUserVote(v === 1 ? 1 : v === -1 ? -1 : null);
    };
    loadVote();
    return () => {
      cancelled = true;
    };
  }, [material.id]);

  const requireAuth = () => {
    if (isAuthed === false) {
      const next = encodeURIComponent(`/material/${material.id}`);
      router.push(`/auth?next=${next}&notice=login_required`);
      return false;
    }
    return true;
  };

  const handleDownload = async () => {
    if (!requireAuth()) return;
    // Increment download count
    await incrementDownloadCount(material.id);

    // Get file URL and trigger download
    const url = await getFileUrl(material.storage_path);
    if (url) {
      window.open(url, "_blank");
    }
  };

  const handleReport = async (reason: string) => {
    await createMaterialReport(material.id, reason);
    setIsReportModalOpen(false);
  };

  return (
    <div className="page-container py-8">
      {/* Back Link */}
      <Link 
        href={`/course/${material.course_id}`}
        className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        <span className="text-sm">Back to {material.course_name}</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Preview Panel */}
        <div className="lg:col-span-2">
          <Card className="border-border overflow-hidden">
            <CardContent className="p-0">
              <div className="bg-secondary/50 aspect-[4/3]">
                {fileUrl ? (
                  material.file_type?.startsWith("image/") ? (
                    <img
                      src={fileUrl}
                      alt={material.title || material.file_name}
                      className="w-full h-full object-contain"
                    />
                  ) : material.file_type === "application/pdf" ? (
                    <iframe
                      src={fileUrl}
                      className="w-full h-full"
                      title={material.title || material.file_name}
                    />
                  ) : (
                    <div className="h-full flex items-center justify-center">
                      <div className="text-center p-8">
                        <FileText className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">Preview not available</p>
                        <p className="text-sm text-muted-foreground mt-1">
                          Use Download to open this file
                        </p>
                      </div>
                    </div>
                  )
                ) : (
                  <div className="h-full flex items-center justify-center">
                    <div className="text-center p-8">
                      <FileText className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                      <p className="text-muted-foreground">Loading preview…</p>
                      {previewError ? (
                        <p className="text-sm text-muted-foreground mt-1">{previewError}</p>
                      ) : null}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Metadata Panel */}
        <div className="space-y-6">
          <Card className="border-border">
            <CardContent className="p-6">
              <h1 className="text-xl font-semibold text-foreground mb-4">
                {material.title || material.file_name}
              </h1>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Course</span>
                  <Link 
                    href={`/course/${material.course_id}`}
                    className="text-foreground hover:text-primary transition-colors"
                  >
                    {material.course_name}
                  </Link>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Semester</span>
                  <span className="text-foreground">{material.semester}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Type</span>
                  <span className="badge-material capitalize">{material.material_type}</span>
                </div>
                {material.exam_type && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Exam Type</span>
                    <span className="badge-material bg-accent text-accent-foreground capitalize">
                      {material.exam_type}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Downloads</span>
                  <span className="text-foreground">{material.downloads || 0}</span>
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
            materialId={material.id}
            initialUpvotes={material.upvotes}
            initialDownvotes={material.downvotes}
            initialUserVote={initialUserVote}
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
              disabled={isBanned}
            >
              <Flag className="h-4 w-4 mr-2" />
              {isBanned ? "Reporting disabled" : "Report"}
            </Button>
          </div>
        </div>
      </div>

      <ReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        onSubmit={handleReport}
        contentName={material.title || material.file_name}
        title="Report Material"
      />
    </div>
  );
}

