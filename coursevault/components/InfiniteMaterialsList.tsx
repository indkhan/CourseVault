"use client";

import { useEffect, useMemo, useState } from "react";
import MaterialCard from "@/components/MaterialCard";
import { Material } from "@/types";
import { incrementDownloadCount } from "@/lib/actions/materials";
import { getFileUrl } from "@/lib/actions/upload";

interface InfiniteMaterialsListProps {
  initialItems: Material[];
  fetchUrl: string; // API endpoint, expects ?offset&limit (and ?q optionally)
  query?: string;
  pageSize?: number;
  additionalParams?: Record<string, string | undefined>;
}

export default function InfiniteMaterialsList({
  initialItems,
  fetchUrl,
  query = "",
  pageSize = 20,
  additionalParams = {},
}: InfiniteMaterialsListProps) {
  const [items, setItems] = useState<Material[]>(initialItems);
  const [offset, setOffset] = useState(initialItems.length);
  const [hasMore, setHasMore] = useState(initialItems.length === pageSize);
  const [loading, setLoading] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  // Reset list when filters/query change
  useEffect(() => {
    setItems(initialItems);
    setOffset(initialItems.length);
    setHasMore(initialItems.length === pageSize);
  }, [initialItems, pageSize, query, JSON.stringify(additionalParams)]);

  const qs = useMemo(() => {
    const params = new URLSearchParams();
    params.set("offset", offset.toString());
    params.set("limit", pageSize.toString());
    if (query) params.set("q", query);
    Object.entries(additionalParams).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    return params.toString();
  }, [offset, pageSize, query, additionalParams]);

  const loadMore = async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    try {
      const res = await fetch(`${fetchUrl}?${qs}`, { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load more");
      const data = await res.json();
      setItems((prev) => [...prev, ...(data.items || [])]);
      setOffset((prev) => prev + (data.items?.length || 0));
      setHasMore(data.hasMore === true);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (material: Material) => {
    if (downloadingId) return;
    setDownloadingId(material.id);
    try {
      await incrementDownloadCount(material.id);
      const url = await getFileUrl(material.storage_path);
      if (url) {
        window.open(url, "_blank");
      }
    } finally {
      setDownloadingId(null);
    }
  };

  // Basic intersection observer for infinite scroll
  useEffect(() => {
    const sentinel = document.getElementById("materials-infinite-sentinel");
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            loadMore();
          }
        });
      },
      { rootMargin: "200px" }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  });

  return (
    <div className="flex-1 space-y-4">
      {items.map((material) => (
        <MaterialCard
          key={material.id}
          material={material}
          onDownload={() => handleDownload(material)}
        />
      ))}

      <div
        id="materials-infinite-sentinel"
        className="h-12 flex items-center justify-center text-sm text-muted-foreground"
      >
        {loading ? "Loading..." : hasMore ? "Scroll for more" : "End of list"}
      </div>
    </div>
  );
}
