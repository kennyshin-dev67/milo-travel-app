import { useState } from "react";
import {
  Pressable,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import {
  Button,
  Card,
  Chip,
  Page,
  PreviewNotice,
  Title,
} from "@/components/ui";
import { usePreview } from "@/lib/state";
import { colors, font } from "@/lib/theme";
import { PreviewState } from "@/lib/preview";

const interestOptions = [
  "Food",
  "Hiking",
  "Beaches",
  "Nightlife",
  "Museums",
  "History",
  "Photography",
  "Shopping",
  "Nature",
  "Adventure sports",
  "Road trips",
  "Local culture",
  "Music",
  "Festivals",
  "Wildlife",
  "Architecture",
  "Wellness",
  "Cafés",
  "Theme parks",
  "Water activities",
  "Camping",
  "Hidden gems",
];
type Preferences = PreviewState["preferences"];
const questions: {
  key: keyof Preferences;
  title: string;
  options: string[];
}[] = [
  {
    key: "pace",
    title: "Your rhythm",
    options: ["Early Riser", "Midday start", "Night Owl", "Depends"],
  },
  {
    key: "planning",
    title: "Planning style",
    options: ["Spontaneous", "A little of both", "Structured"],
  },
  {
    key: "downtime",
    title: "How much time do you like to relax?",
    options: [
      "Always exploring",
      "A little downtime",
      "Balanced",
      "Lots of relaxation",
    ],
  },
  {
    key: "morning",
    title: "When do you usually start your day?",
    options: ["Early morning", "Mid-morning", "Late morning", "Depends"],
  },
  {
    key: "social",
    title: "What's your social style?",
    options: [
      "Love meeting new people",
      "Mix of social and alone time",
      "Prefer smaller groups",
      "More independent",
    ],
  },
  {
    key: "spontaneity",
    title: "How spontaneous are you?",
    options: ["Very spontaneous", "A little of both", "Prefer a plan"],
  },
  {
    key: "evening",
    title: "What's your ideal evening?",
    options: ["Nightlife", "Dinner and exploring", "Relaxing", "Depends"],
  },
  {
    key: "activity",
    title: "How active are your trips?",
    options: ["Very active", "Moderately active", "Relaxed"],
  },
  {
    key: "groupSize",
    title: "Who do you like traveling with?",
    options: ["One companion", "Small group", "Larger group", "No preference"],
  },
];

export default function Preferences() {
  const { state, update } = usePreview();
  const { onboarding } = useLocalSearchParams<{ onboarding?: string }>();
  const [step, setStep] = useState(0);
  const [prefs, setPrefs] = useState<Preferences>(state.preferences);
  function save<K extends keyof Preferences>(key: K, value: Preferences[K]) {
    const next = { ...prefs, [key]: value };
    setPrefs(next);
    update((p) => ({ ...p, preferences: next }));
  }
  function finish() {
    update((p) => ({ ...p, preferences: prefs }));
    if (onboarding === "1") router.replace("/(tabs)/discover");
    else router.back();
  }
  const multi = (item: string) =>
    save(
      "interests",
      prefs.interests.includes(item)
        ? prefs.interests.filter((x) => x !== item)
        : [...prefs.interests, item],
    );

  return (
    <Page>
      <PreviewNotice />
      <View style={s.header}>
        <Pressable
          onPress={() => (step > 0 ? setStep(step - 1) : router.back())}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <MaterialCommunityIcons
            name="arrow-left"
            size={23}
            color={colors.ink}
          />
        </Pressable>
        <Text style={s.brand}>milo</Text>
        <Pressable
          onPress={() => Share.share({ message: "My travel style on Milo" })}
          accessibilityRole="button"
          accessibilityLabel="Share preferences"
        >
          <MaterialCommunityIcons
            name="share-variant-outline"
            size={20}
            color={colors.ink}
          />
        </Pressable>
      </View>
      <Text style={s.step}>YOUR TRAVEL STYLE · {step + 1} / 4</Text>
      <View style={s.progress}>
        <View style={{ width: `${(step + 1) * 25}%` }} />
      </View>

      {step === 0 ? (
        <>
          <Title size={28}>When are you traveling?</Title>
          {state.destination ? (
            <Text style={s.destination}>{state.destination}</Text>
          ) : null}
          <Text style={s.helper}>
            Choose a window. You can change it later.
          </Text>
          <View style={s.choices}>
            {[
              "Exact dates",
              "Flexible dates",
              "Approximate period",
              "Already traveling",
            ].map((x) => (
              <Choice
                key={x}
                title={x}
                selected={prefs.travelWindow === x}
                onPress={() => save("travelWindow", x)}
              />
            ))}
          </View>
          {prefs.travelWindow === "Exact dates" ||
          prefs.travelWindow === "Approximate period" ? (
            <TextInput
              value={prefs.travelDates}
              onChangeText={(v) => save("travelDates", v)}
              placeholder="e.g. Oct 12–24, 2027"
              placeholderTextColor={colors.dim}
              style={s.input}
            />
          ) : null}
          <Text style={s.heading}>Your budget</Text>
          <Text style={s.helper}>
            Optional and private unless you choose to share it.
          </Text>
          <View style={s.chips}>
            {["Shoestring", "Flashpacker", "Luxury"].map((x) => (
              <Chip
                key={x}
                active={prefs.budget === x}
                onPress={() => save("budget", x)}
              >
                {x}
              </Chip>
            ))}
          </View>
          <TextInput
            value={prefs.customBudget}
            onChangeText={(v) => save("customBudget", v)}
            placeholder="Optional amount or range"
            placeholderTextColor={colors.dim}
            style={s.input}
          />
          <View style={s.chips}>
            {["USD", "EUR", "GBP", "CAD", "AUD"].map((x) => (
              <Chip
                key={x}
                active={prefs.currency === x}
                onPress={() => save("currency", x)}
              >
                {x}
              </Chip>
            ))}
          </View>
          <View style={[s.chips, { marginTop: 9 }]}>
            {["Per day", "Whole trip"].map((x) => (
              <Chip
                key={x}
                active={prefs.budgetPeriod === x}
                onPress={() => save("budgetPeriod", x)}
              >
                {x}
              </Chip>
            ))}
          </View>
        </>
      ) : step < 3 ? (
        <>
          <Title size={28}>
            {step === 1 ? "Your travel vibe" : "Your kind of trip"}
          </Title>
          <Text style={s.helper}>
            Pick what feels right. Every answer is optional.
          </Text>
          {(step === 1 ? questions.slice(0, 4) : questions.slice(4)).map(
            (q) => (
              <View key={q.key} style={s.question}>
                <Text style={s.questionTitle}>{q.title}</Text>
                <View style={s.chips}>
                  {q.options.map((x) => (
                    <Chip
                      key={x}
                      active={prefs[q.key] === x}
                      onPress={() => save(q.key, x as never)}
                    >
                      {x}
                    </Chip>
                  ))}
                </View>
              </View>
            ),
          )}
        </>
      ) : (
        <>
          <Title size={28}>What do you love?</Title>
          <Text style={s.helper}>
            Choose as many as you like. Your interests help shape thoughtful
            matches.
          </Text>
          <View style={s.interests}>
            {interestOptions.map((x) => (
              <Chip
                key={x}
                active={prefs.interests.includes(x)}
                onPress={() => multi(x)}
              >
                {x}
              </Chip>
            ))}
          </View>
        </>
      )}
      <View style={s.footer}>
        {step < 3 ? (
          <Button onPress={() => setStep(step + 1)} icon="arrow-right">
            Continue
          </Button>
        ) : (
          <Button onPress={finish} icon="check">
            {onboarding === "1" ? "Explore Milo" : "Save preferences"}
          </Button>
        )}
        {step > 0 ? (
          <Pressable onPress={finish} style={s.skip}>
            <Text style={s.skipText}>Save and finish</Text>
          </Pressable>
        ) : null}
      </View>
    </Page>
  );
}

function Choice({
  title,
  selected,
  onPress,
}: {
  title: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress}>
      <Card style={[s.choice, selected && s.choiceSelected]}>
        <Text style={s.choiceText}>{title}</Text>
        {selected ? (
          <MaterialCommunityIcons
            name="check-circle"
            size={19}
            color={colors.primary}
          />
        ) : null}
      </Card>
    </Pressable>
  );
}

