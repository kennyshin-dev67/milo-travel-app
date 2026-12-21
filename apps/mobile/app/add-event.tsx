import { useState } from "react";
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Button, PreviewNotice } from "@/components/ui";
import { usePreview } from "@/lib/state";
import { colors, font } from "@/lib/theme";

export default function AddEvent() {
  const { state, update } = usePreview();
  const { eventId } = useLocalSearchParams<{ eventId?: string }>();
  const existing = state.tripEvents.find((event) => event.id === eventId);
  const [name, setName] = useState(existing?.name ?? "");
  const [date, setDate] = useState(existing?.date ?? "Oct 12, 2027");
  const [time, setTime] = useState(existing?.time ?? "");
  const [location, setLocation] = useState(existing?.location ?? "");
  const [description, setDescription] = useState(existing?.description ?? "");
  const [cost, setCost] = useState(existing?.cost ?? "");
  if (!state.joined)
    return (
      <View style={s.root}>
        <Pressable onPress={() => router.back()}>
          <MaterialCommunityIcons
            name="arrow-left"
            size={24}
            color={colors.ink}
          />
        </Pressable>
        <Text style={s.title}>Trip approval needed</Text>
        <Text style={s.body}>
          Only approved trip members can add itinerary events in this preview.
        </Text>
        <Button onPress={() => router.back()}>Go back</Button>
      </View>
    );
  function save() {
    if (!name.trim() || !location.trim()) return;
    const event = {
      id: existing?.id ?? `${Date.now()}`,
      name: name.trim(),
      date: date.trim(),
      time: time.trim(),
      location: location.trim(),
      description: description.trim(),
      cost: cost.trim(),
    };
    update((p) => ({
      ...p,
      tripEvents: existing
        ? p.tripEvents.map((item) => (item.id === existing.id ? event : item))
        : [...p.tripEvents, event],
    }));
    router.back();
  }
  function remove() {
    if (!existing) return;
    Alert.alert(
      "Delete itinerary event?",
      "This removes the event from the local trip preview.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            update((p) => ({
              ...p,
              tripEvents: p.tripEvents.filter(
                (item) => item.id !== existing.id,
              ),
            }));
            router.back();
          },
        },
      ],
    );
  }
  return (
    <View style={s.root}>
      <View style={s.header}>
        <Pressable onPress={() => router.back()} accessibilityLabel="Back">
          <MaterialCommunityIcons
            name="arrow-left"
            size={23}
            color={colors.ink}
          />
        </Pressable>
        <Text style={s.title}>Add to the itinerary</Text>
        <View style={{ width: 24 }} />
      </View>
      <PreviewNotice />
      <Text style={s.label}>WHAT ARE YOU PLANNING?</Text>
      <Field value={name} onChangeText={setName} placeholder="Event name" />
      <View style={s.row}>
        <View style={{ flex: 1 }}>
          <Text style={s.label}>DATE</Text>
          <Field value={date} onChangeText={setDate} placeholder="Date" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.label}>TIME</Text>
          <Field value={time} onChangeText={setTime} placeholder="Optional" />
        </View>
      </View>
      <Text style={s.label}>LOCATION</Text>
      <Field
        value={location}
        onChangeText={setLocation}
        placeholder="Place or address"
      />
      <Text style={s.label}>A NOTE FOR THE CREW</Text>
      <Field
        value={description}
        onChangeText={setDescription}
        placeholder="Optional details"
        multiline
      />
      <Text style={s.label}>ESTIMATED COST · OPTIONAL</Text>
      <Field
        value={cost}
        onChangeText={setCost}
        placeholder="$0"
        keyboardType="decimal-pad"
      />
      <View style={{ marginTop: 20 }}>
        <Button
          onPress={save}
          disabled={!name.trim() || !location.trim()}
          icon="check"
        >
          {existing ? "Save changes" : "Add event"}
        </Button>
      </View>
      {existing ? (
        <Pressable
          onPress={remove}
          style={{ alignItems: "center", padding: 15 }}
        >
          <Text style={{ color: colors.primary, fontFamily: font.semibold }}>
            Delete event
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function Field(props: {
  value: string;
  onChangeText: (v: string) => void;
  placeholder: string;
  multiline?: boolean;
  keyboardType?: "default" | "decimal-pad";
}) {
  return (
    <TextInput
      {...props}
      placeholderTextColor={colors.dim}
      style={[
        s.input,
        props.multiline && { height: 85, textAlignVertical: "top" },
      ]}
    />
  );
}
const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.surface,
    padding: 21,
    paddingTop: 50,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    fontFamily: font.displayBold,
    color: colors.ink,
    fontSize: 22,
    marginVertical: 14,
  },
  body: {
    color: colors.muted,
    fontFamily: font.body,
    lineHeight: 21,
    marginBottom: 20,
  },
  label: {
    fontFamily: font.bold,
    fontSize: 9,
    letterSpacing: 0.8,
    color: colors.sage,
    marginTop: 17,
    marginBottom: 7,
  },
  input: {
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "#fff",
    paddingHorizontal: 12,
    color: colors.ink,
    fontFamily: font.body,
  },
  row: { flexDirection: "row", gap: 10 },
});
