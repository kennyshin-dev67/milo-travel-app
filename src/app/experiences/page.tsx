import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { minorToMajor } from "@/lib/expenses";

export default async function ExperiencesPage({ searchParams }: { searchParams: Promise<{ q?: string; type?: string }> }) {
  const filters = await searchParams;
  const type = filters.type === "TRIP" || filters.type === "ACTIVITY" ? filters.type : undefined;
  const q = filters.q?.trim().slice(0, 100);
  const experiences = await prisma.experience.findMany({
    where: { status: "PUBLISHED", ...(type ? { type } : {}), ...(q ? { OR: [{ destination: { contains: q, mode: "insensitive" } }, { title: { contains: q, mode: "insensitive" } }] } : {}) },
    include: { organizer: { include: { profile: true } }, members: { where: { status: "CONFIRMED" }, select: { id: true } } },
    orderBy: { startDate: "asc" }, take: 40,
  });
  return <main className="shell dashboard">
    <div className="eyebrow"><span className="dot" /> Find a shared adventure</div>
    <div className="page-heading"><div><h1>Experiences worth sharing.</h1><p>Real plans from real travelers. Pick a trip or just a few hours together.</p></div><Link className="button" href="/experiences/new">Create an experience ↗</Link></div>
    <form className="filter-bar" action="/experiences"><label className="sr-only" htmlFor="q">Search destination or title</label><input id="q" name="q" defaultValue={q} placeholder="Where do you want to go?" /><label className="sr-only" htmlFor="type">Experience type</label><select id="type" name="type" defaultValue={type ?? "ALL"}><option value="ALL">All plans</option><option value="TRIP">Full trips</option><option value="ACTIVITY">Activities & meetups</option></select><button className="button secondary" type="submit">Search</button></form>
    {experiences.length ? <div className="experience-grid">{experiences.map((experience) => <Link className="experience-card" key={experience.id} href={`/experiences/${experience.id}`}><div className={`experience-art ${experience.type === "TRIP" ? "trip" : "activity"}`}><span className="pill">{experience.type === "TRIP" ? "Full trip" : "Activity"}</span><span className="experience-symbol">{experience.type === "TRIP" ? "⌁" : "✳"}</span></div><div className="experience-card-body"><div className="experience-location">{experience.destination}</div><h2>{experience.title}</h2><p className="experience-description">{experience.description}</p><div className="experience-meta"><span>{new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: experience.timeZone }).format(experience.startDate)}</span><span>{experience.members.length} / {experience.maxParticipants} confirmed</span></div><div className="experience-footer"><span>Hosted by {experience.organizer.profile?.displayName ?? "a traveler"}</span>{experience.estimatedSharedCost != null && experience.estimatedSharedCost > 0 && <strong>{new Intl.NumberFormat("en", { style: "currency", currency: experience.currency, maximumFractionDigits: 2 }).format(minorToMajor(Math.ceil(experience.estimatedSharedCost / Math.max(1, experience.maxParticipants)), experience.currency))}<small> / person est. if full</small></strong>}</div></div></Link>)}</div> : <section className="empty-state"><div className="empty-icon">⌕</div><h2>No published plans here yet.</h2><p>Create a real trip or meetup for other verified travelers to find. No sample listings are shown.</p><Link className="button" href="/experiences/new">Create the first plan ↗</Link></section>}
    <div className="form-note" style={{marginTop:24}}>Joining and direct matching require an identity check. Browsing public experience details does not require verification.</div>
  </main>;
}
