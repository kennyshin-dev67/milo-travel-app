import Link from "next/link";
import { SignupForm } from "@/components/auth-forms";

export default function SignupPage() {
  return <main className="shell"><div className="auth-wrap"><section className="auth-card"><div className="eyebrow"><span className="dot" /> Your next chapter</div><h1>Let’s get you out there.</h1><p>Create your space, share a little about how you travel, and start with the places you have in mind.</p><SignupForm /></section></div><footer className="footer"><Link href="/">← Back to the beginning</Link><span>For travelers 18 and up</span></footer></main>;
}
