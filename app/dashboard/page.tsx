import Link from "next/link";
import { BookOpen, ChevronDown, CreditCard, Plus, UserRound } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { addLearnerAction, submitPaymentAction } from "@/lib/actions";
import { Learner } from "@/models/Learner";
import { Subscription } from "@/models/Subscription";
import { Payment } from "@/models/Payment";
import { ageFromDob, money } from "@/lib/utils";
import { PaymentCelebration } from "@/components/PaymentCelebration";

export const dynamic = "force-dynamic";
export default async function Dashboard({ searchParams }: { searchParams: Promise<{ error?: string, success?: string }> }) {
  const session = await requireUser("parent"); const messages = await searchParams;
  await connectDB();
  const learners:any[] = await Learner.find({ parentId: session.userId }).sort({ createdAt: -1 }).lean();
  const subscriptions:any[] = await Subscription.find({ parentId: session.userId }).populate("learnerId").populate("courseId").sort({ createdAt: -1 }).lean();
  const payments:any[] = await Payment.find({ parentId: session.userId }).sort({ createdAt: -1 }).lean();
  const paymentBySubscription = new Map<string, any>();
  payments.forEach(payment => {
    const subscriptionId = String(payment.subscriptionId);
    if (!paymentBySubscription.has(subscriptionId)) paymentBySubscription.set(subscriptionId, payment);
  });
  const approvedPayment = payments.find(payment => payment.status === "Approved");
  const approvedSubscription:any = approvedPayment ? subscriptions.find(subscription => String(subscription._id) === String(approvedPayment.subscriptionId)) : null;
  const approval = approvedPayment && approvedSubscription ? { paymentId: String(approvedPayment._id), courseTitle: approvedSubscription.courseId?.title || "the selected course", learnerName: approvedSubscription.learnerId?.fullName || "Your learner" } : null;
  return <section className="dashboard-page"><PaymentCelebration approval={approval}/><div className="shell"><div className="dashboard-title"><div><span className="eyebrow">Parent dashboard</span><h1>Hello, {session.name.split(" ")[0]}</h1><p>Manage learners, reservations and payment confirmation.</p></div><Link className="button" href="/#courses">Browse courses</Link></div>{messages.error && <div className="alert error">{messages.error}</div>}{messages.success && <div className="alert success">{messages.success}</div>}
    <div className="stats"><div><UserRound/><span><b>{learners.length}</b> learners</span></div><div><BookOpen/><span><b>{subscriptions.length}</b> subscriptions</span></div><div><CreditCard/><span><b>{payments.filter(p=>p.status==="Submitted").length}</b> awaiting verification</span></div></div>
    <div className="dashboard-grid"><section className="panel"><div className="panel-head"><div><span className="eyebrow">Your family</span><h2>Learners</h2></div></div>{learners.length ? <div className="learner-list">{learners.map(l=><div className="learner-row" key={String(l._id)}><span className="avatar">{l.fullName[0]}</span><div><b>{l.fullName}</b><p>Age {ageFromDob(l.dateOfBirth)} · {l.experienceLevel}</p></div></div>)}</div> : <p>No learner profiles yet.</p>}<details className="add-box"><summary><Plus size={17}/> Add a learner</summary><form action={addLearnerAction} className="form-stack"><label>Full name<input name="fullName" required/></label><label>Date of birth<input name="dateOfBirth" type="date" required/></label><label>School<input name="school"/></label><label>Experience<select name="experienceLevel"><option>New to coding</option><option>Some experience</option><option>Confident coder</option></select></label><button className="button" type="submit">Save learner</button></form></details></section>
    <section className="panel span-2"><span className="eyebrow">Learning journey</span><h2>Subscriptions</h2>{subscriptions.length === 0 ? <div className="empty"><BookOpen/><h3>No subscriptions yet</h3><p>Explore the catalogue and reserve a class that suits your learner.</p><Link className="button secondary" href="/#courses">Explore courses</Link></div> : <div className="subscription-list">{subscriptions.map(s=>{const p=paymentBySubscription.get(String(s._id)); const canSubmitPayment = s.status === "Pending Payment" && (!p || p.status === "Rejected"); return <article className="subscription" key={String(s._id)}><div><div className="chips"><span>{s.deliveryMode}</span><span className={`status ${s.status.toLowerCase().replaceAll(" ","-")}`}>{s.status}</span></div><h3>{s.courseId?.title}</h3><p>{s.learnerId?.fullName} · {money(s.agreedMonthlyPrice)}/month</p></div>{canSubmitPayment && <details className="payment-box"><summary><span><CreditCard size={18}/> {p?.status === "Rejected" ? "Resubmit payment" : "Submit payment"}</span><ChevronDown className="payment-chevron" size={18}/></summary><form action={submitPaymentAction} className="form-grid compact"><input type="hidden" name="subscriptionId" value={String(s._id)}/><label>Method<select name="paymentMethod"><option>Mobile Money</option><option>Bank Transfer</option><option>Cash</option></select></label><label>Billing month<input name="billingMonth" type="month" required/></label><label className="full">Transaction reference<input name="transactionReference" required/></label><button className="button small full" type="submit">Send for verification</button></form></details>}{p && <small>Payment {p.status.toLowerCase()} · Ref {p.transactionReference}</small>}</article>})}</div>}</section></div>
  </div></section>;
}
