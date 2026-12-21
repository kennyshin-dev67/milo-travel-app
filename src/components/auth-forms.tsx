"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export function SignupForm() {
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false); const router = useRouter();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setBusy(true);
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/register", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: form.get("email"), password: form.get("password"), displayName: form.get("displayName"), birthDate: form.get("birthDate"), confirmedAdult: form.get("confirmedAdult") === "on" }) });
    const result = await response.json();
    if (!response.ok) { setError(result.error || "We couldn’t create your account. Please try again."); setBusy(false); return; }
    const auth = await signIn("credentials", { email: String(form.get("email")), password: String(form.get("password")), redirect: false });
    setBusy(false);
    if (auth?.error) { router.push("/login?created=1"); return; }
    router.push("/discover"); router.refresh();
  }
  return <form onSubmit={submit}>
    {error && <div className="form-error" role="alert">{error}</div>}
    <div className="field"><label htmlFor="displayName">What should we call you?</label><input id="displayName" name="displayName" autoComplete="name" minLength={2} maxLength={60} required placeholder="Your first name or nickname" /></div>
    <div className="field"><label htmlFor="email">Email address</label><input id="email" name="email" type="email" autoComplete="email" maxLength={254} required placeholder="you@example.com" /></div>
    <div className="field"><label htmlFor="birthDate">Date of birth</label><input id="birthDate" name="birthDate" type="date" autoComplete="bday" required /></div>
    <div className="field"><label htmlFor="password">Create a password</label><input id="password" name="password" type="password" autoComplete="new-password" minLength={10} maxLength={200} required placeholder="At least 10 characters" /></div>
    <div style={{display:"flex",gap:9,alignItems:"flex-start",fontSize:11,lineHeight:1.55,color:"#71807a",marginTop:12}}><input id="confirmedAdult" name="confirmedAdult" type="checkbox" required style={{marginTop:2}} /><label htmlFor="confirmedAdult">I confirm that I am 18 years of age or older.</label></div>
    <button className="button" type="submit" disabled={busy}>{busy ? "Setting up your space…" : "Create my account ↗"}</button>
    <div className="form-note">Identity verification is required before matching. Email delivery and identity checks are unavailable until providers are configured. This MVP is not ready for public launch; approved legal and privacy documents are still required.</div>
    <div className="auth-switch">Already have an account? <Link href="/login">Log in</Link></div>
  </form>;
}

export function LoginForm({ created, callbackUrl = "/discover" }: { created?: boolean; callbackUrl?: string }) {
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false); const router = useRouter();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setBusy(true); const form = new FormData(event.currentTarget);
    const result = await signIn("credentials", { email: String(form.get("email")), password: String(form.get("password")), redirect: false });
    setBusy(false); if (result?.error) { setError("That email and password combination didn’t match."); return; }
    router.push(callbackUrl.startsWith("/") && !callbackUrl.startsWith("//") && !callbackUrl.includes("\\") ? callbackUrl : "/discover"); router.refresh();
  }
  return <form onSubmit={submit}>
    {created && <div className="notice" role="status" style={{marginBottom:15}}>Your account is ready. Email verification delivery is not configured yet.</div>}
    {error && <div className="form-error" role="alert">{error}</div>}
    <div className="field"><label htmlFor="email">Email address</label><input id="email" name="email" type="email" autoComplete="email" required /></div>
    <div className="field"><label htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete="current-password" required /></div>
    <button className="button" type="submit" disabled={busy}>{busy ? "Signing in…" : "Log in ↗"}</button>
    <div className="form-note">Password reset is unavailable until an email delivery provider is configured.</div>
    <div className="auth-switch">New around here? <Link href="/signup">Create an account</Link></div>
  </form>;
}
