"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { blockTraveler, respondToConnection, sendConnectionRequest } from "@/app/actions/connections";

export function ConnectionRequestButton({ receiverId, state, connectionId }: { receiverId: string; state: "NONE" | "OUTGOING" | "INCOMING" | "CONNECTED"; connectionId?: string }) {
  const [pending, startTransition] = useTransition(); const [message, setMessage] = useState(""); const router = useRouter();
  if (state === "CONNECTED") return <Link className="button" href="/messages">Message your connection ↗</Link>;
  if (state === "OUTGOING") return <button className="button secondary" disabled>Request sent · awaiting reply</button>;
  if (state === "INCOMING" && connectionId) return <Link className="button" href="/connections">Respond to their request ↗</Link>;
  return <div><button className="button" disabled={pending} onClick={() => startTransition(async () => { const result = await sendConnectionRequest(receiverId); setMessage(result.error ?? result.success ?? "Request sent."); router.refresh(); })}>{pending ? "Sending…" : "Send connection request ↗"}</button>{message && <p className="form-note" role="status">{message}</p>}</div>;
}

export function RespondConnectionButton({ connectionId, accept }: { connectionId: string; accept: boolean }) {
  const [pending, startTransition] = useTransition(); const [message, setMessage] = useState(""); const router = useRouter();
  return <div><button className={`button ${accept ? "" : "secondary"}`} disabled={pending} onClick={() => startTransition(async () => { const result = await respondToConnection(connectionId, accept); setMessage(result.error ?? result.success ?? "Updated."); router.refresh(); })}>{pending ? "Updating…" : accept ? "Accept connection" : "Decline"}</button>{message && <p className="form-note" role="status">{message}</p>}</div>;
}

export function BlockTravelerButton({ userId }: { userId: string }) {
  const [pending, startTransition] = useTransition(); const [message, setMessage] = useState(""); const router = useRouter();
  return <div><button className="button text-danger" disabled={pending} onClick={() => { if (!window.confirm("Block this traveler? They won’t be able to send you connection requests.")) return; startTransition(async () => { const result = await blockTraveler(userId); setMessage(result.error ?? result.success ?? "Blocked."); router.push("/travelers"); }); }}>{pending ? "Blocking…" : "Block traveler"}</button>{message && <p className="form-note" role="status">{message}</p>}</div>;
}