const s = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 16,
  },
  brand: { fontFamily: font.displayBold, fontSize: 22, color: colors.green },
  step: {
    fontFamily: font.bold,
    fontSize: 9,
    letterSpacing: 1,
    color: colors.sage,
  },
  progress: {
    height: 5,
    backgroundColor: colors.panelStrong,
    borderRadius: 5,
    marginTop: 8,
    marginBottom: 21,
    overflow: "hidden",
  },
  progressFill: { height: 5, backgroundColor: colors.primary },
  helper: {
    fontFamily: font.body,
    fontSize: 12,
    lineHeight: 18,
    color: colors.muted,
    marginTop: 6,
    marginBottom: 12,
  },
  destination: {
    fontFamily: font.semibold,
    fontSize: 13,
    color: colors.green,
    marginTop: 6,
  },
  choices: { gap: 8 },
  choice: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 0,
    paddingVertical: 13,
  },
  choiceSelected: {
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: "#fff9f5",
  },
  choiceText: { fontFamily: font.semibold, color: colors.ink, fontSize: 13 },
  heading: {
    fontFamily: font.displayBold,
    color: colors.ink,
    fontSize: 19,
    marginTop: 21,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 15,
    paddingHorizontal: 13,
    backgroundColor: "#fff",
    color: colors.ink,
    fontFamily: font.body,
    marginTop: 10,
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  question: { marginTop: 18, gap: 10 },
  questionTitle: { fontFamily: font.display, color: colors.ink, fontSize: 16 },
  interests: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 },
  footer: { marginTop: 23, paddingBottom: 10 },
  skip: { alignItems: "center", padding: 13 },
  skipText: { fontFamily: font.semibold, color: colors.sage, fontSize: 12 },
});
