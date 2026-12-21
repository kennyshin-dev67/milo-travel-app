import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Button, Chip, PreviewNotice } from "@/components/ui";
import { usePreview } from "@/lib/state";
import { colors, font } from "@/lib/theme";

const RECEIPT_THRESHOLD = 25;
export default function AddExpense() {
  const { state, update } = usePreview();
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<"EQUAL" | "CUSTOM">("EQUAL");
  const [yourShare, setYourShare] = useState("");
  const numericAmount = Number(amount) || 0;
  const needsReceipt = numericAmount >= RECEIPT_THRESHOLD;
  const equalShare = useMemo(() => numericAmount / 4, [numericAmount]);
  function save() {
    if (!name.trim() || numericAmount <= 0 || needsReceipt) return;
    const share = method === "EQUAL" ? equalShare : Number(yourShare);
    if (!Number.isFinite(share) || share < 0 || share > numericAmount) return;
    const participants = ["You", "Maya Chen", "David K.", "Sarah C."];
    const cents =
      method === "EQUAL"
        ? Math.round((numericAmount / 4) * 100)
        : Math.round(Number(yourShare) * 100);
    const otherCents = Math.round((numericAmount * 100 - cents) / 3);
    const shares = participants.map((person, i) => ({
      name: person,
      amount:
        i === 0
          ? cents / 100
          : (i === 3
              ? Math.round(numericAmount * 100 - cents - otherCents * 2)
              : otherCents) / 100,
    }));
    update((p) => ({
      ...p,
      expenses: [
        ...p.expenses,
        {
          id: `local-${Date.now()}`,
          name: name.trim(),
          date: "Today · Japan",
          paidBy: "You",
          amount: numericAmount,
          currency: "USD",
          participantCount: 4,
          splitMethod: method,
          yourShare: share,
          participants,
          shares,
          receiptStatus: "NOT_REQUIRED",
        },
      ],
      expensesTotal: p.expensesTotal + numericAmount,
      expenseCount: p.expenseCount + 1,
    }));
    router.back();
  }
  if (!state.joined)
    return (
      <View style={s.root}>
        <Pressable onPress={() => router.back()}>
          <MaterialCommunityIcons
            name="arrow-left"
            size={23}
            color={colors.ink}
          />
        </Pressable>
        <Text style={s.title}>Trip approval needed</Text>
        <Text style={s.body}>
          Expense sharing unlocks after organizer approval.
        </Text>
        <Button onPress={() => router.back()}>Go back</Button>
      </View>
    );
  return (
    <View style={s.root}>
      <View style={s.header}>
        <Pressable onPress={() => router.back()}>
          <MaterialCommunityIcons
            name="arrow-left"
            size={23}
            color={colors.ink}
          />
        </Pressable>
        <Text style={s.title}>Add shared expense</Text>
        <View style={{ width: 24 }} />
      </View>
      <PreviewNotice />
      <Text style={s.label}>WHAT WAS IT FOR?</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="e.g. Dinner in Kyoto"
        placeholderTextColor={colors.dim}
        style={s.input}
      />
      <Text style={s.label}>TOTAL · USD</Text>
      <TextInput
        keyboardType="decimal-pad"
        value={amount}
        onChangeText={setAmount}
        placeholder="0.00"
        placeholderTextColor={colors.dim}
        style={s.input}
      />
      <Text style={s.label}>SPLIT METHOD</Text>
      <View style={s.chips}>
        <Chip active={method === "EQUAL"} onPress={() => setMethod("EQUAL")}>
          Split equally
        </Chip>
        <Chip active={method === "CUSTOM"} onPress={() => setMethod("CUSTOM")}>
          Custom share
        </Chip>
      </View>
      {method === "EQUAL" ? (
        <View style={s.notice}>
          <MaterialCommunityIcons
            name="account-group-outline"
            size={20}
            color={colors.green}
          />
          <Text style={s.noticeText}>
            Four travelers · ${(equalShare || 0).toFixed(2)} each
          </Text>
        </View>
      ) : (
        <>
          <Text style={s.label}>YOUR SHARE</Text>
          <TextInput
            keyboardType="decimal-pad"
            value={yourShare}
            onChangeText={setYourShare}
            placeholder="Your share"
            placeholderTextColor={colors.dim}
            style={s.input}
          />
        </>
      )}
      {needsReceipt ? (
        <View style={s.receipt}>
          <MaterialCommunityIcons
            name="receipt-text-outline"
            color={colors.primary}
            size={21}
          />
          <View style={{ flex: 1 }}>
            <Text style={s.receiptTitle}>
              Receipt required for ${RECEIPT_THRESHOLD}+
            </Text>
            <Text style={s.receiptBody}>
              Receipt uploads aren’t connected, so this expense can’t be saved
              yet.
            </Text>
          </View>
        </View>
      ) : (
        <Text style={s.help}>
          No payment is requested or moved. This entry stays in this device
          preview.
        </Text>
      )}
      <View style={{ marginTop: 18 }}>
        <Button
          onPress={save}
          disabled={
            !name.trim() ||
            numericAmount <= 0 ||
            needsReceipt ||
            (method === "CUSTOM" && !yourShare)
          }
          icon="check"
        >
          Record expense
        </Button>
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.surface,
    padding: 20,
    paddingTop: 48,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    height: 44,
  },
  title: {
    fontFamily: font.displayBold,
    color: colors.ink,
    fontSize: 20,
    marginVertical: 12,
  },
  body: { color: colors.muted, fontFamily: font.body, marginVertical: 15 },
  label: {
    fontFamily: font.bold,
    color: colors.sage,
    fontSize: 9,
    letterSpacing: 0.8,
    marginTop: 18,
    marginBottom: 7,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    backgroundColor: "#fff",
    paddingHorizontal: 13,
    fontFamily: font.body,
    color: colors.ink,
  },
  chips: { flexDirection: "row", gap: 9 },
  notice: {
    backgroundColor: colors.paleSage,
    borderRadius: 15,
    padding: 13,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginTop: 12,
  },
  noticeText: { fontFamily: font.semibold, color: colors.green, fontSize: 12 },
  receipt: {
    backgroundColor: "#fff2eb",
    borderRadius: 16,
    padding: 13,
    flexDirection: "row",
    gap: 9,
    marginTop: 16,
  },
  receiptTitle: { fontFamily: font.semibold, color: colors.ink, fontSize: 12 },
  receiptBody: {
    fontFamily: font.body,
    color: colors.muted,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 3,
  },
  help: {
    color: colors.dim,
    fontFamily: font.body,
    fontSize: 10,
    marginTop: 15,
    lineHeight: 15,
  },
});
