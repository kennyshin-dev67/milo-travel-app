import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Avatar, PreviewNotice } from "@/components/ui";
import { colors, font } from "@/lib/theme";
import { usePreview } from "@/lib/state";

const avatarByName: Record<string, string> = {
  "Maya Chen": "https://i.pravatar.cc/120?img=47",
  "David K.": "https://i.pravatar.cc/120?img=12",
  "Sarah C.": "https://i.pravatar.cc/120?img=44",
  You: "https://i.pravatar.cc/120?img=32",
};
export default function Spending() {
  const { state } = usePreview();
  const expenses = state.expenses ?? [];
  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const names = [
    ...new Set(
      expenses.flatMap((expense) => [expense.paidBy, ...expense.participants]),
    ),
  ];
  const balances = names.map((name) => {
    const paid = expenses
      .filter((expense) => expense.paidBy === name)
      .reduce((sum, expense) => sum + expense.amount, 0);
    const owed = expenses.reduce(
      (sum, expense) =>
        sum +
        (expense.shares?.find((share) => share.name === name)?.amount ?? 0),
      0,
    );
    return {
      name,
      paid: Math.round(paid * 100) / 100,
      owed: Math.round(owed * 100) / 100,
      balance: Math.round((paid - owed) * 100),
    };
  });
  const creditors = balances
    .filter((x) => x.balance > 0)
    .map((x) => ({ name: x.name, cents: x.balance }));
  const debtors = balances
    .filter((x) => x.balance < 0)
    .map((x) => ({ name: x.name, cents: -x.balance }));
  const transfers: { from: string; to: string; cents: number }[] = [];
  for (const debtor of debtors) {
    for (const creditor of creditors) {
      const cents = Math.min(debtor.cents, creditor.cents);
      if (cents > 0)
        transfers.push({ from: debtor.name, to: creditor.name, cents });
      debtor.cents -= cents;
      creditor.cents -= cents;
      if (!debtor.cents) break;
    }
  }
  return (
    <View style={s.root}>
      <View style={s.header}>
        <Pressable
          onPress={() => router.back()}
          accessibilityLabel="Back to My Trips"
        >
          <MaterialCommunityIcons
            name="arrow-left"
            size={23}
            color={colors.ink}
          />
        </Pressable>
        <Text style={s.title}>Group spending</Text>
        <View style={{ width: 24 }} />
      </View>
      <PreviewNotice />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
      >
        <View style={s.totalCard}>
          <Text style={s.eyebrow}>LOCAL TRIP RECORDS · USD</Text>
          <Text style={s.total}>${total.toFixed(2)}</Text>
          <Text style={s.caption}>
            Paid and owed are shown separately. Settlement is unavailable.
          </Text>
        </View>
        <Text style={s.heading}>Paid & personal share</Text>
        {balances.map((member) => (
          <View key={member.name} style={s.member}>
            <Avatar
              uri={
                avatarByName[member.name] ?? "https://i.pravatar.cc/120?img=50"
              }
              size={46}
            />
            <View style={{ flex: 1 }}>
              <Text style={s.name}>{member.name}</Text>
              <Text style={s.sub}>Share · ${member.owed.toFixed(2)}</Text>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={s.amount}>${member.paid.toFixed(2)}</Text>
              <Text style={s.sub}>paid</Text>
            </View>
          </View>
        ))}
        <Text style={s.heading}>Expenses</Text>
        {expenses.map((expense) => (
          <Pressable
            key={expense.id}
            onPress={() =>
              router.push({
                pathname: "/expense/[id]",
                params: { id: expense.id },
              })
            }
            style={s.expense}
          >
            <View style={s.icon}>
              <MaterialCommunityIcons
                name="receipt-text-outline"
                size={19}
                color={colors.sage}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.name}>{expense.name}</Text>
              <Text style={s.sub}>
                {expense.date} · paid by {expense.paidBy}
              </Text>
            </View>
            <Text style={s.amount}>${expense.amount.toFixed(2)}</Text>
          </Pressable>
        ))}
        <View style={s.balance}>
          <Text style={s.heading}>Suggested balances</Text>
          <Text style={s.balanceText}>
            These are sample calculations only. Milo does not collect or
            transfer money.
          </Text>
          {transfers.length ? (
            transfers.map((item, i) => (
              <Text key={`${item.from}-${item.to}-${i}`} style={s.balanceLine}>
                {item.from} → {item.to} · ${(item.cents / 100).toFixed(2)}
              </Text>
            ))
          ) : (
            <Text style={s.balanceLine}>
              Everyone is settled in the current sample data.
            </Text>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.surface,
    paddingTop: 47,
    paddingHorizontal: 18,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    height: 45,
  },
  title: { fontFamily: font.displayBold, fontSize: 20, color: colors.ink },
  totalCard: {
    backgroundColor: colors.green,
    borderRadius: 24,
    padding: 20,
    marginTop: 10,
  },
  eyebrow: {
    fontFamily: font.bold,
    color: "#dfe8df",
    fontSize: 9,
    letterSpacing: 1,
  },
  total: {
    fontFamily: font.displayBold,
    color: "#fff",
    fontSize: 37,
    marginTop: 5,
  },
  caption: {
    fontFamily: font.body,
    color: "#e5eee5",
    fontSize: 11,
    lineHeight: 16,
    marginTop: 3,
  },
  heading: {
    fontFamily: font.displayBold,
    color: colors.ink,
    fontSize: 18,
    marginTop: 22,
    marginBottom: 10,
  },
  member: {
    minHeight: 68,
    backgroundColor: "#fff",
    padding: 11,
    marginBottom: 7,
    borderRadius: 17,
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
  },
  name: { fontFamily: font.semibold, color: colors.ink, fontSize: 12 },
  sub: { fontFamily: font.body, color: colors.dim, fontSize: 9, marginTop: 3 },
  amount: { fontFamily: font.displayBold, color: colors.green, fontSize: 14 },
  expense: {
    flexDirection: "row",
    gap: 11,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
    alignItems: "center",
  },
  icon: {
    width: 40,
    height: 40,
    backgroundColor: colors.paleSage,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  balance: {
    marginTop: 9,
    padding: 15,
    backgroundColor: colors.panel,
    borderRadius: 18,
  },
  balanceText: {
    fontFamily: font.body,
    color: colors.muted,
    fontSize: 11,
    lineHeight: 16,
  },
  balanceLine: {
    fontFamily: font.semibold,
    color: colors.sage,
    fontSize: 11,
    marginTop: 10,
  },
});
