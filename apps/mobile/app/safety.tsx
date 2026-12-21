import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Button, Card, Page, PreviewNotice, Title } from "@/components/ui";
import { colors, font } from "@/lib/theme";
export default function Safety() {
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
        <Title size={21}>Safety & emergency</Title>
        <View style={{ width: 22 }} />
      </View>
      <View style={s.hero}>
        <View style={s.shield}>
          <MaterialCommunityIcons
            name="shield-account-outline"
            size={28}
            color={colors.green}
          />
        </View>
        <Text style={s.heading}>A little peace of mind, wherever you go.</Text>
        <Text style={s.copy}>
          Emergency tools need a signed-in account and mobile service
          connection. No SOS message will be sent from this preview.
        </Text>
      </View>
      <Card style={s.card}>
        <MaterialCommunityIcons
          name="account-multiple-outline"
          size={22}
          color={colors.sage}
        />
        <View style={{ flex: 1 }}>
          <Text style={s.cardTitle}>Emergency contacts</Text>
          <Text style={s.copy}>No contacts are configured in the preview.</Text>
        </View>
        <MaterialCommunityIcons
          name="chevron-right"
          color={colors.dim}
          size={20}
        />
      </Card>
      <Card style={s.card}>
        <MaterialCommunityIcons
          name="map-marker-check-outline"
          size={22}
          color={colors.sage}
        />
        <View style={{ flex: 1 }}>
          <Text style={s.cardTitle}>Location sharing</Text>
          <Text style={s.copy}>Approximate location is off.</Text>
        </View>
        <MaterialCommunityIcons
          name="chevron-right"
          color={colors.dim}
          size={20}
        />
      </Card>
      <Card style={s.card}>
        <MaterialCommunityIcons
          name="alert-octagon-outline"
          size={22}
          color={colors.primary}
        />
        <View style={{ flex: 1 }}>
          <Text style={s.cardTitle}>Report a safety concern</Text>
          <Text style={s.copy}>Private reporting is not connected here.</Text>
        </View>
        <MaterialCommunityIcons
          name="chevron-right"
          color={colors.dim}
          size={20}
        />
      </Card>
      <Button
        secondary
        onPress={() =>
          Alert.alert(
            "Safety unavailable",
            "The preview cannot place emergency calls or deliver incident reports. Use local emergency services if you need immediate help.",
          )
        }
        icon="phone-alert-outline"
      >
        Emergency help
      </Button>
    </Page>
  );
}
const s = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  hero: {
    padding: 20,
    backgroundColor: "#e7f1e8",
    borderRadius: 22,
    marginBottom: 15,
  },
  shield: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  heading: {
    fontFamily: font.display,
    fontSize: 20,
    color: colors.ink,
    marginTop: 13,
  },
  copy: {
    fontFamily: font.body,
    fontSize: 11,
    color: colors.muted,
    lineHeight: 16,
    marginTop: 5,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 10,
  },
  cardTitle: { fontFamily: font.display, fontSize: 14, color: colors.ink },
});
