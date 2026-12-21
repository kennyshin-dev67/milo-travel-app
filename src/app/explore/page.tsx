import Link from "next/link";

const stories = [
  { place: "ITALY · COASTAL DAYS", title: <>We took the train<br />one more stop.</>, destination: "Italy", image: "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=1200&q=85" },
  { place: "THAILAND · SLOW MORNINGS", title: <>Nothing on the plan<br />but the sunset.</>, destination: "Thailand", image: "https://images.unsplash.com/photo-1528181304800-259b08848526?auto=format&fit=crop&w=1200&q=85" },
  { place: "PORTUGAL · CITY WALKS", title: <>Let the afternoon<br />take its time.</>, destination: "Portugal", image: "https://images.unsplash.com/photo-1555881400-74d7acaacd8b?auto=format&fit=crop&w=1200&q=85" },
];

export default function ExplorePage() {
  return <main className="mobile-app-page"><div className="app-overline">LITTLE WINDOWS INTO BIG PLACES</div><h1 className="app-heading">See the world<br /><em>through travelers.</em></h1><p className="app-lede">A little inspiration for wherever you’re headed next.</p><div className="explore-story-list">{stories.map((story) => <article className="explore-story" key={story.destination} style={{ backgroundImage: `linear-gradient(180deg,transparent 30%,#121a14d9),url('${story.image}')` }}><div><span>{story.place}</span><h2>{story.title}</h2><Link href={`/experiences?q=${encodeURIComponent(story.destination)}`}>Explore {story.destination} <b>↗</b></Link></div></article>)}</div><p className="media-attribution">Travel photography from <a href="https://unsplash.com/license" target="_blank" rel="noreferrer">Unsplash</a>.</p></main>;
}
