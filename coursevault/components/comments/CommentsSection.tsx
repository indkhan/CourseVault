import { createClient } from "@/lib/supabase/server";
import { getCommentsByMaterial } from "@/lib/actions/comments";
import CommentsList from "./CommentsList";

interface CommentsSectionProps {
  materialId: string;
}

export default async function CommentsSection({ materialId }: CommentsSectionProps) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const comments = await getCommentsByMaterial(materialId);

  const userComment = user
    ? comments.find((c) => c.user_id === user.id) || null
    : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground">
          Comments ({comments.length})
        </h2>
      </div>

      <CommentsList
        materialId={materialId}
        initialComments={comments}
        currentUserId={user?.id || null}
        hasExistingComment={!!userComment}
      />
    </div>
  );
}
