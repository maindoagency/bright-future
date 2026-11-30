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
import type { MentorMatch } from "../types";

export function MentorsScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [items, setItems] = useState<MentorMatch[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(
    async (q = query) => {
      setError("");
      try {
        const learner = await api.getLearner();
        if (!learner.onboarded) {
          setError("onboard");
          setItems([]);
          return;
        }
        const matches = await api.mentors(q);
        setItems(matches);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load mentors.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [query],
  );

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      load();
    }, [load]),
  );

  async function toggleConnect(mentor: MentorMatch) {
    try {
      if (mentor.connected) {
        await api.disconnectMentor(mentor.id);
      } else {
        await api.connectMentor(mentor.id);
      }
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update mentor.");
    }
  }

  if (loading) return <LoadingState label="Loading mentors…" />;
  if (error === "onboard") {
    return (
      <View style={styles.center}>
        <Title>Profile needed</Title>
        <Subtitle>Share fields and interests to rank mentors.</Subtitle>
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
      <Title>Mentors matched to you</Title>
      <Subtitle>
        Ranked by shared fields and interests from the Django matching API.
      </Subtitle>
      <TextInput
        value={query}
        onChangeText={setQuery}
        onSubmitEditing={() => load(query)}
        placeholder="Search mentors…"
        placeholderTextColor="rgba(11,46,42,0.4)"
        style={styles.search}
      />
      <PrimaryButton
        label="Search"
        tone="ghost"
        onPress={() => load(query)}
      />

      {items.length === 0 ? (
        <Text style={styles.empty}>No mentors match that search.</Text>
      ) : (
        items.map((mentor) => (
          <View key={mentor.id} style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.name}>{mentor.name}</Text>
              <MatchBadge score={mentor.score} />
            </View>
            <Text style={styles.meta}>
              {mentor.title} · {mentor.organization}
            </Text>
            <Text style={styles.metaSmall}>
              {mentor.location} · {mentor.sessions_completed} sessions ·{" "}
              {mentor.availability}
            </Text>
            <Text style={styles.bio}>{mentor.bio}</Text>
            {mentor.reasons.map((reason) => (
              <Text key={reason} style={styles.reason}>
                · {reason}
              </Text>
            ))}
            <PrimaryButton
              label={mentor.connected ? "Connected · tap to disconnect" : "Connect with mentor"}
              tone={mentor.connected ? "ghost" : "teal"}
              onPress={() => toggleConnect(mentor)}
            />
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
  empty: { color: colors.muted, marginTop: spacing.md },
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
  metaSmall: { color: "rgba(11,46,42,0.55)", fontSize: 12 },
  bio: { color: colors.text, fontSize: 14, lineHeight: 20 },
  reason: { color: colors.teal800, fontSize: 12 },
});
