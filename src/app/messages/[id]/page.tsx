import Link from "next/link";
import { notFound } from "next/navigation";
import { requireCurrentUser } from "@/lib/server-auth";
import { prisma } from "@/lib/prisma";
import { MessageForm } from "@/components/message-form";

export default async function ConversationPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireCurrentUser(); const { id } = await params;
  const conversation = await prisma.conversation.findUnique({ where: { id }, include: { participants: { include: { user: { select: { id: true, profile: { select: { displayName: true } } } } } }, experience: { select: { id: true, title: true } } } });
  if (!conversation || !conversation.participants.some((participant) => participant.userId === user.id)) notFound();
  if (conversation.type === "DIRECT") {
    const other = conversation.participants.find((participant) => participant.userId !== user.id)?.user;
    if (!other) notFound();
    const [connection, block] = await Promise.all([
      prisma.connection.findFirst({ where: { OR: [{ senderId: user.id, receiverId: other.id }, { senderId: other.id, receiverId: user.id }], status: "ACCEPTED" } }),
      prisma.block.findFirst({ where: { OR: [{ blockerId: user.id, blockedId: other.id }, { blockerId: other.id, blockedId: user.id }] } }),
    ]);
    if (!connection || block) notFound();
  } else if (conversation.experienceId) {
    const member = await prisma.experienceMember.findUnique({ where: { experienceId_userId: { experienceId: conversation.experienceId, userId: user.id } }, select: { status: true } });
    if (member?.status !== "CONFIRMED") notFound();
  }
  const messages = await prisma.message.findMany({ where: { conversationId: id }, include: { sender: { select: { id: true, profile: { select: { displayName: true } } } } }, orderBy: { createdAt: "asc" }, take: 300 });
  const title = conversation.type === "GROUP" ? conversation.experience?.title ?? "Group conversation" : conversation.participants.find((participant) => participant.userId !== user.id)?.user.profile?.displayName ?? "Traveler";
  return <main className="shell dashboard"><Link className="back-link" href="/messages">← Your messages</Link><section className="chat-panel"><header className="chat-header"><div><div className="eyebrow"><span className="dot" /> {conversation.type === "GROUP" ? "Experience group" : "Private connection"}</div><h1>{title}</h1></div>{conversation.experience && <Link className="button secondary tiny" href={`/experiences/${conversation.experience.id}`}>View plan</Link>}</header><div className="message-list">{messages.length ? messages.map((message) => <article className={`message-bubble ${message.senderId === user.id ? "mine" : ""}`} key={message.id}><strong>{message.senderId === user.id ? "You" : message.sender.profile?.displayName ?? "Traveler"}</strong><p>{message.content}</p><time>{new Intl.DateTimeFormat("en", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(message.createdAt)}</time></article>) : <div className="empty-inline">A simple hello is a good place to start.</div>}</div><MessageForm conversationId={id} /></section></main>;
}
