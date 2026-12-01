import { useEffect, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { api } from "../api/client";
import {
  Chip,
  ErrorState,
  Field,
  LoadingState,
  PrimaryButton,
  Subtitle,
  Title,
} from "../components/ui";
import type { RootStackParamList } from "../navigation";
import { colors, spacing } from "../theme";
import type { Field as FieldType, Interest, MetaData } from "../types";

type Props = NativeStackScreenProps<RootStackParamList, "Onboard">;

export function OnboardScreen({ navigation }: Props) {
  const [meta, setMeta] = useState<MetaData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [school, setSchool] = useState("");
  const [grade, setGrade] = useState("");
  const [goal, setGoal] = useState("");
  const [fields, setFields] = useState<FieldType[]>([]);
  const [interests, setInterests] = useState<Interest[]>([]);

  async function load() {
    setLoading(true);
    setError("");
    try {
      let learner;
      try {
        learner = await api.getLearner();
      } catch {
        setError("Please sign in before creating your learner profile.");
        setLoading(false);
        return;
      }
      const metaData = await api.meta();
      setMeta(metaData);
      if (learner.onboarded) {
        setName(learner.name);
        setSchool(learner.school);
        setGrade(learner.grade);
        setGoal(learner.goal);
        setFields(learner.fields);
        setInterests(learner.interests);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load profile.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function toggleField(value: FieldType) {
    setFields((prev) =>
      prev.includes(value) ? prev.filter((f) => f !== value) : [...prev, value],
    );
  }

  function toggleInterest(value: Interest) {
    setInterests((prev) =>
      prev.includes(value)
        ? prev.filter((i) => i !== value)
        : [...prev, value],
    );
  }

  async function onSave() {
    if (!name.trim()) {
      Alert.alert("Name needed", "Add your name so mentors know who you are.");
      return;
    }
    if (!fields.length || !interests.length) {
      Alert.alert(
        "Almost there",
        "Pick at least one field and one interest for matching.",
      );
      return;
    }
    setSaving(true);
    try {
      await api.saveLearner({
        name: name.trim(),
        school: school.trim(),
        grade,
        goal: goal.trim(),
        fields,
        interests,
      });
      navigation.replace("Main");
    } catch (err) {
      Alert.alert(
        "Save failed",
        err instanceof Error ? err.message : "Could not save profile.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingState label="Loading profile options…" />;
  if (error || !meta) {
    return <ErrorState message={error || "Missing meta"} onRetry={load} />;
  }

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.eyebrow}>Learner profile</Text>
      <Title>Tell BrightFuture where you are headed.</Title>
      <Subtitle>
        Fields and interests power mentor and scholarship ranking from the
        Django backend.
      </Subtitle>

      <View style={styles.form}>
        <Field label="Name" value={name} onChangeText={setName} />
        <Field
          label="School"
          value={school}
          onChangeText={setSchool}
          placeholder="Optional"
        />
        <Text style={styles.label}>Grade</Text>
        <View style={styles.wrap}>
          {meta.grades.map((g) => (
            <Chip
              key={g}
              label={g}
              selected={grade === g}
              onPress={() => setGrade(g)}
            />
          ))}
        </View>

        <Text style={styles.label}>Fields of interest</Text>
        <View style={styles.wrap}>
          {meta.fields.map((item) => (
            <Chip
              key={item.value}
              label={item.label}
              selected={fields.includes(item.value)}
              onPress={() => toggleField(item.value)}
            />
          ))}
        </View>

        <Text style={styles.label}>What help do you want?</Text>
        <View style={styles.wrap}>
          {meta.interests.map((item) => (
            <Chip
              key={item.value}
              label={item.label}
              selected={interests.includes(item.value)}
              onPress={() => toggleInterest(item.value)}
            />
          ))}
        </View>

        <Field
          label="Your goal this year"
          value={goal}
          onChangeText={setGoal}
          multiline
          numberOfLines={3}
          style={{ minHeight: 88, textAlignVertical: "top" }}
          placeholder="e.g. Find a STEM bursary and a mentor for applications"
        />
      </View>

      <PrimaryButton
        label={saving ? "Saving…" : "Save and see matches"}
        onPress={onSave}
        disabled={saving}
      />
      <Pressable onPress={() => navigation.goBack()} style={styles.back}>
        <Text style={styles.backText}>Back</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.bg },
  content: {
    padding: spacing.md,
    paddingBottom: spacing.xl * 2,
    gap: spacing.md,
  },
  eyebrow: {
    color: colors.amber,
    fontWeight: "700",
    fontSize: 13,
  },
  form: { gap: spacing.md, marginTop: spacing.sm },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.text,
  },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  back: { alignItems: "center", paddingVertical: 8 },
  backText: { color: colors.muted, fontWeight: "600" },
});
