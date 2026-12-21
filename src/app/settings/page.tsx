import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProfileForm } from "@/components/profile-form";
import { IdentityPanel } from "@/components/identity-panel";
import { SignOutButton } from "@/components/signout-button";
import { AvailabilityManager } from "@/components/availability-manager";

export default async function SettingsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, include: { profile: true, preferences: true, verification: true, availability: { orderBy: { startDate: "asc" } } } });
  if (!user?.profile || !user.preferences) redirect("/login");
  return <main className="shell dashboard">
    <Link href="/dashboard" style={{fontSize:12,color:"#71807a"}}>← Your space</Link>
    <div className="dash-top"><div><div className="eyebrow"><span className="dot" /> Account settings</div><h1>Make it yours.</h1></div><SignOutButton /></div>
    <div className="dash-grid" style={{alignItems:"start"}}>
      <div style={{display:"grid",gap:16}}><section className="panel"><h2>Your traveler profile</h2><p>Share the details that help others see whether a trip might suit you. Home location is for a general region only.</p><ProfileForm profile={user.profile} preferences={user.preferences} /></section><AvailabilityManager entries={user.availability} /></div>
      <div style={{display:"grid",gap:16}}>
        <IdentityPanel status={user.verification?.status ?? "NOT_STARTED"} />
        <section className="panel"><h2>Your account</h2><div className="status-row"><span className="status-icon">✉</span><div><strong>Email</strong><p>{user.email}<br />{user.emailVerifiedAt ? "Verified" : "Email confirmation unavailable until email delivery is configured."}</p></div></div><div className="status-row"><span className="status-icon">◷</span><div><strong>Account deletion</strong><p>The deletion workflow is not available yet. Deletion and retention rules need to be finalized before enabling it.</p></div></div></section>
        <p style={{fontSize:10,lineHeight:1.6,color:"#849087",margin:"0 5px"}}>Government ID, verification files, emergency contacts, and private budgets are not displayed here.</p>
      </div>
    </div>
  </main>;
}
