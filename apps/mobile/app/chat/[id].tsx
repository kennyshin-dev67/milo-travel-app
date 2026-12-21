import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { usePreview } from "@/lib/state";
import { colors, font } from "@/lib/theme";
import { Avatar, Page, PreviewNotice } from "@/components/ui";
import { demoTravelers } from "@/lib/demo-data";
export default function Chat() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [text, setText] = useState("");
  const { state, update } = usePreview();
  const isGroup = id === "group";
  const traveler =
    id === "maya"
      ? demoTravelers[0]
      : demoTravelers.find((person) => person.id === id);
  const title = isGroup ? state.groupName : (traveler?.name ?? "Traveler chat");
  const seeded = isGroup
    ? ["Anyone want to try the tea house?", "Can't wait for the market!"]
    : [
        `Hey ${traveler?.name.split(" ")[0] ?? "there"}! I saw your travel plan.`,
      ];
  const messages = [...seeded, ...(state.messages[String(id)] ?? [])];
  function send(value = text) {
    if (!value.trim()) return;
    update((p) => ({
      ...p,
      messages: {
        ...p.messages,
        [String(id)]: [...(p.messages[String(id)] ?? []), value.trim()],
      },
    }));
    setText("");
  }
  if (isGroup && (state.application !== "APPROVED" || !state.joined))
    return (
      <Page>
        <PreviewNotice />
        <View style={s.head}>
          <Pressable onPress={() => router.back()}>
            <MaterialCommunityIcons
              name="arrow-left"
              size={22}
              color={colors.ink}
            />
          </Pressable>
          <Text style={s.title}>Trip approval needed</Text>
        </View>
        <Text style={s.message}>
          The group chat unlocks after approval and any required video call is
          complete.
        </Text>
        <Text style={s.disclaimer}>
          Apply and preview organizer approval in My Trips. This is sample state
          only.
        </Text>
        <Text style={s.view} onPress={() => router.push("/(tabs)/trips")}>
          Open My Trips
        </Text>
      </Page>
    );
  if (!isGroup && (!traveler || !state.accepted.includes(traveler.name)))
    return (
      <Page>
        <PreviewNotice />
        <View style={s.head}>
          <Pressable onPress={() => router.back()}>
            <MaterialCommunityIcons
              name="arrow-left"
              size={22}
              color={colors.ink}
            />
          </Pressable>
          <Text style={s.title}>Connection needed</Text>
        </View>
        <Text style={s.message}>
          This direct conversation is locked until both travelers accept.
        </Text>
        <Text style={s.disclaimer}>
          Request a connection from Maya profile and use the preview acceptance
          control before sending a message.
        </Text>
        <Text
          style={s.view}
          onPress={() =>
            router.push({
              pathname: "/traveler/[id]",
              params: { id: traveler?.id ?? "maya-chen" },
            })
          }
        >
          Open Maya profile
        </Text>
      </Page>
    );
  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.surface }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Page scroll={false} style={{ paddingHorizontal: 0, paddingTop: 0 }}>
        <View style={s.head}>
          <Pressable onPress={() => router.back()}>
            <MaterialCommunityIcons
              name="arrow-left"
              size={22}
              color={colors.ink}
            />
          </Pressable>
          <Avatar uri={traveler?.image} size={38} />
          <View style={{ flex: 1 }}>
            <Text style={s.title}>{title}</Text>
            <Text style={s.active}>● Preview conversation</Text>
          </View>
          <Pressable
            onPress={() =>
              Alert.alert(
                "Safety",
                "Block and private incident reporting are not connected to the mobile service yet.",
              )
            }
          >
            <MaterialCommunityIcons
              name="shield-alert-outline"
              size={20}
              color={colors.sage}
            />
          </Pressable>
        </View>
        <PreviewNotice />
        <View style={s.context}>
          <MaterialCommunityIcons
            name="map-marker"
            color={colors.primary}
            size={17}
          />
          <Text style={s.contextText}>Autumn in Japan · Kyoto crew</Text>
          <Text style={s.view} onPress={() => router.push("/(tabs)/trips")}>
            View trip
          </Text>
        </View>
        <ScrollView style={s.messages} contentContainerStyle={s.messageContent}>
          {messages.map((m, i) => (
            <View key={i} style={[s.bubble, i % 2 === 0 ? s.theirs : s.mine]}>
              {i % 2 === 0 && <Text style={s.sender}>Maya</Text>}
              <Text style={[s.message, i % 2 === 1 && { color: "#fff" }]}>
                {m}
              </Text>
              <Text style={s.time}>9:4{i}</Text>
            </View>
          ))}
        </ScrollView>
        <View style={s.suggestions}>
          {["Sounds lovely!", "Count me in", "What time?"].map((x) => (
            <Text key={x} onPress={() => send(x)} style={s.suggestion}>
              {x}
            </Text>
          ))}
        </View>
        <View style={s.composer}>
          <Pressable
            onPress={() =>
              Alert.alert(
                "Attachment",
                "Media sharing is not available in the mobile preview.",
              )
            }
          >
            <MaterialCommunityIcons
              name="plus-circle-outline"
              size={24}
              color={colors.sage}
            />
          </Pressable>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Write a message…"
            placeholderTextColor="#8b958f"
            style={s.input}
          />
          <Pressable onPress={() => send()} style={s.send}>
            <MaterialCommunityIcons name="arrow-up" size={20} color="#fff" />
          </Pressable>
        </View>
        <Text style={s.disclaimer}>
          Messages here are saved only on this device and are not delivered.
        </Text>
      </Page>
    </KeyboardAvoidingView>
  );
}
const s = StyleSheet.create({
  head: {
    height: 66,
    backgroundColor: "#fff",
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  title: { fontFamily: font.display, fontSize: 15, color: colors.ink },
  active: {
    fontFamily: font.medium,
    fontSize: 10,
    color: colors.green,
    marginTop: 2,
  },
  context: {
    marginHorizontal: 17,
    marginTop: 10,
    padding: 11,
    borderRadius: 15,
    backgroundColor: colors.paleSage,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  contextText: {
    flex: 1,
    fontFamily: font.semibold,
    fontSize: 10,
    color: colors.sage,
  },
  view: { fontFamily: font.bold, fontSize: 10, color: colors.primary },
  messages: { flex: 1 },
  messageContent: { padding: 16, gap: 10, justifyContent: "flex-end" },
  bubble: { maxWidth: "82%", padding: 12, borderRadius: 17 },
  theirs: {
    alignSelf: "flex-start",
    backgroundColor: "#fff",
    borderTopLeftRadius: 5,
  },
  mine: {
    alignSelf: "flex-end",
    backgroundColor: colors.sage,
    borderTopRightRadius: 5,
  },
  sender: {
    fontFamily: font.bold,
    fontSize: 9,
    color: colors.primary,
    marginBottom: 3,
  },
  message: {
    fontFamily: font.body,
    fontSize: 13,
    lineHeight: 19,
    color: colors.ink,
  },
  time: {
    fontFamily: font.body,
    fontSize: 8,
    color: colors.dim,
    textAlign: "right",
    marginTop: 5,
  },
  suggestions: {
    flexDirection: "row",
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  suggestion: {
    fontFamily: font.semibold,
    fontSize: 10,
    color: colors.sage,
    backgroundColor: colors.paleSage,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 16,
    overflow: "hidden",
  },
  composer: {
    marginHorizontal: 13,
    marginTop: 4,
    marginBottom: 7,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    padding: 7,
    backgroundColor: "#fff",
    borderRadius: 24,
  },
  input: {
    flex: 1,
    fontFamily: font.body,
    fontSize: 13,
    color: colors.ink,
    minHeight: 38,
  },
  send: {
    width: 37,
    height: 37,
    borderRadius: 19,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  disclaimer: {
    fontFamily: font.body,
    fontSize: 9,
    color: colors.dim,
    textAlign: "center",
    paddingBottom: 10,
  },
});
