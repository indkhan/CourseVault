"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MessageSquare } from "lucide-react";
import CommentForm from "./CommentForm";
import CommentItem from "./CommentItem";
import type { CommentWithUser } from "@/lib/actions/comments";

interface CommentsListProps {
  materialId: string;
  initialComments: CommentWithUser[];
  currentUserId: string | null;
  hasExistingComment: boolean;
  isBanned: boolean;
}

export default function CommentsList({
  materialId,
  initialComments,
  currentUserId,
  hasExistingComment,
  isBanned,
}: CommentsListProps) {
  const router = useRouter();
  const [comments, setComments] = useState(initialComments);
  const [userHasCommented, setUserHasCommented] = useState(hasExistingComment);

  const handleCommentAdded = (comment: CommentWithUser | undefined) => {
    if (comment) {
      setComments((prev) => [comment, ...prev]);
    }
    setUserHasCommented(true);
    router.refresh();
  };

  const handleCommentUpdated = (updated: CommentWithUser) => {
    setComments((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    router.refresh();
  };

  const handleCommentDeleted = (id: string) => {
    setUserHasCommented(false);
    setComments((prev) => prev.filter((c) => c.id !== id));
    router.refresh();
  };

  return (
    <div className="space-y-6">
      {currentUserId && !isBanned ? (
        <CommentForm
          materialId={materialId}
          hasExistingComment={userHasCommented}
          onCommentAdded={handleCommentAdded}
        />
      ) : isBanned ? (
        <div className="p-4 rounded-lg border border-destructive/20 bg-destructive/5">
          <p className="text-sm text-destructive text-center">
            Your account is restricted from commenting.
          </p>
        </div>
      ) : (
        <div className="p-4 rounded-lg border border-border bg-muted/50">
          <p className="text-sm text-muted-foreground text-center">
            <a href="/auth" className="text-primary hover:underline">Sign in</a> to leave a comment
          </p>
        </div>
      )}

      {comments.length === 0 ? (
        <div className="text-center py-8">
          <MessageSquare className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
          <p className="text-sm text-muted-foreground">
            No comments yet. Be the first to share your thoughts!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              isOwner={currentUserId === comment.user_id}
              isBanned={isBanned}
              onUpdated={handleCommentUpdated}
              onDeleted={handleCommentDeleted}
            />
          ))}
        </div>
      )}
    </div>
  );
}
