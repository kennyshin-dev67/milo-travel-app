import {
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { destinations } from "@/lib/demo-data";
import { usePreview } from "@/lib/state";
import { colors, font } from "@/lib/theme";

export default function SavedPlaces() {
  const { state, update } = usePreview();
  const items = state.savedPlaces.map(
    (id) =>
      state.savedPlaceDetails.find((x) => x.id === id) ??
      destinations.find((x) => x.id === id) ?? {
        id,
        title: id.replaceAll("-", " "),
        subtitle: "Saved from search",
        image:
          "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=85",
      },
  );
  return (
    <View style={s.root}>
      <View style={s.header}>
        <Pressable onPress={() => router.back()} accessibilityLabel="Back">
          <MaterialCommunityIcons
            name="arrow-left"
            size={23}
            color={colors.ink}
          />
        </Pressable>
        <Text style={s.title}>Saved places</Text>
        <View style={{ width: 24 }} />
      </View>
      <ScrollView contentContainerStyle={s.list}>
        {items.map((place) => (
          <View key={place.id} style={s.wrap}>
            <Pressable
              onPress={() =>
                router.push({
                  pathname: "/destination/[id]",
                  params: { id: place.id, title: place.title },
                })
              }
            >
              <ImageBackground
                source={{ uri: place.image }}
                style={s.card}
                imageStyle={{ borderRadius: 21 }}
              >
                <View style={s.shade} />
                <Text style={s.place}>{place.title}</Text>
                <Text style={s.sub}>{place.subtitle}</Text>
              </ImageBackground>
            </Pressable>
            <Pressable
              onPress={() =>
                update((p) => ({
                  ...p,
                  savedPlaces: p.savedPlaces.filter((x) => x !== place.id),
                  savedPlaceDetails: p.savedPlaceDetails.filter(
                    (x) => x.id !== place.id,
                  ),
                }))
              }
              accessibilityLabel="Remove saved place"
              style={s.remove}
            >
              <MaterialCommunityIcons
                name="bookmark-minus-outline"
                color={colors.ink}
                size={19}
              />
            </Pressable>
          </View>
        ))}
        {!items.length ? (
          <View style={s.empty}>
            <MaterialCommunityIcons
              name="bookmark-outline"
              size={34}
              color={colors.sage}
            />
            <Text style={s.emptyTitle}>Keep the places you love</Text>
            <Text style={s.sub}>
              Save a destination from Discover or Explore.
            </Text>
            <Pressable
              onPress={() => router.replace("/(tabs)/discover")}
              style={s.discover}
            >
              <Text style={s.discoverText}>Find a place</Text>
            </Pressable>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface, paddingTop: 48 },
  header: {
    height: 45,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  title: { fontFamily: font.displayBold, fontSize: 20, color: colors.ink },
  list: { padding: 15, gap: 12 },
  wrap: { height: 175 },
  card: { height: "100%", justifyContent: "flex-end", padding: 15 },
  shade: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(15,20,16,.25)",
    borderRadius: 21,
  },
  place: {
    fontFamily: font.displayBold,
    fontSize: 21,
    color: "#fff",
    textTransform: "capitalize",
  },
  sub: {
    fontFamily: font.medium,
    color: colors.muted,
    fontSize: 11,
    marginTop: 4,
  },
  remove: {
    position: "absolute",
    right: 10,
    top: 10,
    width: 36,
    height: 36,
    backgroundColor: "#fff",
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  empty: { alignItems: "center", paddingTop: 60 },
  emptyTitle: {
    fontFamily: font.displayBold,
    color: colors.ink,
    fontSize: 20,
    marginTop: 10,
  },
  discover: {
    backgroundColor: colors.green,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 20,
    marginTop: 17,
  },
  discoverText: { color: "#fff", fontFamily: font.semibold },
});
