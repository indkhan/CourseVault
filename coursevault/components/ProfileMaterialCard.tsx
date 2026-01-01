"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Download, FileText, ThumbsDown, ThumbsUp, Trash2, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { createClient } from "@/lib/supabase/client";
import { getUserVote, vote } from "@/lib/actions/votes";
import { deleteUserMaterial } from "@/lib/actions/materials";
import type { Material } from "@/types";

interface ProfileMaterialCardProps {
  material: Material;
  showDelete?: boolean;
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

export default function ProfileMaterialCard({ material, showDelete = false }: ProfileMaterialCardProps) {
  const router = useRouter();
  const [userVote, setUserVote] = useState<1 | -1 | null>(null);
  const [upvotes, setUpvotes] = useState(material.upvotes);
  const [downvotes, setDownvotes] = useState(material.downvotes);
  const [isVoting, setIsVoting] = useState(false);
  const [isAuthed, setIsAuthed] = useState<boolean | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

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

  const handleDelete = () => {
    setError("");
    startTransition(async () => {
      const result = await deleteUserMaterial(material.id);
      if (result.success) {
        setIsDeleteDialogOpen(false);
        router.refresh();
      } else {
        setError(result.error || "Failed to delete material");
      }
    });
  };

  return (
    <>
      <Link href={`/material/${material.id}`}>
        <Card className="card-hover group cursor-pointer border border-border hover:shadow-sm transition-all rounded-xl h-full">
          <CardContent className="p-5 flex flex-col gap-4 h-full">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-lg bg-secondary flex items-center justify-center group-hover:bg-primary/10 transition-colors shrink-0">
                <FileText className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
              </div>
              <div className="flex items-center gap-2">
                {showDelete && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.preventDefault();
                      setIsDeleteDialogOpen(true);
                    }}
                    className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
                <span className="text-xs text-muted-foreground whitespace-nowrap">{formatDate(material.created_at)}</span>
              </div>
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

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="backdrop-blur-md bg-background/80">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Material</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{material.title || material.file_name}"? This action cannot be undone.
              {error && (
                <span className="block mt-2 text-destructive text-sm">{error}</span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleDelete();
              }}
              disabled={isPending}
              className="bg-destructive hover:bg-destructive/90"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
