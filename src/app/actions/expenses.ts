"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { minorToMajor, parseMoneyToMinor, parseNonnegativeMoneyToMinor, splitByAmounts, splitByPercent, splitEqually } from "@/lib/expenses";

const allowedCategories = ["Accommodation", "Transport", "Food", "Activity", "Supplies", "Other"] as const;

export async function createExpense(experienceId: string, formData: FormData) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { error: "Sign in to continue." };
  const parsed = z.object({ description: z.string().trim().min(3).max(1000), amount: z.string().max(20), category: z.enum(allowedCategories), mode: z.enum(["EQUAL", "AMOUNT", "PERCENT"]) }).safeParse({ description: formData.get("description"), amount: formData.get("amount"), category: formData.get("category"), mode: formData.get("splitMode") });
  if (!parsed.success) return { error: "Check the expense details and split type." };
  const experience = await prisma.experience.findUnique({ where: { id: experienceId }, select: { id: true, title: true, currency: true, receiptThreshold: true, status: true } });
  if (!experience || ["CANCELED", "DRAFT"].includes(experience.status)) return { error: "Expenses are unavailable for this experience." };
  const amountMinor = parseMoneyToMinor(parsed.data.amount, experience.currency);
  if (amountMinor === null) return { error: "Enter an amount greater than $0 with at most two decimal places." };
  const selectedIds = formData.getAll("participantIds").map(String);
  if (!selectedIds.length || new Set(selectedIds).size !== selectedIds.length) return { error: "Choose at least one participant and remove duplicate selections." };
  const members = await prisma.experienceMember.findMany({ where: { experienceId, status: "CONFIRMED" }, select: { userId: true } });
  const confirmedIds = new Set(members.map((member) => member.userId));
  if (!confirmedIds.has(session.user.id)) return { error: "Only confirmed group members can submit shared expenses." };
  if (selectedIds.some((userId) => !confirmedIds.has(userId))) return { error: "Only confirmed participants can be included in a split." };
  if (amountMinor >= experience.receiptThreshold) return { error: `This amount requires a receipt. Secure receipt uploads are not configured yet. The current threshold is ${new Intl.NumberFormat("en", { style: "currency", currency: experience.currency }).format(minorToMajor(experience.receiptThreshold, experience.currency))}.` };

  let splits;
  if (parsed.data.mode === "EQUAL") splits = splitEqually(amountMinor, selectedIds);
  else {
    const values = formData.getAll("splitValues").map(String);
    const custom = selectedIds.map((userId, index) => ({ userId, value: values[index] ?? "" }));
    if (custom.length !== selectedIds.length || custom.some((item) => !selectedIds.includes(item.userId))) return { error: "Custom splits need one value for every selected participant." };
    if (parsed.data.mode === "AMOUNT") {
      const values = custom.map((item) => ({ userId: item.userId, amountMinor: parseNonnegativeMoneyToMinor(item.value, experience.currency) }));
      if (values.some((item) => item.amountMinor === null)) return { error: "Enter valid amounts with at most two decimal places." };
      splits = splitByAmounts(amountMinor, values as { userId: string; amountMinor: number }[]);
    } else {
      const values = custom.map((item) => ({ userId: item.userId, basisPoints: /^\d{1,3}(\.\d{1,2})?$/.test(item.value) ? Math.round(Number(item.value) * 100) : -1 }));
      splits = splitByPercent(amountMinor, values);
    }
  }
  if (!splits) return { error: parsed.data.mode === "PERCENT" ? "Percentages must add up to exactly 100%." : "Split amounts must add up exactly to the expense total." };
  await prisma.$transaction(async (tx) => {
    await tx.expense.create({ data: { experienceId, submittedById: session.user.id, description: parsed.data.description, amountMinor, currency: experience.currency, category: parsed.data.category, status: "SUBMITTED", splits: { create: splits!.map((split) => ({ userId: split.userId, owedAmountMinor: split.amountMinor })) } } });
    const recipients = [...new Set([...selectedIds, ...members.map((member) => member.userId)])].filter((userId) => userId !== session.user.id);
    if (recipients.length) await tx.notification.createMany({ data: recipients.map((userId) => ({ userId, type: "SHARED_EXPENSE", content: `A shared expense was added to ${experience.title}.` })) });
  });
  revalidatePath(`/experiences/${experienceId}/expenses`); revalidatePath(`/experiences/${experienceId}`);
  return { success: "Expense recorded and split." };
}

export async function disputeExpense(expenseId: string, reason: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { error: "Sign in to continue." };
  const parsed = z.string().trim().min(5).max(1000).safeParse(reason);
  if (!parsed.success) return { error: "Explain the concern in 5–1,000 characters." };
  const expense = await prisma.expense.findUnique({ where: { id: expenseId }, include: { experience: { select: { id: true, title: true } }, splits: { select: { userId: true } } } });
  if (!expense || expense.submittedById === session.user.id || !expense.splits.some((split) => split.userId === session.user.id)) return { error: "Only another participant in this split can dispute it." };
  const membership = await prisma.experienceMember.findUnique({ where: { experienceId_userId: { experienceId: expense.experienceId, userId: session.user.id } }, select: { status: true } });
  if (membership?.status !== "CONFIRMED") return { error: "Only confirmed participants can dispute a group expense." };
  const updated = await prisma.expense.updateMany({ where: { id: expenseId, status: { in: ["SUBMITTED", "APPROVED"] } }, data: { status: "DISPUTED", disputeReason: parsed.data } });
  if (!updated.count) return { error: "This expense is already disputed or closed." };
  const organizer = await prisma.experience.findUnique({ where: { id: expense.experienceId }, select: { organizerId: true } });
  if (organizer) await prisma.notification.create({ data: { userId: organizer.organizerId, type: "EXPENSE_DISPUTED", content: `A participant disputed an expense for ${expense.experience.title}.` } });
  revalidatePath(`/experiences/${expense.experienceId}/expenses`);
  return { success: "Dispute recorded. This expense is excluded from current balance calculations until resolved." };
}

export async function updateReceiptThreshold(experienceId: string, amount: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { error: "Sign in to continue." };
  const current = await prisma.experience.findUnique({ where: { id: experienceId }, select: { currency: true } });
  if (!current) return { error: "Experience not found." };
  const threshold = parseNonnegativeMoneyToMinor(amount, current.currency);
  if (threshold === null || threshold > 100000000) return { error: "Enter a threshold up to 1,000,000 in this group’s currency." };
  const result = await prisma.experience.updateMany({ where: { id: experienceId, organizerId: session.user.id, status: { notIn: ["CANCELED", "COMPLETED"] } }, data: { receiptThreshold: threshold } });
  if (!result.count) return { error: "Only the organizer can change this receipt threshold." };
  revalidatePath(`/experiences/${experienceId}/expenses`);
  return { success: "Receipt threshold updated." };
}
