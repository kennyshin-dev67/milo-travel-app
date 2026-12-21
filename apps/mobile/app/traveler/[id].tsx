import { useState } from "react";
import {
  Alert,
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import {
  Avatar,
  Body,
  Button,
  Card,
  Page,
  PreviewNotice,
  SectionTitle,
  Title,
  photo,
} from "@/components/ui";
import { colors, font } from "@/lib/theme";
import { usePreview } from "@/lib/state";
import { demoTravelers } from "@/lib/demo-data";
export default function Traveler() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const demo = demoTravelers.find((p) => p.id === id) ?? demoTravelers[0];
  const person = {
    ...demo,
    place: demo.destination,
    img: demo.image,
    match: Math.max(82, 97 - demoTravelers.indexOf(demo)),
    plans: demo.interests.slice(0, 2),
  };
  const { state, update } = usePreview();
  const connected = state.connected.includes(person.name);
  const accepted = state.accepted.includes(person.name);
  function connect() {
    if (connected) return;
    update((p) => ({ ...p, connected: [...p.connected, person.name] }));
    Alert.alert(
      "Connection request saved",
      "This is a local preview. The other traveler has not accepted yet.",
    );
  }
  function accept() {
    update((p) => ({ ...p, accepted: [...p.accepted, person.name] }));
  }
  function message() {
    if (!accepted) {
      Alert.alert(
        "Connection needed",
        "Messages unlock after both travelers accept. Use “Accept in preview” to simulate the other traveler’s consent.",
      );
      return;
    }
    router.push({
      pathname: "/chat/[id]",
      params: { id: person.id },
    });
  }
  return (
    <Page>
      <PreviewNotice />
      <View style={s.top}>
        <Pressable onPress={() => router.back()} style={s.icon}>
          <MaterialCommunityIcons
            name="arrow-left"
            size={21}
            color={colors.ink}
          />
        </Pressable>
        <Text style={s.topTitle}>Traveler profile</Text>
        <Pressable
          onPress={() =>
            Alert.alert(
              "Report traveler",
              "Private safety reporting is not connected in this preview.",
            )
          }
          style={s.icon}
        >
          <MaterialCommunityIcons
            name="shield-alert-outline"
            size={20}
            color={colors.ink}
          />
        </Pressable>
      </View>
      <ImageBackground
        source={{ uri: person.img }}
        style={s.cover}
        imageStyle={{ borderRadius: 25 }}
      >
        <View style={s.coverScrim} />
        <View style={s.coverBtns}>
          <Text style={s.verified}>
            <MaterialCommunityIcons
              name="shield-check"
              size={14}
              color="#fff"
            />{" "}
            SAMPLE PROFILE
          </Text>
          <Pressable
            onPress={() =>
              Alert.alert("Share profile", "Sharing is unavailable in preview.")
            }
          >
            <MaterialCommunityIcons
              name="share-variant"
              size={20}
              color="#fff"
            />
          </Pressable>
        </View>
        <Text style={s.coverName}>
          {person.name}, {person.age}
        </Text>
      </ImageBackground>
      <View style={s.status}>
        <View style={s.greenDot} />
        <Text style={s.statusText}>
          Demo traveler · Plans for {person.place}
        </Text>
      </View>
      <Card style={s.match}>
        <View style={s.matchHead}>
          <View>
            <Text style={s.overline}>TRAVEL CHEMISTRY</Text>
            <Text style={s.score}>
              {person.match}
              <Text style={s.percent}>%</Text>
            </Text>
          </View>
          <View style={s.matchCopy}>
            <Text style={s.matchTitle}>A lovely fit for your trip</Text>
            <Text style={s.matchBody}>
              Similar pace, flexible plans, and shared love of local food.
            </Text>
          </View>
        </View>
        <View style={s.tagrow}>
          <Text style={s.tag}>Early Riser</Text>
          <Text style={s.tag}>Flashpacker</Text>
          <Text style={s.tag}>Photography</Text>
        </View>
      </Card>
      <SectionTitle>About {person.name.split(" ")[0]}</SectionTitle>
      <Body>{person.bio}</Body>
      <SectionTitle>Next adventure</SectionTitle>
      <Card style={s.next}>
        <View style={{ flex: 1 }}>
          <Text style={s.nextTitle}>{person.place}</Text>
          <Text style={s.small}>October · dates flexible</Text>
        </View>
        <MaterialCommunityIcons
          name="map-marker"
          size={20}
          color={colors.primary}
        />
      </Card>
      <SectionTitle>Travel style & vibes</SectionTitle>
      <View style={s.vibes}>
        {[
          "Early Riser 🌅",
          "Local food 🍜",
          "Film photos 📷",
          "Easy pace 🚶",
        ].map((t) => (
          <Text key={t} style={s.vibe}>
            {t}
          </Text>
        ))}
      </View>
      <SectionTitle>Recent travel moments</SectionTitle>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 10 }}
      >
        {person.plans.map((x, i) => (
          <View key={x} style={s.moment}>
            <Text style={s.momentN}>0{i + 1}</Text>
            <Text style={s.momentT}>{x}</Text>
          </View>
        ))}
      </ScrollView>
      <View style={s.actions}>
        <Pressable onPress={message} style={s.message}>
          <MaterialCommunityIcons
            name="chat-outline"
            size={21}
            color={colors.sage}
          />
        </Pressable>
        <Button
          onPress={connect}
          icon={
            accepted
              ? "check"
              : connected
                ? "clock-outline"
                : "account-plus-outline"
          }
        >
          {accepted
            ? "Connected"
            : connected
              ? "Request sent"
              : "Connect & invite to trip"}
        </Button>
      </View>
      {connected && !accepted && (
        <Pressable onPress={accept} style={s.accept}>
          <Text style={s.acceptText}>Preview other traveler’s acceptance</Text>
        </Pressable>
      )}
      {accepted && (
        <Text style={s.accepted}>✓ Mutual connection · preview state</Text>
      )}
    </Page>
  );
}
const s = StyleSheet.create({
  top: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 12,
  },
  icon: {
    width: 39,
    height: 39,
    borderRadius: 20,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  topTitle: { fontFamily: font.display, fontSize: 17, color: colors.ink },
  cover: { height: 300, justifyContent: "space-between", padding: 15 },
  coverScrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(13,23,17,.26)",
    borderRadius: 25,
  },
  coverBtns: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  verified: {
    overflow: "hidden",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 7,
    backgroundColor: "rgba(64,104,64,.9)",
    fontFamily: font.bold,
    color: "#fff",
    fontSize: 9,
    letterSpacing: 0.4,
  },
  coverName: { fontFamily: font.displayBold, fontSize: 30, color: "#fff" },
  status: { flexDirection: "row", alignItems: "center", gap: 7, marginTop: 12 },
  greenDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#74a56b",
  },
  statusText: { fontFamily: font.medium, color: colors.sage, fontSize: 11 },
  match: { marginTop: 13 },
  matchHead: { flexDirection: "row", alignItems: "center", gap: 16 },
  overline: {
    fontFamily: font.bold,
    fontSize: 9,
    letterSpacing: 0.7,
    color: colors.green,
  },
  score: { fontFamily: font.displayBold, fontSize: 34, color: colors.primary },
  percent: { fontSize: 15 },
  matchCopy: { flex: 1 },
  matchTitle: { fontFamily: font.display, fontSize: 15, color: colors.ink },
  matchBody: {
    fontFamily: font.body,
    fontSize: 10,
    color: colors.muted,
    lineHeight: 15,
    marginTop: 4,
  },
  tagrow: { flexDirection: "row", gap: 7, marginTop: 13 },
  tag: {
    overflow: "hidden",
    borderRadius: 18,
    backgroundColor: colors.panel,
    paddingHorizontal: 10,
    paddingVertical: 7,
    fontFamily: font.semibold,
    fontSize: 9,
    color: colors.sage,
  },
  next: { flexDirection: "row", alignItems: "center" },
  nextTitle: { fontFamily: font.display, fontSize: 15, color: colors.ink },
  small: {
    fontFamily: font.body,
    fontSize: 10,
    color: colors.muted,
    marginTop: 4,
  },
  vibes: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  vibe: {
    overflow: "hidden",
    borderRadius: 20,
    paddingHorizontal: 11,
    paddingVertical: 8,
    backgroundColor: "#fff",
    fontFamily: font.semibold,
    fontSize: 10,
    color: colors.sage,
  },
  moment: {
    width: 145,
    height: 100,
    borderRadius: 17,
    backgroundColor: colors.paleSage,
    padding: 13,
    justifyContent: "space-between",
  },
  momentN: { fontFamily: font.displayBold, fontSize: 20, color: colors.green },
  momentT: { fontFamily: font.semibold, fontSize: 11, color: colors.ink },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingTop: 20,
    paddingBottom: 8,
  },
  message: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    backgroundColor: colors.paleSage,
    marginBottom: 7,
  },
  accept: {
    marginBottom: 18,
    padding: 12,
    backgroundColor: colors.paleSage,
    borderRadius: 16,
    alignItems: "center",
  },
  acceptText: { fontFamily: font.bold, fontSize: 11, color: colors.green },
  accepted: {
    fontFamily: font.semibold,
    fontSize: 11,
    color: colors.green,
    textAlign: "center",
    marginBottom: 16,
  },
});
