import { useCallback, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { api } from "../api/client";
import { BrandMark } from "../components/BrandMark";
import {
  ErrorState,
  LoadingState,
  MatchBadge,
  PrimaryButton,
  Subtitle,
  Title,
} from "../components/ui";
import type { RootStackParamList } from "../navigation";
import { colors, spacing } from "../theme";
import type { DashboardData } from "../types";

export function DashboardScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setError("");
    try {
      let learner;
      try {
        learner = await api.getLearner();
      } catch {
        setData(null);
        setError("auth");
        return;
      }
      if (!learner.onboarded) {
        setData(null);
        setError("onboard");
        return;
      }
      const dashboard = await api.dashboard();
      setData(dashboard);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      load();
    }, [load]),
  );

  if (loading) return <LoadingState label="Loading your hub…" />;
  if (error === "auth") {
    return (
      <View style={styles.center}>
        <Title>Sign in required</Title>
        <Subtitle>Use Google or email to access your BrightFuture hub.</Subtitle>
        <PrimaryButton
          label="Sign in"
          onPress={() => navigation.navigate("Auth")}
        />
      </View>
    );
  }
  if (error === "onboard") {
    return (
      <View style={styles.center}>
        <Title>Set up your path first</Title>
        <Subtitle>
          BrightFuture needs your fields and interests before it can rank mentors
          and scholarships.
        </Subtitle>
        <PrimaryButton
          label="Create learner profile"
          onPress={() => navigation.navigate("Onboard")}
        />
      </View>
    );
  }
  if (error || !data) {
    return <ErrorState message={error || "No data"} onRetry={load} />;
  }

  const firstName = data.learner.name.split(" ")[0] || "learner";

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            load();
          }}
          tintColor={colors.teal800}
        />
      }
    >
      <BrandMark size={36} showWordmark />
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.eyebrow}>Learner hub</Text>
          <Title>Welcome back, {firstName}</Title>
          <Subtitle>
            {data.learner.goal ||
              "Matches update from the fields and interests in your profile."}
          </Subtitle>
        </View>
        <Pressable onPress={() => navigation.navigate("Onboard")}>
          <Text style={styles.edit}>Edit</Text>
        </Pressable>
      </View>

      <View style={styles.progressCard}>
        <Text style={styles.progressLabel}>Overall progress</Text>
        <Text style={styles.progressValue}>{data.progress_percent}%</Text>
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${Math.min(100, data.progress_percent)}%` },
            ]}
          />
        </View>
        <Text style={styles.nextLabel}>Next step</Text>
        <Text style={styles.nextTitle}>
          {data.next_milestone?.title ?? "All milestones complete"}
        </Text>
        <View style={styles.statsRow}>
          <Stat label="Mentors" value={data.connected_count} />
          <Stat label="Saved" value={data.saved_count} />
          <Stat label="Applied" value={data.applied_count} />
        </View>
      </View>

      <Section title="Top mentor matches">
        {data.top_mentors.map((m) => (
          <View key={m.id} style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>{m.name}</Text>
              <Text style={styles.rowMeta}>
                {m.title} · {m.organization}
              </Text>
              <Text style={styles.rowReason}>{m.reasons[0]}</Text>
            </View>
            <MatchBadge score={m.score} />
          </View>
        ))}
      </Section>

      <Section title="Top scholarships">
        {data.top_scholarships.map((s) => (
          <View key={s.id} style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>{s.name}</Text>
              <Text style={styles.rowMeta}>
                {s.amount} · due{" "}
                {new Date(`${s.deadline}T12:00:00`).toLocaleDateString("en-ZA", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </Text>
            </View>
            <MatchBadge score={s.score} />
          </View>
        ))}
      </Section>
    </ScrollView>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.md, paddingBottom: spacing.xl * 2, gap: spacing.lg },
  center: {
    flex: 1,
    backgroundColor: colors.bg,
    padding: spacing.lg,
    justifyContent: "center",
    gap: spacing.md,
  },
  headerRow: { flexDirection: "row", gap: spacing.md },
  eyebrow: { color: colors.amber, fontWeight: "700", fontSize: 13 },
  edit: { color: colors.teal800, fontWeight: "700", marginTop: 4 },
  progressCard: {
    backgroundColor: colors.teal950,
    borderRadius: 18,
    padding: spacing.md,
    gap: 8,
  },
  progressLabel: { color: "rgba(204,251,241,0.8)", fontSize: 13 },
  progressValue: {
    color: colors.white,
    fontSize: 36,
    fontWeight: "800",
  },
  progressTrack: {
    height: 6,
    borderRadius: 999,
    backgroundColor: colors.teal800,
    overflow: "hidden",
    marginVertical: 4,
  },
  progressFill: {
    height: "100%",
    backgroundColor: colors.amber,
  },
  nextLabel: { color: "rgba(204,251,241,0.8)", fontSize: 13, marginTop: 8 },
  nextTitle: { color: colors.white, fontWeight: "700", fontSize: 16 },
  statsRow: {
    flexDirection: "row",
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.12)",
    paddingTop: 12,
  },
  stat: { flex: 1, alignItems: "center" },
  statLabel: { color: "rgba(204,251,241,0.7)", fontSize: 11 },
  statValue: { color: colors.white, fontSize: 18, fontWeight: "700", marginTop: 2 },
  section: { gap: 8 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.teal950,
  },
  sectionBody: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  row: {
    flexDirection: "row",
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    alignItems: "flex-start",
  },
  rowTitle: { fontWeight: "700", color: colors.text, fontSize: 15 },
  rowMeta: { color: colors.muted, fontSize: 13, marginTop: 2 },
  rowReason: { color: colors.teal800, fontSize: 12, marginTop: 4 },
});
