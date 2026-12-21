import Link from "next/link";
import { LoginForm } from "@/components/auth-forms";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ created?: string; callbackUrl?: string }> }) {
  const params = await searchParams;
  return <main className="shell"><div className="auth-wrap"><section className="auth-card"><div className="eyebrow"><span className="dot" /> Welcome back</div><h1>Pick up where you left off.</h1><p>Your next good story is still out there.</p><LoginForm created={params.created === "1"} callbackUrl={params.callbackUrl} /></section></div><footer className="footer"><Link href="/">← Back to the beginning</Link><span>Travel thoughtfully</span></footer></main>;
}
