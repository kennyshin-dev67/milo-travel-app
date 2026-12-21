"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const tabs = [
  { href: "/discover", label: "Discover", icon: "⌕" },
  { href: "/explore", label: "Explore", icon: "◉" },
  { href: "/trips", label: "My trips", icon: "⌁" },
  { href: "/messages", label: "Messages", icon: "▤" },
  { href: "/settings", label: "Profile", icon: "○" },
];

export function AppNavigation({ signedIn }: { signedIn: boolean }) {
  const pathname = usePathname();
  const [installPrompt, setInstallPrompt] = useState<{ prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> } | null>(null);
  const [installMessage, setInstallMessage] = useState("");
  const immersive = pathname === "/" || pathname === "/login" || pathname === "/signup";
  useEffect(() => {
    const handle = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> });
    };
    window.addEventListener("beforeinstallprompt", handle);
    return () => window.removeEventListener("beforeinstallprompt", handle);
  }, []);
  if (immersive) return null;
  return <>
    <header className="app-topbar"><Link className="brand" href="/discover"><span className="brand-mark" aria-hidden="true">●</span><span>milo</span></Link><div className="app-topbar-actions"><button type="button" className="topbar-round install-app-button" aria-label="Install Milo" title="Install app" onClick={async () => { if (installPrompt) { await installPrompt.prompt(); const result = await installPrompt.userChoice; setInstallPrompt(null); setInstallMessage(result.outcome === "accepted" ? "Added to your home screen." : "You can install later from your browser menu."); } else setInstallMessage("On iPhone: Share → Add to Home Screen. On Android: browser menu → Install app."); window.setTimeout(() => setInstallMessage(""), 4500); }}>↓</button>{signedIn ? <Link href="/notifications" aria-label="Updates" className="topbar-round">♡</Link> : null}{signedIn ? <Link href="/settings" className="topbar-avatar" aria-label="Your profile">Y</Link> : <Link className="topbar-signin" href="/login">Sign in</Link>}</div>{installMessage && <div className="install-toast" role="status">{installMessage}</div>}</header>
    <nav className="app-tabbar" aria-label="Main app navigation">{tabs.map((tab) => <Link href={tab.href} className={pathname === tab.href || (tab.href === "/trips" && (pathname === "/dashboard" || pathname.startsWith("/experiences"))) || (tab.href === "/messages" && pathname.startsWith("/messages")) ? "app-tab active" : "app-tab"} key={tab.href}><span aria-hidden="true">{tab.icon}</span><small>{tab.label}</small></Link>)}</nav>
  </>;
}
