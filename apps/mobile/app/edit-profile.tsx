import { useState } from "react";
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { router } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { usePreview } from "@/lib/state";
import { colors, font } from "@/lib/theme";
import {
  Avatar,
  Button,
  Page,
  PreviewNotice,
  Title,
  photo,
} from "@/components/ui";
export default function EditProfile() {
  const { state, update } = usePreview();
  const [name, setName] = useState(state.displayName);
  const [bio, setBio] = useState(state.profileBio);
  return (
    <Page>
      <PreviewNotice />
      <View style={s.header}>
        <Pressable onPress={() => router.back()}>
          <MaterialCommunityIcons
            name="arrow-left"
            size={22}
            color={colors.ink}
          />
        </Pressable>
        <Title size={21}>Edit profile</Title>
        <View style={{ width: 22 }} />
      </View>
      <View style={s.avatar}>
        <Avatar uri={photo.avatar} size={88} />
        <Pressable
          onPress={() =>
            Alert.alert(
              "Photo uploads unavailable",
              "Profile photo storage is not connected. This sample portrait is display-only.",
            )
          }
          style={s.edit}
        >
          <MaterialCommunityIcons
            name="camera-outline"
            size={17}
            color="#fff"
          />
        </Pressable>
      </View>
      <Text style={s.hint}>
        Preview photos come from the design sample. Uploads are not connected.
      </Text>
      <Text style={s.label}>DISPLAY NAME</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        style={s.input}
        maxLength={60}
      />
      <Text style={s.label}>ABOUT YOU</Text>
      <TextInput
        value={bio}
        onChangeText={setBio}
        style={[s.input, s.bio]}
        multiline
        maxLength={400}
        textAlignVertical="top"
      />
      <Text style={s.hint}>
        {bio.length}/400 characters · Saved only on this device.
      </Text>
      <Button
        onPress={() => {
          update((p) => ({
            ...p,
            displayName: name.trim() || p.displayName,
            profileBio: bio.trim(),
          }));
          router.back();
        }}
      >
        Save profile
      </Button>
    </Page>
  );
}
const s = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 22,
  },
  avatar: { alignSelf: "center", position: "relative" },
  edit: {
    position: "absolute",
    right: 0,
    bottom: 2,
    width: 31,
    height: 31,
    borderRadius: 16,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: colors.surface,
  },
  hint: {
    fontFamily: font.body,
    color: colors.dim,
    fontSize: 10,
    textAlign: "center",
    marginTop: 10,
    marginBottom: 24,
  },
  label: {
    fontFamily: font.bold,
    color: colors.sage,
    fontSize: 9,
    letterSpacing: 0.9,
    marginBottom: 7,
    marginTop: 12,
  },
  input: {
    minHeight: 49,
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingHorizontal: 14,
    fontFamily: font.medium,
    fontSize: 13,
    color: colors.ink,
  },
  bio: { height: 150, paddingTop: 13 },
});
