import Link from "next/link";
import { ArrowLeft, BookOpenCheck, Laptop, MapPin } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { CourseForm } from "@/components/CourseForm";

export default async function NewCoursePage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireUser("admin");
  const { error } = await searchParams;

  return <section className="dashboard-page new-course-page"><div className="shell new-course-shell">
    <Link className="back-link" href="/admin#courses"><ArrowLeft size={18}/> Back to course catalogue</Link>
    <header className="new-course-header">
      <div><span className="eyebrow">Catalogue management</span><h1>Create a new course</h1><p>Prepare a clear, complete course listing for parents and learners.</p></div>
      <div className="new-course-facts" aria-label="Course publishing defaults"><span><BookOpenCheck size={18}/><b>Ages 8-15</b></span><span><Laptop size={18}/><b>Online</b></span><span><MapPin size={18}/><b>In-person</b></span></div>
    </header>
    {error && <div className="alert error">{error}</div>}
    <section className="course-builder-panel new-course-builder"><div className="builder-intro"><span className="eyebrow">New catalogue entry</span><h2>Course details</h2><p>Complete the four sections, then publish the course to the public catalogue.</p></div><CourseForm/></section>
  </div></section>;
}
