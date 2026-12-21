import { Tabs } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors, font } from "@/lib/theme";
const icons = {
  discover: "compass-outline",
  explore: "play-circle-outline",
  trips: "bag-suitcase-outline",
  messages: "chat-outline",
  profile: "account-circle-outline",
} as const;
export default function TabLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.dim,
        tabBarLabelStyle: {
          fontFamily: font.semibold,
          fontSize: 10,
          marginBottom: 5,
        },
        tabBarStyle: {
          height: 76,
          paddingTop: 9,
          paddingBottom: 8,
          backgroundColor: colors.white,
          borderTopColor: "#e9eeea",
          elevation: 14,
          shadowColor: "#142018",
          shadowOpacity: 0.08,
          shadowRadius: 15,
        },
        tabBarIcon: ({ color, size }) => (
          <MaterialCommunityIcons
            name={icons[route.name as keyof typeof icons] ?? "circle-outline"}
            color={String(color ?? colors.dim)}
            size={size + 1}
          />
        ),
      })}
    >
      <Tabs.Screen name="discover" options={{ title: "Discover" }} />
      <Tabs.Screen name="explore" options={{ title: "Explore" }} />
      <Tabs.Screen name="trips" options={{ title: "My Trips" }} />
      <Tabs.Screen
        name="messages"
        options={{ title: "Messages", tabBarBadge: undefined }}
      />
      <Tabs.Screen name="profile" options={{ title: "Profile" }} />
    </Tabs>
  );
}
