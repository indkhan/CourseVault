"use client";

import { useState } from "react";
import Link from "next/link";
import { ThumbsUp, ThumbsDown, Download, FileText, FileImage, FileCode, File } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Material } from "@/types";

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
  const [userVote, setUserVote] = useState<1 | -1 | null>(null);
  const [upvotes, setUpvotes] = useState(material.upvotes);
  const [downvotes, setDownvotes] = useState(material.downvotes);

  const FileIcon = getFileIcon(material.file_type);

  const handleVote = (value: 1 | -1) => {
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
    onVote?.(value);
  };

  const handleDownload = () => {
    onDownload?.();
  };

  return (
    <Card className="card-hover border border-border">
      <CardContent className="p-5">
        <div className="flex items-start gap-4">
          {/* File Icon */}
          <div className="shrink-0 w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
            <FileIcon className="h-5 w-5 text-muted-foreground" />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <Link href={`/material/${material.id}`} className="hover:underline">
              <h3 className="font-medium text-foreground truncate">{material.file_name}</h3>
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
                  <ThumbsUp className="h-4 w-4" />
                  <span>{upvotes}</span>
                </button>
                <button
                  onClick={() => handleVote(-1)}
                  className={`vote-button ${userVote === -1 ? 'vote-down-active' : 'vote-down'}`}
                >
                  <ThumbsDown className="h-4 w-4" />
                  <span>{downvotes}</span>
                </button>
              </div>
              
              <Button variant="ghost" size="sm" onClick={handleDownload} className="ml-auto">
                <Download className="h-4 w-4 mr-1.5" />
                Download
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

