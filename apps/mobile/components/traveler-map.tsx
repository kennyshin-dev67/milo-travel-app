import { useMemo, useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";
import Constants from "expo-constants";
import { demoTravelers } from "@/lib/demo-data";
import { colors, font } from "@/lib/theme";

const configured = Boolean(Constants.expoConfig?.extra?.googleMapsConfigured);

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
  const [selected, setSelected] = useState<string | null>(null);
  const people = useMemo(
    () =>
      interest === "All"
        ? demoTravelers
        : demoTravelers.filter((p) =>
            p.interests.some(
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

  if (!configured) {
    return (
      <View style={[s.setup, fullScreen && s.setupFull]}>
        <View style={s.miniMap}>
          <View style={s.land} />
          {datedPeople.slice(0, 8).map((person, i) => (
            <Pressable
              key={person.id}
              accessibilityRole="button"
              accessibilityLabel={`Open demo traveler ${person.name}`}
              onPress={() => onSelect(person.id)}
              style={[
                s.dummyPin,
                { left: 14 + ((i * 37) % 240), top: 18 + ((i * 19) % 112) },
              ]}
            >
              <Image source={{ uri: person.image }} style={s.dummyImage} />
            </Pressable>
          ))}
        </View>
        <Text style={s.setupTitle}>
          Connect Google Maps to see traveler pins
        </Text>
        <Text style={s.setupBody}>
          The sample profiles are city-level demo locations. No real-time or
          home addresses are shown.
        </Text>
      </View>
    );
  }

  return (
    <View style={[s.map, fullScreen && s.mapFull]}>
      <MapView
        provider={PROVIDER_GOOGLE}
        style={StyleSheet.absoluteFill}
        initialRegion={{
          latitude: 24,
          longitude: 12,
          latitudeDelta: 110,
          longitudeDelta: 130,
        }}
        showsCompass
        showsScale
        toolbarEnabled={false}
        onPress={() => setSelected(null)}
      >
        {datedPeople.map((person) => (
          <Marker
            key={person.id}
            coordinate={{
              latitude: person.latitude,
              longitude: person.longitude,
            }}
            onPress={() => setSelected(person.id)}
            tracksViewChanges={false}
          >
            <View
              style={[s.marker, selected === person.id && s.markerSelected]}
            >
              <Image source={{ uri: person.image }} style={s.markerImage} />
            </View>
          </Marker>
        ))}
      </MapView>
      {selected ? (
        <View style={s.callout}>
          <Text onPress={() => onSelect(selected)} style={s.calloutText}>
            {demoTravelers.find((p) => p.id === selected)?.name} · View profile
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  map: {
    height: 210,
    overflow: "hidden",
    borderRadius: 20,
    backgroundColor: colors.panel,
  },
  mapFull: { flex: 1, borderRadius: 0 },
  marker: {
    width: 47,
    height: 47,
    borderRadius: 24,
    padding: 3,
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: colors.primary,
    elevation: 5,
  },
  markerSelected: { transform: [{ scale: 1.12 }], borderColor: colors.green },
  markerImage: { width: "100%", height: "100%", borderRadius: 22 },
  callout: {
    position: "absolute",
    bottom: 14,
    left: 14,
    right: 14,
    padding: 14,
    backgroundColor: "#fff",
    borderRadius: 16,
    elevation: 8,
  },
  calloutText: {
    fontFamily: font.semibold,
    color: colors.ink,
    textAlign: "center",
  },
  setup: {
    height: 210,
    backgroundColor: colors.paleSage,
    borderRadius: 20,
    overflow: "hidden",
    justifyContent: "flex-end",
    padding: 15,
  },
  setupFull: { flex: 1, height: undefined, borderRadius: 0 },
  setupTitle: {
    fontFamily: font.display,
    fontSize: 15,
    color: colors.ink,
    marginTop: 8,
  },
  setupBody: {
    fontFamily: font.body,
    fontSize: 11,
    lineHeight: 16,
    color: colors.muted,
    marginTop: 4,
  },
  miniMap: {
    ...StyleSheet.absoluteFill,
    overflow: "hidden",
    backgroundColor: "#e4e8dc",
  },
  land: {
    position: "absolute",
    top: 22,
    left: -25,
    width: 260,
    height: 124,
    backgroundColor: "#cad8c9",
    borderRadius: 90,
    transform: [{ rotate: "-12deg" }],
  },
  dummyPin: {
    position: "absolute",
    width: 31,
    height: 31,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: "#fff",
    overflow: "hidden",
    elevation: 2,
  },
  dummyImage: { width: "100%", height: "100%" },
});
