import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { PreviewNotice } from "@/components/ui";
import { usePreview } from "@/lib/state";
import { colors, font } from "@/lib/theme";

export default function VideoPreferences() {
  const { state, update } = usePreview();
  return (
    <View style={s.root}>
      <View style={s.header}>
        <Pressable onPress={() => router.back()}>
          <MaterialCommunityIcons
            name="arrow-left"
            size={23}
            color={colors.ink}
          />
        </Pressable>
        <Text style={s.title}>Video call preferences</Text>
        <View style={{ width: 24 }} />
      </View>
      <PreviewNotice />
      <Text style={s.body}>
        Some travelers like a quick hello before plans are confirmed. Your
        preference applies when a new shared trip is being confirmed.
      </Text>
      {(
        [
          {
            id: "REQUIRED",
            title: "Required before confirmation",
            sub: "Both travelers must complete a video call before confirming a new shared trip.",
          },
          {
            id: "OPTIONAL",
            title: "Optional",
            sub: "A video call is available, but it is not a condition for confirming plans.",
          },
        ] as const
      ).map((choice) => (
        <Pressable
          key={choice.id}
          onPress={() =>
            update((p) => ({
              ...p,
              preferences: { ...p.preferences, videoCall: choice.id },
            }))
          }
          style={[
            s.option,
            state.preferences.videoCall === choice.id && s.selected,
          ]}
        >
          <View style={{ flex: 1 }}>
            <Text style={s.optionTitle}>{choice.title}</Text>
            <Text style={s.sub}>{choice.sub}</Text>
          </View>
          {state.preferences.videoCall === choice.id ? (
            <MaterialCommunityIcons
              name="check-circle"
              size={22}
              color={colors.primary}
            />
          ) : null}
        </Pressable>
      ))}
      <Text style={s.note}>
        The video provider is not connected in this local preview. Selecting
        “required” records your preference; it does not create or complete a
        call.
      </Text>
    </View>
  );
}
const s = StyleSheet.create({
  root: {
    flex: 1,
    padding: 19,
    paddingTop: 48,
    backgroundColor: colors.surface,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    height: 45,
    marginBottom: 10,
  },
  title: { fontFamily: font.displayBold, color: colors.ink, fontSize: 19 },
  body: {
    fontFamily: font.body,
    color: colors.muted,
    fontSize: 13,
    lineHeight: 20,
    marginVertical: 17,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#fff",
    borderRadius: 19,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "transparent",
  },
  selected: { borderColor: colors.primary, backgroundColor: "#fff9f5" },
  optionTitle: { fontFamily: font.display, color: colors.ink, fontSize: 15 },
  sub: {
    fontFamily: font.body,
    color: colors.muted,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 5,
  },
  note: {
    fontFamily: font.body,
    color: colors.dim,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 12,
  },
});
