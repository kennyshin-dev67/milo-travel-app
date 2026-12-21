import { PropsWithChildren, ReactNode } from "react";
import {
  Image,
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors, font } from "@/lib/theme";
export const photo = {
  kyoto:
    "https://lh3.googleusercontent.com/aida-public/AB6AXuAp34jQCXWGy8vO2ito4XTTLP3F2qBO5ZlrOQWZ7qTiITuPh1TWRxPb31QxugSTC-m9hknr4IxA3KA_1PjMQ58rIiqQwUEQ-DZFbjVP3THVgntgV_j1XL_YzfmEhbqLczIeIoX0gdmXw_QCg5vq2dUEGL9yk5FKTeeBpGto51p7LMmFuGt7EfSIE7aDhWHdGj3J9d4pqUZQn0Vk1c16YXRXIcT62w9wkes46Pldq2c",
  dolomites:
    "https://lh3.googleusercontent.com/aida-public/AB6AXuC5wwxqHyB8gKh8X3LAXcJ54ZAO3XGf3Yd8Hl4kHVUpdOrhZi_TyciycbiVz0ibWPlXqu2ulOTd6Dpc8b56zMd8R1k_0fE6PzJ_kZip1EYmyGaO_vzrGntf8aieN3qavrZGKdZDO6dK9CQSxeeRMmFe10o-rFXA3tJuo97eFESLmZLYDm0UhSeqYJJSTtDFJhpWQiKJd7lRYcf8P_vS65ZWEzv_CuMKlWVDaHap8S4",
  oaxaca:
    "https://lh3.googleusercontent.com/aida-public/AB6AXuDyvS-wuEm8lKVjnADmclO3OLFq0R9B9hAYwlwpr0aMsAfO4t_lDLYrd1dtDTutMOMMtFHCcbgB4RmwGKiJ5S38MGo8fSBT0XbYGETED0Exr6hhoQdXntO0s6iJzf27AFzsCy6idXaOwWr86ydFNyE3H3LKjrSwS-b2Ho5CHcOuPw6ZqQj1AtF5csYiIaybnw_HquR7i-sOiDbAL5dDjMGSVhCO83-YRMy42N7C_tM",
  avatar:
    "https://lh3.googleusercontent.com/aida-public/AB6AXuD_e1cCOgMSgzrdPvM0oYkEeB0AnZ55At_gA2Ji5WBE91jo4u5ixwUEuyUmzmr10gqQDi14FUpGqjHoG-_mdrvtkdFCDkeiIvgF_n7si8X5iK9GIhpQ59VXSExKY_eGWIiA5WsINQx2DEdf8eHiUOJIsiHWl0zeYyyVFzvdgqMfjFH82jieHCGLAOI12Hz-wO9OO7gBNGEUCfvd1WEIn0OegUFJCGLcNhO5Qpimgyk",
  hero: "https://lh3.googleusercontent.com/aida-public/AB6AXuB4ijOHasEj8JUrs-lt0k02WNjYwYf13X1vpajOLzDghb-BWofG2WOIvdI_qNOKXcXGxhhIB3_ThHe_I0oe9Ywwkby4UZMF-0BLPwbgmGCDbkt93yMQwZDazv-6fBtwhxFTJohr5Fkn7w41GwruoE5j8miy9_24wVHU7hklxdXRNkH7QzaGJ7OmXT35tuvrR0_pxZ_Mmup2e5VJ3jfUGYUpRe57ewTzb_u7N3tZMoQ",
  reel: "https://lh3.googleusercontent.com/aida-public/AB6AXuAB9Ox",
};
export function Label({
  children,
  color = colors.muted,
}: PropsWithChildren<{ color?: string }>) {
  return <Text style={[styles.label, { color }]}>{children}</Text>;
}
export function Title({
  children,
  size = 28,
  style,
}: PropsWithChildren<{ size?: number; style?: object }>) {
  return (
    <Text
      style={[styles.title, { fontSize: size, lineHeight: size * 1.14 }, style]}
    >
      {children}
    </Text>
  );
}
export function Body({
  children,
  style,
  numberOfLines,
}: PropsWithChildren<{ style?: object; numberOfLines?: number }>) {
  return (
    <Text numberOfLines={numberOfLines} style={[styles.body, style]}>
      {children}
    </Text>
  );
}
export function IconButton({
  icon,
  onPress,
  color = colors.ink,
  size = 21,
  label,
}: {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  onPress?: () => void;
  color?: string;
  size?: number;
  label?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label ?? icon}
      onPress={onPress}
      style={styles.iconBtn}
    >
      <MaterialCommunityIcons name={icon} size={size} color={color} />
    </Pressable>
  );
}
export function Button({
  children,
  onPress,
  secondary = false,
  icon,
  disabled = false,
  style,
}: PropsWithChildren<{
  onPress: () => void;
  secondary?: boolean;
  icon?: keyof typeof MaterialCommunityIcons.glyphMap;
  disabled?: boolean;
  style?: ViewStyle;
}>) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        secondary && styles.buttonSecondary,
        disabled && { opacity: 0.55 },
        pressed && { transform: [{ scale: 0.985 }] },
        style,
      ]}
    >
      <Text style={[styles.buttonText, secondary && { color: colors.sage }]}>
        {children}
      </Text>
      {icon && (
        <MaterialCommunityIcons
          name={icon}
          size={19}
          color={secondary ? colors.sage : colors.white}
        />
      )}
    </Pressable>
  );
}
export function Chip({
  children,
  active = false,
  onPress,
}: PropsWithChildren<{ active?: boolean; onPress?: () => void }>) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, active && styles.chipActive]}
    >
      <Text style={[styles.chipText, active && { color: colors.white }]}>
        {children}
      </Text>
    </Pressable>
  );
}
export function Card({
  children,
  style,
}: PropsWithChildren<{ style?: object }>) {
  return <View style={[styles.card, style]}>{children}</View>;
}
export function Avatar({
  uri = photo.avatar,
  size = 46,
  ring = false,
}: {
  uri?: string;
  size?: number;
  ring?: boolean;
}) {
  return (
    <View
      style={[
        styles.avatarRing,
        {
          width: size + 6,
          height: size + 6,
          borderColor: ring ? colors.green : "transparent",
        },
      ]}
    >
      <Image
        source={{ uri }}
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: colors.panelStrong,
        }}
      />
    </View>
  );
}
export function PreviewNotice() {
  return (
    <View style={styles.preview}>
      <MaterialCommunityIcons
        name="flask-outline"
        size={14}
        color={colors.sage}
      />
      <Text style={styles.previewText}>DEMO PREVIEW · LOCAL DATA</Text>
    </View>
  );
}
export function SectionTitle({
  children,
  action,
  onAction,
}: PropsWithChildren<{ action?: string; onAction?: () => void }>) {
  return (
    <View style={styles.sectionRow}>
      <Text style={styles.sectionTitle}>{children}</Text>
      {action &&
        (onAction ? (
          <Pressable accessibilityRole="button" onPress={onAction}>
            <Text style={styles.action}>{action}</Text>
          </Pressable>
        ) : (
          <Text style={styles.action}>{action}</Text>
        ))}
    </View>
  );
}
export function Header({
  title,
  trailing,
}: {
  title: string;
  trailing?: ReactNode;
}) {
  return (
    <View style={styles.header}>
      <Title size={25}>{title}</Title>
      {trailing}
    </View>
  );
}
export function Page({
  children,
  scroll = true,
  dark = false,
  style,
}: PropsWithChildren<{ scroll?: boolean; dark?: boolean; style?: object }>) {
  const content = (
    <View style={[styles.page, dark && { backgroundColor: colors.ink }, style]}>
      {children}
    </View>
  );
  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={[styles.safe, dark && { backgroundColor: colors.ink }]}
    >
      {scroll ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
        >
          {content}
        </ScrollView>
      ) : (
        content
      )}
    </SafeAreaView>
  );
}
export function SearchBox({
  value,
  onChangeText,
  placeholder = "Where do you want to go?",
}: {
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <View style={styles.search}>
      <MaterialCommunityIcons name="magnify" size={21} color={colors.dim} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#8a9690"
        style={styles.searchInput}
      />
      <MaterialCommunityIcons
        name="tune-variant"
        size={19}
        color={colors.primary}
      />
    </View>
  );
}
export function PhotoCard({
  uri,
  title,
  subtitle,
  style,
  onPress,
}: {
  uri: string;
  title: string;
  subtitle: string;
  style?: object;
  onPress?: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={[styles.photoCard, style]}>
      <ImageBackground
        source={{ uri }}
        imageStyle={{ borderRadius: 22 }}
        style={styles.photoBg}
      >
        <View style={styles.photoShade} />
        <View style={styles.photoText}>
          <Text style={styles.photoTitle}>{title}</Text>
          <Text style={styles.photoSub}>{subtitle}</Text>
        </View>
      </ImageBackground>
    </Pressable>
  );
}
export function TinyIcon({
  name,
  color = colors.muted,
}: {
  name: keyof typeof MaterialCommunityIcons.glyphMap;
  color?: string;
}) {
  return <MaterialCommunityIcons name={name} size={16} color={color} />;
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  scroll: { paddingBottom: 108 },
  page: {
    paddingHorizontal: 20,
    paddingTop: 10,
    backgroundColor: colors.surface,
    minHeight: "100%",
  },
  title: { fontFamily: font.display, color: colors.ink },
  label: { fontFamily: font.semibold, fontSize: 12, letterSpacing: 0.3 },
  body: {
    fontFamily: font.body,
    fontSize: 14,
    lineHeight: 21,
    color: colors.muted,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 17,
  },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 22,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.ink,
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 1,
  },
  button: {
    minHeight: 54,
    borderRadius: 18,
    backgroundColor: colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    paddingHorizontal: 20,
  },
  buttonSecondary: { backgroundColor: colors.paleSage },
  buttonText: { fontFamily: font.bold, color: colors.white, fontSize: 15 },
  chip: {
    borderRadius: 30,
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: colors.panel,
  },
  chipActive: { backgroundColor: colors.sage },
  chipText: { fontFamily: font.semibold, fontSize: 12, color: colors.muted },
  card: {
    backgroundColor: colors.white,
    borderRadius: 22,
    padding: 16,
    shadowColor: "#18201b",
    shadowOpacity: 0.045,
    shadowRadius: 16,
    elevation: 1,
  },
  avatarRing: {
    borderWidth: 2,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  preview: {
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.paleSage,
    borderRadius: 20,
    paddingHorizontal: 11,
    paddingVertical: 7,
    marginBottom: 14,
  },
  previewText: {
    fontFamily: font.bold,
    fontSize: 9,
    letterSpacing: 0.7,
    color: colors.sage,
  },
  sectionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
    marginTop: 20,
  },
  sectionTitle: { fontFamily: font.display, fontSize: 19, color: colors.ink },
  action: { fontFamily: font.semibold, fontSize: 12, color: colors.primary },
  search: {
    height: 52,
    borderRadius: 18,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "#e9eeea",
    paddingHorizontal: 15,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  searchInput: {
    flex: 1,
    fontFamily: font.body,
    color: colors.ink,
    fontSize: 14,
  },
  photoCard: { height: 205, width: 220, borderRadius: 22, overflow: "hidden" },
  photoBg: { flex: 1, justifyContent: "flex-end" },
  photoShade: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(17,26,20,.18)",
    borderRadius: 22,
  },
  photoText: { padding: 15 },
  photoTitle: {
    fontFamily: font.displayBold,
    fontSize: 20,
    color: colors.white,
  },
  photoSub: {
    fontFamily: font.medium,
    fontSize: 12,
    color: "#fff",
    marginTop: 3,
  },
});
