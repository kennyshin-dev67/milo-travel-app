import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Avatar, PreviewNotice } from "@/components/ui";
import { usePreview } from "@/lib/state";
import { colors, font } from "@/lib/theme";

export default function Comments() {
  const { postId, place } = useLocalSearchParams<{
    postId: string;
    place?: string;
  }>();
  const [text, setText] = useState("");
  const { state, update } = usePreview();
  const comments = state.storyComments.filter(
    (comment) => comment.id === postId,
  );
  function addComment() {
    const value = text.trim();
    if (!value) return;
    update((p) => ({
      ...p,
      storyComments: [
        ...p.storyComments,
        {
          id: String(postId),
          place: String(place ?? ""),
          name: "You · preview",
          text: value,
        },
      ],
    }));
    setText("");
  }
  return (
    <View style={s.root}>
      <View style={s.header}>
        <Pressable
          onPress={() => router.back()}
          accessibilityLabel="Back to reel"
        >
          <MaterialCommunityIcons
            name="arrow-left"
            size={23}
            color={colors.ink}
          />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={s.title}>Comments</Text>
          <Text style={s.subtitle}>{place}</Text>
        </View>
        <View style={{ width: 20 }} />
      </View>
      <PreviewNotice />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingVertical: 10 }}
      >
        {!comments.length ? (
          <View style={s.empty}>
            <MaterialCommunityIcons
              name="comment-outline"
              size={30}
              color={colors.sage}
            />
            <Text style={s.emptyTitle}>Start the conversation</Text>
            <Text style={s.emptyCopy}>
              Share a tip or a moment from this place.
            </Text>
          </View>
        ) : (
          comments.map((comment, index) => (
            <View key={`${comment.id}-${index}`} style={s.comment}>
              <Avatar size={35} />
              <View style={{ flex: 1 }}>
                <Text style={s.name}>{comment.name}</Text>
                <Text style={s.copy}>{comment.text}</Text>
              </View>
            </View>
          ))
        )}
      </ScrollView>
      <View style={s.composer}>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Add a comment…"
          placeholderTextColor={colors.dim}
          style={s.input}
          maxLength={500}
        />
        <Pressable
          onPress={addComment}
          accessibilityRole="button"
          accessibilityLabel="Post comment"
          style={[s.send, !text.trim() && { opacity: 0.5 }]}
        >
          <MaterialCommunityIcons name="arrow-up" size={19} color="#fff" />
        </Pressable>
      </View>
      <Text style={s.note}>
        Comments are saved only on this device in the local preview.
      </Text>
    </View>
  );
}
const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.surface,
    paddingTop: 46,
    paddingHorizontal: 17,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 15,
    height: 47,
  },
  title: { fontFamily: font.displayBold, color: colors.ink, fontSize: 19 },
  subtitle: {
    color: colors.muted,
    fontFamily: font.body,
    fontSize: 10,
    marginTop: 2,
  },
  empty: { alignItems: "center", paddingTop: 65 },
  emptyTitle: {
    fontFamily: font.display,
    color: colors.ink,
    fontSize: 17,
    marginTop: 10,
  },
  emptyCopy: {
    fontFamily: font.body,
    color: colors.muted,
    fontSize: 11,
    marginTop: 4,
  },
  comment: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    paddingVertical: 11,
  },
  name: { fontFamily: font.semibold, color: colors.ink, fontSize: 11 },
  copy: {
    fontFamily: font.body,
    color: colors.muted,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 4,
  },
  composer: {
    flexDirection: "row",
    gap: 9,
    alignItems: "center",
    paddingVertical: 10,
  },
  input: {
    flex: 1,
    height: 45,
    borderRadius: 22,
    backgroundColor: "#fff",
    paddingHorizontal: 15,
    color: colors.ink,
    fontFamily: font.body,
  },
  send: {
    width: 39,
    height: 39,
    backgroundColor: colors.green,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  note: {
    fontFamily: font.body,
    color: colors.dim,
    fontSize: 9,
    textAlign: "center",
    paddingBottom: 8,
  },
});
