import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import { loginAction } from "@/lib/actions";
import { PasswordField } from "@/components/PasswordField";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return <section className="auth-page"><div className="auth-card"><div className="auth-icon"><LockKeyhole/></div><span className="eyebrow">Welcome back</span><h1>Sign in</h1><p>Continue to your learning dashboard.</p>{error && <div className="alert error">{error}</div>}<form action={loginAction} className="form-stack"><label>Email address<input name="email" type="email" required autoComplete="email"/></label><PasswordField label="Password" name="password" autoComplete="current-password"/><button className="button" type="submit">Sign in</button></form><p className="auth-foot">New here? <Link href="/register">Create a parent account</Link></p></div></section>;
}
