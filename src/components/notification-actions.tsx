"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { markAllNotificationsRead, markNotificationRead } from "@/app/actions/notifications";

export function MarkReadButton({ notificationId }: { notificationId: string }) {
  const [pending, startTransition] = useTransition(); const router = useRouter();
  return <button className="text-link notification-read" type="button" disabled={pending} onClick={() => startTransition(async () => { await markNotificationRead(notificationId); router.refresh(); })}>{pending ? "Saving…" : "Mark read"}</button>;
}

export function MarkAllReadButton() {
  const [pending, startTransition] = useTransition(); const router = useRouter();
  return <button className="button secondary" type="button" disabled={pending} onClick={() => startTransition(async () => { await markAllNotificationsRead(); router.refresh(); })}>{pending ? "Updating…" : "Mark all read"}</button>;
}
