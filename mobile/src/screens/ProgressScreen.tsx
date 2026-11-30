import { useCallback, useState } from "react";
import {
  Alert,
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
import {
  ErrorState,
  LoadingState,
  PrimaryButton,
  Subtitle,
  Title,
} from "../components/ui";
import type { RootStackParamList } from "../navigation";
import { colors, spacing } from "../theme";
import type { ProgressData } from "../types";

export function ProgressScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [data, setData] = useState<ProgressData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setError("");
    try {
      const learner = await api.getLearner();
      if (!learner.onboarded) {
        setError("onboard");
        setData(null);
        return;
      }
      setData(await api.progress());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load progress.");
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

  async function toggle(id: number) {
    try {
      await api.toggleMilestone(id);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update milestone.");
    }
  }

  function reset() {
    Alert.alert(
      "Reset local learner?",
      "This clears your profile and progress on the Django backend for this device.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: async () => {
            await api.resetLearner();
            navigation.navigate("Home");
          },
        },
      ],
    );
  }

  if (loading) return <LoadingState label="Loading progress…" />;
  if (error === "onboard") {
    return (
      <View style={styles.center}>
        <Title>Progress starts with a profile</Title>
        <Subtitle>Complete onboarding to unlock milestones.</Subtitle>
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
        />
      }
    >
      <Title>Your progress</Title>
      <Subtitle>
        BrightFuture records what you connect, save, and apply for on the server.
      </Subtitle>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Completion</Text>
        <Text style={styles.percent}>{data.percent}%</Text>
        <Text style={styles.cardMeta}>
          {data.completed_count} of {data.total_count} milestones
        </Text>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${data.percent}%` }]} />
        </View>
      </View>

      <Text style={styles.section}>Milestones</Text>
      {data.milestones.map((m) => (
        <Pressable
          key={m.id}
          onPress={() => toggle(m.id)}
          style={[styles.milestone, m.completed && styles.milestoneDone]}
        >
          <View style={[styles.check, m.completed && styles.checkDone]}>
            <Text style={styles.checkMark}>{m.completed ? "✓" : ""}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.milestoneTitle}>{m.title}</Text>
            <Text style={styles.milestoneDesc}>{m.description}</Text>
          </View>
        </Pressable>
      ))}

      <Text style={styles.section}>Connected mentors</Text>
      {data.connected_mentors.length === 0 ? (
        <Text style={styles.empty}>None yet — browse Mentors.</Text>
      ) : (
        data.connected_mentors.map((m) => (
          <Text key={m.id} style={styles.listItem}>
            {m.name} · {m.title}
          </Text>
        ))
      )}

      <Text style={styles.section}>Applications started</Text>
      {data.applied_scholarships.length === 0 ? (
        <Text style={styles.empty}>None yet — open Scholarships.</Text>
      ) : (
        data.applied_scholarships.map((s) => (
          <Text key={s.id} style={styles.listItem}>
            {s.name} · {s.provider}
          </Text>
        ))
      )}

      <PrimaryButton label="Reset device data" tone="ghost" onPress={reset} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.md, paddingBottom: spacing.xl * 2, gap: spacing.md },
  center: {
    flex: 1,
    backgroundColor: colors.bg,
    padding: spacing.lg,
    justifyContent: "center",
    gap: spacing.md,
  },
  card: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: spacing.md,
    gap: 6,
  },
  cardLabel: { color: colors.muted, fontSize: 13 },
  percent: { fontSize: 36, fontWeight: "800", color: colors.teal950 },
  cardMeta: { color: colors.muted, fontSize: 13 },
  track: {
    height: 6,
    borderRadius: 999,
    backgroundColor: colors.teal100,
    overflow: "hidden",
    marginTop: 8,
  },
  fill: { height: "100%", backgroundColor: colors.teal800 },
  section: {
    marginTop: spacing.sm,
    fontSize: 18,
    fontWeight: "800",
    color: colors.teal950,
  },
  milestone: {
    flexDirection: "row",
    gap: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: 14,
  },
  milestoneDone: {
    backgroundColor: colors.teal50,
    borderColor: "rgba(17,94,89,0.25)",
  },
  check: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  checkDone: {
    backgroundColor: colors.teal800,
    borderColor: colors.teal800,
  },
  checkMark: { color: colors.white, fontSize: 12, fontWeight: "700" },
  milestoneTitle: { fontWeight: "700", color: colors.text, fontSize: 15 },
  milestoneDesc: { color: colors.muted, fontSize: 13, marginTop: 2 },
  empty: { color: colors.muted },
  listItem: { color: colors.text, fontSize: 14 },
});
