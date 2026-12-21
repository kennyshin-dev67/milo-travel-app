"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canUseProtectedMatching } from "@/lib/access";
import { parseNonnegativeMoneyToMinor } from "@/lib/expenses";

const date = z.iso.datetime({ offset: true });
const createSchema = z.object({
  type: z.enum(["TRIP", "ACTIVITY"]),
  title: z.string().trim().min(3).max(100),
  destination: z.string().trim().min(2).max(120),
  description: z.string().trim().min(10).max(5000),
  startDate: date,
  endDate: date,
  timeZone: z.string().min(1).max(80),
  minParticipants: z.coerce.number().int().min(2).max(50),
  maxParticipants: z.coerce.number().int().min(2).max(50),
  estimatedSharedCost: z.string().max(20).transform((value) => value || "0"),
  currency: z.string().length(3).transform((value) => value.toUpperCase()),
});

export async function createExperience(formData: FormData) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { error: "Sign in to create an experience." };
  const parsed = createSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: "Review the required fields. Dates, group size, or cost are invalid." };
  const data = parsed.data;
  const estimatedCostMinor = parseNonnegativeMoneyToMinor(data.estimatedSharedCost, data.currency);
  if (estimatedCostMinor === null || estimatedCostMinor > 100000000) return { error: "Enter a valid estimated total cost for the selected currency." };
  if (data.endDate <= data.startDate) return { error: "The end date must be after the start date." };
  if (data.minParticipants > data.maxParticipants) return { error: "Minimum group size cannot exceed maximum group size." };
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { id: true, suspendedAt: true, deletedAt: true, verification: { select: { status: true } } } });
  if (!user || user.suspendedAt || user.deletedAt) return { error: "This account cannot create an experience right now." };
  const canPublish = canUseProtectedMatching(user.verification?.status);
  const experience = await prisma.experience.create({
    data: {
      organizerId: user.id,
      type: data.type,
      title: data.title,
      destination: data.destination,
      description: data.description,
      startDate: new Date(data.startDate),
      endDate: new Date(data.endDate),
      timeZone: data.timeZone,
      minParticipants: data.minParticipants,
      maxParticipants: data.maxParticipants,
      estimatedSharedCost: estimatedCostMinor,
      currency: data.currency,
      receiptThreshold: parseNonnegativeMoneyToMinor("25", data.currency) ?? 2500,
      status: canPublish ? "PUBLISHED" : "DRAFT",
      ...(canPublish ? {
        members: { create: { userId: user.id, status: "CONFIRMED", confirmedAt: new Date() } },
        conversations: { create: { type: "GROUP", participants: { create: { userId: user.id } } } },
      } : {}),
    },
    select: { id: true, status: true },
  });
  revalidatePath("/experiences"); revalidatePath("/dashboard");
  return { success: experience.status === "PUBLISHED" ? "Your experience is published." : "Draft saved. Complete identity verification to publish it." , id: experience.id };
}

export async function applyToExperience(experienceId: string, message: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { error: "Sign in to apply." };
  const safeMessage = z.string().trim().max(1000).safeParse(message);
  if (!safeMessage.success) return { error: "Keep your note under 1,000 characters." };
  const applicant = await prisma.user.findUnique({ where: { id: session.user.id }, select: { id: true, verification: { select: { status: true } } } });
  if (!applicant || !canUseProtectedMatching(applicant.verification?.status)) return { error: "Complete identity verification before applying to an experience." };
  const experience = await prisma.experience.findUnique({ where: { id: experienceId }, select: { id: true, organizerId: true, status: true, organizer: { select: { blocksReceived: { where: { blockerId: applicant.id }, select: { blockerId: true } }, blocksMade: { where: { blockedId: applicant.id }, select: { blockerId: true } } } } } });
  if (!experience || experience.status !== "PUBLISHED") return { error: "This experience is no longer accepting applications." };
  if (experience.organizerId === applicant.id) return { error: "You already organize this experience." };
  if (experience.organizer.blocksReceived.length || experience.organizer.blocksMade.length) return { error: "This application cannot be sent." };
  try {
    await prisma.experienceApplication.create({ data: { experienceId, applicantId: applicant.id, message: safeMessage.data || null } });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") return { error: "You already applied to this experience." };
    throw error;
  }
  await prisma.notification.create({ data: { userId: experience.organizerId, type: "EXPERIENCE_APPLICATION", content: "Someone applied to join your experience." } });
  revalidatePath(`/experiences/${experienceId}`); revalidatePath("/dashboard");
  return { success: "Application sent. The organizer will review it." };
}

