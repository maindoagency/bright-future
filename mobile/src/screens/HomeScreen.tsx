import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";
import { LanguagePicker } from "../components/LanguagePicker";
import { PrimaryButton } from "../components/ui";
import { colors, spacing } from "../theme";
import type { RootStackParamList } from "../navigation";

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

export function HomeScreen({ navigation }: Props) {
  const { t } = useTranslation();

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <View style={styles.hero}>
        <View style={styles.glowOne} />
        <View style={styles.glowTwo} />
        <View style={styles.langPanel}>
          <LanguagePicker />
        </View>
        <Text style={styles.brand}>{t("brand")}</Text>
        <Text style={styles.headline}>{t("tagline")}</Text>
        <Text style={styles.support}>{t("home.subtitle")}</Text>
        <View style={styles.actions}>
          <PrimaryButton
            label={t("getMatched")}
            tone="amber"
            onPress={() => navigation.navigate("Onboard")}
          />
          <PrimaryButton
            label={t("dashboard.title")}
            tone="teal"
            onPress={() => navigation.navigate("Main")}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgDeep },
  hero: {
    flex: 1,
    justifyContent: "flex-end",
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl * 1.5,
    backgroundColor: colors.bgDeep,
  },
  langPanel: {
    marginBottom: spacing.lg,
    backgroundColor: "rgba(255,255,255,0.92)",
    borderRadius: 12,
    padding: 12,
  },
  glowOne: {
    position: "absolute",
    top: 80,
    right: -40,
    width: 220,
    height: 220,
    borderRadius: 220,
    backgroundColor: "rgba(94, 234, 212, 0.18)",
  },
  glowTwo: {
    position: "absolute",
    bottom: 120,
    left: -30,
    width: 180,
    height: 180,
    borderRadius: 180,
    backgroundColor: "rgba(251, 191, 36, 0.12)",
  },
  brand: {
    fontSize: 48,
    fontWeight: "900",
    color: colors.white,
    letterSpacing: -1,
  },
  headline: {
    marginTop: spacing.md,
    fontSize: 20,
    lineHeight: 28,
    fontWeight: "600",
    color: colors.teal50,
  },
  support: {
    marginTop: spacing.sm,
    fontSize: 15,
    lineHeight: 22,
    color: "rgba(204, 251, 241, 0.85)",
  },
  actions: { marginTop: spacing.lg, gap: spacing.sm },
});
