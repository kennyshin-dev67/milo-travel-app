import Link from "next/link";
import { requireCurrentUser } from "@/lib/server-auth";
import { prisma } from "@/lib/prisma";

export default async function MessagesPage() {
  const user = await requireCurrentUser();
  const conversations = await prisma.conversation.findMany({ where: { participants: { some: { userId: user.id } } }, include: { participants: { include: { user: { select: { id: true, profile: { select: { displayName: true } } } } } }, messages: { orderBy: { createdAt: "desc" }, take: 1, select: { content: true, createdAt: true, senderId: true } }, experience: { select: { id: true, title: true } } } });
  const visible = [];
  for (const conversation of conversations) {
    if (conversation.type === "GROUP") {
      const member = conversation.experienceId ? await prisma.experienceMember.findUnique({ where: { experienceId_userId: { experienceId: conversation.experienceId, userId: user.id } }, select: { status: true } }) : null;
      if (member?.status === "CONFIRMED") visible.push(conversation);
      continue;
    }
    const other = conversation.participants.find((participant) => participant.userId !== user.id)?.user;
    if (!other) continue;
    const [connection, block] = await Promise.all([
      prisma.connection.findFirst({ where: { OR: [{ senderId: user.id, receiverId: other.id }, { senderId: other.id, receiverId: user.id }], status: "ACCEPTED" }, select: { id: true } }),
      prisma.block.findFirst({ where: { OR: [{ blockerId: user.id, blockedId: other.id }, { blockerId: other.id, blockedId: user.id }] }, select: { blockerId: true } }),
    ]);
    if (connection && !block) visible.push(conversation);
  }
  visible.sort((a, b) => (b.messages[0]?.createdAt.getTime() ?? b.createdAt.getTime()) - (a.messages[0]?.createdAt.getTime() ?? a.createdAt.getTime()));
  return <main className="shell dashboard"><div className="eyebrow"><span className="dot" /> Conversations open by mutual choice</div><div className="page-heading"><div><h1>Your messages.</h1><p>Private conversations are only available after a connection is accepted.</p></div><Link className="button secondary" href="/connections">View connections</Link></div>
    {visible.length ? <div className="conversation-list">{visible.map((conversation) => { const other = conversation.participants.find((participant) => participant.userId !== user.id)?.user; const title = conversation.type === "GROUP" ? conversation.experience?.title ?? "Group conversation" : other?.profile?.displayName ?? "Traveler"; const last = conversation.messages[0]; return <Link className="conversation-card" href={`/messages/${conversation.id}`} key={conversation.id}><span className="profile-avatar small">{title[0]?.toUpperCase() ?? "T"}</span><div className="conversation-summary"><strong>{title}</strong><small>{last ? `${last.senderId === user.id ? "You: " : ""}${last.content}` : "Say hello when you’re ready."}</small></div>{last && <time>{new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(last.createdAt)}</time>}<span className="text-link">Open ↗</span></Link>; })}</div> : <div className="empty-state"><div className="empty-icon">↗</div><h2>Your first conversation starts with a mutual yes.</h2><p>Accept a connection request to open private messaging, or confirm your place in an experience to join its group conversation.</p><Link className="button" href="/travelers">Find travelers ↗</Link></div>}
  </main>;
}
