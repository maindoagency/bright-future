import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from "react-native";
import { colors, spacing } from "../theme";

export function Screen({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  return <View style={[styles.screen, style]}>{children}</View>;
}

export function Title({ children }: { children: React.ReactNode }) {
  return <Text style={styles.title}>{children}</Text>;
}

export function Subtitle({ children }: { children: React.ReactNode }) {
  return <Text style={styles.subtitle}>{children}</Text>;
}

export function Muted({ children }: { children: React.ReactNode }) {
  return <Text style={styles.muted}>{children}</Text>;
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
  tone = "teal",
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  tone?: "teal" | "amber" | "ghost" | "light";
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        tone === "teal" && styles.buttonTeal,
        tone === "amber" && styles.buttonAmber,
        tone === "ghost" && styles.buttonGhost,
        tone === "light" && styles.buttonLight,
        (pressed || disabled) && { opacity: 0.7 },
      ]}
    >
      <Text
        style={[
          styles.buttonLabel,
          tone === "ghost" && { color: colors.teal800 },
          tone === "amber" && { color: colors.teal950 },
          tone === "light" && { color: colors.white },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function Field({
  label,
  style,
  ...props
}: TextInputProps & { label: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        placeholderTextColor="rgba(11,46,42,0.4)"
        style={[styles.input, style]}
        {...props}
      />
    </View>
  );
}

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, selected && styles.chipSelected]}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function MatchBadge({ score }: { score: number }) {
  const label =
    score >= 70 ? "Strong match" : score >= 40 ? "Good match" : "Possible fit";
  return (
    <View
      style={[
        styles.badge,
        score >= 70
          ? { backgroundColor: colors.teal800 }
          : score >= 40
            ? { backgroundColor: colors.teal100 }
            : { backgroundColor: colors.amberSoft },
      ]}
    >
      <Text
        style={[
          styles.badgeText,
          score >= 70
            ? { color: colors.white }
            : score >= 40
              ? { color: colors.teal950 }
              : { color: "#78350f" },
        ]}
      >
        {score}% · {label}
      </Text>
    </View>
  );
}

export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <View style={styles.loading}>
      <ActivityIndicator color={colors.teal800} />
      <Text style={styles.muted}>{label}</Text>
    </View>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <View style={styles.loading}>
      <Text style={{ color: colors.danger, textAlign: "center" }}>{message}</Text>
      {onRetry ? (
        <PrimaryButton label="Try again" onPress={onRetry} tone="ghost" />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: colors.teal950,
    letterSpacing: -0.4,
  },
  subtitle: {
    marginTop: spacing.sm,
    fontSize: 16,
    lineHeight: 22,
    color: colors.muted,
  },
  muted: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted,
  },
  button: {
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 13,
    alignItems: "center",
  },
  buttonTeal: {
    backgroundColor: colors.teal800,
  },
  buttonAmber: {
    backgroundColor: colors.goldBright,
  },
  buttonGhost: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: colors.border,
  },
  buttonLight: {
    backgroundColor: "rgba(255,255,255,0.1)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
  },
  buttonLabel: {
    color: colors.white,
    fontWeight: "700",
    fontSize: 15,
  },
  field: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.text,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: colors.text,
  },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipSelected: {
    backgroundColor: colors.teal800,
    borderColor: colors.teal800,
  },
  chipText: {
    color: colors.text,
    fontSize: 13,
  },
  chipTextSelected: {
    color: colors.white,
    fontWeight: "600",
  },
  badge: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "600",
  },
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
    padding: spacing.lg,
  },
});
