import AsyncStorage from "@react-native-async-storage/async-storage";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { API_BASE } from "../api/client";
import {
  SUPPORTED_LANGUAGES,
  setAppLanguage,
  type AppLanguage,
} from "../i18n";

export function LanguagePicker() {
  const { t, i18n } = useTranslation();

  async function onSelect(code: AppLanguage) {
    await setAppLanguage(code);
    try {
      const token = await AsyncStorage.getItem("bf_access_token");
      if (token) {
        await fetch(`${API_BASE}/api/v1/accounts/me/language/`, {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ preferred_language: code }),
        });
      }
    } catch {
      // Local language still applied.
    }
  }

  return (
    <View style={styles.wrap} accessibilityRole="menu">
      <Text style={styles.label}>{t("language")}</Text>
      <View style={styles.row}>
        {SUPPORTED_LANGUAGES.map((code) => {
          const active = i18n.language.startsWith(code);
          return (
            <Pressable
              key={code}
              onPress={() => onSelect(code)}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {t(`languages.${code}`)}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  label: { fontSize: 13, fontWeight: "600", color: "#0b3d38" },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: "rgba(11,46,42,0.18)",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: "#fff",
  },
  chipActive: { backgroundColor: "#115e59", borderColor: "#115e59" },
  chipText: { fontSize: 12, color: "#0b2e2a" },
  chipTextActive: { color: "#fff", fontWeight: "700" },
});
