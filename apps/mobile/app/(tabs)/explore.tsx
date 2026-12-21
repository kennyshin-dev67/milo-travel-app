import { useCallback, useEffect, useRef, useState } from "react";
import {
  ImageBackground,
  PanResponder,
  Pressable,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import { useVideoPlayer, VideoView } from "expo-video";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { usePreview } from "@/lib/state";
import { colors, font } from "@/lib/theme";
import { IconButton, Page } from "@/components/ui";

const posts = [
  {
    id: "patagonia-silence",
    authorId: "maya-chen",
    name: "Maya Chen",
    place: "Torres del Paine, Patagonia",
    destinationId: "torres-del-paine",
    caption: "The kind of quiet that makes you feel so very alive.",
    uri: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=85",
    video:
      "https://videos.pexels.com/video-files/4873865/4873865-hd_1920_1080_25fps.mp4",
  },
  {
    id: "fushimi-torii",
    authorId: "hana-sato",
    name: "Hana Sato",
    place: "Fushimi Inari Shrine, Kyoto",
    destinationId: "fushimi-inari-shrine",
    caption: "The gates keep going, and so does the morning light.",
    uri: "https://images.unsplash.com/photo-1478436127897-769e1b3f0f36?auto=format&fit=crop&w=1200&q=85",
    video:
      "https://videos.pexels.com/video-files/3129957/3129957-hd_1920_1080_25fps.mp4",
  },
  {
    id: "dolomites-summit",
    authorId: "lucas-brandt",
    name: "Lucas Brandt",
    place: "Dolomites, Italy",
    destinationId: "dolomites",
    caption: "We made the summit just in time for golden hour.",
    uri: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=85",
    video:
      "https://videos.pexels.com/video-files/7147162/7147162-hd_1920_1080_30fps.mp4",
  },
  {
    id: "bali-blue",
    authorId: "amara-okafor",
    name: "Amara Okafor",
    place: "Uluwatu coast, Bali",
    destinationId: "bali",
    caption: "A slow afternoon and a bright blue horizon.",
    uri: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=85",
    video:
      "https://videos.pexels.com/video-files/854226/854226-hd_1920_1080_25fps.mp4",
  },
  {
    id: "lisbon-streets",
    authorId: "amara-okafor",
    name: "Amara Okafor",
    place: "Alfama, Lisbon",
    destinationId: "lisbon",
    caption: "Follow the tram until the city opens up.",
    uri: "https://images.unsplash.com/photo-1555881400-74d7acaacd8b?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: "banff-lake",
    authorId: "priya-shah",
    name: "Priya Shah",
    place: "Lake Louise, Banff",
    destinationId: "banff",
    caption: "The water looks edited. It isn't.",
    uri: "https://images.unsplash.com/photo-1503614472-8c93d56cd8b0?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: "oaxaca-market",
    authorId: "sofia-rossi",
    name: "Sofia Rossi",
    place: "Mercado Benito Juárez, Oaxaca",
    destinationId: "oaxaca",
    caption: "A market morning is my favorite way to meet a place.",
    uri: "https://images.unsplash.com/photo-1512813195386-6cf811ad3542?auto=format&fit=crop&w=1200&q=85",
  },
];

export default function Explore() {
  const [index, setIndex] = useState(0);
  const [feed, setFeed] = useState<"Following" | "For You">("For You");
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);
  const { state, update } = usePreview();
  const followingPosts = posts.filter((post) =>
    state.following.includes(post.authorId),
  );
  const feedPosts = feed === "Following" ? followingPosts : posts;
  const post = feedPosts[index % Math.max(1, feedPosts.length)] ?? posts[0];
  const liked = state.liked.includes(post.id);
  const saved = state.savedPlaces.includes(post.destinationId);
  const followed = state.following.includes(post.authorId);
  const player = useVideoPlayer(post.video ?? null, (p) => {
    p.loop = true;
    p.muted = true;
  });
  useEffect(() => {
    player.pause();
    void player.replaceAsync(post.video ?? null).then(() => {
      if (post.video && !paused) player.play();
    });
  }, [player, post.video, paused]);
  useFocusEffect(
    useCallback(() => {
      if (post.video && !paused) {
        player.muted = muted;
        player.play();
      } else player.pause();
      return () => player.pause();
    }, [player, post.video, muted, paused]),
  );
  const next = () => {
    if (feedPosts.length) setIndex((value) => (value + 1) % feedPosts.length);
  };
  const previous = () => {
    if (feedPosts.length)
      setIndex((value) => (value + feedPosts.length - 1) % feedPosts.length);
  };
  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) =>
        Math.abs(g.dy) > 20 && Math.abs(g.dy) > Math.abs(g.dx) * 1.25,
      onPanResponderRelease: (_, g) => {
        if (g.dy < -25) next();
        else if (g.dy > 25) previous();
      },
    }),
  ).current;
  const toggle = (field: "liked" | "saved" | "following") =>
    update((p) => {
      if (field === "saved") {
        const removing = p.savedPlaces.includes(post.destinationId);
        return {
          ...p,
          saved: removing
            ? p.saved.filter((x) => x !== post.id)
            : [...p.saved.filter((x) => x !== post.id), post.id],
          savedPlaces: removing
            ? p.savedPlaces.filter((x) => x !== post.destinationId)
            : [...p.savedPlaces, post.destinationId],
          savedPlaceDetails: removing
            ? p.savedPlaceDetails.filter((x) => x.id !== post.destinationId)
            : [
                ...p.savedPlaceDetails.filter(
                  (x) => x.id !== post.destinationId,
                ),
                {
                  id: post.destinationId,
                  title: post.place,
                  subtitle: "Saved from Explore",
                  image: post.uri,
                },
              ],
        };
      }
      const value = field === "following" ? post.authorId : post.id;
      const list = p[field];
      const nextList = list.includes(value)
        ? list.filter((x) => x !== value)
        : [...list, value];
      return { ...p, [field]: nextList };
    });
  return (
    <Page scroll={false} style={{ paddingHorizontal: 0, paddingTop: 0 }}>
      <View style={s.top}>
        <Pressable
          onPress={() => {
            setFeed("Following");
            setIndex(0);
          }}
        >
          <Text style={feed === "Following" ? s.active : s.dim}>Following</Text>
        </Pressable>
        <Pressable
          onPress={() => {
            setFeed("For You");
            setIndex(0);
          }}
        >
          <Text style={feed === "For You" ? s.active : s.dim}>For You</Text>
        </Pressable>
        <IconButton
          icon="magnify"
          label="Search destinations"
          onPress={() => router.push("/(tabs)/discover")}
        />
        <IconButton
          icon="bookmark-outline"
          label="Saved places"
          onPress={() => router.push("/saved-places")}
        />
      </View>
      {feedPosts.length === 0 ? (
        <View style={[s.hero, s.empty]}>
          <Text style={s.emptyTitle}>Your travel circle starts here</Text>
          <Text style={s.emptyText}>
            Follow a traveler to see their reels in this feed.
          </Text>
          <Pressable onPress={() => setFeed("For You")}>
            <Text style={s.destinationText}>Explore For You</Text>
          </Pressable>
        </View>
      ) : (
        <ImageBackground
          source={{ uri: post.uri }}
          style={s.hero}
          imageStyle={{ borderRadius: 27 }}
          {...pan.panHandlers}
        >
          {post.video ? (
            <VideoView
              player={player}
              style={s.video}
              contentFit="cover"
              nativeControls={false}
            />
          ) : null}
          <View style={s.scrim} />
          <View style={s.poster}>
            <Text style={s.previewLabel}>DEMO STORY · STOCK MEDIA</Text>
          </View>
          <View style={s.rail}>
            <Pressable
              onPress={() => {
                if (paused) player.play();
                else player.pause();
                setPaused(!paused);
              }}
              style={s.action}
              accessibilityRole="button"
              accessibilityLabel={paused ? "Resume reel" : "Pause reel"}
            >
              <MaterialCommunityIcons
                name={paused ? "play" : "pause"}
                size={24}
                color="#fff"
              />
              <Text style={s.railText}>{paused ? "Play" : "Pause"}</Text>
            </Pressable>
            {post.video ? (
              <Pressable
                onPress={() => {
                  setMuted(!muted);
                  player.muted = !muted;
                }}
                style={s.action}
                accessibilityRole="button"
                accessibilityLabel={muted ? "Unmute reel" : "Mute reel"}
              >
                <MaterialCommunityIcons
                  name={muted ? "volume-off" : "volume-high"}
                  size={24}
                  color="#fff"
                />
                <Text style={s.railText}>{muted ? "Muted" : "Sound"}</Text>
              </Pressable>
            ) : null}
            <Pressable onPress={() => toggle("liked")} style={s.action}>
              <MaterialCommunityIcons
                name={liked ? "heart" : "heart-outline"}
                size={28}
                color={liked ? colors.coral : "#fff"}
              />
              <Text style={s.railText}>{liked ? "Liked" : "Like"}</Text>
            </Pressable>
            <Pressable
              onPress={() =>
                router.push({
                  pathname: "/comments",
                  params: { postId: post.id, place: post.place },
                })
              }
              style={s.action}
            >
              <MaterialCommunityIcons
                name="comment-outline"
                size={25}
                color="#fff"
              />
              <Text style={s.railText}>
                {
                  state.storyComments.filter(
                    (comment) => comment.id === post.id,
                  ).length
                }{" "}
                comments
              </Text>
            </Pressable>
            <Pressable onPress={() => toggle("saved")} style={s.action}>
              <MaterialCommunityIcons
                name={saved ? "bookmark" : "bookmark-outline"}
                size={25}
                color="#fff"
              />
              <Text style={s.railText}>{saved ? "Saved" : "Save"}</Text>
            </Pressable>
            <Pressable
              onPress={() =>
                Share.share({ message: `${post.place} · Milo travel story` })
              }
              style={s.action}
            >
              <MaterialCommunityIcons
                name="share-variant-outline"
                size={24}
                color="#fff"
              />
              <Text style={s.railText}>Share</Text>
            </Pressable>
            <Pressable onPress={() => toggle("following")} style={s.action}>
              <MaterialCommunityIcons
                name={followed ? "account-check" : "account-plus"}
                size={24}
                color="#fff"
              />
              <Text style={s.railText}>
                {followed ? "Following" : "Follow"}
              </Text>
            </Pressable>
          </View>
          <View style={s.info}>
            <Pressable
              style={s.creator}
              onPress={() =>
                router.push({
                  pathname: "/traveler/[id]",
                  params: { id: post.authorId },
                })
              }
            >
              <View style={s.avatar}>
                <Text style={s.initial}>{post.name[0]}</Text>
              </View>
              <Text style={s.handle}>{post.name}</Text>
              <Text style={s.sample}>· demo traveler</Text>
            </Pressable>
            <Text style={s.place}>⌖ {post.place}</Text>
            <Text style={s.caption}>{post.caption}</Text>
            <Pressable
              style={s.destination}
              onPress={() =>
                router.push({
                  pathname: "/destination/[id]",
                  params: { id: post.destinationId, title: post.place },
                })
              }
            >
              <Text style={s.destinationText}>Explore this destination</Text>
              <MaterialCommunityIcons
                name="arrow-top-right"
                size={18}
                color={colors.primary}
              />
            </Pressable>
          </View>
        </ImageBackground>
      )}
      <Pressable style={s.next} onPress={next}>
        <Text style={s.nextText}>Swipe up for next place</Text>
        <MaterialCommunityIcons
          name="chevron-up"
          size={16}
          color={colors.sage}
        />
      </Pressable>
    </Page>
  );
}

