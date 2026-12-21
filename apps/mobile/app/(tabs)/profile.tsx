import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";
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
const tags = [
  "Early Riser 🌅",
  "Flashpacker 🎒",
  "Outdoor Trails 🥾",
  "Film Photography 📷",
  "Verification setup pending",
  "Vegan Foodie 🌱",
  "Train Routes 🚆",
];
export default function Profile() {
  const { state } = usePreview();
  return (
    <Page>
      <PreviewNotice />
      <View style={s.utilities}>
        <Title size={25}>My Profile</Title>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Pressable
            style={s.smallIcon}
            onPress={() =>
              Alert.alert(
                "Share profile",
                "Profile sharing will be available after account sign-in.",
              )
            }
          >
            <MaterialCommunityIcons
              name="share-variant-outline"
              size={19}
              color={colors.ink}
            />
          </Pressable>
          <Pressable
            style={s.smallIcon}
            onPress={() => router.push("/preferences")}
          >
            <MaterialCommunityIcons
              name="tune-variant"
              size={19}
              color={colors.ink}
            />
          </Pressable>
        </View>
      </View>
      <View style={s.identity}>
        <View style={s.halo}>
          <Avatar uri={photo.avatar} size={96} />
          <View style={s.shield}>
            <MaterialCommunityIcons
              name="shield-outline"
              size={18}
              color="#fff"
            />
          </View>
        </View>
        <Text style={s.name}>{state.displayName}</Text>
        <Text style={s.location}>Portland, Oregon · Sample profile</Text>
        <Text style={s.bio}>{state.profileBio}</Text>
        <Button
          onPress={() => router.push("/edit-profile")}
          icon="pencil-outline"
        >
          Edit profile
        </Button>
      </View>
      <View style={s.metrics}>
        <View style={s.metric}>
          <Text style={s.metricN}>8</Text>
          <Text style={s.metricL}>TRIPS · SAMPLE</Text>
        </View>
        <View style={s.metric}>
          <Text style={s.metricN}>14</Text>
          <Text style={s.metricL}>COMPANIONS · SAMPLE</Text>
        </View>
        <View style={s.metric}>
          <Text style={s.metricN}>4.9</Text>
          <Text style={s.metricL}>TRAVEL RATING · SAMPLE</Text>
        </View>
      </View>
      <Card style={s.trust}>
        <View style={s.trustRow}>
          <MaterialCommunityIcons
            name="shield-alert-outline"
            size={22}
            color={colors.green}
          />
          <View style={{ flex: 1 }}>
            <Text style={s.cardTitle}>Identity status · Not verified</Text>
            <Text style={s.small}>
              Identity provider is not connected in this preview.
            </Text>
          </View>
        </View>
      </Card>
      <View style={s.ratingRow}>
        <Card style={s.ratingCard}>
          <Text style={s.ratingNumber}>4.9</Text>
          <Text style={s.ratingLabel}>Interaction rating · sample</Text>
        </Card>
        <Card style={s.ratingCard}>
          <Text style={s.ratingNumber}>4.9</Text>
          <Text style={s.ratingLabel}>Travel rating · sample</Text>
        </Card>
      </View>
      <SectionTitle
        action="See all"
        onAction={() => router.push("/saved-places")}
      >
        Saved places
      </SectionTitle>
      <Pressable onPress={() => router.push("/saved-places")} style={s.setting}>
        <MaterialCommunityIcons
          name="bookmark-outline"
          color={colors.sage}
          size={21}
        />
        <View style={{ flex: 1 }}>
          <Text style={s.cardTitle}>
            {state.savedPlaces.length} places saved
          </Text>
          <Text style={s.small}>Places you want to remember</Text>
        </View>
        <MaterialCommunityIcons
          name="chevron-right"
          size={19}
          color={colors.dim}
        />
      </Pressable>
      <SectionTitle>Past travel companions</SectionTitle>
      <Pressable
        onPress={() =>
          router.push({
            pathname: "/traveler/[id]",
            params: { id: "elena-petrova" },
          })
        }
        style={s.setting}
      >
        <Avatar uri="https://i.pravatar.cc/120?img=44" size={43} />
        <View style={{ flex: 1 }}>
          <Text style={s.cardTitle}>Elena Petrova · Demo traveler</Text>
          <Text style={s.small}>Sample trip memory · Kyoto</Text>
        </View>
        <MaterialCommunityIcons
          name="chevron-right"
          size={19}
          color={colors.dim}
        />
      </Pressable>
      <SectionTitle>Next adventure</SectionTitle>
      <Card style={s.next}>
        <View style={s.nextImage}>
          <MaterialCommunityIcons
            name="temple-buddhist"
            color={colors.primary}
            size={26}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.cardTitle}>Kyoto & Takayama Trails</Text>
          <Text style={s.small}>October 12 · 12 days</Text>
          <Text style={s.small}>3 travelers in your crew</Text>
        </View>
        <MaterialCommunityIcons
          name="chevron-right"
          color={colors.muted}
          size={20}
        />
      </Card>
      <SectionTitle>Travel chemistry & vibe</SectionTitle>
      <View style={s.tags}>
        {tags.map((t) => (
          <View key={t} style={s.tag}>
            <Text style={s.tagText}>{t}</Text>
          </View>
        ))}
      </View>
      <SectionTitle>Settings & preferences</SectionTitle>
      {[
        {
          icon: "tune-variant",
          title: "Travel matching preferences",
          sub: "Pace, budget band, accommodation styles",
          href: "/preferences",
        },
        {
          icon: "shield-account-outline",
          title: "Safety & emergency hub",
          sub: "Emergency contacts · Offline SOS",
          href: "/safety",
        },
        {
          icon: "video-outline",
          title: "Video call preferences",
          sub:
            state.preferences.videoCall === "REQUIRED"
              ? "Required before a new trip is confirmed"
              : "Optional before a new trip is confirmed",
          href: "/video-preferences",
        },
        {
          icon: "lock-outline",
          title: "Privacy & location sharing",
          sub: "Visible only to confirmed trip companions",
          href: "/preferences",
        },
      ].map((x) => (
        <Pressable
          key={x.title}
          onPress={() => router.push(x.href as "/preferences")}
          style={s.setting}
        >
          <MaterialCommunityIcons
            name={x.icon as keyof typeof MaterialCommunityIcons.glyphMap}
            color={colors.sage}
            size={21}
          />
          <View style={{ flex: 1 }}>
            <Text style={s.cardTitle}>{x.title}</Text>
            <Text style={s.small}>{x.sub}</Text>
          </View>
          <MaterialCommunityIcons
            name="chevron-right"
            size={19}
            color={colors.dim}
          />
        </Pressable>
      ))}
      <Pressable
        onPress={() =>
          Alert.alert(
            "Preview account",
            "No account is signed in. This local preview can be reset in device app storage.",
          )
        }
        style={s.logout}
      >
        <MaterialCommunityIcons name="logout" size={17} color={colors.dim} />
        <Text style={s.logoutText}>Switch account or sign out</Text>
      </Pressable>
    </Page>
  );
}
const s = StyleSheet.create({
  utilities: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  smallIcon: {
    width: 40,
    height: 40,
    borderRadius: 21,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  identity: { alignItems: "center", paddingTop: 12, paddingBottom: 16 },
  halo: {
    borderRadius: 60,
    borderWidth: 2,
    borderColor: "#efcda0",
    padding: 4,
    marginBottom: 10,
  },
  shield: {
    position: "absolute",
    right: 0,
    bottom: 5,
    width: 26,
    height: 26,
    borderRadius: 15,
    backgroundColor: colors.green,
    borderWidth: 2,
    borderColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  name: { fontFamily: font.displayBold, fontSize: 25, color: colors.ink },
  location: {
    fontFamily: font.medium,
    fontSize: 11,
    color: colors.muted,
    marginTop: 3,
  },
  bio: {
    fontFamily: font.body,
    fontSize: 12,
    color: colors.muted,
    textAlign: "center",
    lineHeight: 18,
    marginVertical: 10,
    maxWidth: 290,
  },
  metrics: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 19,
    paddingVertical: 15,
    marginBottom: 12,
  },
  metric: {
    flex: 1,
    alignItems: "center",
    borderRightWidth: 1,
    borderRightColor: "#e8eee8",
  },
  metricN: { fontFamily: font.displayBold, fontSize: 21, color: colors.green },
  metricL: {
    fontFamily: font.bold,
    fontSize: 8,
    color: colors.dim,
    letterSpacing: 0.8,
    marginTop: 3,
  },
  trust: {},
  trustRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  cardTitle: { fontFamily: font.display, fontSize: 13, color: colors.ink },
  small: {
    fontFamily: font.body,
    fontSize: 10,
    color: colors.muted,
    marginTop: 3,
  },
  score: { fontFamily: font.displayBold, fontSize: 23, color: colors.green },
  bar: {
    height: 6,
    borderRadius: 4,
    backgroundColor: "#e8eee8",
    marginVertical: 12,
    overflow: "hidden",
  },
  barFill: {
    height: 6,
    width: "96%",
    backgroundColor: colors.green,
    borderRadius: 4,
  },
  next: { flexDirection: "row", alignItems: "center", gap: 10 },
  nextImage: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.paleCoral,
    alignItems: "center",
    justifyContent: "center",
  },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: "#fff",
  },
  tagText: { fontFamily: font.semibold, color: colors.sage, fontSize: 10 },
  setting: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e8eee8",
  },
  logout: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    paddingVertical: 20,
    justifyContent: "center",
  },
  logoutText: { fontFamily: font.medium, color: colors.dim, fontSize: 11 },
  ratingRow: { flexDirection: "row", gap: 9, marginTop: 13 },
  ratingCard: { flex: 1, alignItems: "center" },
  ratingNumber: {
    fontFamily: font.displayBold,
    color: colors.green,
    fontSize: 22,
  },
  ratingLabel: {
    fontFamily: font.medium,
    color: colors.muted,
    fontSize: 9,
    textAlign: "center",
    marginTop: 4,
  },
});
