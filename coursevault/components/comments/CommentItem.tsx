"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Pencil, Trash2, X, Check, Flag } from "lucide-react";
import { updateComment, deleteComment, type CommentWithUser } from "@/lib/actions/comments";
import ReportModal from "@/components/ReportModal";
import { createCommentReport } from "@/lib/actions/reports";

const MAX_LENGTH = 500;

interface CommentItemProps {
  comment: CommentWithUser;
  isOwner: boolean;
  isBanned?: boolean;
  onUpdated?: (comment: CommentWithUser) => void;
  onDeleted?: (id: string) => void;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
}

function getDisplayName(comment: CommentWithUser): string {
  if (!comment.user) return "Unknown User";
  if (comment.user.is_anonymous) return "Anonymous";
  if (comment.user.display_name) return comment.user.display_name;
  return comment.user.email.split("@")[0];
}

export default function CommentItem({ comment, isOwner, isBanned = false, onUpdated, onDeleted }: CommentItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const [isReportOpen, setIsReportOpen] = useState(false);

  const charCount = editContent.length;
  const isOverLimit = charCount > MAX_LENGTH;
  const isEmpty = editContent.trim().length === 0;

  const handleSaveEdit = () => {
    if (isEmpty || isOverLimit) return;

    setError("");
    startTransition(async () => {
      const result = await updateComment(comment.id, editContent);
      if (result.success) {
        setIsEditing(false);
        if (result.comment) {
          setEditContent(result.comment.content);
          onUpdated?.(result.comment);
        } else {
          onUpdated?.({
            ...comment,
            content: editContent,
            updated_at: new Date().toISOString(),
          });
        }
      } else {
        setError(result.error || "Failed to update comment");
      }
    });
  };

  const handleDelete = () => {
    setError("");
    startTransition(async () => {
      const result = await deleteComment(comment.id);
      if (result.success) {
        onDeleted?.(comment.id);
      } else {
        setError(result.error || "Failed to delete comment");
      }
    });
  };

  const handleReport = async (reason: string) => {
    const result = await createCommentReport(comment.id, reason);
    if (!result.success) {
      setError(result.error || "Failed to submit report");
    } else {
      setIsReportOpen(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditContent(comment.content);
    setError("");
  };

  return (
    <div className="p-4 rounded-lg border border-border bg-card">
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <span className="text-xs font-medium text-primary">
              {getDisplayName(comment).charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-foreground truncate">
              {getDisplayName(comment)}
            </p>
            <p className="text-xs text-muted-foreground">
              {formatDate(comment.created_at)}
              {comment.updated_at && comment.updated_at !== comment.created_at && (
                <span className="ml-1">(edited)</span>
              )}
            </p>
          </div>
        </div>

        {isOwner && !isEditing && (
          <div className="flex items-center gap-1 shrink-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsEditing(true)}
              disabled={isPending}
              className="h-8 w-8 p-0"
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDelete}
              disabled={isPending}
              className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
            >
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
            </Button>
            {!isBanned && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsReportOpen(true)}
                className="h-8 w-8 p-0 text-muted-foreground hover:text-warning hover:bg-warning/10"
              >
                <Flag className="h-4 w-4" />
              </Button>
            )}
          </div>
        )}
        {!isOwner && !isEditing && !isBanned && (
          <div className="flex items-center gap-1 shrink-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsReportOpen(true)}
              className="h-8 w-8 p-0 text-muted-foreground hover:text-warning hover:bg-warning/10"
            >
              <Flag className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>

      {isEditing ? (
        <div className="space-y-3">
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            className="w-full min-h-[80px] px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-y text-sm"
            disabled={isPending}
          />
          <div className="flex items-center justify-between">
            <span className={`text-xs ${isOverLimit ? "text-destructive font-medium" : "text-muted-foreground"}`}>
              {charCount}/{MAX_LENGTH}
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCancelEdit}
                disabled={isPending}
              >
                <X className="h-4 w-4 mr-1" />
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleSaveEdit}
                disabled={isPending || isEmpty || isOverLimit}
              >
                {isPending ? (
                  <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                ) : (
                  <Check className="h-4 w-4 mr-1" />
                )}
                Save
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-sm text-foreground whitespace-pre-wrap break-words">
          {comment.content}
        </p>
      )}

      {error && (
        <div className="mt-3 p-2 rounded-md bg-destructive/10 border border-destructive/20">
          <p className="text-xs text-destructive">{error}</p>
        </div>
      )}

      <ReportModal
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
        onSubmit={handleReport}
        contentName={`Comment by ${getDisplayName(comment)}`}
        title="Report Comment"
      />
    </div>
  );
}
