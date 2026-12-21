import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Chip, PreviewNotice } from "@/components/ui";
import { TravelerMap } from "@/components/traveler-map";
import { colors, font } from "@/lib/theme";

export default function MapScreen() {
  const [interest, setInterest] = useState("All");
  const [dates, setDates] = useState("Any time");
  return (
    <View style={s.root}>
      <View style={s.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to Discover"
          onPress={() => router.back()}
          style={s.back}
        >
          <MaterialCommunityIcons
            name="arrow-left"
            size={23}
            color={colors.ink}
          />
        </Pressable>
        <Text style={s.title}>Traveler pulse</Text>
        <View style={{ width: 42 }} />
      </View>
      <PreviewNotice />
      <View style={s.filters}>
        {["All", "Hiking", "Food", "Photography"].map((x) => (
          <Chip key={x} active={interest === x} onPress={() => setInterest(x)}>
            {x}
          </Chip>
        ))}
      </View>
      <View style={s.filters}>
        {["Any time", "October", "Summer"].map((x) => (
          <Chip key={x} active={dates === x} onPress={() => setDates(x)}>
            {x}
          </Chip>
        ))}
      </View>
      <TravelerMap
        fullScreen
        interest={interest}
        dateFilter={dates}
        onSelect={(id) =>
          router.push({ pathname: "/traveler/[id]", params: { id } })
        }
      />
      <Text style={s.note}>Approximate destination area · demo profiles</Text>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface, paddingTop: 48 },
  header: {
    height: 52,
    paddingHorizontal: 17,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  back: {
    width: 42,
    height: 42,
    borderRadius: 22,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontFamily: font.displayBold, color: colors.ink, fontSize: 19 },
  filters: {
    flexDirection: "row",
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  note: {
    position: "absolute",
    bottom: 17,
    alignSelf: "center",
    backgroundColor: "#ffffffed",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 7,
    color: colors.muted,
    fontFamily: font.medium,
    fontSize: 10,
  },
});
