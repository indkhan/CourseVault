"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Download, FileText, ThumbsDown, ThumbsUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { getUserVote, vote } from "@/lib/actions/votes";
import type { Material } from "@/types";

interface ProfileMaterialCardProps {
  material: Material;
}

function formatDate(value?: string | null) {
  if (!value) return "–";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "–";
  return new Intl.DateTimeFormat("en-GB", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  }).format(date);
}

export default function ProfileMaterialCard({ material }: ProfileMaterialCardProps) {
  const router = useRouter();
  const [userVote, setUserVote] = useState<1 | -1 | null>(null);
  const [upvotes, setUpvotes] = useState(material.upvotes);
  const [downvotes, setDownvotes] = useState(material.downvotes);
  const [isVoting, setIsVoting] = useState(false);
  const [isAuthed, setIsAuthed] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    const supabase = createClient();
    const loadAuthAndVote = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!cancelled) setIsAuthed(!!user);
      const v = await getUserVote(material.id);
      if (cancelled) return;
      setUserVote(v === 1 ? 1 : v === -1 ? -1 : null);
      setUpvotes(material.upvotes);
      setDownvotes(material.downvotes);
    };
    loadAuthAndVote();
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
      setUserVote(null);
      if (value === 1) setUpvotes((p) => p - 1);
      else setDownvotes((p) => p - 1);
    } else {
      if (userVote === 1) setUpvotes((p) => p - 1);
      if (userVote === -1) setDownvotes((p) => p - 1);

      setUserVote(value);
      if (value === 1) setUpvotes((p) => p + 1);
      else setDownvotes((p) => p + 1);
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

    router.refresh();
  };

  return (
    <Link href={`/material/${material.id}`}>
      <Card className="card-hover group cursor-pointer border border-border hover:shadow-sm transition-all rounded-xl h-full">
        <CardContent className="p-5 flex flex-col gap-4 h-full">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-lg bg-secondary flex items-center justify-center group-hover:bg-primary/10 transition-colors shrink-0">
              <FileText className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
            </div>
            <span className="text-xs text-muted-foreground whitespace-nowrap">{formatDate(material.created_at)}</span>
          </div>

          <div className="flex-1 space-y-3">
            <h3 className="font-semibold text-foreground leading-tight line-clamp-2 group-hover:text-primary transition-colors">
              {material.title || material.file_name}
            </h3>
            <p className="text-sm text-muted-foreground truncate">{material.course_name}</p>
          </div>

          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase tracking-wide bg-muted px-2 py-1 rounded-full">
                {material.material_type}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <Download className="h-4 w-4" />
              <span>{material.downloads}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              type="button"
              size="sm"
              variant={userVote === 1 ? "default" : "outline"}
              disabled={isVoting}
              onClick={(e) => {
                e.preventDefault();
                handleVote(1);
              }}
              className="flex-1"
            >
              <ThumbsUp className="h-4 w-4 mr-2" />
              {upvotes}
            </Button>
            <Button
              type="button"
              size="sm"
              variant={userVote === -1 ? "destructive" : "outline"}
              disabled={isVoting}
              onClick={(e) => {
                e.preventDefault();
                handleVote(-1);
              }}
              className="flex-1"
            >
              <ThumbsDown className="h-4 w-4 mr-2" />
              {downvotes}
            </Button>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
