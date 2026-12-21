import { useMemo } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { demoTravelers } from "@/lib/demo-data";
import { colors, font } from "@/lib/theme";

export function TravelerMap({
  onSelect,
  fullScreen = false,
  interest = "All",
  dateFilter = "Any time",
}: {
  onSelect: (id: string) => void;
  fullScreen?: boolean;
  interest?: string;
  dateFilter?: string;
}) {
  const people = useMemo(
    () =>
      interest === "All"
        ? demoTravelers
        : demoTravelers.filter((person) =>
            person.interests.some(
              (tag) => tag.toLowerCase() === interest.toLowerCase(),
            ),
          ),
    [interest],
  );
  const datedPeople = people.filter((person) =>
    dateFilter === "Any time"
      ? true
      : dateFilter === "October"
        ? person.dates.toLowerCase().includes("oct")
        : ["jun", "jul", "aug"].some((month) =>
            person.dates.toLowerCase().includes(month),
          ),
  );

  return (
    <View style={[s.setup, fullScreen && s.setupFull]}>
      <View style={s.miniMap}>
        <View style={s.land} />
        <View style={s.water} />
        {datedPeople.slice(0, 18).map((person, i) => (
          <Pressable
            key={person.id}
            accessibilityRole="button"
            accessibilityLabel={`Open demo traveler ${person.name}`}
            onPress={() => onSelect(person.id)}
            style={[
              s.dummyPin,
              {
                left: `${8 + ((i * 29) % 82)}%`,
                top: `${12 + ((i * 37) % 72)}%`,
              },
            ]}
          >
            <Image source={{ uri: person.image }} style={s.dummyImage} />
          </Pressable>
        ))}
        <View style={s.mapBadge}>
          <Text style={s.mapBadgeText}>TRAVELERS · SAMPLE LOCATIONS</Text>
        </View>
      </View>
      <View style={s.caption}>
        <Text style={s.setupTitle}>Traveler pulse</Text>
        <Text style={s.setupBody}>
          Tap a traveler to open their profile. Pins show approximate demo
          locations, never a home address.
        </Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  setup: {
    height: 210,
    backgroundColor: colors.paleSage,
    borderRadius: 20,
    overflow: "hidden",
    justifyContent: "flex-end",
    padding: 15,
  },
  setupFull: { flex: 1, height: undefined, borderRadius: 0, padding: 18 },
  miniMap: {
    ...StyleSheet.absoluteFill,
    overflow: "hidden",
    backgroundColor: "#dce9e4",
  },
  land: {
    position: "absolute",
    top: "13%",
    left: "-12%",
    width: "78%",
    height: "76%",
    backgroundColor: "#c4d6c5",
    borderRadius: 999,
    transform: [{ rotate: "-14deg" }],
  },
  water: {
    position: "absolute",
    top: "-28%",
    right: "-20%",
    width: "62%",
    height: "91%",
    backgroundColor: "#b6d9d5",
    borderRadius: 999,
    transform: [{ rotate: "16deg" }],
  },
  dummyPin: {
    position: "absolute",
    width: 42,
    height: 42,
    borderRadius: 23,
    borderWidth: 3,
    borderColor: "#fff",
    overflow: "hidden",
    elevation: 3,
    boxShadow: "0 2px 8px #23352b44",
  },
  dummyImage: { width: "100%", height: "100%" },
  mapBadge: {
    position: "absolute",
    left: 14,
    top: 14,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 15,
    backgroundColor: "#ffffffec",
  },
  mapBadgeText: {
    color: colors.green,
    fontFamily: font.semibold,
    fontSize: 9,
    letterSpacing: 0.5,
  },
  caption: {
    padding: 12,
    borderRadius: 15,
    backgroundColor: "#ffffffef",
  },
  setupTitle: {
    fontFamily: font.display,
    fontSize: 15,
    color: colors.ink,
  },
  setupBody: {
    fontFamily: font.body,
    fontSize: 11,
    lineHeight: 16,
    color: colors.muted,
    marginTop: 4,
  },
});
