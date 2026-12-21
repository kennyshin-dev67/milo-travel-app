"use client";

import { FormEvent, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createExperience } from "@/app/actions/experiences";

export function ExperienceCreateForm({ verified }: { verified: boolean }) {
  const [pending, startTransition] = useTransition(); const [error, setError] = useState(""); const router = useRouter();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError("");
    const formData = new FormData(event.currentTarget);
    const startLocal = String(formData.get("startLocal") ?? ""); const endLocal = String(formData.get("endLocal") ?? "");
    const start = new Date(startLocal); const end = new Date(endLocal);
    if (!startLocal || !endLocal || Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) { setError("Add a valid start and end time."); return; }
    formData.set("startDate", start.toISOString()); formData.set("endDate", end.toISOString());
    formData.set("timeZone", Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC");
    startTransition(async () => {
      const result = await createExperience(formData);
      if (result.error) { setError(result.error); return; }
      if (result.id) router.push(`/experiences/${result.id}`);
      router.refresh();
    });
  }
  return <form onSubmit={submit}>
    {!verified && <div className="notice" style={{marginBottom:18}}>You can save a draft now. Identity verification is required to publish and accept applications.</div>}
    {error && <div className="form-error" role="alert">{error}</div>}
    <div className="form-grid">
      <div className="field"><label htmlFor="type">What are you planning?</label><select id="type" name="type" defaultValue="TRIP"><option value="TRIP">Full trip</option><option value="ACTIVITY">Activity or meetup</option></select></div>
      <div className="field"><label htmlFor="title">Give it a name</label><input id="title" name="title" required minLength={3} maxLength={100} placeholder="A few days in Kyoto" /></div>
    </div>
    <div className="field"><label htmlFor="destination">Where are you going?</label><input id="destination" name="destination" required minLength={2} maxLength={120} placeholder="Kyoto, Japan" /></div>
    <div className="field"><label htmlFor="description">What should people know?</label><textarea id="description" name="description" required minLength={10} maxLength={5000} placeholder="The kind of trip you have in mind, your pace, and what you hope to see." /></div>
    <div className="form-grid">
      <div className="field"><label htmlFor="startLocal">Starts in your local time</label><input id="startLocal" name="startLocal" type="datetime-local" required /></div>
      <div className="field"><label htmlFor="endLocal">Ends in your local time</label><input id="endLocal" name="endLocal" type="datetime-local" required /></div>
    </div>
    <div className="form-grid three">
      <div className="field"><label htmlFor="minParticipants">Minimum people</label><input id="minParticipants" name="minParticipants" type="number" min={2} max={50} defaultValue={2} required /></div>
      <div className="field"><label htmlFor="maxParticipants">Maximum people</label><input id="maxParticipants" name="maxParticipants" type="number" min={2} max={50} defaultValue={4} required /></div>
      <div className="field"><label htmlFor="currency">Currency</label><select id="currency" name="currency" defaultValue="USD"><option>USD</option><option>CAD</option><option>EUR</option><option>GBP</option><option>JPY</option><option>AUD</option></select></div>
    </div>
    <div className="field"><label htmlFor="estimatedSharedCost">Estimated total eligible shared cost <span style={{fontWeight:400}}>(optional, in the selected currency)</span></label><input id="estimatedSharedCost" name="estimatedSharedCost" type="number" min="0" max="1000000" step="0.01" defaultValue="0" /></div>
    <button className="button" type="submit" disabled={pending}>{pending ? "Saving your plan…" : verified ? "Publish this experience ↗" : "Save draft ↗"}</button>
  </form>;
}
