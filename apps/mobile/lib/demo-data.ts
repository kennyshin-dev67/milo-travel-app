export type DemoTraveler = {
  id: string;
  name: string;
  age: number;
  destination: string;
  dates: string;
  interests: string[];
  bio: string;
  image: string;
  latitude: number;
  longitude: number;
};

const profiles = [
  [
    "Maya Chen",
    27,
    "Kyoto, Japan",
    "Oct 12–24",
    "Food, hiking, photography",
    "Sunrise walks and small neighborhood cafés.",
  ],
  [
    "Lucas Brandt",
    31,
    "Dolomites, Italy",
    "Sep 4–16",
    "Hiking, camping, nature",
    "Slow mornings before a long trail day.",
  ],
  [
    "Sofia Rossi",
    29,
    "Oaxaca, Mexico",
    "Nov 2–12",
    "Food, local culture, art",
    "I travel for markets, color, and good meals.",
  ],
  [
    "Amara Okafor",
    26,
    "Lisbon, Portugal",
    "Jun 8–20",
    "Music, cafés, architecture",
    "A little planning, lots of wandering.",
  ],
  [
    "Ethan Park",
    30,
    "Seoul, South Korea",
    "Oct 5–18",
    "Food, photography, nightlife",
    "Street food first, itinerary second.",
  ],
  [
    "Priya Shah",
    28,
    "Banff, Canada",
    "Aug 1–10",
    "Hiking, wildlife, nature",
    "Here for lakes, trails, and fresh air.",
  ],
  [
    "Noah Williams",
    32,
    "Barcelona, Spain",
    "May 14–25",
    "Architecture, beaches, food",
    "Looking for a relaxed city-and-coast mix.",
  ],
  [
    "Leila Haddad",
    25,
    "Marrakech, Morocco",
    "Apr 9–19",
    "Local culture, cafés, shopping",
    "Curious, respectful, and always up for tea.",
  ],
  [
    "Oliver Fischer",
    29,
    "Amsterdam, Netherlands",
    "Jul 3–12",
    "Cycling, museums, history",
    "I like seeing a city at bike speed.",
  ],
  [
    "Nia Thompson",
    27,
    "Cape Town, South Africa",
    "Jan 6–18",
    "Beaches, hiking, wildlife",
    "Outdoor days with a slow evening after.",
  ],
  [
    "Mateo Alvarez",
    30,
    "Mexico City, Mexico",
    "Dec 1–14",
    "Food, museums, music",
    "I'll always make time for one more taco.",
  ],
  [
    "Hana Sato",
    26,
    "Fushimi Inari, Japan",
    "Oct 13–15",
    "Photography, hiking, history",
    "Early start, quiet paths, little discoveries.",
  ],
  [
    "Ava Martin",
    24,
    "Paris, France",
    "Mar 7–16",
    "Art, cafés, architecture",
    "Museum afternoons and bakery mornings.",
  ],
  [
    "Ravi Patel",
    33,
    "Kathmandu, Nepal",
    "Oct 20–Nov 4",
    "Adventure sports, hiking, nature",
    "Comfortable with a challenge, never a rush.",
  ],
  [
    "Isabella Costa",
    28,
    "Madeira, Portugal",
    "Sep 10–20",
    "Road trips, hiking, beaches",
    "Scenic drives and swims when we can.",
  ],
  [
    "Jamal Brooks",
    29,
    "New Orleans, USA",
    "Feb 5–12",
    "Music, food, festivals",
    "I love a neighborhood story and live jazz.",
  ],
  [
    "Freya Olsen",
    27,
    "Reykjavik, Iceland",
    "Feb 11–20",
    "Nature, road trips, photography",
    "Chasing winter light with warm layers.",
  ],
  [
    "Daniel Kim",
    31,
    "Taipei, Taiwan",
    "Nov 8–19",
    "Food, night markets, cafés",
    "Snack stops are the best itinerary.",
  ],
  [
    "Zara Khan",
    26,
    "Istanbul, Türkiye",
    "May 1–12",
    "History, food, architecture",
    "Happy to wander and learn as we go.",
  ],
  [
    "Theo Laurent",
    30,
    "Nice, France",
    "Jun 15–26",
    "Beaches, cycling, local culture",
    "Coastline walks and long lunches.",
  ],
  [
    "Camila Silva",
    25,
    "Rio de Janeiro, Brazil",
    "Dec 8–18",
    "Beaches, music, hiking",
    "A beach day can turn into anything.",
  ],
  [
    "Ben Walker",
    34,
    "Queenstown, New Zealand",
    "Jan 10–22",
    "Adventure sports, nature, hiking",
    "Active days, restful evenings.",
  ],
  [
    "Yuki Tanaka",
    28,
    "Arashiyama, Japan",
    "Oct 16–18",
    "Nature, food, hidden gems",
    "Taking the scenic route, always.",
  ],
  [
    "Elena Petrova",
    29,
    "Prague, Czechia",
    "Dec 2–11",
    "History, cafés, photography",
    "Old streets, warm cafés, no rush.",
  ],
].map((p, index) => {
  const [name, age, destination, dates, interests, bio] = p as [
    string,
    number,
    string,
    string,
    string,
    string,
  ];
  const coords: [number, number][] = [
    [35.0116, 135.7681],
    [46.4983, 11.3548],
    [17.0732, -96.7266],
    [38.7223, -9.1393],
    [37.5665, 126.978],
    [51.1784, -115.5708],
    [41.3851, 2.1734],
    [31.6295, -7.9811],
    [52.3676, 4.9041],
    [-33.9249, 18.4241],
    [19.4326, -99.1332],
    [34.9671, 135.7727],
    [48.8566, 2.3522],
    [27.7172, 85.324],
    [32.7607, -16.9595],
    [29.9511, -90.0715],
    [64.1466, -21.9426],
    [25.033, 121.5654],
    [41.0082, 28.9784],
    [43.7102, 7.262],
    [-22.9068, -43.1729],
    [-45.0312, 168.6626],
    [35.017, 135.671],
    [50.0755, 14.4378],
  ];
  return {
    id: name.toLowerCase().replace(/[^a-z]+/g, "-"),
    name,
    age,
    destination,
    dates,
    interests: interests.split(", "),
    bio,
    image: `https://i.pravatar.cc/240?img=${(index % 70) + 1}`,
    latitude: coords[index][0],
    longitude: coords[index][1],
  } satisfies DemoTraveler;
});

