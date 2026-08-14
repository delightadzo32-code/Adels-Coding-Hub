import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock3, Eye, Laptop, MapPin, Users } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Course } from "@/models/Course";
import { money } from "@/lib/utils";

export const dynamic = "force-dynamic";
export default async function AdminCoursePage({ params }: { params: Promise<{ slug: string }> }) {
  await requireUser("admin");
  const { slug } = await params;
  await connectDB();
  const course:any = await Course.findOne({ slug }).lean();
  if (!course) notFound();
  return <section className="dashboard-page"><div className="shell"><div className="admin-detail-actions"><Link href="/admin#courses"><ArrowLeft size={17}/> Back to courses</Link><Link className="button secondary" href={`/courses/${course.slug}`}><Eye size={17}/> View public page</Link></div><div className="admin-course-header"><div className="admin-course-photo"><Image src={course.imageUrl} alt={`${course.title} course`} fill priority sizes="(max-width: 900px) 100vw, 390px"/></div><div><div className="chips"><span>{course.published ? "Published" : "Draft"}</span><span>{course.level}</span><span>Ages {course.minAge}-{course.maxAge}</span></div><h1>{course.title}</h1><p>{course.description}</p></div></div><div className="admin-detail-grid"><section className="panel"><span className="eyebrow">Learning outcomes</span><h2>What learners will achieve</h2><div className="outcomes single">{course.learningOutcomes.map((outcome:string)=><div key={outcome}><CheckCircle2/><span>{outcome}</span></div>)}</div></section><section className="panel"><span className="eyebrow">Delivery</span><h2>Class formats</h2><div className="admin-offerings">{course.offerings.map((offering:any)=><div key={String(offering._id)}>{offering.mode === "online" ? <Laptop/> : <MapPin/>}<div><b>{offering.mode === "online" ? "Online classes" : "In-person classes"}</b><p>{money(offering.monthlyPrice)}/month · {offering.durationMonths} months</p><p><Clock3 size={14}/> {offering.schedule}</p><p><Users size={14}/> Capacity {offering.capacity}</p></div></div>)}</div></section></div></div></section>;
}