export async function reviewApplication(applicationId: string, approve: boolean) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { error: "Sign in to continue." };
  const application = await prisma.experienceApplication.findUnique({ where: { id: applicationId }, include: { experience: { select: { id: true, organizerId: true, title: true } } } });
  if (!application || application.experience.organizerId !== session.user.id || application.status !== "APPLIED") return { error: "This application is no longer available to review." };
  const currentExperience = await prisma.experience.findUnique({ where: { id: application.experienceId }, select: { status: true } });
  if (currentExperience?.status !== "PUBLISHED") return { error: "Applications are closed for this experience." };
  const status = approve ? "APPROVED" : "DECLINED";
  await prisma.$transaction(async (tx) => {
    await tx.experienceApplication.update({ where: { id: applicationId }, data: { status } });
    if (approve) await tx.experienceMember.upsert({ where: { experienceId_userId: { experienceId: application.experienceId, userId: application.applicantId } }, create: { experienceId: application.experienceId, userId: application.applicantId, status: "APPROVED" }, update: { status: "APPROVED" } });
    await tx.notification.create({ data: { userId: application.applicantId, type: approve ? "APPLICATION_APPROVED" : "APPLICATION_DECLINED", content: approve ? `Your application for ${application.experience.title} was approved. Confirm if you want to join.` : `Your application for ${application.experience.title} was declined.` } });
  });
  revalidatePath(`/experiences/${application.experienceId}`); revalidatePath("/dashboard");
  return { success: approve ? "Application approved. They must still confirm." : "Application declined." };
}

export async function confirmExperience(experienceId: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { error: "Sign in to continue." };
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { verification: { select: { status: true } } } });
  if (!canUseProtectedMatching(user?.verification?.status)) return { error: "Complete identity verification before confirming participation." };
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      await prisma.$transaction(async (tx) => {
        const experience = await tx.experience.findUnique({ where: { id: experienceId }, include: { applications: { where: { applicantId: session.user.id, status: "APPROVED" }, select: { id: true } } } });
        if (!experience || experience.status !== "PUBLISHED" || !experience.applications.length) throw new Error("APPLICATION_NOT_APPROVED");
        const member = await tx.experienceMember.findUnique({ where: { experienceId_userId: { experienceId, userId: session.user.id } } });
        if (!member || member.status !== "APPROVED") throw new Error("APPLICATION_NOT_APPROVED");
        const count = await tx.experienceMember.count({ where: { experienceId, status: "CONFIRMED" } });
        if (count >= experience.maxParticipants) throw new Error("EXPERIENCE_FULL");
        await tx.experienceMember.update({ where: { id: member.id }, data: { status: "CONFIRMED", confirmedAt: new Date() } });
        await tx.experienceApplication.update({ where: { id: experience.applications[0].id }, data: { status: "CONFIRMED" } });
        const group = await tx.conversation.findFirst({ where: { experienceId, type: "GROUP" }, select: { id: true } });
        if (group) await tx.conversationParticipant.upsert({ where: { conversationId_userId: { conversationId: group.id, userId: session.user.id } }, create: { conversationId: group.id, userId: session.user.id }, update: {} });
        const nextCount = count + 1;
        await tx.experience.update({ where: { id: experienceId }, data: { status: nextCount >= experience.maxParticipants ? "FULL" : "PUBLISHED" } });
        await tx.notification.create({ data: { userId: experience.organizerId, type: "MEMBER_CONFIRMED", content: "A participant confirmed their place." } });
      }, { isolationLevel: "Serializable" });
      revalidatePath(`/experiences/${experienceId}`); revalidatePath("/dashboard");
      return { success: "You’re confirmed. The organizer can see you in the group." };
    } catch (error) {
      if (error instanceof Error && error.message === "EXPERIENCE_FULL") return { error: "This experience has reached capacity." };
      if (error instanceof Error && error.message === "APPLICATION_NOT_APPROVED") return { error: "The organizer must approve your application before you confirm." };
      if (error && typeof error === "object" && "code" in error && error.code === "P2034" && attempt < 2) continue;
      throw error;
    }
  }
  return { error: "The group changed while you were confirming. Please try again." };
}

export async function cancelExperience(experienceId: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { error: "Sign in to continue." };
  const experience = await prisma.experience.findFirst({ where: { id: experienceId, organizerId: session.user.id, status: { in: ["DRAFT", "PUBLISHED", "FULL"] } }, select: { id: true, members: { where: { status: "CONFIRMED" }, select: { userId: true } }, applications: { where: { status: { in: ["APPLIED", "APPROVED"] } }, select: { applicantId: true } } } });
  if (!experience) return { error: "This experience can’t be canceled from this account." };
  await prisma.$transaction(async (tx) => {
    await tx.experience.update({ where: { id: experience.id }, data: { status: "CANCELED" } });
    const affected = new Set([...experience.members.map((member) => member.userId), ...experience.applications.map((application) => application.applicantId)]);
    await tx.notification.createMany({ data: [...affected].filter((userId) => userId !== session.user.id).map((userId) => ({ userId, type: "EXPERIENCE_CANCELED", content: "An experience you joined or applied to was canceled by its organizer." })) });
  });
  revalidatePath("/experiences"); revalidatePath(`/experiences/${experienceId}`);
  return { success: "Experience canceled." };
}
