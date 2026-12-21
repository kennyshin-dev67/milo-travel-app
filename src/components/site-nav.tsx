import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { AppNavigation } from "@/components/app-navigation";

export async function SiteNav() {
  const session = await getServerSession(authOptions);
  return <AppNavigation signedIn={Boolean(session?.user)} />;
}
