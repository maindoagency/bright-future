import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { PrimaryButton } from "../components/ui";
import { colors, spacing } from "../theme";
import type { RootStackParamList } from "../navigation";

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

export function HomeScreen({ navigation }: Props) {
  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <View style={styles.hero}>
        <View style={styles.glowOne} />
        <View style={styles.glowTwo} />
        <Text style={styles.brand}>BrightFuture</Text>
        <Text style={styles.headline}>
          Mentors and scholarships, matched to you—and progress you can see.
        </Text>
        <Text style={styles.support}>
          Stop hunting scattered lists. Tell us your path, get ranked mentors and
          funding from the Django API, and track every next step.
        </Text>
        <View style={styles.actions}>
          <PrimaryButton
            label="Get matched"
            tone="amber"
            onPress={() => navigation.navigate("Onboard")}
          />
          <PrimaryButton
            label="Open learner hub"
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
    maxWidth: 360,
  },
  support: {
    marginTop: spacing.sm,
    fontSize: 15,
    lineHeight: 22,
    color: "rgba(204, 251, 241, 0.85)",
    maxWidth: 360,
  },
  actions: {
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
});
