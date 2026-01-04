"use client";

import { Suspense, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Lock, Mail, User, Loader2, Check, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { createClient } from "@/lib/supabase/client";
import { validateAuthInput } from "@/lib/actions/auth";

type AuthMode = "login" | "register";
type AuthMethod = "password" | "magic-link";

const ALLOWED_DOMAIN = "@uni-saarland.de";

function AuthPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<AuthMode>("login");
  const [method, setMethod] = useState<AuthMethod>("password");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [magicLinkSent, setMagicLinkSent] = useState(false);
  const [emailConfirmationNeeded, setEmailConfirmationNeeded] = useState(false);
  const notice = searchParams.get("notice");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const isLogin = mode === "login";
  const isPasswordMethod = method === "password";

  const next = searchParams.get("next") || "/";

  const tryRedirectIfSessionExists = async () => {
    const supabase = createClient();
    const { data, error } = await supabase.auth.getSession();

    // Clear stale/invalid refresh tokens so the next auth attempt succeeds.
    if (error?.code === "refresh_token_not_found" || error?.code === "invalid_refresh_token") {
      await supabase.auth.signOut({ scope: "local" });
      return;
    }

    if (data.session) {
      setEmailConfirmationNeeded(false);
      router.push(next);
    }
  };

  useEffect(() => {
    if (!emailConfirmationNeeded) return;

    let cancelled = false;
    const tick = async () => {
      if (cancelled) return;
      await tryRedirectIfSessionExists();
    };

    // Immediately check once, then poll briefly.
    tick();
    const id = setInterval(tick, 1500);

    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [emailConfirmationNeeded, next, router]);

  const validateEmailDomain = (email: string): boolean => {
    return email.toLowerCase().endsWith(ALLOWED_DOMAIN);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!email) {
      setError("Please enter your email address");
      setLoading(false);
      return;
    }

    if (!validateEmailDomain(email)) {
      setError(`Only ${ALLOWED_DOMAIN} emails are allowed`);
      setLoading(false);
      return;
    }

    const validation = await validateAuthInput(email, method === "password" ? password : undefined);
    if (!validation.success) {
      setError(validation.error || "Invalid input");
      setLoading(false);
      return;
    }

    try {
      const supabase = createClient();
      const next = searchParams.get("next") || "/";
      const origin = typeof window !== "undefined" ? window.location.origin : "";

      if (method === "magic-link") {
        const { error } = await supabase.auth.signInWithOtp({
          email,
          options: {
            emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
          },
        });

        if (!error) {
          setMagicLinkSent(true);
        } else {
          setError(error.message || "Failed to send magic link");
        }
      } else {
        if (!password) {
          setError("Please enter your password");
          setLoading(false);
          return;
        }

        if (password.length < 8) {
          setError("Password must be at least 8 characters");
          setLoading(false);
          return;
        }

        if (!isLogin && password !== confirmPassword) {
          setError("Passwords do not match");
          setLoading(false);
          return;
        }

        if (isLogin) {
          router.prefetch(next);

          const attemptLogin = async () =>
            supabase.auth.signInWithPassword({ email, password });

          let { error } = await attemptLogin();

          // If a stale refresh token exists, clear it locally and retry once.
          if (
            error?.code === "refresh_token_not_found" ||
            error?.code === "invalid_refresh_token"
          ) {
            await supabase.auth.signOut({ scope: "local" });
            ({ error } = await attemptLogin());
          }

          if (error) {
            setError(error.message || "Authentication failed");
            return;
          }

          router.push(next);
        } else {
          const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
              data: {
                display_name: name || email.split("@")[0],
              },
              emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
            },
          });

          if (error) {
            setError(error.message || "Authentication failed");
            return;
          }

          // If email confirmations are enabled, Supabase returns user but no session.
          if (data.user && !data.session) {
            setEmailConfirmationNeeded(true);
            return;
          }

          router.push(next);
          router.refresh();
        }
      }
    } catch (err) {
      setError("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  if (emailConfirmationNeeded) {
    return (
      <div className="page-container py-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="text-sm">Back to home</span>
        </Link>

        <div className="max-w-md mx-auto">
          <Card className="border-border">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center mx-auto mb-4">
                <Check className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <h2 className="text-xl font-semibold text-foreground mb-2">
                Confirm your email
              </h2>
              <p className="text-sm text-muted-foreground mb-4">
                We sent a confirmation email to <strong>{email}</strong>
              </p>
              <p className="text-sm text-muted-foreground mb-6">
                Please check your email and click the confirmation link to activate your account. After confirming, you can log in with your credentials.
              </p>
              <Button
                onClick={async () => {
                  await tryRedirectIfSessionExists();
                }}
                className="w-full mb-2"
              >
                I have confirmed my email
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setEmailConfirmationNeeded(false);
                  setMode("login");
                  setEmail("");
                  setPassword("");
                  setConfirmPassword("");
                  setName("");
                }}
                className="w-full"
              >
                Back to login
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (magicLinkSent) {
    return (
      <div className="page-container py-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="text-sm">Back to home</span>
        </Link>

        <div className="max-w-md mx-auto">
          <Card className="border-border">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center mx-auto mb-4">
                <Check className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <h2 className="text-xl font-semibold text-foreground mb-2">
                Check your email
              </h2>
              <p className="text-sm text-muted-foreground mb-4">
                We sent a magic link to <strong>{email}</strong>
              </p>
              <p className="text-sm text-muted-foreground mb-6">
                Click the link in the email to sign in to your account.
              </p>
              <Button
                variant="outline"
                onClick={() => {
                  setMagicLinkSent(false);
                  setEmail("");
                }}
                className="w-full"
              >
                Back to login
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container py-10">
      {notice === "login_required" && (
        <div className="mb-4 flex items-center gap-2 rounded-md border border-blue-200/80 bg-blue-50 px-3 py-2 text-sm text-blue-900 dark:border-blue-900/50 dark:bg-blue-900/20 dark:text-blue-50">
          <Info className="h-4 w-4" />
          <span>You need to log in first.</span>
        </div>
      )}
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        <span className="text-sm">Back to home</span>
      </Link>

      <div className="max-w-md mx-auto">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-semibold text-foreground">
            {isLogin ? "Welcome back" : "Create your account"}
          </h1>
          <p className="text-sm text-muted-foreground mt-2">
            {isLogin
              ? "Log in to access uploads and manage your materials."
              : "Register to upload materials and help other students study smarter."}
          </p>
        </div>

        <Card className="border-border">
          <CardContent className="p-6">
            <div className="grid grid-cols-2 gap-2 mb-6">
              <Button
                type="button"
                variant={isLogin ? "default" : "outline"}
                onClick={() => {
                  setMode("login");
                  setError("");
                }}
              >
                Login
              </Button>
              <Button
                type="button"
                variant={!isLogin ? "default" : "outline"}
                onClick={() => {
                  setMode("register");
                  setError("");
                }}
              >
                Register
              </Button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && isPasswordMethod && (
                <div className="space-y-2">
                  <Label htmlFor="name">Name (optional)</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="pl-9"
                      autoComplete="name"
                      disabled={loading}
                    />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError("");
                    }}
                    placeholder="you@uni-saarland.de"
                    className="pl-9"
                    autoComplete="email"
                    required
                    disabled={loading}
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Only {ALLOWED_DOMAIN} emails are allowed
                </p>
              </div>

              {isPasswordMethod && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setError("");
                        }}
                        placeholder={
                          isLogin ? "Your password" : "Create a password"
                        }
                        className="pl-9"
                        autoComplete={
                          isLogin ? "current-password" : "new-password"
                        }
                        required
                        disabled={loading}
                      />
                    </div>
                    {!isLogin && (
                      <p className="text-xs text-muted-foreground">
                        Minimum 8 characters
                      </p>
                    )}
                  </div>

                  {!isLogin && (
                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">Confirm Password</Label>
                      <Input
                        id="confirmPassword"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => {
                          setConfirmPassword(e.target.value);
                          setError("");
                        }}
                        placeholder="Repeat your password"
                        autoComplete="new-password"
                        required
                        disabled={loading}
                      />
                    </div>
                  )}
                </>
              )}

              {error && (
                <div className="p-3 rounded-md bg-destructive/10 border border-destructive/20">
                  <p className="text-sm text-destructive">{error}</p>
                </div>
              )}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    {method === "magic-link"
                      ? "Sending link..."
                      : isLogin
                      ? "Logging in..."
                      : "Creating account..."}
                  </>
                ) : method === "magic-link" ? (
                  "Send magic link"
                ) : isLogin ? (
                  "Login"
                ) : (
                  "Create account"
                )}
              </Button>
            </form>

            <Separator className="my-6" />

            <div className="space-y-2">
              <p className="text-xs text-muted-foreground text-center mb-3">
                Or continue with
              </p>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant={isPasswordMethod ? "default" : "outline"}
                  size="sm"
                  onClick={() => {
                    setMethod("password");
                    setError("");
                  }}
                  disabled={loading}
                >
                  Password
                </Button>
                <Button
                  type="button"
                  variant={!isPasswordMethod ? "default" : "outline"}
                  size="sm"
                  onClick={() => {
                    setMethod("magic-link");
                    setError("");
                  }}
                  disabled={loading}
                >
                  Magic Link
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={null}>
      <AuthPageContent />
    </Suspense>
  );
}
