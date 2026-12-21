import { useState } from "react";
import {
  Alert,
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { usePreview } from "@/lib/state";
import { destinations } from "@/lib/demo-data";
import { colors, font } from "@/lib/theme";
import {
  Avatar,
  Button,
  Card,
  Page,
  PreviewNotice,
  SectionTitle,
  Title,
  photo,
} from "@/components/ui";
const members = [
  { id: "maya-chen", name: "Maya C.", uri: photo.avatar },
  {
    id: "ethan-park",
    name: "Ethan P.",
    uri: "https://lh3.googleusercontent.com/aida-public/AB6AXuDQRvV-YbcwNTNXcg7zP--MlNw20yJLDqKTXUQ0vwW_UMG1htZpMfIGYd9QfLjp9ohpf2AEt-hzgaZ9aBA7qH9Uc8NjFb0tkqA0Tsb_FNXtSj7n-fzXZ8pvYJ1L1WrZGuamtwCV_25nSeJzBm",
  },
  {
    id: "sofia-rossi",
    name: "Sofia R.",
    uri: "https://lh3.googleusercontent.com/aida-public/AB6AXuBwGu_W7PfVozs7wZlXX8X0_WaZssTFQF4a0raMJvv0MViF_b5HBZyBelvx-LGTxjgpkYaeFgbFgUnRqhE-umL7ESYq-I11ZSxzpEdTOaX7mDrfpHDXEOKna8i0TV63rHADEyUQ-VgdFc7",
  },
];
const days = [
  {
    title: "Day 1 · Arrival in Kansai",
    date: "Tue, Oct 12 · Osaka → Kyoto",
    items: [
      "Land at Kansai International",
      "Nankai train to Namba",
      "Check in & casual ramen dinner",
    ],
  },
  {
    title: "Day 2 · Bamboo & Market Feasts",
    date: "Wed, Oct 13 · Arashiyama & Nishiki",
    items: ["Sunrise walk through Arashiyama", "Lunch at Nishiki Market"],
  },
  {
    title: "Day 3 · Nara Sacred Deer & Tea",
    date: "Thu, Oct 14 · Nara Park & Uji",
    items: ["Meet at Kyoto Station", "Nara Park & tea tasting"],
  },
];
export default function Trips() {
  const { state, update } = usePreview();
  const [expanded, setExpanded] = useState(1);
  const spend = state.expensesTotal;
  return (
    <Page>
      <PreviewNotice />
      <View style={s.header}>
        <Title size={26}>My Trips</Title>
        <MaterialCommunityIcons
          name="dots-horizontal"
          size={23}
          color={colors.ink}
        />
      </View>
      <Pressable
        onPress={() =>
          Alert.alert(
            "Trip preview",
            "This Japan itinerary is sample data. Account services are not connected yet.",
          )
        }
      >
        <ImageBackground
          source={{ uri: photo.kyoto }}
          style={s.hero}
          imageStyle={{ borderRadius: 24 }}
        >
          <View style={s.shade} />
          <View style={s.tags}>
            <Text style={s.badge}>UPCOMING · 12 DAYS</Text>
            <Text style={s.badge}>{state.joined ? "4" : "3"} TRAVELERS</Text>
          </View>
          <View style={s.heroText}>
            <Text style={s.tripTitle}>Autumn in Japan:</Text>
            <Text style={s.tripTitle}>Kyoto to Takayama</Text>
            <Text style={s.tripSub}>OCT 12 — 24 · 2027</Text>
          </View>
        </ImageBackground>
      </Pressable>
      {state.application === "NOT_APPLIED" ? (
        <Button
          style={{ marginTop: 11 }}
          onPress={() => update((p) => ({ ...p, application: "PENDING" }))}
          icon="account-plus-outline"
        >
          Apply to join this trip
        </Button>
      ) : state.application === "PENDING" ? (
        <Card style={{ marginTop: 11 }}>
          <Text style={s.dayTitle}>Application sent · preview</Text>
          <Text style={s.dayDate}>
            The organizer still needs to approve your request.
          </Text>
          <Text
            onPress={() =>
              update((p) => ({
                ...p,
                application: "APPROVED",
                joined: p.preferences.videoCall === "OPTIONAL",
              }))
            }
            style={s.approve}
          >
            Preview organizer approval
          </Text>
        </Card>
      ) : (
        <Card style={{ marginTop: 11 }}>
          <Text style={s.dayTitle}>Organizer approved · preview</Text>
          {state.joined ? (
            <Text style={s.dayDate}>
              Your trip spot is confirmed in this local preview.
            </Text>
          ) : (
            <>
              <Text style={s.dayDate}>
                A required video call must be completed before your spot is
                confirmed.
              </Text>
              <Text
                onPress={() =>
                  Alert.alert(
                    "Video provider unavailable",
                    "This preference is enforced. No trip confirmation can happen until a configured provider verifies the required call.",
                  )
                }
                style={s.approve}
              >
                Complete required call
              </Text>
            </>
          )}
        </Card>
      )}
      <View style={s.mini}>
        <Text style={s.minilabel}>YOUR CREW</Text>
        <View style={s.crew}>
          {(state.joined
            ? [{ id: "you", name: "You", uri: photo.avatar }, ...members]
            : members
          ).map((m) => (
            <Pressable
              key={m.name}
              accessibilityRole="button"
              onPress={() =>
                m.id !== "you" &&
                router.push({
                  pathname: "/traveler/[id]",
                  params: { id: m.id },
                })
              }
              style={s.member}
            >
              <Avatar uri={m.uri} size={34} />
              <Text style={s.memberText}>{m.name}</Text>
            </Pressable>
          ))}
          <Pressable
            onPress={() =>
              Alert.alert(
                "Invite",
                "Invites are preview-only until mobile sign-in is connected.",
              )
            }
            style={s.invite}
          >
            <MaterialCommunityIcons
              name="plus"
              size={18}
              color={colors.primary}
            />
          </Pressable>
        </View>
      </View>
      <Pressable
        onPress={() =>
          state.joined
            ? router.push("/spending")
            : Alert.alert(
                "Group spending",
                "Group spending details unlock after your trip application is approved.",
              )
        }
        accessibilityRole="button"
      >
        <Card style={s.snapshot}>
          <View style={s.snapshotTop}>
            <View>
              <Text style={s.snapLabel}>GROUP SPENDING</Text>
              <Text style={s.snapAmount}>
                {"$" + spend}
                <Text style={s.total}> / $180 budget</Text>
              </Text>
            </View>
            <View style={s.good}>
              <MaterialCommunityIcons
                name="leaf"
                size={15}
                color={colors.green}
              />
              <Text style={s.goodText}>on track</Text>
            </View>
          </View>
          <View style={s.progress}>
            <View
              style={[
                s.progressDone,
                { width: Math.min(100, (spend / 180) * 100).toString() + "%" },
              ]}
            />
          </View>
          <View style={s.split}>
            <Text style={s.splitText}>
              ${(spend / (state.joined ? 4 : 3)).toFixed(2)} average per
              traveler
            </Text>
            <Text
              onPress={() =>
                Alert.alert(
                  "Payments unavailable",
                  "Payment settlement is unavailable in this preview.",
                )
              }
              style={s.settle}
            >
              Settle
            </Text>
          </View>
        </Card>
      </Pressable>
      <SectionTitle
        action="+ Add event"
        onAction={() => router.push("/add-event")}
      >
        Curated itinerary
      </SectionTitle>
      {days.map((d, i) => (
        <Card key={d.title} style={s.day}>
          <Pressable
            onPress={() => setExpanded(expanded === i + 1 ? 0 : i + 1)}
            style={s.dayHead}
          >
            <View style={s.dayNum}>
              <Text style={s.dayNo}>{i + 1}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.dayTitle}>{d.title}</Text>
              <Text style={s.dayDate}>{d.date}</Text>
            </View>
            <MaterialCommunityIcons
              name={expanded === i + 1 ? "chevron-up" : "chevron-down"}
              size={20}
              color={colors.muted}
            />
          </Pressable>
          {expanded === i + 1 && (
            <View style={s.items}>
              {d.items.map((item, j) => (
                <View key={item} style={s.item}>
                  <View style={s.bullet} />
                  <Text style={s.itemText}>{item}</Text>
                  {j === 0 && <Text style={s.match}>MATCH</Text>}
                </View>
              ))}
            </View>
          )}
        </Card>
      ))}
      {state.tripPlaces.map((placeId) => {
        const destination = destinations.find((place) => place.id === placeId);
        return (
          <Card key={placeId} style={s.day}>
            <Pressable
              onPress={() =>
                router.push({
                  pathname: "/destination/[id]",
                  params: {
                    id: placeId,
                    title: destination?.title ?? placeId.replaceAll("-", " "),
                  },
                })
              }
              style={s.dayHead}
            >
              <View style={s.dayNum}>
                <MaterialCommunityIcons
                  name="map-marker"
                  size={17}
                  color={colors.primary}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.dayTitle}>
                  {destination?.title ?? placeId.replaceAll("-", " ")}
                </Text>
                <Text style={s.dayDate}>Added from Discover · preview</Text>
              </View>
              <MaterialCommunityIcons
                name="chevron-right"
                size={17}
                color={colors.muted}
              />
            </Pressable>
          </Card>
        );
      })}
      {state.tripEvents.map((event) => (
        <Card key={event.id} style={s.day}>
          <Pressable
            onPress={() =>
              router.push({
                pathname: "/add-event",
                params: { eventId: event.id },
              })
            }
            style={s.dayHead}
          >
            <View style={s.dayNum}>
              <MaterialCommunityIcons
                name="calendar-star"
                size={17}
                color={colors.primary}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.dayTitle}>{event.name}</Text>
              <Text style={s.dayDate}>
                {event.date}
                {event.time ? ` · ${event.time}` : ""} · {event.location}
              </Text>
            </View>
            <MaterialCommunityIcons
              name="pencil-outline"
              size={17}
              color={colors.muted}
            />
          </Pressable>
        </Card>
      ))}
      <Button
        secondary
        disabled={!state.joined}
        onPress={() => router.push("/add-expense")}
        icon="receipt-text-outline"
      >
        {state.joined
          ? "Add expense · split equally"
          : "Expense sharing unlocks after approval"}
      </Button>
      <Text style={s.expenseCount}>
        $24 shared expense · {state.expenseCount} expenses tracked
      </Text>
      <View style={{ height: 14 }} />
      <Button onPress={() => router.push("/chat/group")} icon="chat-outline">
        Open trip chat
      </Button>
      <View style={{ height: 25 }} />
    </Page>
  );
}
const s = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 12,
  },
  hero: { height: 230, justifyContent: "space-between", overflow: "hidden" },
  shade: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(13,23,17,.36)",
    borderRadius: 24,
  },
  tags: { flexDirection: "row", justifyContent: "space-between", padding: 14 },
  badge: {
    overflow: "hidden",
    backgroundColor: "rgba(26,37,29,.55)",
    color: "#fff",
    fontFamily: font.bold,
    fontSize: 9,
    letterSpacing: 0.7,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 20,
  },
  heroText: { padding: 17 },
  tripTitle: {
    fontFamily: font.displayBold,
    fontSize: 25,
    lineHeight: 28,
    color: "#fff",
  },
  tripSub: {
    fontFamily: font.bold,
    color: "#f2ddd1",
    fontSize: 10,
    letterSpacing: 1.2,
    marginTop: 7,
  },
  mini: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 14,
    marginTop: 10,
  },
  minilabel: {
    fontFamily: font.bold,
    fontSize: 9,
    letterSpacing: 1,
    color: colors.dim,
    marginBottom: 10,
  },
  crew: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  member: { alignItems: "center", gap: 4 },
  memberText: { fontFamily: font.medium, color: colors.muted, fontSize: 9 },
  invite: {
    width: 38,
    height: 38,
    borderRadius: 20,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
  },
  snapshot: { marginTop: 13 },
  snapshotTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  snapLabel: {
    fontFamily: font.bold,
    letterSpacing: 0.8,
    fontSize: 9,
    color: colors.dim,
  },
  snapAmount: {
    fontFamily: font.displayBold,
    fontSize: 22,
    color: colors.green,
    marginTop: 4,
  },
  total: { fontFamily: font.medium, fontSize: 12, color: colors.muted },
  good: {
    backgroundColor: colors.paleSage,
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 6,
    flexDirection: "row",
    gap: 4,
    alignItems: "center",
  },
  goodText: { fontFamily: font.bold, color: colors.green, fontSize: 10 },
  progress: {
    height: 7,
    backgroundColor: "#e8eee8",
    borderRadius: 5,
    marginTop: 13,
    overflow: "hidden",
  },
  progressDone: { height: 7, backgroundColor: colors.green, borderRadius: 5 },
  split: {
    marginTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  splitText: { fontFamily: font.medium, fontSize: 10, color: colors.muted },
  settle: { fontFamily: font.bold, fontSize: 11, color: colors.primary },
  day: { padding: 13, marginBottom: 9 },
  dayHead: { flexDirection: "row", alignItems: "center", gap: 10 },
  dayNum: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: colors.paleCoral,
    alignItems: "center",
    justifyContent: "center",
  },
  dayNo: { fontFamily: font.bold, color: colors.primary },
  dayTitle: { fontFamily: font.display, fontSize: 14, color: colors.ink },
  dayDate: {
    fontFamily: font.body,
    fontSize: 10,
    color: colors.muted,
    marginTop: 3,
  },
  items: { paddingLeft: 43, paddingTop: 11, gap: 12 },
  item: { flexDirection: "row", alignItems: "center", gap: 8 },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 4,
    backgroundColor: colors.coral,
  },
  itemText: {
    flex: 1,
    fontFamily: font.body,
    fontSize: 11,
    color: colors.muted,
  },
  match: { fontFamily: font.bold, fontSize: 8, color: colors.green },
  past: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 15,
  },
  sayhi: { fontFamily: font.bold, color: colors.primary, fontSize: 11 },
  approve: {
    fontFamily: font.bold,
    color: colors.green,
    fontSize: 11,
    paddingTop: 11,
  },
  expenseCount: {
    fontFamily: font.body,
    color: colors.dim,
    fontSize: 9,
    textAlign: "center",
    paddingTop: 5,
  },
});
