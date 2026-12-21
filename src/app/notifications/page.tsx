import Link from "next/link";
import { requireCurrentUser } from "@/lib/server-auth";
import { prisma } from "@/lib/prisma";
import { MarkAllReadButton, MarkReadButton } from "@/components/notification-actions";

function hrefFor(type: string) {
  if (type.startsWith("CONNECTION")) return "/connections";
  if (type === "NEW_MESSAGE") return "/messages";
  if (type.startsWith("APPLICATION") || type === "MEMBER_CONFIRMED" || type === "EXPERIENCE_CANCELED") return "/experiences";
  return "/dashboard";
}

export default async function NotificationsPage() {
  const user = await requireCurrentUser();
  const notifications = await prisma.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 100 });
  const unread = notifications.filter((item) => !item.readAt).length;
  return <main className="shell dashboard"><div className="eyebrow"><span className="dot" /> Stay in the loop</div><div className="page-heading"><div><h1>Your updates.</h1><p>Connection requests, application changes, and new messages show here.</p></div>{unread > 0 && <MarkAllReadButton />}</div>
    {notifications.length ? <div className="notification-list">{notifications.map((item) => <article className={`notification-card ${item.readAt ? "read" : "unread"}`} key={item.id}><span className="notification-icon">{item.type.startsWith("CONNECTION") ? "↗" : item.type === "NEW_MESSAGE" ? "✉" : "✳"}</span><div className="notification-copy"><p>{item.content}</p><time>{new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(item.createdAt)}</time></div><Link className="text-link" href={hrefFor(item.type)}>Open ↗</Link>{!item.readAt && <MarkReadButton notificationId={item.id} />}</article>)}</div> : <div className="empty-state"><div className="empty-icon">✳</div><h2>You’re all caught up.</h2><p>When someone reaches out or a plan changes, you’ll find it here.</p><Link className="button secondary" href="/experiences">Explore experiences</Link></div>}
  </main>;
}
