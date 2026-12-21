"use client";

import { FormEvent, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { sendMessage } from "@/app/actions/messages";

export function MessageForm({ conversationId }: { conversationId: string }) {
  const [pending, startTransition] = useTransition(); const [error, setError] = useState(""); const router = useRouter();
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const formElement = event.currentTarget; const form = new FormData(formElement); setError(""); startTransition(async () => { const result = await sendMessage(conversationId, form); if (result.error) { setError(result.error); return; } formElement.reset(); router.refresh(); }); }
  return <form className="message-compose" onSubmit={submit}><label className="sr-only" htmlFor="content">Write a message</label><textarea id="content" name="content" maxLength={5000} required placeholder="Say hello…" />{error && <span className="form-error" role="alert">{error}</span>}<button className="button" disabled={pending}>{pending ? "Sending…" : "Send message ↗"}</button></form>;
}