export const demoTravelers: DemoTraveler[] = profiles;

export type DemoActivity = {
  id: string;
  name: string;
  date: string;
  destination: string;
  interest: string;
  groupSize: string;
  cost: string;
  image: string;
  description: string;
};
export const demoActivities: DemoActivity[] = [
  {
    id: "fushimi-sunrise-walk",
    name: "Fushimi Inari sunrise walk",
    date: "Oct 13 · 6:30 AM",
    destination: "Fushimi Inari Shrine, Kyoto",
    interest: "Hiking · Photography",
    groupSize: "4 spots",
    cost: "Free",
    image:
      "https://images.unsplash.com/photo-1478436127897-769e1b3f0f36?auto=format&fit=crop&w=900&q=85",
    description:
      "An early, easy-paced walk up the first torii paths before the busiest hours.",
  },
  {
    id: "kyoto-market-bites",
    name: "Nishiki Market bites",
    date: "Oct 14 · 11:00 AM",
    destination: "Nishiki Market, Kyoto",
    interest: "Food · Local culture",
    groupSize: "3 spots",
    cost: "$18 each",
    image:
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=85",
    description:
      "Wander the market together and pick a few small things to taste.",
  },
  {
    id: "lisbon-ocean-walk",
    name: "Lisbon oceanfront stroll",
    date: "Jun 11 · 4:00 PM",
    destination: "Belém, Lisbon",
    interest: "Walking · Cafés",
    groupSize: "5 spots",
    cost: "Free",
    image:
      "https://images.unsplash.com/photo-1555881400-74d7acaacd8b?auto=format&fit=crop&w=900&q=85",
    description:
      "A relaxed coastal walk with time to stop for coffee and a pastel de nata.",
  },
  {
    id: "oaxaca-market-morning",
    name: "Oaxaca market morning",
    date: "Nov 6 · 9:00 AM",
    destination: "Oaxaca, Mexico",
    interest: "Food · Photography",
    groupSize: "2 spots",
    cost: "$12 each",
    image:
      "https://images.unsplash.com/photo-1512813195386-6cf811ad3542?auto=format&fit=crop&w=900&q=85",
    description:
      "Explore the market at an easy pace and trade favorite local food finds.",
  },
];

