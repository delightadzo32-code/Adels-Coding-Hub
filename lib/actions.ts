"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/db";
import { createSession, requireUser } from "@/lib/auth";
import { ageFromDob, slugify } from "@/lib/utils";
import { User } from "@/models/User";
import { Learner } from "@/models/Learner";
import { Course } from "@/models/Course";
import { Subscription } from "@/models/Subscription";
import { Payment } from "@/models/Payment";

const text = (form: FormData, key: string) => String(form.get(key) || "").trim();

export async function registerAction(form: FormData) {
  await connectDB();
  const name = text(form, "name");
  const email = text(form, "email").toLowerCase();
  const phone = text(form, "phone");
  const password = text(form, "password");
  const confirmPassword = text(form, "confirmPassword");
  if (!name || !email.includes("@") || password.length < 8) redirect("/register?error=Please+enter+valid+details+and+an+8-character+password");
  if (password !== confirmPassword) redirect("/register?error=The+passwords+do+not+match");
  if (await User.exists({ email })) redirect("/login?error=An+account+with+that+email+already+exists");
  const user = await User.create({ name, email, phone, passwordHash: await bcrypt.hash(password, 12), role: "parent" });
  await createSession({ userId: String(user._id), name: user.name, email: user.email, role: "parent" });
  redirect("/dashboard?success=Account+created+successfully.+You+are+now+signed+in");
}

export async function loginAction(form: FormData) {
  await connectDB();
  const email = text(form, "email").toLowerCase();
  const password = text(form, "password");
  const user: any = await User.findOne({ email }).lean();
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) redirect("/login?error=Incorrect+email+or+password");
  await createSession({ userId: String(user._id), name: user.name, email: user.email, role: user.role });
  redirect(user.role === "admin" ? "/admin" : "/dashboard");
}

export async function logoutAction() {
  (await cookies()).delete("adels_session");
  redirect("/");
}

export async function addLearnerAction(form: FormData) {
  const session = await requireUser("parent");
  await connectDB();
  const fullName = text(form, "fullName");
  const dateOfBirth = text(form, "dateOfBirth");
  if (!fullName || !dateOfBirth) redirect("/dashboard?error=Learner+name+and+date+of+birth+are+required");
  const age = ageFromDob(dateOfBirth);
  if (age < 8 || age > 15) redirect("/dashboard?error=This+programme+currently+accepts+learners+aged+8+to+15");
  await Learner.create({ parentId: session.userId, fullName, dateOfBirth, school: text(form, "school"), experienceLevel: text(form, "experienceLevel") });
  revalidatePath("/dashboard");
  redirect("/dashboard?success=Learner+added");
}

export async function subscribeAction(form: FormData) {
  const session = await requireUser("parent");
  await connectDB();
  const learner = await Learner.findOne({ _id: text(form, "learnerId"), parentId: session.userId });
  const course = await Course.findOne({ _id: text(form, "courseId"), published: true });
  if (!learner || !course) redirect("/dashboard?error=Invalid+learner+or+course");
  const offering = course.offerings.id(text(form, "offeringId"));
  if (!offering?.isActive) redirect(`/courses/${course.slug}?error=That+class+is+not+available`);
  const age = ageFromDob(learner.dateOfBirth);
  if (age < course.minAge || age > course.maxAge) redirect(`/courses/${course.slug}?error=This+course+is+not+available+for+the+learner's+age`);
  const duplicate = await Subscription.exists({ learnerId: learner._id, courseId: course._id, status: { $in: ["Pending Payment", "Payment Submitted", "Active"] } });
  if (duplicate) redirect(`/courses/${course.slug}?error=This+learner+already+has+a+current+subscription+for+the+course`);
  await Subscription.create({ parentId: session.userId, learnerId: learner._id, courseId: course._id, offeringId: offering._id, deliveryMode: offering.mode, agreedMonthlyPrice: offering.monthlyPrice });
  revalidatePath("/dashboard");
  redirect("/dashboard?success=Course+reserved.+Please+submit+payment+details");
}

