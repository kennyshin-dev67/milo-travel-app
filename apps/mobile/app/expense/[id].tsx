import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Avatar, PreviewNotice } from "@/components/ui";
import { usePreview } from "@/lib/state";
import { colors, font } from "@/lib/theme";

const avatars: Record<string, string> = {
  "Maya Chen": "https://i.pravatar.cc/120?img=47",
  "David K.": "https://i.pravatar.cc/120?img=12",
  "Sarah C.": "https://i.pravatar.cc/120?img=44",
  You: "https://i.pravatar.cc/120?img=32",
};
export default function ExpenseDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state } = usePreview();
  const expense = (state.expenses ?? []).find((item) => item.id === id);
  return (
    <View style={s.root}>
      <View style={s.header}>
        <Pressable
          onPress={() => router.back()}
          accessibilityLabel="Back to group spending"
        >
          <MaterialCommunityIcons
            name="arrow-left"
            size={23}
            color={colors.ink}
          />
        </Pressable>
        <Text style={s.title}>Expense details</Text>
        <View style={{ width: 24 }} />
      </View>
      <PreviewNotice />
      {expense ? (
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={s.card}>
            <View style={s.icon}>
              <MaterialCommunityIcons
                name="receipt-text-outline"
                color={colors.sage}
                size={22}
              />
            </View>
            <Text style={s.name}>{expense.name}</Text>
            <Text style={s.amount}>
              {expense.currency} {expense.amount.toFixed(2)}
            </Text>
            <Text style={s.date}>{expense.date}</Text>
          </View>
          <Text style={s.heading}>Paid by</Text>
          <View style={s.row}>
            <Avatar
              uri={
                avatars[expense.paidBy] ?? "https://i.pravatar.cc/120?img=50"
              }
              size={42}
            />
            <View>
              <Text style={s.person}>{expense.paidBy}</Text>
              <Text style={s.date}>Local preview entry</Text>
            </View>
          </View>
          <Text style={s.heading}>
            {expense.splitMethod === "EQUAL" ? "Equal split" : "Custom split"}
          </Text>
          {(expense.shares ?? []).map((share) => (
            <View key={share.name} style={s.share}>
              <Text style={s.person}>{share.name}</Text>
              <Text style={s.person}>
                {expense.currency} {share.amount.toFixed(2)}
              </Text>
            </View>
          ))}
          <Text style={s.heading}>Receipt</Text>
          <View style={s.receipt}>
            <MaterialCommunityIcons
              name="receipt-outline"
              color={colors.sage}
              size={19}
            />
            <Text style={s.receiptText}>
              {expense.receiptStatus === "NEEDED"
                ? "Receipt required · Uploads unavailable"
                : "No receipt attached in preview"}
            </Text>
          </View>
          <Text style={s.note}>
            No payment is requested or moved. A provider must confirm receipt
            upload before a required receipt can count as attached.
          </Text>
          <Pressable onPress={() => router.replace("/spending")} style={s.back}>
            <Text style={s.backText}>Back to group spending</Text>
          </Pressable>
        </ScrollView>
      ) : (
        <Text style={s.note}>This expense is no longer available.</Text>
      )}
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
    height: 44,
  },
  title: { fontFamily: font.displayBold, color: colors.ink, fontSize: 19 },
  card: {
    backgroundColor: "#fff",
    alignItems: "center",
    padding: 22,
    borderRadius: 22,
    marginTop: 12,
  },
  icon: {
    width: 48,
    height: 48,
    borderRadius: 17,
    backgroundColor: colors.paleSage,
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    fontFamily: font.display,
    color: colors.ink,
    fontSize: 17,
    marginTop: 10,
  },
  amount: {
    fontFamily: font.displayBold,
    color: colors.green,
    fontSize: 25,
    marginTop: 5,
  },
  date: {
    fontFamily: font.body,
    color: colors.dim,
    fontSize: 11,
    marginTop: 4,
  },
  heading: {
    fontFamily: font.displayBold,
    color: colors.ink,
    fontSize: 16,
    marginTop: 22,
    marginBottom: 10,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    backgroundColor: "#fff",
    borderRadius: 16,
  },
  person: { fontFamily: font.semibold, color: colors.ink, fontSize: 12 },
  share: {
    padding: 13,
    backgroundColor: "#fff",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  receipt: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    backgroundColor: "#fff",
    borderRadius: 15,
  },
  receiptText: { fontFamily: font.medium, color: colors.muted, fontSize: 11 },
  note: {
    fontFamily: font.body,
    color: colors.muted,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 20,
  },
  back: { marginTop: 20, alignSelf: "center", padding: 12 },
  backText: { color: colors.sage, fontFamily: font.semibold, fontSize: 12 },
});
