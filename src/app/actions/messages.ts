"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function sendMessage(conversationId: string, formData: FormData) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { error: "Sign in to send a message." };
  const content = z.string().trim().min(1).max(5000).safeParse(formData.get("content"));
  if (!content.success) return { error: "Messages must contain 1–5,000 characters." };
  const conversation = await prisma.conversation.findUnique({ where: { id: conversationId }, include: { participants: { select: { userId: true } } } });
  if (!conversation || !conversation.participants.some((participant) => participant.userId === session.user.id)) return { error: "You don’t have access to this conversation." };
  const participantIds = conversation.participants.map((participant) => participant.userId);
  if (conversation.type === "DIRECT") {
    if (participantIds.length !== 2) return { error: "This direct conversation is invalid." };
    const otherId = participantIds.find((participantId) => participantId !== session.user.id)!;
    const [connection, block] = await Promise.all([
      prisma.connection.findFirst({ where: { OR: [{ senderId: session.user.id, receiverId: otherId }, { senderId: otherId, receiverId: session.user.id }], status: "ACCEPTED" } }),
      prisma.block.findFirst({ where: { OR: [{ blockerId: session.user.id, blockedId: otherId }, { blockerId: otherId, blockedId: session.user.id }] } }),
    ]);
    if (!connection || block) return { error: "Messaging is closed for this connection." };
  } else if (conversation.experienceId) {
    const membership = await prisma.experienceMember.findUnique({ where: { experienceId_userId: { experienceId: conversation.experienceId, userId: session.user.id } }, select: { status: true } });
    if (membership?.status !== "CONFIRMED") return { error: "Only confirmed participants can message this group." };
  }
  const recipients = participantIds.filter((id) => id !== session.user.id);
  const message = await prisma.message.create({ data: { conversationId, senderId: session.user.id, content: content.data }, select: { id: true } });
  if (recipients.length) await prisma.notification.createMany({ data: recipients.map((userId) => ({ userId, type: "NEW_MESSAGE", content: "You have a new message." })) });
  revalidatePath(`/messages/${conversationId}`); revalidatePath("/messages");
  return { success: "Message sent.", id: message.id };
}
