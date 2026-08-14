import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpenCheck, CheckCircle2, Clock3, Laptop, Lightbulb, MapPin, ShieldCheck, Users } from "lucide-react";
import { connectDB } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { Course } from "@/models/Course";
import { Learner } from "@/models/Learner";
import { money } from "@/lib/utils";
import { subscribeAction } from "@/lib/actions";

export const dynamic = "force-dynamic";
export default async function CoursePage({ params, searchParams }: { params: Promise<{ slug: string }>, searchParams: Promise<{ error?: string }> }) {
  const { slug } = await params; const { error } = await searchParams;
  await connectDB();
  const course:any = await Course.findOne({ slug, published: true }).lean();
  if (!course) notFound();
  const session = await getSession();
  const learners:any[] = session?.role === "parent" ? await Learner.find({ parentId: session.userId }).lean() : [];
  return <><section className="course-hero" style={{"--accent": course.color} as React.CSSProperties}><div className="shell course-hero-grid"><div><div className="chips"><span>{course.level}</span><span>Ages {course.minAge}-{course.maxAge}</span></div><h1>{course.title}</h1><p className="lead">{course.description}</p></div><div className="course-detail-image"><Image src={course.imageUrl} alt={`${course.title} class`} fill priority sizes="(max-width: 900px) 100vw, 44vw"/></div></div></section>
  <section className="section shell detail-grid"><div><div className="parent-primer"><div><BookOpenCheck/><h3>Beginner-friendly teaching</h3><p>New ideas are explained in everyday language, demonstrated by the instructor and practised through guided projects.</p></div><div><Lightbulb/><h3>Learning by creating</h3><p>Children build something meaningful in every stage instead of only watching videos or memorising definitions.</p></div><div><ShieldCheck/><h3>Supportive environment</h3><p>Small classes give learners time to ask questions, make mistakes safely and receive individual guidance.</p></div></div><h2>What your child will learn</h2><div className="outcomes">{course.learningOutcomes.map((item:string)=><div key={item}><CheckCircle2/><span>{item}</span></div>)}</div><h2>Choose a class format</h2><div className="offering-grid">{course.offerings.filter((o:any)=>o.isActive).map((o:any)=><div className="offering" key={String(o._id)}>{o.mode === "online" ? <Laptop/> : <MapPin/>}<div className="chips"><span>{o.mode}</span></div><h3>{money(o.monthlyPrice)} <small>/ month</small></h3><p><Clock3/> {o.schedule}</p><p><Users/> {o.sessionsPerWeek} times weekly · {o.hoursPerSession} hours</p><p>{o.durationMonths}-month programme</p></div>)}</div></div>
  <aside className="enrol-panel"><h2>{session?.role === "admin" ? "Administrator access" : "Reserve a place"}</h2>{error && <div className="alert error">{error}</div>}{!session ? <><p>Sign in as a parent to choose a learner and class format.</p><Link className="button full-button" href="/login">Sign in to continue</Link></> : session.role === "admin" ? <><p>You are viewing the complete parent-facing page for this course.</p><Link className="button full-button" href={`/admin/courses/${course.slug}`}>Open admin course record</Link><Link className="text-link" href="/admin#courses">Return to all courses</Link></> : learners.length === 0 ? <><p>Add a learner profile before reserving this course.</p><Link className="button full-button" href="/dashboard">Add a learner</Link></> : <form action={subscribeAction} className="form-stack"><input type="hidden" name="courseId" value={String(course._id)}/><label>Learner<select name="learnerId" required><option value="">Choose learner</option>{learners.map(l=><option key={String(l._id)} value={String(l._id)}>{l.fullName}</option>)}</select></label><label>Class format<select name="offeringId" required><option value="">Choose format</option>{course.offerings.filter((o:any)=>o.isActive).map((o:any)=><option key={String(o._id)} value={String(o._id)}>{o.mode === "online" ? "Online" : "In-person"} · {money(o.monthlyPrice)}/month</option>)}</select></label><button className="button" type="submit">Reserve this course</button><small>Payment is submitted separately after reservation.</small></form>}</aside></section></>;
}
