"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const MAX_COMMENT_LENGTH = 500;

export type CommentWithUser = {
  id: string;
  material_id: string;
  user_id: string;
  content: string;
  created_at: string;
  updated_at: string | null;
  user: {
    display_name: string | null;
    email: string;
    is_anonymous: boolean | null;
  } | null;
};

export async function getCommentsByMaterial(materialId: string): Promise<CommentWithUser[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("comments")
    .select(`
      id,
      material_id,
      user_id,
      content,
      created_at,
      updated_at,
      user:users(display_name, email, is_anonymous)
    `)
    .eq("material_id", materialId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching comments:", error);
    return [];
  }

  return (data || []) as CommentWithUser[];
}

export async function getUserCommentForMaterial(materialId: string): Promise<CommentWithUser | null> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const { data, error } = await supabase
    .from("comments")
    .select(`
      id,
      material_id,
      user_id,
      content,
      created_at,
      updated_at,
      user:users(display_name, email, is_anonymous)
    `)
    .eq("material_id", materialId)
    .eq("user_id", user.id)
    .single();

  if (error || !data) return null;

  return data as CommentWithUser;
}

export async function createComment(
  materialId: string,
  content: string
): Promise<{ success: boolean; error?: string; comment?: CommentWithUser }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "You must be logged in to comment" };
  }

  const trimmedContent = content.trim();

  if (!trimmedContent) {
    return { success: false, error: "Comment cannot be empty" };
  }

  if (trimmedContent.length > MAX_COMMENT_LENGTH) {
    return { success: false, error: `Comment must be ${MAX_COMMENT_LENGTH} characters or less` };
  }

  const { data, error } = await supabase
    .from("comments")
    .insert({
      material_id: materialId,
      user_id: user.id,
      content: trimmedContent,
    })
    .select(`
      id,
      material_id,
      user_id,
      content,
      created_at,
      updated_at,
      user:users(display_name, email, is_anonymous)
    `)
    .single();

  if (error) {
    if (error.code === "23505") {
      return { success: false, error: "You have already commented on this material" };
    }
    console.error("Error creating comment:", error);
    return { success: false, error: "Failed to post comment" };
  }

  revalidatePath(`/materials/${materialId}`);

  return { success: true, comment: data as CommentWithUser };
}

export async function updateComment(
  commentId: string,
  content: string
): Promise<{ success: boolean; error?: string; comment?: CommentWithUser }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "You must be logged in to edit a comment" };
  }

  const trimmedContent = content.trim();

  if (!trimmedContent) {
    return { success: false, error: "Comment cannot be empty" };
  }

  if (trimmedContent.length > MAX_COMMENT_LENGTH) {
    return { success: false, error: `Comment must be ${MAX_COMMENT_LENGTH} characters or less` };
  }

  const { data: existingComment } = await supabase
    .from("comments")
    .select("user_id, material_id")
    .eq("id", commentId)
    .single();

  if (!existingComment) {
    return { success: false, error: "Comment not found" };
  }

  if (existingComment.user_id !== user.id) {
    return { success: false, error: "You can only edit your own comments" };
  }

  const { data, error } = await supabase
    .from("comments")
    .update({
      content: trimmedContent,
      updated_at: new Date().toISOString(),
    })
    .eq("id", commentId)
    .select(`
      id,
      material_id,
      user_id,
      content,
      created_at,
      updated_at,
      user:users(display_name, email, is_anonymous)
    `)
    .single();

  if (error) {
    console.error("Error updating comment:", error);
    return { success: false, error: "Failed to update comment" };
  }

  revalidatePath(`/materials/${existingComment.material_id}`);

  return { success: true, comment: data as CommentWithUser };
}

export async function deleteComment(
  commentId: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "You must be logged in to delete a comment" };
  }

  const { data: existingComment } = await supabase
    .from("comments")
    .select("user_id, material_id")
    .eq("id", commentId)
    .single();

  if (!existingComment) {
    return { success: false, error: "Comment not found" };
  }

  if (existingComment.user_id !== user.id) {
    return { success: false, error: "You can only delete your own comments" };
  }

  const { error } = await supabase
    .from("comments")
    .delete()
    .eq("id", commentId);

  if (error) {
    console.error("Error deleting comment:", error);
    return { success: false, error: "Failed to delete comment" };
  }

  revalidatePath(`/materials/${existingComment.material_id}`);

  return { success: true };
}
