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
import { destinations } from "@/lib/demo-data";
import { colors, font } from "@/lib/theme";

export default function Destinations() {
  return (
    <View style={s.root}>
      <View style={s.header}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <MaterialCommunityIcons
            name="arrow-left"
            size={23}
            color={colors.ink}
          />
        </Pressable>
        <Text style={s.title}>Places to go</Text>
        <View style={{ width: 24 }} />
      </View>
      <ScrollView contentContainerStyle={s.grid}>
        {destinations.map((item) => (
          <Pressable
            key={item.id}
            onPress={() =>
              router.push({
                pathname: "/destination/[id]",
                params: { id: item.id },
              })
            }
          >
            <ImageBackground
              source={{ uri: item.image }}
              style={s.card}
              imageStyle={{ borderRadius: 24 }}
            >
              <View style={s.shade} />
              <View style={s.copy}>
                <Text style={s.name}>{item.title}</Text>
                <Text style={s.subtitle}>{item.subtitle}</Text>
              </View>
            </ImageBackground>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface, paddingTop: 46 },
  header: {
    height: 50,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: { fontFamily: font.displayBold, fontSize: 21, color: colors.ink },
  grid: { padding: 16, gap: 13, paddingBottom: 35 },
  card: { height: 195, justifyContent: "flex-end", overflow: "hidden" },
  shade: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(20,25,21,.27)",
    borderRadius: 24,
  },
  copy: { padding: 17 },
  name: { fontFamily: font.displayBold, color: "#fff", fontSize: 22 },
  subtitle: {
    fontFamily: font.medium,
    color: "#fff",
    fontSize: 12,
    marginTop: 4,
  },
});
