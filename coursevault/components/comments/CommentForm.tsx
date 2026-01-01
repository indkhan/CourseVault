"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Send } from "lucide-react";
import { createComment } from "@/lib/actions/comments";

const MAX_LENGTH = 500;

interface CommentFormProps {
  materialId: string;
  hasExistingComment: boolean;
  onCommentAdded?: (comment: Awaited<ReturnType<typeof createComment>>["comment"]) => void;
}

export default function CommentForm({ materialId, hasExistingComment, onCommentAdded }: CommentFormProps) {
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const charCount = content.length;
  const isOverLimit = charCount > MAX_LENGTH;
  const isEmpty = content.trim().length === 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isEmpty || isOverLimit || hasExistingComment) return;

    setError("");

    startTransition(async () => {
      const result = await createComment(materialId, content);

      if (result.success) {
        setContent("");
        onCommentAdded?.(result.comment);
      } else {
        setError(result.error || "Failed to post comment");
      }
    });
  };

  if (hasExistingComment) {
    return (
      <div className="p-4 rounded-lg border border-border bg-muted/50">
        <p className="text-sm text-muted-foreground text-center">
          You have already commented on this material. You can edit or delete your comment above.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="space-y-2">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Share your thoughts about this material..."
          className="w-full min-h-[100px] px-3 py-2 rounded-lg border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-y"
          disabled={isPending}
        />
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">
            One comment per material
          </span>
          <span className={isOverLimit ? "text-destructive font-medium" : "text-muted-foreground"}>
            {charCount}/{MAX_LENGTH}
          </span>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-md bg-destructive/10 border border-destructive/20">
          <p className="text-sm text-destructive">{error}</p>
        </div>
      )}

      <Button
        type="submit"
        disabled={isPending || isEmpty || isOverLimit}
        className="w-full sm:w-auto"
      >
        {isPending ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            Posting...
          </>
        ) : (
          <>
            <Send className="h-4 w-4 mr-2" />
            Post Comment
          </>
        )}
      </Button>
    </form>
  );
}
