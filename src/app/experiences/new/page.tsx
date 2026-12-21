import Link from "next/link";
import { requireCurrentUser } from "@/lib/server-auth";
import { canUseProtectedMatching } from "@/lib/access";
import { ExperienceCreateForm } from "@/components/experience-create-form";

export default async function NewExperiencePage() {
  const user = await requireCurrentUser();
  const verified = canUseProtectedMatching(user.verification?.status);
  return <main className="shell dashboard"><Link className="back-link" href="/experiences">← Experiences</Link><div className="page-heading"><div><div className="eyebrow"><span className="dot" /> Make a plan</div><h1>Bring your next idea to life.</h1><p>Share as much or as little of the plan as you know today.</p></div></div><div className="panel form-panel"><ExperienceCreateForm verified={verified} /></div></main>;
}
