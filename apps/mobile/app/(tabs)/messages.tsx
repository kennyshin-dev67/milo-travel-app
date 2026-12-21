import { useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { router } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Avatar, Page, PreviewNotice, Title, photo } from "@/components/ui";
import { colors, font } from "@/lib/theme";
import { usePreview } from "@/lib/state";
const chats = [
  {
    name: "Maya Chen",
    sub: "Autumn in Japan: Kyoto Crew",
    last: "🙌 Perfect, thanks Maya!",
    time: "2m",
    unread: true,
    img: photo.avatar,
  },
  {
    name: "Kyoto Expedition Crew",
    sub: "Trip crew · 4 travelers",
    last: "Maya: Anyone want to try the tea house?",
    time: "1h",
    unread: true,
    img: photo.kyoto,
  },
  {
    name: "Mateo V.",
    sub: "Past companion",
    last: "Sent a photo from Lisbon",
    time: "1d",
    unread: false,
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuB0IwO5SuqsesE-gUSkzcqyjzphxfb45XwQ6jzydy3d2sDMIEdqrUNGtDOgtzkgcrK_InLEwaRwUKWGxEclJcig_-kvvo66fR0pdDYHn79jz-G5Rqd2yEUJuAJ9xzNi_rUvaT_tmNZkIBFv_VdQG6r9qZCd9nkb_7tyBPoIo5cxaOcFqQz7moAlK_E61cS7uerBrM9tDEdiMOPlcBJsSunFkp-Y_3OJul9Js_-4C-E",
  },
  {
    name: "Elena R.",
    sub: "Dolomites '24",
    last: "You: That sounds like a lovely route.",
    time: "3d",
    unread: false,
    img: photo.avatar,
  },
];
export default function Messages() {
  const { state, update } = usePreview();
  const [q, setQ] = useState("");
  const [renameOpen, setRenameOpen] = useState(false);
  const [groupDraft, setGroupDraft] = useState(state.groupName);
  const [filter, setFilter] = useState("All Chats");
  const visibleChats = chats.filter(
    (c) =>
      (c.name === "Kyoto Expedition Crew" &&
        state.application === "APPROVED" &&
        state.joined) ||
      (c.name === "Maya Chen" && state.accepted.includes("Maya Chen")),
  );
  const visibleStories = chats.filter(
    (c) =>
      (c.name === "Kyoto Expedition Crew" &&
        state.application === "APPROVED" &&
        state.joined) ||
      (c.name === "Maya Chen" && state.accepted.includes("Maya Chen")),
  );
  const filters = [
    "All Chats",
    "Trip Crews",
    "Buddy DMs",
    "Unread (2)",
    "Archived",
  ];
  return (
    <>
      <Page>
        <PreviewNotice />
        <View style={s.header}>
          <Title size={26}>Conversations</Title>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Find someone to message"
            onPress={() => router.push("/(tabs)/discover")}
          >
            <MaterialCommunityIcons
              name="square-edit-outline"
              size={23}
              color={colors.primary}
            />
          </Pressable>
        </View>
        <View style={s.search}>
          <MaterialCommunityIcons name="magnify" size={19} color={colors.dim} />
          <TextInput
            placeholder="Search your conversations"
            placeholderTextColor="#929b95"
            value={q}
            onChangeText={setQ}
            style={s.input}
          />
          <MaterialCommunityIcons
            name="tune-variant"
            size={18}
            color={colors.primary}
          />
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.filters}
        >
          {filters.map((f) => (
            <Text
              key={f}
              onPress={() => setFilter(f)}
              style={[s.filter, filter === f && s.active]}
            >
              {f}
            </Text>
          ))}
        </ScrollView>
        <View style={s.storyTitle}>
          <Text style={s.section}>Your travel circles</Text>
          <Pressable onPress={() => setFilter("All Chats")}>
            <Text style={s.viewAll}>See all</Text>
          </Pressable>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.stories}
        >
          {visibleStories.map((c, i) => (
            <Pressable
              key={c.name}
              onPress={() =>
                router.push({
                  pathname: "/chat/[id]",
                  params: {
                    id: c.name === "Maya Chen" ? "maya-chen" : "group",
                  },
                })
              }
              style={s.story}
            >
              <Avatar uri={c.img} size={55} ring />
              <Text style={s.storyName}>
                {c.name === "Kyoto Expedition Crew"
                  ? "Kyoto"
                  : c.name.split(" ")[0]}
              </Text>
            </Pressable>
          ))}
          <Pressable onPress={() => AlertInvite()} style={s.story}>
            <View style={s.add}>
              <MaterialCommunityIcons
                name="plus"
                color={colors.primary}
                size={23}
              />
            </View>
            <Text style={s.storyName}>Invite</Text>
          </Pressable>
        </ScrollView>
        <View style={s.prompt}>
          <MaterialCommunityIcons
            name="lightbulb-on-outline"
            color={colors.green}
            size={18}
          />
          <Text style={s.promptText}>
            A quick check-in helps everyone travel safer.
          </Text>
        </View>
        <Text style={s.section}>Messages</Text>
        {visibleChats
          .filter(
            (c) =>
              (!q ||
                (c.name === "Kyoto Expedition Crew" ? state.groupName : c.name)
                  .toLowerCase()
                  .includes(q.toLowerCase())) &&
              (filter === "All Chats" ||
                (filter === "Trip Crews"
                  ? c.name.includes("Crew")
                  : filter === "Buddy DMs"
                    ? !c.name.includes("Crew")
                    : filter === "Unread (2)"
                      ? c.unread
                      : false)),
          )
          .map((c, i) => (
            <Pressable
              key={c.name}
              onPress={() =>
                router.push({
                  pathname: "/chat/[id]",
                  params: {
                    id: c.name === "Maya Chen" ? "maya-chen" : "group",
                  },
                })
              }
              style={s.chat}
            >
              <Avatar uri={c.img} size={52} ring={c.unread} />
              <View style={s.chatCopy}>
                <View style={s.chatHead}>
                  <Text style={s.name}>
                    {c.name === "Kyoto Expedition Crew"
                      ? state.groupName
                      : c.name}
                  </Text>
                  <Text style={s.time}>{c.time}</Text>
                </View>
                <Text style={s.sub}>{c.sub}</Text>
                <Text numberOfLines={1} style={s.last}>
                  {c.last}
                </Text>
              </View>
              {c.unread && <View style={s.unread} />}
              {c.name === "Kyoto Expedition Crew" ? (
                <Pressable
                  onPress={(event) => {
                    event.stopPropagation();
                    setGroupDraft(state.groupName);
                    setRenameOpen(true);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="Rename trip group"
                >
                  <MaterialCommunityIcons
                    name="pencil-outline"
                    size={18}
                    color={colors.sage}
                  />
                </Pressable>
              ) : null}
            </Pressable>
          ))}
      </Page>
      <Modal
        transparent
        animationType="fade"
        visible={renameOpen}
        onRequestClose={() => setRenameOpen(false)}
      >
        <View style={s.modalShade}>
          <View style={s.modal}>
            <Text style={s.name}>Name your group chat</Text>
            <TextInput
              autoFocus
              value={groupDraft}
              onChangeText={setGroupDraft}
              maxLength={36}
              placeholder="Trip crew name"
              style={s.input}
            />
            <View style={s.modalActions}>
              <Pressable onPress={() => setRenameOpen(false)}>
                <Text style={s.viewAll}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  const name = groupDraft.trim();
                  if (name) update((p) => ({ ...p, groupName: name }));
                  setRenameOpen(false);
                }}
              >
                <Text style={s.viewAll}>Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}
