import { createClient } from "@/lib/supabase/server";
import { getCommentsByMaterial } from "@/lib/actions/comments";
import { getCurrentUserStatus } from "@/lib/actions/reports";
import CommentsList from "./CommentsList";

interface CommentsSectionProps {
  materialId: string;
}

export default async function CommentsSection({ materialId }: CommentsSectionProps) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const comments = await getCommentsByMaterial(materialId);
  const userStatus = await getCurrentUserStatus();

  const userComment = user
    ? comments.find((c) => c.user_id === user.id) || null
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <h2 className="text-lg font-semibold text-foreground">Comments ({comments.length})</h2>
        <p className="text-sm text-muted-foreground">
          Please stay relevant to the material — you can leave only one comment.
        </p>
      </div>

      <CommentsList
        materialId={materialId}
        initialComments={comments}
        currentUserId={user?.id || null}
        hasExistingComment={!!userComment}
        isBanned={userStatus?.is_banned ?? false}
      />
    </div>
  );
}
