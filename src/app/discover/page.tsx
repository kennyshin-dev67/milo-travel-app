import Link from "next/link";

const destinations = [
  { name: "Japan", detail: "Old streets, tea & new stories", place: "Kyoto · Tokyo · Osaka", image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=900&q=82" },
  { name: "Portugal", detail: "Ocean air & long lunches", place: "Lisbon · Porto · Algarve", image: "https://images.unsplash.com/photo-1555881400-74d7acaacd8b?auto=format&fit=crop&w=900&q=82" },
  { name: "Thailand", detail: "A slower boat to somewhere blue", place: "Bangkok · Chiang Mai · islands", image: "https://images.unsplash.com/photo-1504214208698-ea1916a2195a?auto=format&fit=crop&w=900&q=82" },
];

export default async function DiscoverPage({ searchParams }: { searchParams: Promise<{ destination?: string }> }) {
  const { destination } = await searchParams;
  return <main className="mobile-app-page">
    <div className="app-overline">YOUR NEXT GOOD STORY</div><h1 className="app-heading">Where to,<br /><em>together?</em></h1>
    <form className="app-search" action="/experiences"><span aria-hidden="true">⌕</span><label className="sr-only" htmlFor="destination-query">Search destination</label><input id="destination-query" name="q" placeholder="Search a destination" defaultValue={destination} /><button aria-label="Search destinations">↗</button></form>
    <div className="app-choice-grid"><Link className="app-choice explore-choice" href="/explore"><span className="choice-symbol">⌖</span><strong>Explore a place</strong><small>Trips & experiences by destination</small><span className="choice-arrow">↗</span></Link><div className="app-choice nearby-choice"><span className="choice-symbol">◎</span><strong>Traveling near a city?</strong><small>Search by city. Your exact location stays private.</small><form action="/travelers"><label className="sr-only" htmlFor="near-city">City or destination</label><input id="near-city" name="q" placeholder="Enter a city" /><button aria-label="Find travelers">Find people ↗</button></form></div></div>
    <div className="app-section-heading"><div><span>GOOD PLACES TO BEGIN</span><h2>Somewhere calling?</h2></div><Link href="/explore">See all ↗</Link></div>
    <div className="destination-cards">{destinations.map((place) => <Link className="destination-card" href={`/experiences?q=${encodeURIComponent(place.name)}`} key={place.name} style={{ backgroundImage: `linear-gradient(180deg,transparent 35%,#141d19d9),url('${place.image}')` }}><span>{place.place}</span><strong>{place.name}</strong><small>{place.detail}</small></Link>)}</div>
    <p className="privacy-note">⌖ <span><b>Thoughtful introductions.</b> Traveler matching uses opted-in profiles and approximate travel plans; exact locations are never shared.</span></p>
    <p className="media-attribution">Travel photography from <a href="https://unsplash.com/license" target="_blank" rel="noreferrer">Unsplash</a> and <a href="https://www.pexels.com/license/" target="_blank" rel="noreferrer">Pexels</a>.</p>
  </main>;
}
