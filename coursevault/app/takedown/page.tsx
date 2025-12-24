"use client";

import Link from "next/link";
import { ShieldAlert, Mail } from "lucide-react";

export default function TakedownPage() {
  return (
    <div className="page-container py-10">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <ShieldAlert className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-semibold text-foreground">Takedown Request</h1>
            <p className="text-muted-foreground">
              Report content that may infringe copyright, privacy, or other policies.
            </p>
          </div>
        </div>

        <div className="prose prose-slate dark:prose-invert max-w-none space-y-4 text-muted-foreground">
          <p className="text-base">
            CourseVault respects intellectual property rights and user safety. If you believe that
            material hosted on CourseVault violates your rights or our policies, please submit a
            takedown request. We review all reports promptly.
          </p>

          <section>
            <h2 className="text-xl font-semibold text-foreground">What to include</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>URLs or IDs of the materials you want removed</li>
              <li>A clear description of the issue (copyright/privacy/other)</li>
              <li>Proof of ownership or authorization (for copyright claims)</li>
              <li>Your contact details for follow-up</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground">How to submit</h2>
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-primary" />
              Email:{" "}
              <a
                href="mailto:uskh00001@uni-saarland.de"
                className="text-primary hover:underline"
              >
                uskh00001@uni-saarland.de
              </a>
            </p>
            <p>
              Please use the subject line <strong>“CourseVault Takedown Request”</strong> and attach
              any supporting documentation (screenshots, ownership proof, etc.).
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground">What happens next</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>We review your request for completeness and validity.</li>
              <li>
                We may temporarily restrict access to the reported material while we investigate.
              </li>
              <li>You will receive a confirmation and status update at the email you provided.</li>
            </ul>
          </section>
        </div>

        <div className="text-sm text-muted-foreground">
          <Link href="/" className="text-primary hover:underline">Return to home</Link>
        </div>
      </div>
    </div>
  );
}
