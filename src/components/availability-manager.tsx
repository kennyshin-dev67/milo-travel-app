"use client";

import { FormEvent, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { addAvailability, removeAvailability } from "@/app/actions/profile";

type Availability = { id: string; destination: string; startDate: Date; endDate: Date };

export function AvailabilityManager({ entries }: { entries: Availability[] }) {
  const [pending, startTransition] = useTransition(); const [message, setMessage] = useState(""); const [error, setError] = useState(""); const router = useRouter();
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const formElement = event.currentTarget; const form = new FormData(formElement); setMessage(""); setError(""); startTransition(async () => { const result = await addAvailability(form); if (result.error) { setError(result.error); return; } setMessage(result.success ?? "Saved."); formElement.reset(); router.refresh(); }); }
  return <section className="panel availability-panel"><div className="panel-title-row"><div><h2>Upcoming travel dates</h2><p>Share destination and dates so compatibility can use real overlaps. Exact plans stay visible to verified travelers only.</p></div><span className="pill">{entries.length} / 12</span></div>
    {entries.map((entry) => <div className="availability-entry" key={entry.id}><div><strong>{entry.destination}</strong><small>{new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(entry.startDate)} – {new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(entry.endDate)}</small></div><button className="button tiny secondary" type="button" disabled={pending} onClick={() => startTransition(async () => { const result = await removeAvailability(entry.id); setError(result.error ?? ""); setMessage(result.success ?? ""); router.refresh(); })}>Remove</button></div>)}
    {entries.length === 0 && <p className="empty-inline">Add a future trip to find date overlaps with other travelers.</p>}
    <form className="availability-form" onSubmit={submit}><div className="field"><label htmlFor="availabilityDestination">Destination</label><input id="availabilityDestination" name="destination" required maxLength={120} placeholder="Lisbon, Portugal" /></div><div className="availability-dates"><div className="field"><label htmlFor="availabilityStart">Start date</label><input id="availabilityStart" name="startDate" type="date" required /></div><div className="field"><label htmlFor="availabilityEnd">End date</label><input id="availabilityEnd" name="endDate" type="date" required /></div></div>{error && <div className="form-error" role="alert">{error}</div>}{message && <div className="notice" role="status">{message}</div>}<button className="button secondary" type="submit" disabled={pending || entries.length >= 12}>{pending ? "Saving…" : "Add travel dates"}</button></form>
  </section>;
}
