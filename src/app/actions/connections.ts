"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canUseProtectedMatching } from "@/lib/access";

function directKey(a: string, b: string) { return [a, b].sort().join(":"); }

export async function sendConnectionRequest(receiverId: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { error: "Sign in to continue." };
  const senderId = session.user.id;
  if (senderId === receiverId) return { error: "You can’t connect with your own profile." };
  const [sender, receiver, block] = await Promise.all([
    prisma.user.findUnique({ where: { id: senderId }, select: { verification: { select: { status: true } }, suspendedAt: true } }),
    prisma.user.findUnique({ where: { id: receiverId }, select: { verification: { select: { status: true } }, profile: { select: { isDiscoverable: true } }, suspendedAt: true, deletedAt: true } }),
    prisma.block.findFirst({ where: { OR: [{ blockerId: senderId, blockedId: receiverId }, { blockerId: receiverId, blockedId: senderId }] }, select: { blockerId: true } }),
  ]);
  if (!sender || sender.suspendedAt || !canUseProtectedMatching(sender.verification?.status)) return { error: "Complete identity verification before sending connection requests." };
  if (!receiver || receiver.suspendedAt || receiver.deletedAt || !receiver.profile?.isDiscoverable || !canUseProtectedMatching(receiver.verification?.status) || block) return { error: "This traveler isn’t available for connection requests." };
  const inverse = await prisma.connection.findUnique({ where: { senderId_receiverId: { senderId: receiverId, receiverId: senderId } } });
  if (inverse?.status === "PENDING") {
    await prisma.$transaction(async (tx) => {
      await tx.connection.update({ where: { id: inverse.id }, data: { status: "ACCEPTED" } });
      const key = directKey(senderId, receiverId);
      await tx.conversation.upsert({ where: { directKey: key }, create: { type: "DIRECT", directKey: key, participants: { create: [{ userId: senderId }, { userId: receiverId }] } }, update: {} });
      await tx.notification.create({ data: { userId: receiverId, type: "CONNECTION_ACCEPTED", content: "A mutual connection is ready. You can start a conversation." } });
    });
    revalidatePath("/connections"); revalidatePath("/messages");
    return { success: "You both wanted to connect. You’re connected now." };
  }
  const existing = await prisma.connection.findUnique({ where: { senderId_receiverId: { senderId, receiverId } } });
  if (existing?.status === "ACCEPTED") return { success: "You’re already connected." };
  if (existing?.status === "PENDING") return { success: "Request already sent." };
  if (existing) await prisma.connection.update({ where: { id: existing.id }, data: { status: "PENDING" } });
  else await prisma.connection.create({ data: { senderId, receiverId, status: "PENDING" } });
  await prisma.notification.create({ data: { userId: receiverId, type: "CONNECTION_REQUEST", content: "Someone would like to connect with you." } });
  revalidatePath("/connections");
  return { success: "Connection request sent." };
}

export async function respondToConnection(connectionId: string, accept: boolean) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { error: "Sign in to continue." };
  const row = await prisma.connection.findUnique({ where: { id: connectionId } });
  if (!row || row.receiverId !== session.user.id || row.status !== "PENDING") return { error: "This request is no longer available." };
  const block = await prisma.block.findFirst({ where: { OR: [{ blockerId: row.senderId, blockedId: row.receiverId }, { blockerId: row.receiverId, blockedId: row.senderId }] } });
  if (block) return { error: "This request can’t be accepted." };
  if (!accept) {
    await prisma.connection.update({ where: { id: connectionId }, data: { status: "DECLINED" } });
    revalidatePath("/connections");
    return { success: "Request declined." };
  }
  const [sender, receiver] = await Promise.all([
    prisma.user.findUnique({ where: { id: row.senderId }, select: { verification: { select: { status: true } } } }),
    prisma.user.findUnique({ where: { id: row.receiverId }, select: { verification: { select: { status: true } } } }),
  ]);
  if (!canUseProtectedMatching(sender?.verification?.status) || !canUseProtectedMatching(receiver?.verification?.status)) return { error: "Both travelers need to complete identity verification before connecting." };
  await prisma.$transaction(async (tx) => {
    await tx.connection.update({ where: { id: connectionId }, data: { status: "ACCEPTED" } });
    const key = directKey(row.senderId, row.receiverId);
    await tx.conversation.upsert({ where: { directKey: key }, create: { type: "DIRECT", directKey: key, participants: { create: [{ userId: row.senderId }, { userId: row.receiverId }] } }, update: {} });
    await tx.notification.create({ data: { userId: row.senderId, type: "CONNECTION_ACCEPTED", content: "Your connection request was accepted. You can start a conversation." } });
  });
  revalidatePath("/connections"); revalidatePath("/messages");
  return { success: "Connected. You can message each other now." };
}

export async function blockTraveler(blockedId: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { error: "Sign in to continue." };
  if (blockedId === session.user.id) return { error: "You can’t block your own account." };
  await prisma.$transaction(async (tx) => {
    await tx.block.upsert({ where: { blockerId_blockedId: { blockerId: session.user.id, blockedId } }, create: { blockerId: session.user.id, blockedId }, update: {} });
    await tx.connection.updateMany({ where: { OR: [{ senderId: session.user.id, receiverId: blockedId }, { senderId: blockedId, receiverId: session.user.id }] }, data: { status: "CANCELED" } });
  });
  revalidatePath("/travelers"); revalidatePath(`/travelers/${blockedId}`); revalidatePath("/connections"); revalidatePath("/messages");
  return { success: "Traveler blocked. Connection requests are closed." };
}
