import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ThemeSyncProvider } from "@/components/ThemeSyncProvider";
import { ToastProvider } from "@/components/ui/toast";

export const metadata: Metadata = {
  title: "CourseVault - Find the best notes and exams for your courses",
  description: "Access student-uploaded materials to help you study smarter",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen flex flex-col antialiased" suppressHydrationWarning>
        <ThemeProvider>
          <ThemeSyncProvider>
            <ToastProvider>
              <Header />
              <main className="flex-1">
                {children}
              </main>
              <Footer />
            </ToastProvider>
          </ThemeSyncProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
