import {
  Alert,
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Button, PreviewNotice } from "@/components/ui";
import { demoActivities } from "@/lib/demo-data";
import { usePreview } from "@/lib/state";
import { colors, font } from "@/lib/theme";

export default function Activity() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const activity =
    demoActivities.find((item) => item.id === id) ?? demoActivities[0];
  const { state, update } = usePreview();
  const requested = state.activityRequests.includes(activity.id);
  function request() {
    update((p) => ({
      ...p,
      activityRequests: requested
        ? p.activityRequests.filter((x) => x !== activity.id)
        : [...p.activityRequests, activity.id],
    }));
    Alert.alert(
      requested ? "Local request removed" : "Request saved · preview",
      requested
        ? "This only changes your on-device demo state."
        : "The organizer was not notified. A place is not reserved or confirmed.",
    );
  }
  return (
    <View style={s.root}>
      <ImageBackground source={{ uri: activity.image }} style={s.hero}>
        <View style={s.shade} />
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Back"
          style={s.back}
        >
          <MaterialCommunityIcons
            name="arrow-left"
            size={22}
            color={colors.ink}
          />
        </Pressable>
        <Text style={s.heroTitle}>{activity.name}</Text>
      </ImageBackground>
      <View style={s.content}>
        <PreviewNotice />
        <View style={s.meta}>
          <View>
            <Text style={s.date}>{activity.date}</Text>
            <Text style={s.place}>{activity.destination}</Text>
          </View>
          <Text style={s.price}>{activity.cost}</Text>
        </View>
        <Text style={s.description}>{activity.description}</Text>
        <View style={s.facts}>
          <Text style={s.fact}>{activity.interest}</Text>
          <Text style={s.fact}>{activity.groupSize}</Text>
        </View>
        <Button
          onPress={request}
          icon={requested ? "clock-check-outline" : "account-plus-outline"}
        >
          {requested ? "Request saved · preview" : "Ask to join"}
        </Button>
        <Text style={s.note}>
          Demo activity · no organizer is notified and no spot is reserved.
        </Text>
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  hero: { height: "52%", justifyContent: "flex-end", padding: 20 },
  shade: { ...StyleSheet.absoluteFill, backgroundColor: "rgba(11,18,14,.25)" },
  back: {
    position: "absolute",
    top: 52,
    left: 18,
    width: 42,
    height: 42,
    borderRadius: 22,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  heroTitle: { fontFamily: font.displayBold, color: "#fff", fontSize: 28 },
  content: { flex: 1, padding: 19 },
  meta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  date: { fontFamily: font.semibold, color: colors.green, fontSize: 12 },
  place: {
    fontFamily: font.medium,
    color: colors.muted,
    fontSize: 11,
    marginTop: 4,
  },
  price: { fontFamily: font.displayBold, color: colors.ink, fontSize: 15 },
  description: {
    fontFamily: font.body,
    color: colors.ink,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 18,
  },
  facts: { flexDirection: "row", gap: 8, marginVertical: 18 },
  fact: {
    fontFamily: font.semibold,
    color: colors.sage,
    backgroundColor: colors.paleSage,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 18,
    overflow: "hidden",
    fontSize: 10,
  },
  note: {
    fontFamily: font.body,
    color: colors.dim,
    textAlign: "center",
    fontSize: 9,
    marginTop: 12,
  },
});
