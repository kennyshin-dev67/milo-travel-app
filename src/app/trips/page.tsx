import Link from "next/link";
import { requireCurrentUser } from "@/lib/server-auth";
import { prisma } from "@/lib/prisma";
import { minorToMajor } from "@/lib/expenses";

export default async function MyTripsPage() {
  const user = await requireCurrentUser();
  const [organized, joined] = await Promise.all([
    prisma.experience.findMany({ where: { organizerId: user.id, status: { notIn: ["DRAFT", "CANCELED"] } }, orderBy: { startDate: "asc" }, take: 30, include: { members: { where: { status: "CONFIRMED" }, select: { userId: true } } } }),
    prisma.experienceMember.findMany({ where: { userId: user.id, status: { in: ["APPLIED", "APPROVED", "CONFIRMED"] }, experience: { status: { not: "CANCELED" } } }, orderBy: { joinedAt: "desc" }, take: 30, include: { experience: { include: { members: { where: { status: "CONFIRMED" }, select: { userId: true } } } } } }),
  ]);
  type TripPlan = (typeof organized)[number] & { myStatus: string };
  const experiences = new Map<string, TripPlan>(organized.map((experience) => [experience.id, { ...experience, myStatus: "ORGANIZING" }]));
  for (const membership of joined) if (!experiences.has(membership.experience.id)) experiences.set(membership.experience.id, { ...membership.experience, myStatus: membership.status });
  const plans = [...experiences.values()].sort((a, b) => a.startDate.getTime() - b.startDate.getTime());

  return <main className="mobile-app-page trips-page"><div className="app-overline">YOUR PLANS, ALL TOGETHER</div><h1 className="app-heading">A trip worth<br /><em>looking forward to.</em></h1><p className="app-lede">Keep the plans you’re making with other travelers in one calm place.</p><div className="trips-actions"><Link className="button welcome-cta" href="/experiences/new">Create a plan ↗</Link><Link className="button secondary" href="/experiences">Find a trip</Link></div>
    {plans.length ? <div className="my-trip-list">{plans.map((experience) => <article className="my-trip-card" key={experience.id}><div className="my-trip-type">{experience.type === "TRIP" ? "FULL TRIP" : "ACTIVITY / MEETUP"} <span>·</span> {experience.myStatus === "ORGANIZING" ? "YOU’RE HOSTING" : experience.myStatus}</div><h2>{experience.title}</h2><p>{experience.destination}</p><div className="my-trip-meta"><span>{new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: experience.timeZone }).format(experience.startDate)} – {new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: experience.timeZone }).format(experience.endDate)}</span><span>{experience.members.length} / {experience.maxParticipants} confirmed</span></div>{experience.estimatedSharedCost != null && experience.estimatedSharedCost > 0 && <small className="trip-cost">About {new Intl.NumberFormat("en", { style: "currency", currency: experience.currency, maximumFractionDigits: 0 }).format(minorToMajor(Math.ceil(experience.estimatedSharedCost / Math.max(1, experience.maxParticipants)), experience.currency))} per person if full</small>}<div className="my-trip-links"><Link href={`/experiences/${experience.id}`}>View plan ↗</Link>{experience.myStatus === "CONFIRMED" && <Link href={`/experiences/${experience.id}/expenses`}>Shared costs ↗</Link>}</div></article>)}</div> : <section className="my-trips-empty"><span>⌁</span><h2>Your next trip starts somewhere.</h2><p>Explore real plans from other travelers or make one for a destination you have in mind.</p><Link className="button welcome-cta" href="/experiences">Explore plans ↗</Link></section>}
  </main>;
}
