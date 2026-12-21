"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const profileSchema = z.object({
  displayName: z.string().trim().min(2).max(60),
  homeRegion: z.string().trim().max(100),
  biography: z.string().trim().max(1000),
  languages: z.array(z.string().trim().min(1).max(40)).max(12),
  interests: z.array(z.string().trim().min(1).max(40)).max(20),
  travelStyle: z.array(z.string().trim().min(1).max(40)).max(12),
  videoPreference: z.enum(["OPTIONAL", "REQUIRED"]),
  showAge: z.boolean(),
  showBudget: z.boolean(),
  isDiscoverable: z.boolean(),
});

export async function updateProfile(formData: FormData) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { error: "Sign in to update your profile." };
  const parsed = profileSchema.safeParse({
    displayName: formData.get("displayName"), homeRegion: formData.get("homeRegion") ?? "", biography: formData.get("biography") ?? "",
    languages: String(formData.get("languages") ?? "").split(",").map((value) => value.trim()).filter(Boolean),
    interests: formData.getAll("interests"), travelStyle: formData.getAll("travelStyle"),
    videoPreference: formData.get("videoPreference"), showAge: formData.get("showAge") === "on", showBudget: formData.get("showBudget") === "on", isDiscoverable: formData.get("isDiscoverable") === "on",
  });
  if (!parsed.success) return { error: "Please check the profile fields and try again." };
  const { displayName, homeRegion, biography, languages, interests, travelStyle, videoPreference, showAge, showBudget, isDiscoverable } = parsed.data;
  await prisma.$transaction([
    prisma.travelerProfile.update({ where: { userId: session.user.id }, data: { displayName, homeRegion: homeRegion || null, biography: biography || null, languages, interests, isDiscoverable } }),
    prisma.travelPreference.update({ where: { userId: session.user.id }, data: { travelStyle, videoPreference, showAge, showBudget } }),
  ]);
  revalidatePath("/settings"); revalidatePath("/dashboard");
  return { success: "Your profile is saved." };
}

export async function addAvailability(formData: FormData) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { error: "Sign in to continue." };
  const parsed = z.object({ destination: z.string().trim().min(2).max(120), startDate: z.iso.date(), endDate: z.iso.date() }).safeParse({ destination: formData.get("destination"), startDate: formData.get("startDate"), endDate: formData.get("endDate") });
  if (!parsed.success) return { error: "Enter a destination and valid travel dates." };
  const startDate = new Date(`${parsed.data.startDate}T00:00:00.000Z`); const endDate = new Date(`${parsed.data.endDate}T00:00:00.000Z`);
  const today = new Date(); today.setUTCHours(0, 0, 0, 0);
  if (startDate < today || endDate <= startDate) return { error: "Choose future dates, and make sure the end date follows the start date." };
  const count = await prisma.travelAvailability.count({ where: { userId: session.user.id } });
  if (count >= 12) return { error: "You can save up to 12 upcoming travel plans." };
  await prisma.travelAvailability.create({ data: { userId: session.user.id, destination: parsed.data.destination, startDate, endDate } });
  revalidatePath("/settings"); revalidatePath("/travelers"); revalidatePath("/dashboard");
  return { success: "Travel dates saved." };
}

export async function removeAvailability(availabilityId: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { error: "Sign in to continue." };
  const result = await prisma.travelAvailability.deleteMany({ where: { id: availabilityId, userId: session.user.id } });
  if (!result.count) return { error: "That travel plan could not be found." };
  revalidatePath("/settings"); revalidatePath("/travelers");
  return { success: "Travel dates removed." };
}
