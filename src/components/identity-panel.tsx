"use client";

import { useState } from "react";

export function IdentityPanel({ status }: { status: string }) {
  const [message, setMessage] = useState(""); const [busy, setBusy] = useState(false);
  async function start() {
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/identity/session", { method: "POST" });
      const data = await response.json();
      if (!response.ok) { setMessage(data.error ?? "Verification is currently unavailable."); return; }
      if (data.testMode) { setMessage("TEST MODE ONLY — no identity check was performed. This test status is not a real verification."); window.location.reload(); return; }
      window.location.assign(data.url);
    } catch { setMessage("We couldn’t reach the verification provider. Please try again later."); }
    finally { setBusy(false); }
  }
  return <div className="panel">
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12}}><h2>Identity verification</h2><span className={`pill ${status === "VERIFIED" ? "good" : ""}`}>{status.replaceAll("_", " ")}</span></div>
    <p>Verification is required before you can send connection requests, apply to private experiences, or confirm travel commitments.</p>
    <div className="notice">Verification checks identity. It is not a guarantee of someone’s character or safety. This provider integration is not configured.</div>
    <button type="button" onClick={start} disabled={busy || status === "TEST_VERIFIED" || status === "VERIFIED"} className="button secondary" style={{marginTop:15}}>{busy ? "Checking availability…" : status === "TEST_VERIFIED" ? "Test profile enabled" : status === "VERIFIED" ? "Identity verified" : "Start identity check"}</button>
    {message && <p role="status" style={{marginBottom:0,color:"#9b4a36"}}>{message}</p>}
  </div>;
}
