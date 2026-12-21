import Link from "next/link";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ApplyButton, CancelExperienceButton, ConfirmPlaceButton, ReviewApplicationButton } from "@/components/experience-actions";
import { canUseProtectedMatching } from "@/lib/access";
import { minorToMajor } from "@/lib/expenses";
import { SavingsCalculator } from "@/components/savings-calculator";

export default async function ExperienceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  const viewerId = session?.user?.id;
  const experience = await prisma.experience.findUnique({
    where: { id },
    include: {
      organizer: { include: { profile: true } },
      members: { where: { status: "CONFIRMED" }, select: { id: true, userId: true } },
      ...(viewerId ? { applications: { where: { applicantId: viewerId }, select: { status: true } } } : {}),
    },
  });
  if (!experience) notFound();
  const isOrganizer = viewerId === experience.organizerId;
  const isMember = Boolean(viewerId && experience.members.some((member) => member.userId === viewerId));
  const myApplication = viewerId ? await prisma.experienceApplication.findUnique({ where: { experienceId_applicantId: { experienceId: id, applicantId: viewerId } }, select: { status: true } }) : null;
  const verified = viewerId ? await prisma.identityVerification.findUnique({ where: { userId: viewerId }, select: { status: true } }) : null;
  const acceptedViewer = isOrganizer || isMember;
  const visibleMembers = acceptedViewer ? await prisma.experienceMember.findMany({ where: { experienceId: id, status: "CONFIRMED" }, include: { user: { include: { profile: true } } }, orderBy: { joinedAt: "asc" } }) : [];
  const applications = isOrganizer ? await prisma.experienceApplication.findMany({ where: { experienceId: id, status: { in: ["APPLIED", "APPROVED"] } }, include: { applicant: { include: { profile: true } } }, orderBy: { createdAt: "asc" } }) : [];
  const privatePage = ["DRAFT", "CANCELED"].includes(experience.status) && !isOrganizer && !isMember;
  if (privatePage) notFound();
  const dateRange = new Intl.DateTimeFormat("en", { weekday: "short", month: "long", day: "numeric", year: "numeric", timeZone: experience.timeZone, hour: "numeric", minute: "2-digit" });
  return <main className="shell dashboard">
    <Link className="back-link" href="/experiences">← All experiences</Link>
    <div className="detail-layout">
      <section>
        <div className={`detail-art ${experience.type === "TRIP" ? "trip" : "activity"}`}><span className="pill">{experience.type === "TRIP" ? "Full trip" : "Activity & meetup"}</span><span className="detail-symbol">{experience.type === "TRIP" ? "⌁" : "✳"}</span></div>
        <div className="detail-content"><div className="eyebrow"><span className="dot" /> {experience.destination}</div><div className="detail-title-row"><div><h1>{experience.title}</h1><p>Hosted by {experience.organizer.profile?.displayName ?? "a traveler"}{experience.organizer.profile?.homeRegion ? ` · ${experience.organizer.profile.homeRegion}` : ""}</p></div><span className={`pill ${experience.status === "FULL" ? "" : "good"}`}>{experience.status.replaceAll("_", " ")}</span></div>
          <div className="detail-facts"><div><span>When</span><strong>{dateRange.format(experience.startDate)}<br />to {dateRange.format(experience.endDate)}</strong><small>{experience.timeZone}</small></div><div><span>Group size</span><strong>{experience.members.length} / {experience.maxParticipants} confirmed</strong><small>At least {experience.minParticipants} travelers</small></div><div><span>Estimated shared cost</span><strong>{experience.estimatedSharedCost != null && experience.estimatedSharedCost > 0 ? new Intl.NumberFormat("en", { style: "currency", currency: experience.currency, maximumFractionDigits: 2 }).format(minorToMajor(experience.estimatedSharedCost, experience.currency)) : "Not set"}</strong><small>Total eligible group cost</small></div></div>
          {experience.estimatedSharedCost != null && <SavingsCalculator totalMinor={experience.estimatedSharedCost} currentCount={experience.members.length} maxCount={experience.maxParticipants} currency={experience.currency} />}
          <h2>About this plan</h2><p className="detail-description">{experience.description}</p>
          <h2>Travelers</h2>{acceptedViewer ? <div className="member-list">{visibleMembers.map((member) => <div className="member-row" key={member.id}><span className="member-avatar">{member.user.profile?.displayName?.[0] ?? "T"}</span><div><strong>{member.user.profile?.displayName ?? "Traveler"}</strong><small>{member.user.profile?.homeRegion ?? "Location not shared"}</small></div>{member.userId === experience.organizerId && <span className="pill good">Organizer</span>}</div>)}</div> : <p className="form-note">The group is forming. Member details are visible to confirmed participants.</p>}
        </div>
      </section>
      <aside className="detail-aside">
        <div className="panel action-panel"><span className="pill">{experience.type === "TRIP" ? "Travel together" : "Meet for an activity"}</span><h2>{isOrganizer ? "Your plan, your pace." : "Could this be your kind of plan?"}</h2><p>{isOrganizer ? "Review applications and keep the group in the loop." : "Start by asking the organizer to join. You will only commit after approval and your own confirmation."}</p>
          {!viewerId && <Link className="button" href={`/login?callbackUrl=${encodeURIComponent(`/experiences/${id}`)}`}>Log in to ask to join ↗</Link>}
          {viewerId && (isOrganizer || isMember) && <><Link className="button" href={`/experiences/${id}/expenses`}>Group expenses ↗</Link><div className="manage-actions">{isOrganizer && <CancelExperienceButton experienceId={id} />}</div></>}
          {viewerId && !isOrganizer && !isMember && myApplication?.status === "APPROVED" && <ConfirmPlaceButton experienceId={id} />}
          {viewerId && !isOrganizer && !isMember && myApplication?.status === "APPLIED" && <div className="notice">Application sent. The organizer will review it.</div>}
          {viewerId && !isOrganizer && !isMember && !myApplication && experience.status === "PUBLISHED" && experience.members.length < experience.maxParticipants && verified && canUseProtectedMatching(verified.status) && <ApplyButton experienceId={id} />}
          {viewerId && !isOrganizer && !isMember && (!verified || !canUseProtectedMatching(verified.status)) && <div className="notice" style={{marginTop:14}}>Identity verification is required to apply. In local development, you can enable the clearly labeled test flow in <Link href="/settings" style={{fontWeight:700}}>account settings</Link>.</div>}
          {isMember && <div className="notice">You have confirmed your place. Any change to this plan will be visible here.</div>}
          {experience.status === "FULL" && !isMember && <div className="notice">This group has reached capacity.</div>}
        </div>
        {isOrganizer && applications.length > 0 && <section className="panel"><h2>Applications <span className="pill">{applications.length}</span></h2><div className="application-list">{applications.map((application) => <article className="application-card" key={application.id}><strong>{application.applicant.profile?.displayName ?? "Traveler"}</strong><p>{application.message || "No note added."}</p>{application.status === "APPROVED" ? <span className="pill good">Waiting for confirmation</span> : <div className="button-row"><ReviewApplicationButton applicationId={application.id} approve /><ReviewApplicationButton applicationId={application.id} approve={false} /></div>}</article>)}</div></section>}
        <div className="safety-callout"><strong>A good first step</strong><p>Take time to get to know each other before you commit. Verification confirms an identity check, not a guarantee of safety.</p></div>
      </aside>
    </div>
  </main>;
}
