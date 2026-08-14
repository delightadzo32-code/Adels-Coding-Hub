import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, Check, Laptop, MapPin, Sparkles, Users } from "lucide-react";
import { connectDB } from "@/lib/db";
import { Course } from "@/models/Course";
import { money } from "@/lib/utils";

export const dynamic = "force-dynamic";
export default async function HomePage() {
  await connectDB();
  const courses = await Course.find({ published: true }).sort({ createdAt: 1 }).lean();
  return <>
    <section className="hero"><div className="shell hero-grid"><div className="hero-copy"><span className="eyebrow"><Sparkles size={16}/> Bright minds start here</span><h1>Adels Coding Hub</h1><p className="lead">Professional, project-based coding education for Ghana&apos;s young creators, with friendly instructors, small classes and clear progress parents can understand.</p><div className="hero-actions"><Link href="#courses" className="button">Explore courses <ArrowRight size={18}/></Link><Link href="/register" className="button secondary">Create parent account</Link></div><div className="trust-row"><span><Check size={16}/> Ages 8-15</span><span><Check size={16}/> 2 sessions weekly</span><span><Check size={16}/> Online or in-person</span></div></div><div className="hero-visual"><Image src="/course-photo-web.jpg" alt="Learners using programming interfaces, robotics kits and coding tools" fill preload sizes="(max-width: 850px) 100vw, 48vw"/></div></div></section>
    <section className="quick-facts"><div className="shell facts"><div><Laptop/><span><b>Online</b> from GHS 300/month</span></div><div><MapPin/><span><b>In-person</b> from GHS 500/month</span></div><div><CalendarDays/><span><b>Flexible</b> weekday schedules</span></div><div><Users/><span><b>Small classes</b> with guidance</span></div></div></section>
    <section id="courses" className="section shell"><div className="section-heading"><div><span className="eyebrow">Choose an adventure</span><h2>Courses built for curious minds</h2></div><p>Every course ends with something learners can create, explain and proudly demonstrate.</p></div>
      <div className="course-grid">{courses.map((course:any) => { const lowest = Math.min(...course.offerings.map((o:any)=>o.monthlyPrice)); return <Link href={`/courses/${course.slug}`} className="course-card" key={String(course._id)} style={{"--accent": course.color} as React.CSSProperties} aria-label={`View ${course.title} course details`}><div className="course-image"><Image src={course.imageUrl} alt={`${course.title} learners`} fill sizes="(max-width: 700px) 100vw, 33vw"/></div><div className="course-content"><div className="chips"><span>{course.level}</span><span>Ages {course.minAge}-{course.maxAge}</span></div><h3>{course.title}</h3><p>{course.shortDescription}</p><div className="card-bottom"><span>From <b>{money(lowest)}</b>/month</span><span className="card-arrow"><ArrowRight/></span></div></div></Link>})}</div>
    </section>
    <section id="how" className="section band"><div className="shell"><div className="section-heading"><div><span className="eyebrow">Simple for parents</span><h2>From interest to first class</h2></div></div><div className="steps"><div><b>1</b><h3>Create a learner profile</h3><p>Tell us their age, school and coding experience.</p></div><div><b>2</b><h3>Pick a course and format</h3><p>Compare outcomes, online or in-person schedules and prices.</p></div><div><b>3</b><h3>Reserve and confirm</h3><p>Submit payment details for quick administrative verification.</p></div></div></div></section>
  </>;
}
