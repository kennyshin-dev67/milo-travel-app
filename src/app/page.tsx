import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { ReelWelcome } from "@/components/reel-welcome";
import { authOptions } from "@/lib/auth";

export default async function HomePage() {
  const session = await getServerSession(authOptions);
  if (session?.user) redirect("/discover");
  return <ReelWelcome />;
}
