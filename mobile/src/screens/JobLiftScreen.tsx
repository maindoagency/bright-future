import { useCallback, useState } from "react";
import {
  Linking,
  Pressable,
  RefreshControl,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import { api } from "../api/client";
import { BrandMark } from "../components/BrandMark";
import {
  ErrorState,
  LoadingState,
  PrimaryButton,
  Subtitle,
  Title,
} from "../components/ui";
import { colors, radii, spacing } from "../theme";
import type { JobListing } from "../types";

export function JobLiftScreen() {
  const { t, i18n } = useTranslation();
  const [flags, setFlags] = useState<{
    joblift_coming_soon: boolean;
    joblift_enabled: boolean;
  } | null>(null);
  const [jobs, setJobs] = useState<JobListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    country: "ZA",
    intent: "job_seeker" as "job_seeker" | "employer" | "partner",
  });
  const [joined, setJoined] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setError("");
    try {
      const [nextFlags, nextJobs] = await Promise.all([
        api.jobliftFlags(),
        api.jobs(),
      ]);
      setFlags(nextFlags);
      setJobs(nextJobs);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("common.error"));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [t]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      void load();
    }, [load]),
  );

  async function joinWaitlist() {
    setSubmitting(true);
    setError("");
    try {
      await api.jobliftEarlyAccess({
        ...form,
        preferred_language: (i18n.language || "en").split("-")[0],
        consent_communications: true,
      });
      setJoined(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("common.error"));
    } finally {
      setSubmitting(false);
    }
  }

  async function shareJobLift() {
    const message = t("joblift.shareText");
    try {
      await Share.share({ message });
    } catch {
      // ignore cancel
    }
  }

  if (loading) return <LoadingState label={t("common.loading")} />;
  if (error && !flags) {
    return <ErrorState message={error} onRetry={load} />;
  }

  const comingSoon =
    !flags || flags.joblift_coming_soon || !flags.joblift_enabled;

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            void load();
          }}
          tintColor={colors.teal800}
        />
      }
    >
      <View style={styles.hero}>
        <BrandMark size={48} />
        <Text style={styles.badge}>{t("joblift.comingSoonBadge")}</Text>
        <Title>{t("joblift.comingSoonTitle")}</Title>
        <Subtitle>{t("joblift.comingSoonBody")}</Subtitle>
      </View>

      {comingSoon ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t("joblift.earlyAccessTitle")}</Text>
          {joined ? (
            <Text style={styles.success}>{t("joblift.joined")}</Text>
          ) : (
            <>
              <TextInput
                style={styles.input}
                placeholder={t("joblift.name")}
                placeholderTextColor={colors.muted}
                value={form.name}
                onChangeText={(name) => setForm((f) => ({ ...f, name }))}
              />
              <TextInput
                style={styles.input}
                placeholder={t("joblift.email")}
                placeholderTextColor={colors.muted}
                autoCapitalize="none"
                keyboardType="email-address"
                value={form.email}
                onChangeText={(email) => setForm((f) => ({ ...f, email }))}
              />
              <TextInput
                style={styles.input}
                placeholder={t("joblift.country")}
                placeholderTextColor={colors.muted}
                value={form.country}
                onChangeText={(country) => setForm((f) => ({ ...f, country }))}
              />
              <View style={styles.intentRow}>
                {(
                  [
                    ["job_seeker", t("joblift.intentSeeker")],
                    ["employer", t("joblift.intentEmployer")],
                    ["partner", t("joblift.intentPartner")],
                  ] as const
                ).map(([value, label]) => (
                  <Pressable
                    key={value}
                    onPress={() => setForm((f) => ({ ...f, intent: value }))}
                    style={[
                      styles.intentChip,
                      form.intent === value && styles.intentChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.intentText,
                        form.intent === value && styles.intentTextActive,
                      ]}
                    >
                      {label}
                    </Text>
                  </Pressable>
                ))}
              </View>
              {error ? <Text style={styles.error}>{error}</Text> : null}
              <PrimaryButton
                label={submitting ? t("joblift.joining") : t("joblift.join")}
                onPress={joinWaitlist}
                disabled={submitting || !form.name || !form.email}
              />
            </>
          )}
        </View>
      ) : null}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t("joblift.jobsTitle")}</Text>
        <Text style={styles.sectionBody}>{t("joblift.jobsIntro")}</Text>
        {jobs.length === 0 ? (
          <Text style={styles.muted}>{t("joblift.comingSoonBadge")}</Text>
        ) : (
          jobs.map((job) => (
            <View key={job.id} style={styles.jobCard}>
              <Text style={styles.jobTitle}>{job.title}</Text>
              <Text style={styles.jobMeta}>
                {job.business_name}
                {job.city ? ` · ${job.city}` : ""}
                {job.country ? `, ${job.country}` : ""}
              </Text>
              <Text style={styles.jobBody} numberOfLines={3}>
                {job.description}
              </Text>
            </View>
          ))
        )}
      </View>

      <View style={styles.actions}>
        <PrimaryButton label={t("joblift.shareTitle")} onPress={shareJobLift} />
        <PrimaryButton
          label={t("joblift.forSeekersTitle")}
          tone="light"
          onPress={() =>
            Linking.openURL("https://brightfuture.app/en/joblift/for-seekers")
          }
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, paddingBottom: spacing.xl * 2, gap: spacing.md },
  hero: { gap: spacing.sm, marginBottom: spacing.sm },
  badge: {
    marginTop: spacing.sm,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: colors.gold,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.teal950,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: colors.text,
    backgroundColor: colors.bg,
  },
  intentRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  intentChip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  intentChipActive: {
    backgroundColor: colors.teal800,
    borderColor: colors.teal800,
  },
  intentText: { fontSize: 12, fontWeight: "600", color: colors.muted },
  intentTextActive: { color: colors.white },
  success: { color: colors.teal800, fontWeight: "600" },
  error: { color: "#b91c1c", fontSize: 13 },
  section: { gap: spacing.sm, marginTop: spacing.sm },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.teal950,
  },
  sectionBody: { color: colors.muted, lineHeight: 20 },
  muted: { color: colors.muted },
  jobCard: {
    backgroundColor: colors.white,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: 4,
  },
  jobTitle: { fontSize: 16, fontWeight: "700", color: colors.text },
  jobMeta: { fontSize: 13, color: colors.muted },
  jobBody: { fontSize: 14, lineHeight: 20, color: colors.muted, marginTop: 4 },
  actions: { gap: spacing.sm, marginTop: spacing.md },
});
