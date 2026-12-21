import { useEffect, useRef } from "react";
import {
  Animated,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { VideoView, useVideoPlayer } from "expo-video";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { setPreviewMode } from "@/lib/preview";
import { usePreview } from "@/lib/state";
import { colors, font } from "@/lib/theme";
import { Button } from "@/components/ui";

const montage =
  "https://videos.pexels.com/video-files/4873865/4873865-hd_1920_1080_25fps.mp4";

export default function Welcome() {
  const { update } = usePreview();
  const lift = useRef(new Animated.Value(0)).current;
  const player = useVideoPlayer(montage, (p) => {
    p.loop = true;
    p.muted = true;
    p.play();
  });
  useEffect(() => () => player.pause(), [player]);

  async function enterDiscover() {
    await setPreviewMode(true);
    update((p) => ({ ...p, seenWelcome: true }));
    router.replace("/(tabs)/discover");
  }
  async function begin() {
    await setPreviewMode(true);
    update((p) => ({ ...p, seenWelcome: true }));
    router.replace({ pathname: "/preferences", params: { onboarding: "1" } });
  }
  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) =>
        g.dy < -16 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderMove: (_, g) =>
        lift.setValue(Math.max(-45, Math.min(0, g.dy * 0.16))),
      onPanResponderRelease: (_, g) => {
        Animated.spring(lift, {
          toValue: 0,
          useNativeDriver: true,
          speed: 18,
          bounciness: 2,
        }).start();
        if (g.dy < -72) void enterDiscover();
      },
    }),
  ).current;

  return (
    <View style={s.root} {...pan.panHandlers}>
      <VideoView
        player={player}
        style={s.video}
        contentFit="cover"
        nativeControls={false}
      />
      <View style={s.overlay} />
      <SafeAreaView style={s.safe}>
        <View style={s.top}>
          <Text style={s.wordmark}>milo</Text>
          <Pressable onPress={enterDiscover}>
            <Text style={s.skip}>Skip</Text>
          </Pressable>
        </View>
        <Animated.View
          style={[s.bottom, { transform: [{ translateY: lift }] }]}
        >
          <View style={s.kicker}>
            <MaterialCommunityIcons name="play" size={13} color="#fff" />
            <Text style={s.kickerText}>A little travel inspiration</Text>
          </View>
          <Text style={s.head}>Go places.{"\n"}Find your people.</Text>
          <Text style={s.copy}>Discover somewhere new, together.</Text>
          <View style={s.swipe}>
            <MaterialCommunityIcons name="chevron-up" size={18} color="#fff" />
            <Text style={s.swipeText}>Swipe up to explore</Text>
          </View>
          <Button onPress={begin} icon="arrow-right">
            Get started
          </Button>
          <Text style={s.demo}>
            Stock travel footage · demo travelers are labeled
          </Text>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#17231c" },
  video: { ...StyleSheet.absoluteFill },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(12,20,16,.36)",
  },
  safe: {
    flex: 1,
    justifyContent: "space-between",
    paddingHorizontal: 22,
    paddingTop: 10,
    paddingBottom: 10,
  },
  top: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  wordmark: {
    color: "#fff",
    fontFamily: font.displayBold,
    fontSize: 34,
    letterSpacing: -1.7,
  },
  skip: { color: "#fff", fontFamily: font.semibold, fontSize: 13, padding: 10 },
  bottom: {
    backgroundColor: "#F8F5EF",
    borderRadius: 30,
    padding: 22,
    paddingBottom: 16,
  },
  kicker: {
    alignSelf: "flex-start",
    backgroundColor: colors.green,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: 18,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  kickerText: { fontFamily: font.semibold, color: "#fff", fontSize: 10 },
  head: {
    fontFamily: font.displayBold,
    color: colors.ink,
    fontSize: 35,
    lineHeight: 38,
    marginTop: 14,
  },
  copy: {
    fontFamily: font.body,
    color: colors.muted,
    fontSize: 14,
    marginTop: 7,
  },
  swipe: {
    alignSelf: "center",
    alignItems: "center",
    marginTop: 6,
    marginBottom: 12,
  },
  swipeText: { fontFamily: font.medium, color: colors.sage, fontSize: 10 },
  demo: {
    fontFamily: font.body,
    color: colors.dim,
    fontSize: 9,
    textAlign: "center",
    marginTop: 10,
  },
});
