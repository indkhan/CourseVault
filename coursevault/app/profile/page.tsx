"use server";

import Link from "next/link";
import { redirect } from "next/navigation";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/supabase";
import type { Material } from "@/types";
import ProfileMaterialCard from "@/components/ProfileMaterialCard";

type MaterialRow = Database["public"]["Tables"]["materials"]["Row"] & { courses: { name: string } };

function mapMaterial(row: MaterialRow): Material {
  return {
    ...row,
    title: row.title ?? row.file_name,
    course_id: row.course_id ?? "",
    uploader_id: row.uploader_id ?? "",
    created_at: row.created_at ?? "",
    updated_at: row.updated_at ?? "",
    upvotes: row.upvotes ?? 0,
    downvotes: row.downvotes ?? 0,
    downloads: row.downloads ?? 0,
    course_name: row.courses?.name ?? "",
  };
}

export default async function ProfilePage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Fetch uploads
  const uploadsRes = await supabase
    .from("materials")
    .select(
      `
      *,
      courses:courses(name)
    `,
    )
    .eq("uploader_id", user.id)
    .order("created_at", { ascending: false })
    .limit(20);

  const uploads = (uploadsRes.data as MaterialRow[] | null)?.map(mapMaterial) ?? [];

  // Fetch user's votes
  const [upvotesRes, downvotesRes] = await Promise.all([
    supabase
      .from("votes")
      .select("material_id")
      .eq("user_id", user.id)
      .eq("value", 1)
      .limit(20),
    supabase
      .from("votes")
      .select("material_id")
      .eq("user_id", user.id)
      .eq("value", -1)
      .limit(20),
  ]);

  const upvoteIds = (upvotesRes.data || []).map((v) => v.material_id).filter((id): id is string => !!id);
  const downvoteIds = (downvotesRes.data || []).map((v) => v.material_id).filter((id): id is string => !!id);

  console.log("DEBUG Profile Page:");
  console.log("- Upvotes response:", upvotesRes.data, "Error:", upvotesRes.error);
  console.log("- Downvotes response:", downvotesRes.data, "Error:", downvotesRes.error);
  console.log("- Upvote IDs:", upvoteIds);
  console.log("- Downvote IDs:", downvoteIds);

  // Fetch materials for upvoted/downvoted
  const [upvotedRes, downvotedRes] = await Promise.all([
    upvoteIds.length > 0
      ? supabase
          .from("materials")
          .select(
            `
            *,
            courses:courses(name)
          `,
          )
          .in("id", upvoteIds)
      : Promise.resolve({ data: [] }),
    downvoteIds.length > 0
      ? supabase
          .from("materials")
          .select(
            `
            *,
            courses:courses(name)
          `,
          )
          .in("id", downvoteIds)
      : Promise.resolve({ data: [] }),
  ]);

  console.log("- Upvoted materials response:", upvotedRes.data, "Error:", "error" in upvotedRes ? upvotedRes.error : null);
  console.log("- Downvoted materials response:", downvotedRes.data, "Error:", "error" in downvotedRes ? downvotedRes.error : null);

  const upvoted = (upvotedRes.data as MaterialRow[] | null)?.map(mapMaterial) ?? [];
  const downvoted = (downvotedRes.data as MaterialRow[] | null)?.map(mapMaterial) ?? [];

  return (
    <div className="page-container py-8 space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-foreground">Profile</h1>
          <p className="text-sm text-muted-foreground mt-2">{user.email}</p>
        </div>
        <Button asChild>
          <Link href="/upload">
            <Upload className="h-4 w-4 mr-2" />
            Upload Document
          </Link>
        </Button>
      </div>

      <Section title="Your Uploads" items={uploads} emptyText="You haven’t uploaded any documents yet." showDelete />
      <Section title="Upvoted by You" items={upvoted} emptyText="No upvoted documents yet." />
      <Section title="Downvoted by You" items={downvoted} emptyText="No downvoted documents yet." />
    </div>
  );
}

function Section({ title, items, emptyText, showDelete = false }: { title: string; items: Material[]; emptyText: string; showDelete?: boolean }) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-foreground">{title}</h2>
        <span className="text-sm text-muted-foreground">
          {items.length} item{items.length === 1 ? "" : "s"}
        </span>
      </div>
      {items.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((material) => (
            <ProfileMaterialCard key={material.id} material={material} showDelete={showDelete} />
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground text-sm">{emptyText}</p>
      )}
    </section>
  );
}
