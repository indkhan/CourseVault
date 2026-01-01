"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn, LogOut, User, Shield, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { getCurrentUserStatus } from "@/lib/actions/reports";

export default function UserNav() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<"user" | "moderator" | "admin">("user");

  useEffect(() => {
    const supabase = createClient();

    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUser(user);
      setLoading(false);

      if (user) {
        const status = await getCurrentUserStatus();
        if (status) {
          setUserRole(status.role);
        }
      }
    };

    getUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (!session?.user) {
        setUserRole("user");
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  if (loading) {
    return null;
  }

  if (!user) {
    return (
      <Button variant="default" asChild>
        <Link href="/auth">
          <LogIn className="h-4 w-4 mr-2" />
          Login
        </Link>
      </Button>
    );
  }

  const isModerator = userRole === "moderator" || userRole === "admin";
  const isAdmin = userRole === "admin";

  return (
    <div className="flex items-center gap-2">
      {isModerator && (
        <Button variant="ghost" size="icon" title="Reports" asChild>
          <Link href="/admin/reports">
            <Shield className="h-5 w-5" />
          </Link>
        </Button>
      )}
      {isAdmin && (
        <Button variant="ghost" size="icon" title="User Management" asChild>
          <Link href="/admin/users">
            <Users className="h-5 w-5" />
          </Link>
        </Button>
      )}
      <Button variant="ghost" size="icon" title={user.email} asChild>
        <Link href="/profile">
          <User className="h-5 w-5" />
        </Link>
      </Button>
      <Button variant="ghost" size="sm" onClick={handleSignOut}>
        <LogOut className="h-4 w-4 mr-2" />
        Logout
      </Button>
    </div>
  );
}
