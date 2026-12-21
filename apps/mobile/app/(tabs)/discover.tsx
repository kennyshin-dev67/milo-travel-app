import { useEffect, useMemo, useState } from "react";
import {
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { router } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Avatar, Page, PreviewNotice, SectionTitle } from "@/components/ui";
import { TravelerMap } from "@/components/traveler-map";
import { demoActivities, demoTravelers, destinations } from "@/lib/demo-data";
import { PlaceSuggestion, searchPlaces } from "@/lib/places";
import { usePreview } from "@/lib/state";
import { colors, font } from "@/lib/theme";

export default function Discover() {
  const [query, setQuery] = useState("");
  const [remote, setRemote] = useState<PlaceSuggestion[]>([]);
  const [searching, setSearching] = useState(false);
  const { state, update } = usePreview();
  useEffect(() => {
    if (query.trim().length < 3) {
      setRemote([]);
      return;
    }
    const timer = setTimeout(() => {
      setSearching(true);
      void searchPlaces(query)
        .then(setRemote)
        .finally(() => setSearching(false));
    }, 350);
    return () => clearTimeout(timer);
  }, [query]);

  const localPlaces = useMemo(() => {
    if (!query.trim()) return [];
    return destinations.filter((place) =>
      `${place.title} ${place.subtitle}`
        .toLowerCase()
        .includes(query.toLowerCase()),
    );
  }, [query]);
  const people = useMemo(() => {
    let matches = demoTravelers;
    if (state.destination) {
      const destinationTerm =
        state.destination.split(",").at(-1)?.trim() ?? state.destination;
      matches = matches.filter(
        (p) =>
          p.destination.toLowerCase().includes(destinationTerm.toLowerCase()) ||
          p.destination.toLowerCase().includes(state.destination.toLowerCase()),
      );
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      matches = matches.filter((p) =>
        `${p.name} ${p.destination} ${p.interests.join(" ")}`
          .toLowerCase()
          .includes(q),
      );
    }
    return matches;
  }, [query, state.destination]);

  const openPlace = (place: PlaceSuggestion) => {
    update((p) => ({
      ...p,
      destination: `${place.title}${place.subtitle ? `, ${place.subtitle}` : ""}`,
      destinationPlaceId: place.id,
    }));
    router.push({
      pathname: "/destination/[id]",
      params: { id: place.id, title: place.title },
    });
  };
  const toggleSave = (id: string) =>
    update((p) => {
      const place = destinations.find((item) => item.id === id);
      const removing = p.savedPlaces.includes(id);
      return {
        ...p,
        savedPlaces: removing
          ? p.savedPlaces.filter((x) => x !== id)
          : [...p.savedPlaces, id],
        savedPlaceDetails: removing
          ? p.savedPlaceDetails.filter((item) => item.id !== id)
          : place
            ? [...p.savedPlaceDetails.filter((item) => item.id !== id), place]
            : p.savedPlaceDetails,
      };
    });
  const suggestions: PlaceSuggestion[] = [
    ...localPlaces.map((p) => ({
      id: p.id,
      title: p.title,
      subtitle: p.subtitle,
    })),
    ...remote.filter((r) => !localPlaces.some((p) => p.id === r.id)),
  ];

  return (
    <Page>
      <PreviewNotice />
      <View style={s.header}>
        <View>
          <Text style={s.wordmark}>milo</Text>
          <Text style={s.tagline}>Go places. Find your people.</Text>
        </View>
        <Pressable
          onPress={() => router.push("/(tabs)/profile")}
          accessibilityRole="button"
          accessibilityLabel="Open profile"
        >
          <Avatar size={42} />
        </Pressable>
      </View>

      <View style={s.search}>
        <MaterialCommunityIcons name="magnify" size={21} color={colors.sage} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search places, parks, cafés…"
          placeholderTextColor={colors.dim}
          style={s.input}
          returnKeyType="search"
        />
        {query.length > 0 ? (
          <Pressable
            onPress={() => setQuery("")}
            accessibilityLabel="Clear search"
          >
            <MaterialCommunityIcons
              name="close-circle"
              size={19}
              color={colors.dim}
            />
          </Pressable>
        ) : null}
      </View>
      {query.length > 0 ? (
        <View style={s.suggestions}>
          {suggestions.slice(0, 4).map((item) => (
            <Pressable
              key={item.id}
              onPress={() => openPlace(item)}
              style={s.suggestion}
            >
              <MaterialCommunityIcons
                name="map-marker-outline"
                color={colors.coral}
                size={19}
              />
              <View style={{ flex: 1 }}>
                <Text style={s.suggestionTitle}>{item.title}</Text>
                <Text style={s.suggestionSub}>{item.subtitle}</Text>
              </View>
              <MaterialCommunityIcons
                name="arrow-top-left"
                color={colors.dim}
                size={17}
              />
            </Pressable>
          ))}
          {!suggestions.length ? (
            <Pressable
              onPress={() =>
                openPlace({
                  id: query.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
                  title: query,
                  subtitle: "Selected place",
                })
              }
              style={s.suggestion}
            >
              <MaterialCommunityIcons
                name={searching ? "loading" : "map-search-outline"}
                color={colors.coral}
                size={19}
              />
              <Text style={[s.suggestionTitle, { flex: 1 }]}>
                {searching ? "Searching places…" : `Explore “${query}”`}
              </Text>
              <MaterialCommunityIcons
                name="arrow-right"
                color={colors.dim}
                size={17}
              />
            </Pressable>
          ) : null}
          <Text style={s.searchHint}>
            {process.env.EXPO_PUBLIC_API_BASE_URL
              ? "Google Places results · secure server connection"
              : "Local places · connect the API for global search"}
          </Text>
        </View>
      ) : null}

      <SectionTitle
        action="See all"
        onAction={() => router.push("/destinations")}
      >
        Trending destinations
      </SectionTitle>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.destinations}
      >
        {destinations.slice(0, 5).map((place) => {
          const saved = state.savedPlaces.includes(place.id);
          return (
            <View key={place.id} style={s.destinationWrap}>
              <Pressable
                onPress={() =>
                  openPlace({
                    id: place.id,
                    title: place.title,
                    subtitle: place.subtitle,
                  })
                }
              >
                <ImageBackground
                  source={{ uri: place.image }}
                  style={s.destination}
                  imageStyle={{ borderRadius: 23 }}
                >
                  <View style={s.photoShade} />
                  <View style={s.placeCopy}>
                    <Text style={s.placeName}>{place.title}</Text>
                    <Text style={s.placeSub}>{place.subtitle}</Text>
                  </View>
                </ImageBackground>
              </Pressable>
              <Pressable
                onPress={() => toggleSave(place.id)}
                accessibilityRole="button"
                accessibilityLabel={
                  saved
                    ? `Remove ${place.title} from Saved Places`
                    : `Save ${place.title}`
                }
                style={s.save}
              >
                <MaterialCommunityIcons
                  name={saved ? "bookmark" : "bookmark-outline"}
                  color={colors.ink}
                  size={19}
                />
              </Pressable>
            </View>
          );
        })}
      </ScrollView>

      <View style={s.pulseHead}>
        <View>
          <Text style={s.sectionTitle}>Traveler pulse</Text>
          <Text style={s.sectionSub}>People exploring, at city level</Text>
        </View>
        <Pressable onPress={() => router.push("/map")} style={s.expand}>
          <MaterialCommunityIcons
            name="arrow-expand"
            size={18}
            color={colors.sage}
          />
        </Pressable>
      </View>
      <TravelerMap
        onSelect={(id) =>
          router.push({ pathname: "/traveler/[id]", params: { id } })
        }
      />

      <SectionTitle action={`${people.length} nearby`}>
        Travelers seeking mates
      </SectionTitle>
      {people.slice(0, 12).map((person) => (
        <Pressable
          key={person.id}
          onPress={() =>
            router.push({
              pathname: "/traveler/[id]",
              params: { id: person.id },
            })
          }
          style={s.person}
        >
          <Avatar uri={person.image} size={66} ring />
          <View style={s.personCopy}>
            <View style={s.personTop}>
              <Text style={s.personName}>
                {person.name}, {person.age}
              </Text>
              <Text style={s.match}>92% fit</Text>
            </View>
            <Text style={s.personDestination}>{person.destination}</Text>
            <Text style={s.personMeta}>
              {person.dates} · {person.interests.slice(0, 2).join(" · ")}
            </Text>
          </View>
          <MaterialCommunityIcons
            name="chevron-right"
            color={colors.sage}
            size={22}
          />
        </Pressable>
      ))}
      {!people.length ? (
        <Text style={s.empty}>
          No sample travelers found for that place yet.
        </Text>
      ) : null}
      <SectionTitle
        action="See all"
        onAction={() => router.push("/activities")}
      >
        Small-group plans
      </SectionTitle>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.destinations}
      >
        {demoActivities.slice(0, 3).map((activity) => (
          <Pressable
            key={activity.id}
            onPress={() =>
              router.push({
                pathname: "/activity/[id]",
                params: { id: activity.id },
              })
            }
          >
            <ImageBackground
              source={{ uri: activity.image }}
              style={s.activity}
              imageStyle={{ borderRadius: 20 }}
            >
              <View style={s.photoShade} />
              <View style={s.placeCopy}>
                <Text style={s.placeName}>{activity.name}</Text>
                <Text style={s.placeSub}>
                  {activity.date} · {activity.destination}
                </Text>
              </View>
            </ImageBackground>
          </Pressable>
        ))}
      </ScrollView>
      <View style={{ height: 15 }} />
    </Page>
  );
}

