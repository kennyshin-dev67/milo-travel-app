import AsyncStorage from "@react-native-async-storage/async-storage";
const KEY = "tna-native-preview-v1";
export type PreviewState = {
  expenses: {
    id: string;
    name: string;
    date: string;
    paidBy: string;
    amount: number;
    currency: string;
    participantCount: number;
    splitMethod: "EQUAL" | "CUSTOM";
    yourShare: number;
    participants: string[];
    shares: { name: string; amount: number }[];
    receiptStatus: "NOT_REQUIRED" | "NEEDED" | "ATTACHED";
  }[];
  saved: string[];
  liked: string[];
  following: string[];
  connected: string[];
  accepted: string[];
  messages: Record<string, string[]>;
  displayName: string;
  profileBio: string;
  preferences: {
    scope: string;
    budget: string;
    pace: string;
    customBudget: string;
    currency: string;
    budgetPeriod: string;
    downtime: string;
    morning: string;
    social: string;
    spontaneity: string;
    evening: string;
    activity: string;
    groupSize: string;
    planning: string;
    interests: string[];
    videoCall: "REQUIRED" | "OPTIONAL";
    travelWindow: string;
    travelDates: string;
  };
  savedPlaces: string[];
  savedPlaceDetails: {
    id: string;
    title: string;
    subtitle: string;
    image: string;
  }[];
  seenWelcome: boolean;
  destination: string;
  destinationPlaceId: string;
  groupName: string;
  tripEvents: {
    id: string;
    name: string;
    date: string;
    time: string;
    location: string;
    description: string;
    cost?: string;
  }[];
  tripPlaces: string[];
  storyComments: { id: string; place: string; name: string; text: string }[];
  activityRequests: string[];
  application: "NOT_APPLIED" | "PENDING" | "APPROVED";
  joined: boolean;
  expensesTotal: number;
  expenseCount: number;
  expandedDay: number;
};
export const initialState: PreviewState = {
  saved: [],
  liked: [],
  following: [],
  connected: [],
  accepted: [],
  messages: {},
  displayName: "Chloe Bennett, 27",
  profileBio:
    "Curious, considerate traveler. Here for mountain mornings, local food, and good company.",
  preferences: {
    scope: "Full Trip",
    budget: "Flashpacker",
    pace: "Early Riser",
    customBudget: "",
    currency: "USD",
    budgetPeriod: "Per day",
    downtime: "Balanced",
    morning: "Depends",
    social: "Mix of social and alone time",
    spontaneity: "A little of both",
    evening: "Dinner and exploring",
    activity: "Moderately active",
    groupSize: "Small group",
    planning: "Spontaneous",
    interests: ["Food", "Hiking", "Local culture"],
    videoCall: "OPTIONAL",
    travelWindow: "Flexible dates",
    travelDates: "",
  },
  savedPlaces: [],
  savedPlaceDetails: [],
  seenWelcome: false,
  destination: "",
  destinationPlaceId: "",
  groupName: "Kyoto Expedition Crew",
  tripEvents: [],
  tripPlaces: [],
  storyComments: [],
  activityRequests: [],
  application: "NOT_APPLIED",
  joined: false,
  expensesTotal: 64,
  expenseCount: 3,
  expenses: [
    {
      id: "dinner",
      name: "Shared dinner",
      date: "Oct 12 · Kyoto",
      paidBy: "Maya Chen",
      amount: 24,
      currency: "USD",
      participantCount: 3,
      splitMethod: "EQUAL",
      yourShare: 8,
      participants: ["Maya Chen", "David K.", "Sarah C."],
      shares: [
        { name: "Maya Chen", amount: 8 },
        { name: "David K.", amount: 8 },
        { name: "Sarah C.", amount: 8 },
      ],
      receiptStatus: "NOT_REQUIRED",
    },
    {
      id: "train",
      name: "Train passes",
      date: "Oct 13 · Kyoto",
      paidBy: "David K.",
      amount: 28,
      currency: "USD",
      participantCount: 3,
      splitMethod: "EQUAL",
      yourShare: 9.33,
      participants: ["Maya Chen", "David K.", "Sarah C."],
      shares: [
        { name: "Maya Chen", amount: 9.34 },
        { name: "David K.", amount: 9.33 },
        { name: "Sarah C.", amount: 9.33 },
      ],
      receiptStatus: "NEEDED",
    },
    {
      id: "tickets",
      name: "Temple tickets",
      date: "Oct 14 · Nara",
      paidBy: "Sarah C.",
      amount: 12,
      currency: "USD",
      participantCount: 3,
      splitMethod: "EQUAL",
      yourShare: 4,
      participants: ["Maya Chen", "David K.", "Sarah C."],
      shares: [
        { name: "Maya Chen", amount: 4 },
        { name: "David K.", amount: 4 },
        { name: "Sarah C.", amount: 4 },
      ],
      receiptStatus: "NOT_REQUIRED",
    },
  ],
  expandedDay: 1,
};
export async function readPreview(): Promise<PreviewState> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return initialState;
    const loaded = JSON.parse(raw);
    return {
      ...initialState,
      ...loaded,
      savedPlaceDetails: loaded.savedPlaceDetails ?? [],
      messages: Array.isArray(loaded.messages)
        ? { "maya-chen": loaded.messages }
        : (loaded.messages ?? {}),
      preferences: {
        ...initialState.preferences,
        ...(loaded.preferences ?? {}),
      },
    };
  } catch {
    return initialState;
  }
}
export async function writePreview(state: PreviewState) {
  await AsyncStorage.setItem(KEY, JSON.stringify(state));
}
export async function getPreviewMode() {
  return (await AsyncStorage.getItem("tna-preview-mode")) === "on";
}
export async function setPreviewMode(on: boolean) {
  await AsyncStorage.setItem("tna-preview-mode", on ? "on" : "off");
}