export async function submitPaymentAction(form: FormData) {
  const session = await requireUser("parent");
  await connectDB();
  const subscription = await Subscription.findOne({ _id: text(form, "subscriptionId"), parentId: session.userId, status: "Pending Payment" });
  if (!subscription) redirect("/dashboard?error=Subscription+is+not+available+for+payment");
  const reference = text(form, "transactionReference");
  if (reference.length < 4) redirect("/dashboard?error=Enter+a+valid+transaction+reference");
  await Payment.create({ subscriptionId: subscription._id, parentId: session.userId, amount: subscription.agreedMonthlyPrice, paymentMethod: text(form, "paymentMethod"), transactionReference: reference, billingMonth: text(form, "billingMonth") });
  subscription.status = "Payment Submitted";
  await subscription.save();
  revalidatePath("/dashboard");
  revalidatePath("/admin");
  redirect("/dashboard?success=Payment+details+submitted+for+verification");
}

export async function createCourseAction(form: FormData) {
  await requireUser("admin");
  await connectDB();
  const title = text(form, "title");
  const baseSlug = slugify(title);
  if (!title || !baseSlug) redirect("/admin/courses/new?error=Course+title+is+required");
  const slug = (await Course.exists({ slug: baseSlug })) ? `${baseSlug}-${Date.now().toString().slice(-5)}` : baseSlug;
  const description = text(form, "description");
  const outcomes = text(form, "learningOutcomes").split("\n").map(v => v.trim()).filter(Boolean);
  const minAge = Number(text(form, "minAge"));
  const maxAge = Number(text(form, "maxAge"));
  if (description.length < 220) redirect("/admin/courses/new?error=Please+write+a+full+parent-friendly+description+of+at+least+220+characters");
  if (outcomes.length < 3) redirect("/admin/courses/new?error=Please+add+at+least+three+learning+outcomes");
  if (minAge < 8 || maxAge > 15 || minAge > maxAge) redirect("/admin/courses/new?error=Please+enter+a+valid+age+range+between+8+and+15");
  const image = form.get("courseImage");
  let imageUrl = "/courses/capstone-web.jpg";
  if (image instanceof File && image.size) {
    if (image.size > 1_500_000 || !["image/jpeg", "image/png", "image/webp"].includes(image.type)) redirect("/admin/courses/new?error=Choose+a+JPG,+PNG+or+WebP+image+under+1.5+MB");
    imageUrl = `data:${image.type};base64,${Buffer.from(await image.arrayBuffer()).toString("base64")}`;
  }
  const onlinePrice = Number(text(form, "onlinePrice") || 300);
  const inPersonPrice = Number(text(form, "inPersonPrice") || 500);
  const common = { durationMonths: Number(text(form, "durationMonths") || 3), sessionsPerWeek: 2, hoursPerSession: 2, schedule: text(form, "schedule") || "Tuesday & Thursday, 4:00 PM", capacity: Number(text(form, "capacity") || 15), isActive: true };
  await Course.create({
    title, slug, shortDescription: text(form, "shortDescription"), description,
    imageUrl, minAge, maxAge,
    level: text(form, "level"), learningOutcomes: outcomes, published: true,
    offerings: [
      { ...common, mode: "online", monthlyPrice: onlinePrice, location: "Live virtual classroom" },
      { ...common, mode: "in-person", monthlyPrice: inPersonPrice, location: "Adels Coding Hub training centre" },
    ],
  });
  revalidatePath("/"); revalidatePath("/admin");
  redirect("/admin?success=Course+published#courses");
}

export async function verifyPaymentAction(form: FormData) {
  const session = await requireUser("admin");
  await connectDB();
  const status = text(form, "status");
  if (!["Approved", "Rejected"].includes(status)) redirect("/admin?error=Invalid+payment+decision");
  const payment = await Payment.findById(text(form, "paymentId"));
  if (!payment || payment.status !== "Submitted") redirect("/admin?error=Payment+is+no+longer+pending");
  payment.status = status; payment.verifiedBy = session.userId; payment.verifiedAt = new Date();
  await payment.save();
  await Subscription.findByIdAndUpdate(payment.subscriptionId, { status: status === "Approved" ? "Active" : "Pending Payment" });
  revalidatePath("/admin"); revalidatePath("/dashboard");
  redirect(`/admin?success=Payment+${status.toLowerCase()}`);
}
