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
import { demoActivities } from "@/lib/demo-data";
import { colors, font } from "@/lib/theme";

export default function Activities() {
  return (
    <View style={s.root}>
      <View style={s.header}>
        <Pressable
          onPress={() => router.back()}
          accessibilityLabel="Back to Discover"
        >
          <MaterialCommunityIcons
            name="arrow-left"
            size={23}
            color={colors.ink}
          />
        </Pressable>
        <Text style={s.title}>Small-group plans</Text>
        <View style={{ width: 24 }} />
      </View>
      <Text style={s.lede}>A few simple ways to explore together.</Text>
      <ScrollView contentContainerStyle={s.list}>
        {demoActivities.map((activity) => (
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
              style={s.card}
              imageStyle={{ borderRadius: 22 }}
            >
              <View style={s.shade} />
              <View style={s.copy}>
                <Text style={s.name}>{activity.name}</Text>
                <Text style={s.sub}>
                  {activity.date} · {activity.destination}
                </Text>
              </View>
            </ImageBackground>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface, paddingTop: 47 },
  header: {
    height: 48,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 19,
  },
  title: { color: colors.ink, fontFamily: font.displayBold, fontSize: 19 },
  lede: {
    fontFamily: font.body,
    color: colors.muted,
    fontSize: 12,
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  list: { padding: 15, gap: 12, paddingBottom: 30 },
  card: { height: 180, justifyContent: "flex-end" },
  shade: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(12,20,16,.27)",
    borderRadius: 22,
  },
  copy: { padding: 15 },
  name: { fontFamily: font.displayBold, fontSize: 19, color: "#fff" },
  sub: { fontFamily: font.medium, color: "#fff", fontSize: 10, marginTop: 4 },
});