function AlertInvite() {
  Alert.alert(
    "Find a travel mate",
    "Group invitations become available when Milo accounts are connected. Browse sample travelers in Discover.",
    [
      { text: "Cancel", style: "cancel" },
      { text: "Open Discover", onPress: () => router.push("/(tabs)/discover") },
    ],
  );
}
const s = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 15,
  },
  search: {
    height: 49,
    borderRadius: 18,
    backgroundColor: "#fff",
    paddingHorizontal: 13,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  input: { flex: 1, fontFamily: font.body, fontSize: 12, color: colors.ink },
  filters: { gap: 8, paddingVertical: 12 },
  filter: {
    fontFamily: font.semibold,
    color: colors.muted,
    fontSize: 11,
    backgroundColor: colors.panel,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 18,
    overflow: "hidden",
  },
  active: { backgroundColor: colors.sage, color: "#fff" },
  storyTitle: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  section: {
    fontFamily: font.display,
    fontSize: 18,
    color: colors.ink,
    marginBottom: 10,
  },
  viewAll: { fontFamily: font.semibold, color: colors.primary, fontSize: 11 },
  stories: { gap: 15, paddingBottom: 12 },
  story: { alignItems: "center", gap: 5 },
  storyName: { fontFamily: font.medium, color: colors.muted, fontSize: 9 },
  add: {
    width: 61,
    height: 61,
    borderRadius: 32,
    borderStyle: "dashed",
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
  },
  prompt: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    padding: 12,
    backgroundColor: colors.paleSage,
    borderRadius: 16,
    marginVertical: 7,
  },
  promptText: { fontFamily: font.medium, color: colors.green, fontSize: 10 },
  chat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e8eee8",
  },
  chatCopy: { flex: 1 },
  chatHead: { flexDirection: "row", justifyContent: "space-between" },
  name: { fontFamily: font.display, fontSize: 15, color: colors.ink },
  time: { fontFamily: font.body, fontSize: 9, color: colors.dim },
  sub: {
    fontFamily: font.semibold,
    fontSize: 10,
    color: colors.sage,
    marginTop: 2,
  },
  last: {
    fontFamily: font.body,
    fontSize: 11,
    color: colors.muted,
    marginTop: 3,
  },
  unread: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.coral,
  },
  modalShade: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,.35)",
    justifyContent: "center",
    padding: 22,
  },
  modal: { backgroundColor: "#fff", borderRadius: 22, padding: 18 },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 22,
    paddingTop: 16,
  },
});
