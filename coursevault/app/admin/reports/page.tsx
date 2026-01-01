"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Check, Trash2, Loader2, FileText, MessageSquare, AlertCircle } from "lucide-react";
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
import {
  getReports,
  approveReport,
  removeReportedContent,
  getCurrentUserStatus,
} from "@/lib/actions/reports";
import type { ReportWithDetails } from "@/types/database";

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminReportsPage() {
  const router = useRouter();
  const [reports, setReports] = useState<ReportWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [isPending, startTransition] = useTransition();
  const [confirmAction, setConfirmAction] = useState<{
    type: "approve" | "remove";
    reportId: string;
  } | null>(null);
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const checkAccessAndLoad = async () => {
      const status = await getCurrentUserStatus();

      if (!status || (status.role !== "moderator" && status.role !== "admin")) {
        router.push("/");
        return;
      }

      if (status.is_banned) {
        router.push("/");
        return;
      }

      const data = await getReports();
      setReports(data);
      setLoading(false);
    };

    checkAccessAndLoad();
  }, [router]);

  const handleApprove = (reportId: string) => {
    setConfirmAction({ type: "approve", reportId });
  };

  const handleRemove = (reportId: string) => {
    setConfirmAction({ type: "remove", reportId });
  };

  const executeAction = () => {
    if (!confirmAction) return;

    setActionError("");
    startTransition(async () => {
      let result;
      if (confirmAction.type === "approve") {
        result = await approveReport(confirmAction.reportId);
      } else {
        result = await removeReportedContent(confirmAction.reportId);
      }

      if (result.success) {
        setReports((prev) => prev.filter((r) => r.id !== confirmAction.reportId));
        setSuccessMessage(
          confirmAction.type === "approve"
            ? "Report dismissed. Content kept."
            : "Content removed successfully."
        );
        setTimeout(() => setSuccessMessage(""), 3000);
      } else {
        setActionError(result.error || "Action failed");
      }

      setConfirmAction(null);
    });
  };

  if (loading) {
    return (
      <div className="page-container py-10">
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  return (
    <div className="page-container py-10">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        <span className="text-sm">Back to home</span>
      </Link>

      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-foreground">Reports</h1>
        <p className="text-muted-foreground mt-1">
          Review reported content and take action
        </p>
      </div>

      {successMessage && (
        <div className="mb-4 p-3 rounded-md bg-green-100 dark:bg-green-900/20 border border-green-200 dark:border-green-900/50 text-green-800 dark:text-green-200 text-sm">
          {successMessage}
        </div>
      )}

      {actionError && (
        <div className="mb-4 p-3 rounded-md bg-destructive/10 border border-destructive/20 text-destructive text-sm">
          {actionError}
        </div>
      )}

      {reports.length === 0 ? (
        <div className="text-center py-16 space-y-3">
          <AlertCircle className="h-12 w-12 mx-auto text-muted-foreground" />
          <h3 className="text-lg font-medium text-foreground">No reports</h3>
          <p className="text-muted-foreground">
            There are no pending reports to review.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => (
            <div
              key={report.id}
              className="p-4 rounded-lg border border-border bg-card"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    {report.target_type === "material" ? (
                      <FileText className="h-4 w-4 text-primary shrink-0" />
                    ) : (
                      <MessageSquare className="h-4 w-4 text-primary shrink-0" />
                    )}
                    <span className="text-xs uppercase tracking-wide text-muted-foreground">
                      {report.target_type}
                    </span>
                  </div>

                  {report.target_type === "material" ? (
                    <div className="mb-3">
                      <p className="font-medium text-foreground">
                        {report.material_title || "[Deleted Material]"}
                      </p>
                      {report.material_id && (
                        <Link
                          href={`/material/${report.material_id}`}
                          className="text-sm text-primary hover:underline"
                        >
                          View Material
                        </Link>
                      )}
                    </div>
                  ) : (
                    <div className="mb-3">
                      <p className="text-sm text-foreground bg-muted p-2 rounded-md line-clamp-3">
                        {report.comment_content || "[Deleted Comment]"}
                      </p>
                      {report.comment_material_id && (
                        <Link
                          href={`/material/${report.comment_material_id}`}
                          className="text-sm text-primary hover:underline"
                        >
                          View Material
                        </Link>
                      )}
                    </div>
                  )}

                  <div className="space-y-1 text-sm text-muted-foreground">
                    <p>
                      <span className="font-medium">Reporter:</span>{" "}
                      {report.reporter_email}
                    </p>
                    <p>
                      <span className="font-medium">Reason:</span>{" "}
                      {report.reason}
                    </p>
                    <p>
                      <span className="font-medium">Reported:</span>{" "}
                      {formatDate(report.created_at)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-2 shrink-0">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleApprove(report.id)}
                    disabled={isPending}
                    className="gap-2"
                  >
                    <Check className="h-4 w-4" />
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleRemove(report.id)}
                    disabled={isPending}
                    className="gap-2"
                  >
                    <Trash2 className="h-4 w-4" />
                    Remove
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <AlertDialog
        open={confirmAction !== null}
        onOpenChange={() => setConfirmAction(null)}
      >
        <AlertDialogContent className="backdrop-blur-md bg-background/80">
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmAction?.type === "approve"
                ? "Approve Content?"
                : "Remove Content?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmAction?.type === "approve"
                ? "This will dismiss the report and keep the content visible."
                : "This will permanently delete the reported content. This action cannot be undone."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                executeAction();
              }}
              disabled={isPending}
              className={
                confirmAction?.type === "remove"
                  ? "bg-destructive hover:bg-destructive/90"
                  : ""
              }
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : confirmAction?.type === "approve" ? (
                "Approve"
              ) : (
                "Remove"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