const s = StyleSheet.create({
  top: {
    height: 61,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 13,
  },
  dim: { fontFamily: font.semibold, color: "#829087", fontSize: 14 },
  active: { fontFamily: font.bold, color: colors.ink, fontSize: 15 },
  hero: {
    flex: 1,
    marginHorizontal: 12,
    marginBottom: 4,
    overflow: "hidden",
    borderRadius: 27,
    justifyContent: "space-between",
  },
  video: { ...StyleSheet.absoluteFill, backgroundColor: "transparent" },
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(11,19,14,.32)",
    borderRadius: 27,
  },
  poster: { paddingTop: 18, paddingHorizontal: 12 },
  previewLabel: {
    alignSelf: "flex-start",
    borderRadius: 20,
    backgroundColor: "rgba(30,40,33,.6)",
    padding: 8,
    color: "#fff",
    fontFamily: font.bold,
    fontSize: 8,
    letterSpacing: 0.7,
  },
  rail: {
    position: "absolute",
    right: 11,
    bottom: 155,
    gap: 12,
    alignItems: "center",
  },
  action: { alignItems: "center", gap: 3, maxWidth: 54 },
  railText: {
    fontFamily: font.bold,
    fontSize: 9,
    color: "#fff",
    textAlign: "center",
  },
  info: { paddingLeft: 16, paddingRight: 62, paddingBottom: 17 },
  creator: { flexDirection: "row", alignItems: "center", gap: 7 },
  avatar: {
    width: 27,
    height: 27,
    borderRadius: 14,
    backgroundColor: colors.coral,
    alignItems: "center",
    justifyContent: "center",
  },
  initial: { fontFamily: font.bold, color: "#fff" },
  handle: { fontFamily: font.bold, color: "#fff", fontSize: 13 },
  sample: { fontFamily: font.medium, color: "#eee", fontSize: 10 },
  place: { fontFamily: font.bold, color: "#fff", fontSize: 14, marginTop: 10 },
  caption: {
    fontFamily: font.body,
    color: "#fff",
    fontSize: 12,
    lineHeight: 17,
    marginTop: 5,
  },
  destination: {
    marginTop: 11,
    backgroundColor: "rgba(255,255,255,.95)",
    borderRadius: 18,
    paddingHorizontal: 13,
    paddingVertical: 11,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  destinationText: {
    fontFamily: font.bold,
    color: colors.primary,
    fontSize: 12,
  },
  next: {
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 5,
  },
  nextText: { fontFamily: font.medium, color: colors.sage, fontSize: 10 },
  empty: {
    backgroundColor: colors.green,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  emptyTitle: {
    fontFamily: font.displayBold,
    color: "#fff",
    fontSize: 22,
    textAlign: "center",
  },
  emptyText: {
    fontFamily: font.body,
    color: "#eef5ed",
    textAlign: "center",
    marginVertical: 12,
  },
});
