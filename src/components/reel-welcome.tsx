"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const stories = [
  { destination: "KYOTO, JAPAN", season: "OCTOBER", title: <>Find your people.<br />Find your somewhere.</>, text: "Kyoto mornings are better with someone to share the first cup of tea.", photo: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1400&q=85", video: "https://videos.pexels.com/video-files/4873865/4873865-hd_1920_1080_25fps.mp4", credit: "Pexels city walk" },
  { destination: "KOH LIPE, THAILAND", season: "NOVEMBER", title: <>Blue water.<br />New favorite people.</>, text: "Take the long-tail boat. Stay for the sunset. Make a day of it together.", photo: "https://images.unsplash.com/photo-1504214208698-ea1916a2195a?auto=format&fit=crop&w=1400&q=85", video: "https://videos.pexels.com/video-files/7147162/7147162-hd_1920_1080_30fps.mp4", credit: "Pexels beach walk" },
  { destination: "AMALFI COAST, ITALY", season: "JUNE", title: <>One more stop.<br />One more story.</>, text: "Some places are made for lingering. They’re even better when you meet along the way.", photo: "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1400&q=85", credit: "Unsplash" },
];

export function ReelWelcome() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);
  const touchStart = useRef<number | null>(null);
  const motionAllowed = useRef(false);
  const videos = useRef<Array<HTMLVideoElement | null>>([]);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    motionAllowed.current = !reduced && !saveData;
  }, []);

  useEffect(() => {
    videos.current.forEach((video, index) => {
      if (!video) return;
      video.muted = muted;
      if (index === active && motionAllowed.current && !paused) void video.play().catch(() => undefined);
      else video.pause();
    });
  }, [active, muted, paused]);

  const change = (index: number) => { setActive((index + stories.length) % stories.length); setPaused(false); };
  return <main className="welcome-screen">
    <header className="welcome-header"><Link className="welcome-brand" href="/"><span className="brand-mark" aria-hidden="true">●</span> milo</Link><Link className="welcome-login" href="/login">Sign in</Link></header>
    <section className="welcome-reel" aria-label="Travel stories" onTouchStart={(event) => { touchStart.current = event.changedTouches[0]?.clientX ?? null; }} onTouchEnd={(event) => { if (touchStart.current === null) return; const delta = (event.changedTouches[0]?.clientX ?? touchStart.current) - touchStart.current; if (Math.abs(delta) > 48) change(active + (delta < 0 ? 1 : -1)); touchStart.current = null; }}>
      {stories.map((item, index) => <article key={item.destination} className={index === active ? "welcome-story active" : "welcome-story"} style={{ backgroundImage: `linear-gradient(180deg,#17251d10 20%,#111a13bd 100%),url('${item.photo}')` }} aria-hidden={index !== active}>
        {item.video && <video ref={(node) => { videos.current[index] = node; }} className="welcome-video" muted loop playsInline preload="none" poster={item.photo} onPlaying={(event) => event.currentTarget.classList.add("playing")} onError={(event) => event.currentTarget.classList.remove("playing")}><source src={item.video} type="video/mp4" /></video>}
        <div className="welcome-story-shade" /><div className="welcome-location">● &nbsp;{item.destination} <span>·</span> {item.season}</div><div className="welcome-story-copy"><span className="welcome-kicker">A LITTLE LESS SOLO</span><h1>{item.title}</h1><p>{item.text}</p><Link className="welcome-story-link" href={`/discover?destination=${encodeURIComponent(item.destination.split(",").at(-1)?.trim() ?? "Japan")}`}>Explore this story <span>↗</span></Link></div>
      </article>)}
      <button className="reel-control previous" type="button" aria-label="Previous travel story" onClick={() => change(active - 1)}>‹</button><button className="reel-control next" type="button" aria-label="Next travel story" onClick={() => change(active + 1)}>›</button>
      <div className="welcome-dots" aria-label="Choose a travel story">{stories.map((item, index) => <button key={item.destination} type="button" aria-label={`Show ${item.destination}`} aria-current={index === active ? "true" : undefined} className={index === active ? "selected" : ""} onClick={() => change(index)} />)}</div>
      <div className="welcome-media-controls"><button type="button" aria-label={paused ? "Play video" : "Pause video"} onClick={() => setPaused(!paused)}>{paused ? "▶" : "Ⅱ"}</button><button type="button" aria-label={muted ? "Unmute video" : "Mute video"} onClick={() => setMuted(!muted)}>{muted ? "◖" : "◖̸"}</button></div>
    </section>
    <section className="welcome-actions"><div className="welcome-message"><span>●</span><div><b>Go places. Find your people.</b><small>Discover somewhere new, together.</small></div></div><Link className="button welcome-cta" href="/signup">Get started <span>↗</span></Link><small className="media-attribution">Photos: <a href="https://unsplash.com/license" target="_blank" rel="noreferrer">Unsplash</a> · Videos: <a href="https://www.pexels.com/license/" target="_blank" rel="noreferrer">Pexels</a></small></section>
  </main>;
}
