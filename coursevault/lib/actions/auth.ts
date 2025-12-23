"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

const ALLOWED_EMAIL_DOMAIN = "@uni-saarland.de";

function validateEmail(email: string): { valid: boolean; error?: string } {
  if (!email || !email.includes("@")) {
    return { valid: false, error: "Please enter a valid email address" };
  }

  if (!email.toLowerCase().endsWith(ALLOWED_EMAIL_DOMAIN)) {
    return {
      valid: false,
      error: `Only ${ALLOWED_EMAIL_DOMAIN} emails are allowed`,
    };
  }

  return { valid: true };
}

export async function validateAuthInput(
  email: string,
  password?: string
): Promise<{ success: boolean; error?: string }> {
  const emailValidation = validateEmail(email);
  if (!emailValidation.valid) {
    return { success: false, error: emailValidation.error };
  }

  if (typeof password === "string" && password.length > 0 && password.length < 8) {
    return { success: false, error: "Password must be at least 8 characters" };
  }

  return { success: true };
}

export async function signUpWithPassword(
  email: string,
  password: string,
  displayName?: string
): Promise<{ success: boolean; error?: string; needsConfirmation?: boolean }> {
  const emailValidation = validateEmail(email);
  if (!emailValidation.valid) {
    return { success: false, error: emailValidation.error };
  }

  if (password.length < 8) {
    return { success: false, error: "Password must be at least 8 characters" };
  }

  const supabase = await createClient();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        display_name: displayName || email.split("@")[0],
      },
    },
  });

  if (error) {
    return { success: false, error: error.message };
  }

  // Check if email confirmation is required
  const needsConfirmation = !!(data.user && !data.session);

  return { success: true, needsConfirmation };
}

export async function signInWithPassword(
  email: string,
  password: string
): Promise<{ success: boolean; error?: string }> {
  const emailValidation = validateEmail(email);
  if (!emailValidation.valid) {
    return { success: false, error: emailValidation.error };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}

export async function signInWithMagicLink(
  email: string
): Promise<{ success: boolean; error?: string }> {
  const emailValidation = validateEmail(email);
  if (!emailValidation.valid) {
    return { success: false, error: emailValidation.error };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SUPABASE_URL || ""}/auth/callback`,
    },
  });

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function getCurrentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}
