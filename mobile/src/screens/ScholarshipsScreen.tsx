import { useCallback, useState } from "react";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { api } from "../api/client";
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
import type { ScholarshipMatch } from "../types";

function formatDeadline(deadline: string): string {
  const target = new Date(`${deadline}T12:00:00`);
  const now = new Date();
  const days = Math.ceil(
    (target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
  );
  const formatted = target.toLocaleDateString("en-ZA", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  if (days < 0) return `Closed · was ${formatted}`;
  if (days === 0) return `Due today · ${formatted}`;
  if (days <= 30) return `${days} days left · ${formatted}`;
  return `Due ${formatted}`;
}

export function ScholarshipsScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [items, setItems] = useState<ScholarshipMatch[]>([]);
  const [query, setQuery] = useState("");
  const [savedOnly, setSavedOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(
    async (q = query, saved = savedOnly) => {
      setError("");
      try {
        const learner = await api.getLearner();
        if (!learner.onboarded) {
          setError("onboard");
          setItems([]);
          return;
        }
        const matches = await api.scholarships(q, saved);
        setItems(matches);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load scholarships.",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [query, savedOnly],
  );

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      load();
    }, [load]),
  );

  async function toggleSave(item: ScholarshipMatch) {
    try {
      if (item.saved) await api.unsaveScholarship(item.id);
      else await api.toggleSaveScholarship(item.id);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update save.");
    }
  }

  async function apply(item: ScholarshipMatch) {
    try {
      await api.applyScholarship(item.id);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start application.");
    }
  }

  if (loading) return <LoadingState label="Loading scholarships…" />;
  if (error === "onboard") {
    return (
      <View style={styles.center}>
        <Title>Profile needed</Title>
        <Subtitle>Share fields and interests to rank scholarships.</Subtitle>
        <PrimaryButton
          label="Create learner profile"
          onPress={() => navigation.navigate("Onboard")}
        />
      </View>
    );
  }
  if (error) return <ErrorState message={error} onRetry={() => load()} />;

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
      keyboardShouldPersistTaps="handled"
    >
      <Title>Scholarships matched to you</Title>
      <Subtitle>
        Save options and start applications — progress updates on the backend.
      </Subtitle>
      <TextInput
        value={query}
        onChangeText={setQuery}
        onSubmitEditing={() => load(query, savedOnly)}
        placeholder="Search scholarships…"
        placeholderTextColor="rgba(11,46,42,0.4)"
        style={styles.search}
      />
      <View style={styles.rowActions}>
        <PrimaryButton
          label="Search"
          tone="ghost"
          onPress={() => load(query, savedOnly)}
        />
        <PrimaryButton
          label={savedOnly ? "Showing saved" : "Saved only"}
          tone={savedOnly ? "teal" : "ghost"}
          onPress={() => {
            const next = !savedOnly;
            setSavedOnly(next);
            load(query, next);
          }}
        />
      </View>

      {items.length === 0 ? (
        <Text style={styles.empty}>
          {savedOnly
            ? "No saved scholarships yet."
            : "No scholarships match that search."}
        </Text>
      ) : (
        items.map((item) => (
          <View key={item.id} style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.name}>{item.name}</Text>
              <MatchBadge score={item.score} />
            </View>
            <Text style={styles.meta}>{item.provider}</Text>
            <Text style={styles.amount}>
              {item.amount} · {formatDeadline(item.deadline)}
            </Text>
            <Text style={styles.bio}>{item.description}</Text>
            <Text style={styles.eligibility}>
              Eligibility: {item.eligibility}
            </Text>
            {item.reasons.map((reason) => (
              <Text key={reason} style={styles.reason}>
                · {reason}
              </Text>
            ))}
            <View style={styles.rowActions}>
              <PrimaryButton
                label={item.saved ? "Saved" : "Save"}
                tone={item.saved ? "ghost" : "ghost"}
                onPress={() => toggleSave(item)}
              />
              {item.applied ? (
                <Text style={styles.applied}>Application started</Text>
              ) : (
                <PrimaryButton
                  label="Start application"
                  tone="amber"
                  onPress={() => apply(item)}
                />
              )}
            </View>
          </View>
        ))
      )}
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
  search: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: colors.text,
  },
  rowActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    alignItems: "center",
  },
  empty: { color: colors.muted },
  card: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: spacing.md,
    gap: 8,
  },
  cardHeader: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    alignItems: "center",
  },
  name: { fontSize: 18, fontWeight: "800", color: colors.teal950, flexShrink: 1 },
  meta: { color: colors.muted, fontSize: 14 },
  amount: { color: colors.text, fontWeight: "700", fontSize: 14 },
  bio: { color: colors.text, fontSize: 14, lineHeight: 20 },
  eligibility: { color: colors.muted, fontSize: 12 },
  reason: { color: colors.teal800, fontSize: 12 },
  applied: { color: colors.teal800, fontWeight: "700", fontSize: 14 },
});
