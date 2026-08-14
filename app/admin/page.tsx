import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, CircleDollarSign, Clock3, GraduationCap, Users } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { verifyPaymentAction } from "@/lib/actions";
import { Course } from "@/models/Course";
import { User } from "@/models/User";
import { Learner } from "@/models/Learner";
import { Subscription } from "@/models/Subscription";
import { Payment } from "@/models/Payment";
import { money } from "@/lib/utils";
import { PaymentQueueControls } from "@/components/PaymentQueueControls";

export const dynamic = "force-dynamic";
export default async function AdminPage({ searchParams }: { searchParams: Promise<{ error?: string, success?: string }> }) {
  const session = await requireUser("admin"); const messages = await searchParams;
  await connectDB();
  const [courses, parentCount, learnerCount, subscriptions, payments] = await Promise.all([
    Course.find().sort({ createdAt: -1 }).lean(), User.countDocuments({ role: "parent" }), Learner.countDocuments(), Subscription.find().populate("learnerId").populate("courseId").sort({ createdAt: -1 }).lean(), Payment.find({ status: "Submitted" }).populate("parentId").populate({ path: "subscriptionId", populate: [{ path: "learnerId" }, { path: "courseId" }] }).sort({ createdAt: 1 }).lean(),
  ]) as any;
  const revenue = subscriptions.filter((s:any)=>s.status==="Active").reduce((sum:number,s:any)=>sum+s.agreedMonthlyPrice,0);
  return <section className="dashboard-page admin-page"><div className="shell"><div id="overview" className="dashboard-title anchor-target"><div><span className="eyebrow">Administrator</span><h1>Training operations</h1><p>Welcome, {session.name}. Review courses, enrolments and payment activity.</p></div><Link className="button" href="/admin/courses/new">Add a course</Link></div>{messages.error && <div className="alert error">{messages.error}</div>}{messages.success && <div className="alert success">{messages.success}</div>}
  <div className="stats admin-stats"><div><Users/><span><b>{parentCount}</b> parents</span></div><div><GraduationCap/><span><b>{learnerCount}</b> learners</span></div><div><BookOpen/><span><b>{courses.length}</b> courses</span></div><div><Clock3/><span><b>{payments.length}</b> pending payments</span></div><div><CircleDollarSign/><span><b>{money(revenue)}</b> active monthly value</span></div></div>
  <div className="admin-layout"><section id="payments" className="panel span-2 anchor-target"><div className="panel-heading-row"><div><span className="eyebrow">Payment queue</span><h2>Awaiting verification</h2></div><PaymentQueueControls/></div>{payments.length === 0 ? <div className="empty"><CircleDollarSign/><h3>All caught up</h3><p>Submitted payment references will appear here.</p></div> : <div className="admin-table-wrap"><table><thead><tr><th>Parent / learner</th><th>Course</th><th>Reference</th><th>Amount</th><th>Decision</th></tr></thead><tbody>{payments.map((p:any)=><tr key={String(p._id)}><td><b>{p.parentId?.name}</b><small>{p.subscriptionId?.learnerId?.fullName}</small></td><td>{p.subscriptionId?.courseId?.title}</td><td>{p.transactionReference}<small>{p.paymentMethod} · {p.billingMonth}</small></td><td>{money(p.amount)}</td><td><div className="decision"><form action={verifyPaymentAction}><input type="hidden" name="paymentId" value={String(p._id)}/><input type="hidden" name="status" value="Approved"/><button className="approve">Approve</button></form><form action={verifyPaymentAction}><input type="hidden" name="paymentId" value={String(p._id)}/><input type="hidden" name="status" value="Rejected"/><button className="reject">Reject</button></form></div></td></tr>)}</tbody></table></div>}</section>
  <section id="courses" className="panel anchor-target"><span className="eyebrow">Published catalogue</span><h2>Courses</h2><div className="mini-course-list">{courses.map((c:any)=><Link href={`/admin/courses/${c.slug}`} className="admin-course-link" key={String(c._id)}><span className="mini-course-image"><Image src={c.imageUrl} alt="" fill sizes="54px"/></span><div><b>{c.title}</b><p>Ages {c.minAge}-{c.maxAge} · {c.offerings.length} formats</p><small>{c.shortDescription}</small></div><ArrowRight size={17}/></Link>)}</div></section></div>
  </div></section>;
}
