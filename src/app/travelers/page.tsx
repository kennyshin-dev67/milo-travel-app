import Link from "next/link";
import { requireCurrentUser } from "@/lib/server-auth";
import { canUseProtectedMatching } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { scoreCompatibility } from "@/lib/compatibility";

export default async function TravelersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const current = await requireCurrentUser(); const filters = await searchParams; const query = filters.q?.trim().slice(0, 80);
  if (!canUseProtectedMatching(current.verification?.status)) return <main className="shell dashboard"><div className="empty-state"><div className="eyebrow"><span className="dot" /> Thoughtful introductions</div><h1>Meet travelers when you’re ready.</h1><p>Traveler discovery is limited to identity-verified accounts. In local development, the test sequence uses a clearly marked test verification status; it does not check real identity.</p><Link className="button" href="/settings">Review verification ↗</Link></div></main>;
  const blocked = await prisma.block.findMany({ where: { OR: [{ blockerId: current.id }, { blockedId: current.id }] }, select: { blockerId: true, blockedId: true } });
  const excludedIds = [current.id, ...blocked.flatMap((row) => [row.blockerId, row.blockedId])];
  const candidates = await prisma.user.findMany({
    where: { id: { notIn: excludedIds }, suspendedAt: null, deletedAt: null, profile: { is: { isDiscoverable: true, ...(query ? { OR: [{ displayName: { contains: query, mode: "insensitive" } }, { homeRegion: { contains: query, mode: "insensitive" } }] } : {}) } }, verification: { is: { status: { in: process.env.NODE_ENV === "production" ? ["VERIFIED"] : ["VERIFIED", "TEST_VERIFIED"] } } } },
    include: { profile: true, preferences: true, verification: true, availability: { where: { endDate: { gte: new Date() } }, orderBy: { startDate: "asc" }, take: 3 } },
    orderBy: { createdAt: "desc" }, take: 60,
  });
  const myDates = await prisma.travelAvailability.findFirst({ where: { userId: current.id, endDate: { gte: new Date() } }, orderBy: { startDate: "asc" } });
  const myProfile = current.preferences;
  const ranked = candidates.map((candidate) => {
    const theirs = candidate.availability[0];
    const compatibility = scoreCompatibility({ destination: myDates?.destination, startDate: myDates?.startDate, endDate: myDates?.endDate, budgetMin: myProfile?.budgetMin, budgetMax: myProfile?.budgetMax, budgetCurrency: myProfile?.budgetCurrency, interests: current.profile?.interests, travelStyle: myProfile?.travelStyle }, { destination: theirs?.destination, startDate: theirs?.startDate, endDate: theirs?.endDate, budgetMin: candidate.preferences?.showBudget ? candidate.preferences.budgetMin : null, budgetMax: candidate.preferences?.showBudget ? candidate.preferences.budgetMax : null, budgetCurrency: candidate.preferences?.budgetCurrency, interests: candidate.profile?.interests, travelStyle: candidate.preferences?.travelStyle });
    return { candidate, compatibility };
  }).sort((a, b) => (b.compatibility.score ?? -1) - (a.compatibility.score ?? -1));
  return <main className="shell dashboard"><div className="eyebrow"><span className="dot" /> Travel has a way of bringing people together</div><div className="page-heading"><div><h1>Find your kind of traveler.</h1><p>Choose who you’d like to meet. Connections always start with mutual acceptance.</p></div></div>
    <form className="filter-bar" action="/travelers"><label className="sr-only" htmlFor="q">Search travelers by region or name</label><input name="q" id="q" defaultValue={query} placeholder="Search a name or home region" /><button className="button secondary">Search</button></form>
    {!myDates && <div className="notice" style={{marginBottom:20}}>Add a destination and travel dates in <Link href="/settings" style={{fontWeight:700}}>your profile settings</Link> to see explainable compatibility scores.</div>}
    {ranked.length ? <div className="traveler-grid">{ranked.map(({ candidate, compatibility }) => <Link className="traveler-card" href={`/travelers/${candidate.id}`} key={candidate.id}><div className="traveler-card-top"><div className="profile-avatar">{candidate.profile?.displayName?.[0]?.toUpperCase() ?? "T"}</div><span className="verified-badge">✓ {candidate.verification?.status === "TEST_VERIFIED" ? "TEST PROFILE" : "ID CHECKED"}</span></div><h2>{candidate.profile?.displayName}{candidate.preferences?.showAge && candidate.profile?.ageRange ? <small> · {candidate.profile.ageRange}</small> : null}</h2><p className="traveler-region">{candidate.profile?.homeRegion ?? "Location not shared"}</p><p className="traveler-bio">{candidate.profile?.biography || "Still writing their travel story."}</p><div className="chip-row">{candidate.profile?.interests.slice(0,4).map((interest) => <span className="pill good" key={interest}>{interest}</span>)}</div><div className="traveler-match">{compatibility.score !== null ? <><strong>{compatibility.score}%</strong><span> compatible</span></> : <span>Add overlapping dates to calculate compatibility</span>}</div><span className="text-link">View traveler ↗</span></Link>)}</div> : <div className="empty-state"><div className="empty-icon">✳</div><h2>No travelers match those filters yet.</h2><p>Try another name or region, or update your interests and travel dates.</p><Link className="button secondary" href="/settings">Update my travel profile</Link></div>}
    <p className="form-note" style={{marginTop:24}}>Compatibility helps compare travel preferences. It does not measure personal safety. Test-verified accounts are visibly labeled.</p>
  </main>;
}