export type Destination = {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  latitude: number;
  longitude: number;
};
export const destinations: Destination[] = [
  {
    id: "fushimi-inari-shrine",
    title: "Fushimi Inari Shrine",
    subtitle: "Kyoto, Japan · Torii gates & hillside paths",
    image:
      "https://images.unsplash.com/photo-1478436127897-769e1b3f0f36?auto=format&fit=crop&w=900&q=85",
    latitude: 34.9671,
    longitude: 135.7727,
  },
  {
    id: "arashiyama-bamboo-grove",
    title: "Arashiyama Bamboo Grove",
    subtitle: "Kyoto, Japan · Forest walk",
    image:
      "https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=900&q=85",
    latitude: 35.017,
    longitude: 135.671,
  },
  {
    id: "nishiki-market",
    title: "Nishiki Market",
    subtitle: "Kyoto, Japan · Food & local culture",
    image:
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=85",
    latitude: 35.005,
    longitude: 135.765,
  },
  {
    id: "kyoto",
    title: "Kyoto, Japan",
    subtitle: "Temple paths & tiny cafés",
    image:
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=900&q=85",
    latitude: 35.0116,
    longitude: 135.7681,
  },
  {
    id: "dolomites",
    title: "Dolomites, Italy",
    subtitle: "Alpine air, open trails",
    image:
      "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=900&q=85",
    latitude: 46.4983,
    longitude: 11.3548,
  },
  {
    id: "oaxaca",
    title: "Oaxaca, Mexico",
    subtitle: "Colorful streets & markets",
    image:
      "https://images.unsplash.com/photo-1512813195386-6cf811ad3542?auto=format&fit=crop&w=900&q=85",
    latitude: 17.0732,
    longitude: -96.7266,
  },
  {
    id: "lisbon",
    title: "Lisbon, Portugal",
    subtitle: "Hillside streets & sea air",
    image:
      "https://images.unsplash.com/photo-1555881400-74d7acaacd8b?auto=format&fit=crop&w=900&q=85",
    latitude: 38.7223,
    longitude: -9.1393,
  },
  {
    id: "bali",
    title: "Bali, Indonesia",
    subtitle: "Green mornings & blue water",
    image:
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=85",
    latitude: -8.4095,
    longitude: 115.1889,
  },
  {
    id: "banff",
    title: "Banff, Canada",
    subtitle: "Lakeside trails & big skies",
    image:
      "https://images.unsplash.com/photo-1503614472-8c93d56cd8b0?auto=format&fit=crop&w=900&q=85",
    latitude: 51.1784,
    longitude: -115.5708,
  },
  {
    id: "paris",
    title: "Paris, France",
    subtitle: "Neighborhoods worth a detour",
    image:
      "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=900&q=85",
    latitude: 48.8566,
    longitude: 2.3522,
  },
  {
    id: "cape-town",
    title: "Cape Town, South Africa",
    subtitle: "Mountain meets ocean",
    image:
      "https://images.unsplash.com/photo-1580060839134-75a5edca2e99?auto=format&fit=crop&w=900&q=85",
    latitude: -33.9249,
    longitude: 18.4241,
  },
];
