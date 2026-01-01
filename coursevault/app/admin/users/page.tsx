"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Users, ShieldCheck, ShieldX } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { getCurrentUserStatus } from "@/lib/actions/reports";
import {
  getAllUsers,
  updateUserRole,
  toggleUserBan,
  type UserWithStatus,
} from "@/lib/actions/admin";

function formatDate(dateString: string | null): string {
  if (!dateString) return "–";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function AdminUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<UserWithStatus[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const checkAccessAndLoad = async () => {
      const status = await getCurrentUserStatus();

      // Admin only
      if (!status || status.role !== "admin") {
        router.push("/");
        return;
      }

      if (status.is_banned) {
        router.push("/");
        return;
      }

      const data = await getAllUsers();
      setUsers(data);
      setLoading(false);
    };

    checkAccessAndLoad();
  }, [router]);

  // Get current user id for preventing self-modification
  useEffect(() => {
    const loadCurrentUser = async () => {
      const { createClient } = await import("@/lib/supabase/client");
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        setCurrentUserId(user.id);
      }
    };
    loadCurrentUser();
  }, []);

  const handleRoleChange = (userId: string, role: "user" | "moderator" | "admin") => {
    setError("");
    startTransition(async () => {
      const result = await updateUserRole(userId, role);
      if (result.success) {
        setUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, role } : u))
        );
        setSuccessMessage("Role updated successfully");
        setTimeout(() => setSuccessMessage(""), 3000);
      } else {
        setError(result.error || "Failed to update role");
      }
    });
  };

  const handleBanToggle = (userId: string, isBanned: boolean) => {
    setError("");
    startTransition(async () => {
      const result = await toggleUserBan(userId, isBanned);
      if (result.success) {
        setUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, is_banned: isBanned } : u))
        );
        setSuccessMessage(isBanned ? "User banned" : "User unbanned");
        setTimeout(() => setSuccessMessage(""), 3000);
      } else {
        setError(result.error || "Failed to update ban status");
      }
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
        <h1 className="text-2xl font-semibold text-foreground">User Management</h1>
        <p className="text-muted-foreground mt-1">
          Manage user roles and ban status
        </p>
      </div>

      {successMessage && (
        <div className="mb-4 p-3 rounded-md bg-green-100 dark:bg-green-900/20 border border-green-200 dark:border-green-900/50 text-green-800 dark:text-green-200 text-sm">
          {successMessage}
        </div>
      )}

      {error && (
        <div className="mb-4 p-3 rounded-md bg-destructive/10 border border-destructive/20 text-destructive text-sm">
          {error}
        </div>
      )}

      {users.length === 0 ? (
        <div className="text-center py-16 space-y-3">
          <Users className="h-12 w-12 mx-auto text-muted-foreground" />
          <h3 className="text-lg font-medium text-foreground">No users</h3>
          <p className="text-muted-foreground">No users found.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                  Email
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                  Role
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                  Banned
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                  Joined
                </th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => {
                const isCurrentUser = user.id === currentUserId;
                return (
                  <tr
                    key={user.id}
                    className="border-b border-border hover:bg-muted/50"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-foreground">
                          {user.email}
                        </span>
                        {isCurrentUser && (
                          <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                            You
                          </span>
                        )}
                      </div>
                      {user.display_name && (
                        <p className="text-xs text-muted-foreground">
                          {user.display_name}
                        </p>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <Select
                        value={user.role}
                        onValueChange={(value) =>
                          handleRoleChange(
                            user.id,
                            value as "user" | "moderator" | "admin"
                          )
                        }
                        disabled={isPending || isCurrentUser}
                      >
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="user">User</SelectItem>
                          <SelectItem value="moderator">Moderator</SelectItem>
                          <SelectItem value="admin">Admin</SelectItem>
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={user.is_banned}
                          onCheckedChange={(checked) =>
                            handleBanToggle(user.id, checked)
                          }
                          disabled={isPending || isCurrentUser}
                        />
                        {user.is_banned ? (
                          <ShieldX className="h-4 w-4 text-destructive" />
                        ) : (
                          <ShieldCheck className="h-4 w-4 text-green-600" />
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm text-muted-foreground">
                      {formatDate(user.created_at)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
