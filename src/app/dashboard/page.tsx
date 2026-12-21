import Link from "next/link";
import { requireCurrentUser } from "@/lib/server-auth";

export default async function DashboardPage() {
  const user = await requireCurrentUser();
  const profile = user.profile;
  const completed = [Boolean(profile?.displayName), Boolean(profile?.homeRegion), Boolean(profile?.biography), Boolean(profile?.interests.length)];
  const progress = Math.round(completed.filter(Boolean).length / completed.length * 100);
  return <main className="shell dashboard">
    <div className="eyebrow"><span className="dot" /> Your travel space</div>
    <div className="dash-top"><div><h1>Good to have you, {profile?.displayName ?? "traveler"}.</h1><p style={{fontSize:13,color:"#71807a",margin:"0"}}>Your next chapter is taking shape.</p></div><Link className="button" href="/settings">Edit profile ↗</Link></div>
    <div className="dash-grid">
      <section className="panel"><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10}}><h2>Getting ready to explore</h2><span className="pill">Your checklist</span></div><div className="profile-progress"><span>Profile basics</span><strong>{progress}%</strong></div><div className="progress"><span style={{width:`${progress}%`}} /></div>
        <div className="status-row"><span className="status-icon">✳</span><div style={{flex:1}}><strong>Tell people what you’re into</strong><p>Add your interests and travel style to help find compatible companions.</p></div><Link className="button soft" href="/settings" style={{padding:"9px 12px",fontSize:10}}>Add details</Link></div>
        <div className="status-row"><span className="status-icon">⌕</span><div style={{flex:1}}><strong>Find a shared adventure</strong><p>Browse real trip and activity plans from other travelers.</p></div><Link className="button soft" href="/experiences" style={{padding:"9px 12px",fontSize:10}}>Explore</Link></div>
        <div className="status-row"><span className="status-icon">↗</span><div style={{flex:1}}><strong>Connect when it feels right</strong><p>Identity checks are required before protected matching can begin.</p></div><Link href="/settings" style={{fontSize:11,fontWeight:700,color:"#28614f"}}>Review ↗</Link></div>
      </section>
      <div style={{display:"grid",gap:16,alignContent:"start"}}>
        <section className="panel"><h2>Your travel profile</h2><p>{profile?.biography || "A few details help others get a feel for how you travel."}</p><div style={{display:"flex",gap:6,flexWrap:"wrap",marginTop:14}}>{profile?.interests.slice(0,5).map((interest) => <span key={interest} className="pill good">{interest}</span>)}</div><Link className="button secondary dash-card-link" href="/settings">Add a little more</Link></section>
        <section className="panel"><h2>Safety starts with the basics</h2><p>Take your time getting to know people. A verification badge confirms an identity check only; it doesn’t guarantee personal safety.</p><Link href="/settings" style={{fontSize:11,fontWeight:700,color:"#28614f"}}>View verification status ↗</Link></section>
      </div>
    </div>
  </main>;
}
