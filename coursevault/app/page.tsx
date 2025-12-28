import { getCoursesWithMaterialCount } from "@/lib/actions/courses";
import CourseCard from "@/components/CourseCard";
import SearchForm from "@/components/SearchForm";

export default async function Home() {
  const courses = await getCoursesWithMaterialCount();

  return (
    <>
      {/* Hero Section */}
      <section className="py-16 sm:py-24">
        <div className="page-container">
          <div className="max-w-2xl mx-auto text-center">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-foreground tracking-tight">
              Find the best notes and exams for your courses
            </h1>
            <p className="mt-4 text-lg text-muted-foreground">
              Access student-uploaded materials to help you study smarter
            </p>

            {/* Search Bar */}
            <SearchForm />
          </div>
        </div>
      </section>

      {/* Course List */}
      <section className="pb-16">
        <div className="page-container">
          <h2 className="text-xl font-semibold text-foreground mb-6">Browse Courses</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {courses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
            <a
              href="/course-request"
              className="rounded-lg border border-dashed border-border p-4 flex flex-col justify-between hover:border-primary hover:bg-primary/5 transition-colors"
            >
              <div>
                <p className="text-sm font-semibold text-foreground mb-1">Course not here?</p>
                <p className="text-sm text-muted-foreground">
                  Request a new course and we’ll add it once verified.
                </p>
              </div>
              <span className="text-primary font-medium mt-3">Submit request →</span>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