const s = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 17,
  },
  wordmark: {
    fontFamily: font.displayBold,
    fontSize: 31,
    letterSpacing: -1.4,
    color: colors.green,
    lineHeight: 33,
  },
  tagline: {
    fontFamily: font.medium,
    fontSize: 10,
    color: colors.muted,
    marginTop: 3,
  },
  search: {
    height: 54,
    borderRadius: 19,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 14,
    flexDirection: "row",
    gap: 9,
    alignItems: "center",
  },
  input: { flex: 1, fontFamily: font.body, color: colors.ink, fontSize: 13 },
  suggestions: {
    backgroundColor: "#fff",
    borderRadius: 18,
    marginTop: 7,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: colors.line,
  },
  suggestion: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  suggestionTitle: {
    fontFamily: font.semibold,
    color: colors.ink,
    fontSize: 12,
  },
  suggestionSub: {
    fontFamily: font.body,
    color: colors.dim,
    fontSize: 10,
    marginTop: 2,
  },
  searchHint: {
    fontFamily: font.body,
    color: colors.dim,
    fontSize: 9,
    textAlign: "right",
    paddingVertical: 5,
  },
  destinations: { gap: 12, paddingBottom: 3 },
  destinationWrap: { width: 250, height: 185 },
  activity: {
    width: 250,
    height: 150,
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  destination: {
    width: "100%",
    height: "100%",
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  photoShade: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(13,23,17,.25)",
    borderRadius: 23,
  },
  placeCopy: { padding: 15, paddingRight: 45 },
  placeName: { color: "#fff", fontFamily: font.displayBold, fontSize: 19 },
  placeSub: {
    color: "#fff",
    fontFamily: font.medium,
    fontSize: 10,
    marginTop: 2,
  },
  save: {
    position: "absolute",
    right: 10,
    top: 10,
    width: 35,
    height: 35,
    backgroundColor: "#ffffffed",
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  pulseHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 23,
    marginBottom: 10,
  },
  sectionTitle: {
    fontFamily: font.displayBold,
    fontSize: 20,
    color: colors.ink,
  },
  sectionSub: {
    fontFamily: font.body,
    color: colors.muted,
    fontSize: 11,
    marginTop: 2,
  },
  expand: {
    width: 39,
    height: 39,
    backgroundColor: colors.paleSage,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  person: {
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 12,
    marginBottom: 9,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  personCopy: { flex: 1 },
  personTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 5,
    alignItems: "center",
  },
  personName: { fontFamily: font.display, color: colors.ink, fontSize: 14 },
  match: { fontFamily: font.bold, color: colors.green, fontSize: 10 },
  personDestination: {
    fontFamily: font.semibold,
    color: colors.sage,
    fontSize: 11,
    marginTop: 3,
  },
  personMeta: {
    fontFamily: font.body,
    color: colors.dim,
    fontSize: 9,
    marginTop: 3,
  },
  empty: {
    color: colors.muted,
    fontFamily: font.body,
    textAlign: "center",
    padding: 20,
  },
});
