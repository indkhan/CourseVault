import Link from "next/link";
import { FileText, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Course } from "@/types";

interface CourseCardProps {
  course: Course;
}

export default function CourseCard({ course }: CourseCardProps) {
  return (
    <Link href={`/course/${course.id}`}>
      <Card className="card-hover group cursor-pointer border border-border hover:shadow-sm">
        <CardContent className="p-5">
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <h3 className="font-medium text-foreground group-hover:text-primary transition-colors truncate">
                {course.name}
              </h3>
              <div className="flex items-center gap-1.5 mt-2 text-sm text-muted-foreground">
                <FileText className="h-4 w-4" />
                <span>{course.materialCount} {course.materialCount === 1 ? 'material' : 'materials'}</span>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

