"use client";

import { FormEvent, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { applyToExperience, cancelExperience, confirmExperience, reviewApplication } from "@/app/actions/experiences";

export function ApplyButton({ experienceId }: { experienceId: string }) {
  const [open, setOpen] = useState(false); const [pending, startTransition] = useTransition(); const [message, setMessage] = useState(""); const [error, setError] = useState(""); const router = useRouter();
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const note = new FormData(event.currentTarget).get("message")?.toString() ?? ""; setError(""); startTransition(async () => { const result = await applyToExperience(experienceId, note); if (result.error) { setError(result.error); return; } setMessage(result.success ?? "Application sent."); setOpen(false); router.refresh(); }); }
  if (!open) return <div><button className="button" type="button" onClick={() => setOpen(true)}>Ask to join ↗</button>{error && <div className="form-error" role="alert">{error}</div>}{message && <div className="notice" role="status">{message}</div>}</div>;
  return <form onSubmit={submit}><div className="field"><label htmlFor="message">A note for the organizer <span style={{fontWeight:400}}>(optional)</span></label><textarea id="message" name="message" maxLength={1000} placeholder="What caught your interest?" /></div>{error && <div className="form-error" role="alert">{error}</div>}<div className="button-row"><button className="button" disabled={pending}>{pending ? "Sending…" : "Send application"}</button><button className="button secondary" type="button" onClick={() => setOpen(false)}>Cancel</button></div></form>;
}

export function ReviewApplicationButton({ applicationId, approve }: { applicationId: string; approve: boolean }) {
  const [pending, startTransition] = useTransition(); const [message, setMessage] = useState(""); const router = useRouter();
  return <div><button className={`button ${approve ? "" : "secondary"}`} type="button" disabled={pending} onClick={() => startTransition(async () => { const result = await reviewApplication(applicationId, approve); setMessage(result.error ?? result.success ?? "Updated."); router.refresh(); })}>{pending ? "Updating…" : approve ? "Approve" : "Decline"}</button>{message && <span className="action-feedback" role="status">{message}</span>}</div>;
}

export function ConfirmPlaceButton({ experienceId }: { experienceId: string }) {
  const [pending, startTransition] = useTransition(); const [error, setError] = useState(""); const router = useRouter();
  return <div><button className="button" type="button" disabled={pending} onClick={() => startTransition(async () => { const result = await confirmExperience(experienceId); if (result.error) { setError(result.error); return; } router.refresh(); })}>{pending ? "Confirming…" : "Confirm my place ↗"}</button>{error && <div className="form-error" role="alert">{error}</div>}<p className="form-note">Your application is not a commitment until you confirm.</p></div>;
}

export function CancelExperienceButton({ experienceId }: { experienceId: string }) {
  const [pending, startTransition] = useTransition(); const [message, setMessage] = useState(""); const router = useRouter();
  return <div><button className="button secondary" type="button" disabled={pending} onClick={() => { if (!window.confirm("Cancel this experience? Participants will no longer be able to join.")) return; startTransition(async () => { const result = await cancelExperience(experienceId); setMessage(result.error ?? result.success ?? "Updated."); router.refresh(); }); }}>{pending ? "Canceling…" : "Cancel experience"}</button>{message && <span className="action-feedback" role="status">{message}</span>}</div>;
}
