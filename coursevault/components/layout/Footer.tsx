import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-border bg-secondary/30 mt-auto">
      <div className="page-container py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
            <span>© {new Date().getFullYear()} CourseVault</span>
            <span className="hidden sm:inline">•</span>
            <span>Student-uploaded content</span>
          </div>
          
          <div className="flex items-center gap-4">
            <a 
              href="mailto:uskh00001@uni-saarland.de" 
              className="hover:text-foreground transition-colors"
            >
              Takedown Request
            </a>
            <Link 
              href="/privacy" 
              className="hover:text-foreground transition-colors"
            >
              Privacy Policy
            </Link>
            <Link 
              href="/terms" 
              className="hover:text-foreground transition-colors"
            >
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

