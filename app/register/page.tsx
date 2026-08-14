import Link from "next/link";
import { UserPlus } from "lucide-react";
import { registerAction } from "@/lib/actions";
import { PasswordField } from "@/components/PasswordField";

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return <section className="auth-page"><div className="auth-card wide"><div className="auth-icon coral"><UserPlus/></div><span className="eyebrow">Parent or guardian</span><h1>Create your account</h1><p>One secure account can manage every young learner in your family.</p>{error && <div className="alert error">{error}</div>}<form action={registerAction} className="form-grid"><label>Full name<input name="name" required autoComplete="name"/></label><label>Phone number<input name="phone" type="tel" required autoComplete="tel"/></label><label className="full">Email address<input name="email" type="email" required autoComplete="email"/></label><PasswordField label="Create password" name="password" autoComplete="new-password" help="Use at least 8 characters."/><PasswordField label="Confirm password" name="confirmPassword" confirmFor="password" autoComplete="new-password"/><button className="button full" type="submit">Create account</button></form><p className="auth-foot">Already registered? <Link href="/login">Sign in</Link></p></div></section>;
}
