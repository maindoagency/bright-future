import { StatusBar } from "expo-status-bar";
import { ImageBackground, StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";
import { BrandMark } from "../components/BrandMark";
import { LanguagePicker } from "../components/LanguagePicker";
import { PrimaryButton } from "../components/ui";
import { colors, radii, spacing } from "../theme";
import type { RootStackParamList } from "../navigation";

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

export function HomeScreen({ navigation }: Props) {
  const { t } = useTranslation();

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <ImageBackground
        source={{
          uri: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1400&q=80",
        }}
        style={styles.hero}
        imageStyle={styles.heroImage}
      >
        <View style={styles.scrim} />
        <View style={styles.content}>
          <View style={styles.langPanel}>
            <LanguagePicker />
          </View>
          <BrandMark size={56} />
          <Text style={styles.brand}>{t("brand")}</Text>
          <Text style={styles.headline}>{t("tagline")}</Text>
          <Text style={styles.support}>{t("home.subtitle")}</Text>
          <View style={styles.actions}>
            <PrimaryButton
              label={t("auth.signIn")}
              tone="amber"
              onPress={() => navigation.navigate("Auth")}
            />
            <PrimaryButton
              label={t("getMatched")}
              tone="light"
              onPress={() => navigation.navigate("Onboard")}
            />
            <PrimaryButton
              label={t("dashboard.title")}
              tone="ghost"
              onPress={() => navigation.navigate("Main")}
            />
          </View>
        </View>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgDeep },
  hero: { flex: 1, justifyContent: "flex-end" },
  heroImage: { resizeMode: "cover" },
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(4, 28, 24, 0.72)",
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl * 1.4,
    gap: spacing.sm,
  },
  langPanel: {
    alignSelf: "stretch",
    marginBottom: spacing.md,
    backgroundColor: "rgba(255,255,255,0.94)",
    borderRadius: radii.md,
    padding: 12,
  },
  brand: {
    marginTop: spacing.sm,
    fontSize: 44,
    fontWeight: "900",
    color: colors.white,
    letterSpacing: -1.2,
  },
  headline: {
    marginTop: spacing.xs,
    fontSize: 20,
    lineHeight: 28,
    fontWeight: "600",
    color: colors.teal50,
  },
  support: {
    marginTop: spacing.xs,
    fontSize: 15,
    lineHeight: 22,
    color: "rgba(204, 251, 241, 0.88)",
  },
  actions: { marginTop: spacing.lg, gap: spacing.sm },
});
