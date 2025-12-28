import Link from "next/link";
import { ArrowLeft, Mail, Upload, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const steps = [
  {
    icon: Mail,
    title: "Email the admin team",
    detail: "Send an email with the course name, code (if any), and department.",
  },
  {
    icon: Upload,
    title: "Attach proof",
    detail: "Include a screenshot of the official university page or portal showing the course.",
  },
  {
    icon: CheckCircle2,
    title: "Provide the source link",
    detail: "Add the public URL to the official page for verification.",
  },
];

export default function CourseRequestPage() {
  return (
    <div className="page-container py-10">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        <span className="text-sm">Back to home</span>
      </Link>

      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-semibold text-foreground mb-2">Request a new course</h1>
        <p className="text-muted-foreground mb-6">
          If your course isn’t listed, follow these steps so we can add it quickly.
        </p>

        <Card className="border-border">
          <CardHeader>
            <CardTitle>What to send</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg bg-muted/50 border border-border p-4">
              <p className="font-medium text-foreground">Email</p>
              <p className="text-muted-foreground text-sm">uskh00001@uni-saarland.de</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {steps.map((step) => (
                <div key={step.title} className="rounded-lg border border-border p-4 space-y-2">
                  <step.icon className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold text-foreground text-sm">{step.title}</h3>
                  <p className="text-muted-foreground text-sm">{step.detail}</p>
                </div>
              ))}
            </div>
            <div className="rounded-lg bg-secondary/50 border border-border p-4 space-y-2">
              <p className="font-medium text-foreground">Template</p>
              <div className="text-sm text-muted-foreground space-y-1">
                <p>Subject: Add course request – [Course Name]</p>
                <p>Body: Course name, code (if any), department, proof link, and attached screenshot.</p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button asChild>
                <a href="mailto:uskh00001@uni-saarland.de?subject=Add%20course%20request">Compose email</a>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/">Back to main</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
