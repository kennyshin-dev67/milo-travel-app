import {
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  View,
  Alert,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Button, PreviewNotice } from "@/components/ui";
import { destinations } from "@/lib/demo-data";
import { usePreview } from "@/lib/state";
import { colors, font } from "@/lib/theme";

export default function Destination() {
  const { id, title: queryTitle } = useLocalSearchParams<{
    id: string;
    title?: string;
  }>();
  const { state, update } = usePreview();
  const place = destinations.find((item) => item.id === id);
  const title =
    place?.title ??
    queryTitle ??
    String(id ?? "Explore this place").replaceAll("-", " ");
  const saved = state.savedPlaces.includes(String(id ?? title));
  const toggleSaved = () =>
    update((p) => ({
      ...p,
      savedPlaces: saved
        ? p.savedPlaces.filter((x) => x !== String(id ?? title))
        : [...p.savedPlaces, String(id ?? title)],
      savedPlaceDetails: saved
        ? p.savedPlaceDetails.filter((item) => item.id !== String(id ?? title))
        : [
            ...p.savedPlaceDetails.filter(
              (item) => item.id !== String(id ?? title),
            ),
            {
              id: String(id ?? title),
              title,
              subtitle: place?.subtitle ?? "Saved place",
              image:
                place?.image ??
                "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=85",
            },
          ],
    }));
  return (
    <View style={s.root}>
      <ImageBackground
        source={{
          uri:
            place?.image ??
            "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=85",
        }}
        style={s.hero}
      >
        <View style={s.shade} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={() => router.back()}
          style={s.back}
        >
          <MaterialCommunityIcons
            name="arrow-left"
            size={22}
            color={colors.ink}
          />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={saved ? "Remove from saved places" : "Save place"}
          onPress={toggleSaved}
          style={s.save}
        >
          <MaterialCommunityIcons
            name={saved ? "bookmark" : "bookmark-outline"}
            size={21}
            color={colors.primary}
          />
        </Pressable>
        <Text style={s.heroTitle}>{title}</Text>
      </ImageBackground>
      <View style={s.content}>
        <PreviewNotice />
        <Text style={s.subtitle}>
          {place?.subtitle ?? "A place to discover"}
        </Text>
        <Text style={s.body}>
          Find a little inspiration, save this place, and see who is planning to
          explore nearby.
        </Text>
        <Button
          onPress={() => {
            update((p) => ({
              ...p,
              destination: title,
              destinationPlaceId: place?.id ?? String(id ?? ""),
            }));
            router.replace("/(tabs)/discover");
          }}
        >
          Find travel mates
        </Button>
        <Pressable style={s.secondary} onPress={() => router.push("/map")}>
          <MaterialCommunityIcons
            name="map-outline"
            size={19}
            color={colors.sage}
          />
          <Text style={s.secondaryText}>See traveler pulse</Text>
        </Pressable>
        {state.joined ? (
          <Pressable
            style={s.secondary}
            onPress={() => {
              if (state.tripPlaces.includes(String(id))) {
                Alert.alert(
                  "Already in itinerary",
                  "This place is already saved to the local trip itinerary.",
                );
                return;
              }
              update((p) => ({
                ...p,
                tripPlaces: [...p.tripPlaces, String(id)],
              }));
              Alert.alert(
                "Added to trip · preview",
                `${title} is now in your Japan trip plan on this device.`,
              );
            }}
          >
            <MaterialCommunityIcons
              name="calendar-plus"
              size={19}
              color={colors.sage}
            />
            <Text style={s.secondaryText}>
              {state.tripPlaces.includes(String(id))
                ? "Added to trip"
                : "Add to trip"}
            </Text>
          </Pressable>
        ) : null}
        {!place && (
          <Text style={s.footnote}>
            Exact location selected from search. Configure server-side Google
            Places for place photos and map coordinates.
          </Text>
        )}
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  hero: { height: "57%", justifyContent: "flex-end", padding: 22 },
  shade: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(20,25,21,.25)",
  },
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
  save: {
    position: "absolute",
    top: 52,
    right: 18,
    width: 42,
    height: 42,
    borderRadius: 22,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  heroTitle: {
    fontFamily: font.displayBold,
    color: "#fff",
    fontSize: 32,
    textTransform: "capitalize",
  },
  content: { flex: 1, padding: 21 },
  subtitle: {
    fontFamily: font.display,
    fontSize: 20,
    color: colors.ink,
    marginTop: 10,
  },
  body: {
    fontFamily: font.body,
    fontSize: 13,
    lineHeight: 19,
    color: colors.muted,
    marginVertical: 12,
  },
  secondary: {
    alignSelf: "center",
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    padding: 15,
  },
  secondaryText: { fontFamily: font.semibold, color: colors.sage },
  footnote: {
    fontFamily: font.body,
    color: colors.dim,
    fontSize: 10,
    textAlign: "center",
  },
});
