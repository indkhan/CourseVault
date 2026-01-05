"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ThumbsUp, ThumbsDown, Download, FileText, FileImage, FileCode, File, Flag } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Material } from "@/types";
import { getUserVote, vote } from "@/lib/actions/votes";
import { createClient } from "@/lib/supabase/client";
import ReportModal from "@/components/ReportModal";

interface MaterialCardProps {
  material: Material;
  onVote?: (value: 1 | -1) => void;
  onDownload?: () => void;
}

const getFileIcon = (fileType: string) => {
  if (fileType.includes('pdf')) return FileText;
  if (fileType.includes('image')) return FileImage;
  if (fileType.includes('code') || fileType.includes('text')) return FileCode;
  return File;
};

export default function MaterialCard({
  material,
  onVote,
  onDownload,
}: MaterialCardProps) {
  const router = useRouter();
  const [userVote, setUserVote] = useState<1 | -1 | null>(null);
  const [upvotes, setUpvotes] = useState(material.upvotes);
  const [downvotes, setDownvotes] = useState(material.downvotes);
  const [isVoting, setIsVoting] = useState(false);
  const [isAuthed, setIsAuthed] = useState<boolean | null>(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  const FileIcon = getFileIcon(material.file_type);

  useEffect(() => {
    let cancelled = false;
    const supabase = createClient();
    const loadAuth = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!cancelled) setIsAuthed(!!user);
    };
    loadAuth();

    const load = async () => {
      const v = await getUserVote(material.id);
      if (cancelled) return;
      setUserVote(v === 1 ? 1 : v === -1 ? -1 : null);
      setUpvotes(material.upvotes);
      setDownvotes(material.downvotes);
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [material.id, material.upvotes, material.downvotes]);

  const requireAuth = () => {
    if (isAuthed === false) {
      const currentPath =
        typeof window !== "undefined"
          ? `${window.location.pathname}${window.location.search || ""}`
          : "/";
      const next = encodeURIComponent(currentPath);
      router.push(`/auth?next=${next}&notice=login_required`);
      return false;
    }
    return true;
  };

  const handleVote = async (value: 1 | -1) => {
    if (!requireAuth()) return;
    if (isVoting) return;

    const prevUserVote = userVote;
    const prevUpvotes = upvotes;
    const prevDownvotes = downvotes;

    if (userVote === value) {
      // Remove vote
      setUserVote(null);
      if (value === 1) setUpvotes((prev) => prev - 1);
      else setDownvotes((prev) => prev - 1);
    } else {
      // Add or change vote
      if (userVote === 1) setUpvotes((prev) => prev - 1);
      if (userVote === -1) setDownvotes((prev) => prev - 1);
      
      setUserVote(value);
      if (value === 1) setUpvotes((prev) => prev + 1);
      else setDownvotes((prev) => prev + 1);
    }

    setIsVoting(true);
    const result = await vote(material.id, value);
    setIsVoting(false);

    if (!result.success) {
      setUserVote(prevUserVote);
      setUpvotes(prevUpvotes);
      setDownvotes(prevDownvotes);
      return;
    }

    onVote?.(value);
    router.refresh();
  };

  const handleDownload = () => {
    if (!requireAuth()) return;
    onDownload?.();
  };

  const handleOpenMaterial = (e: React.MouseEvent) => {
    if (!requireAuth()) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  return (
    <>
    <Card className="card-hover border border-border">
      <CardContent className="p-5">
        <div className="flex items-start gap-4">
          {/* File Icon */}
          <div className="shrink-0 w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
            <FileIcon className="h-5 w-5 text-muted-foreground" />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <Link
              href={`/material/${material.id}`}
              className="hover:underline"
              onClick={handleOpenMaterial}
            >
              <h3 className="font-medium text-foreground truncate">
                {material.title || material.file_name}
              </h3>
            </Link>
            
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <span className="text-sm text-muted-foreground">{material.course_name}</span>
              <span className="text-muted-foreground">•</span>
              <span className="badge-material">{material.semester}</span>
              <span className="badge-material">{material.material_type}</span>
              {material.exam_type && (
                <span className="badge-material bg-accent text-accent-foreground">{material.exam_type}</span>
              )}
            </div>

            {material.description && (
              <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{material.description}</p>
            )}

            {/* Actions */}
            <div className="flex items-center gap-3 mt-4">
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleVote(1)}
                  className={`vote-button ${userVote === 1 ? 'vote-up-active' : 'vote-up'}`}
                >
                  <span className={`vote-icon ${userVote === 1 ? "vote-icon-active" : ""}`}>
                    <ThumbsUp className="h-4 w-4" />
                  </span>
                  <span>{upvotes}</span>
                </button>
                <button
                  onClick={() => handleVote(-1)}
                  className={`vote-button ${userVote === -1 ? 'vote-down-active' : 'vote-down'}`}
                >
                  <span className={`vote-icon ${userVote === -1 ? "vote-icon-active" : ""}`}>
                    <ThumbsDown className="h-4 w-4" />
                  </span>
                  <span>{downvotes}</span>
                </button>
              </div>
              
              <div className="flex items-center gap-2 ml-auto">
                <Button variant="ghost" size="sm" onClick={handleDownload}>
                  <Download className="h-4 w-4 mr-1.5" />
                  Download
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => {
                    if (!requireAuth()) return;
                    setIsReportModalOpen(true);
                  }}
                  className="text-muted-foreground hover:text-warning"
                >
                  <Flag className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <ReportModal
      isOpen={isReportModalOpen}
      onClose={() => setIsReportModalOpen(false)}
      targetType="material"
      targetId={material.id}
      targetName={material.title || material.file_name}
    />
    </>
  );
}

