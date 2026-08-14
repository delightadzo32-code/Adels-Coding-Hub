import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BookOpen, LayoutDashboard, LogIn, LogOut, PlusCircle, ReceiptText } from "lucide-react";
import { getSession } from "@/lib/auth";
import { logoutAction } from "@/lib/actions";
import "./globals.css";

export const metadata: Metadata = { title: "Adels Coding Hub", description: "Coding courses for Ghana's young creators" };

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const session = await getSession();
  return <html lang="en" data-scroll-behavior="smooth"><body>
    <header className="site-header"><nav className="nav shell">
      <Link href="/" className="brand"><span className="brand-mark"><Image src="/laptop.png" alt="" width={28} height={28} priority/></span><span>Adels <b>Coding Hub</b></span></Link>
      <div className="nav-links">{session?.role === "admin" ? <Link className="icon-link" href="/admin"><LayoutDashboard size={18}/><span>Dashboard</span></Link> : <><Link href="/#courses">Courses</Link><Link href="/#how">How it works</Link>{session && <Link className="icon-link" href="/dashboard"><LayoutDashboard size={18}/> Dashboard</Link>}</>}
        {session ? <form action={logoutAction}><button className="icon-button" title="Sign out" aria-label="Sign out"><LogOut size={19}/></button></form> : <><Link className="icon-link" href="/login"><LogIn size={18}/> Sign in</Link><Link className="button small" href="/register">Join now</Link></>}
      </div>
    </nav></header>
    {session?.role === "admin" && <nav className="admin-section-nav" aria-label="Administrator operations"><div className="shell admin-section-nav-inner">
      <a href="/admin#overview"><LayoutDashboard size={18}/><span>Overview</span></a>
      <a href="/admin#payments"><ReceiptText size={18}/><span>Payments</span></a>
      <a href="/admin#courses"><BookOpen size={18}/><span>Courses</span></a>
      <a href="/admin/courses/new"><PlusCircle size={18}/><span>New course</span></a>
    </div></nav>}
    <main>{children}</main>
    <footer><div className="shell footer-grid"><div><div className="brand"><span className="brand-mark"><Image src="/laptop.png" alt="" width={27} height={27}/></span><span>Adels <b>Coding Hub</b></span></div><p>Growing confident young creators through practical coding.</p></div><div><b>Learning tracks</b><p>Scratch · Blockly · Web · Python · C++ · Robotics</p></div><div><b>For ages 8-15</b><p>Online and in-person classes in Ghana.</p></div></div></footer>
  </body></html>;
}
