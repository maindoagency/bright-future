import { useEffect, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import * as Google from "expo-auth-session/providers/google";
import * as WebBrowser from "expo-web-browser";
import { useTranslation } from "react-i18next";
import { api } from "../api/client";
import { BrandMark } from "../components/BrandMark";
import { LanguagePicker } from "../components/LanguagePicker";
import { PrimaryButton, Subtitle, Title } from "../components/ui";
import type { RootStackParamList } from "../navigation";
import { colors, radii, spacing } from "../theme";

WebBrowser.maybeCompleteAuthSession();

type Props = NativeStackScreenProps<RootStackParamList, "Auth">;

export function AuthScreen({ navigation }: Props) {
  const { t, i18n } = useTranslation();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState("");
  const [googleConfig, setGoogleConfig] = useState<{
    enabled: boolean;
    client_id: string;
    mock_allowed: boolean;
  } | null>(null);

  const [request, , promptAsync] = Google.useIdTokenAuthRequest({
    clientId: googleConfig?.client_id || undefined,
    webClientId: googleConfig?.client_id || undefined,
  });

  useEffect(() => {
    api
      .googleConfig()
      .then(setGoogleConfig)
      .catch(() =>
        setGoogleConfig({ enabled: true, client_id: "", mock_allowed: true }),
      );
  }, []);

  async function finishAuth(result: {
    tokens: { access: string; refresh: string } | null;
    detail?: string;
    user?: { approval_status?: string };
  }) {
    if (!result.tokens || result.user?.approval_status === "pending") {
      setPending(result.detail || t("auth.pendingApproval"));
      return;
    }
    navigation.replace("Main");
  }

  async function onEmailSubmit() {
    setBusy(true);
    setError("");
    setPending("");
    try {
      if (mode === "login") {
        const result = await api.login(email.trim(), password);
        await finishAuth(result);
      } else {
        const result = await api.register({
          email: email.trim(),
          password,
          first_name: firstName,
          role: "learner",
          preferred_language: (i18n.language || "en").split("-")[0],
        });
        await finishAuth(result);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : t("common.error");
      if (message.toLowerCase().includes("pending")) {
        setPending(message);
      } else {
        setError(message);
      }
    } finally {
      setBusy(false);
    }
  }

  async function onGoogle() {
    setBusy(true);
    setError("");
    setPending("");
    try {
      if (googleConfig?.client_id && request) {
        const res = await promptAsync();
        if (res.type !== "success" || !("params" in res)) {
          setBusy(false);
          return;
        }
        const idToken =
          (res as { params?: { id_token?: string } }).params?.id_token ||
          (res as { authentication?: { idToken?: string } }).authentication
            ?.idToken;
        if (!idToken) {
          setError(t("auth.googleFailed"));
          return;
        }
        const result = await api.googleAuth({
          id_token: idToken,
          role: "learner",
          preferred_language: (i18n.language || "en").split("-")[0],
        });
        await finishAuth(result);
      } else if (googleConfig?.mock_allowed) {
        const stamp = Date.now();
        const result = await api.googleAuth({
          id_token: `mock:mobile.user.${stamp}@example.com:Mobile:User`,
          role: "learner",
          preferred_language: (i18n.language || "en").split("-")[0],
        });
        await finishAuth(result);
      } else {
        setError(t("auth.googleFailed"));
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : t("common.error");
      if (message.toLowerCase().includes("pending")) setPending(message);
      else setError(message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.root}>
      <LanguagePicker />
      <BrandMark size={48} />
      <Title>{mode === "login" ? t("auth.loginTitle") : t("auth.registerTitle")}</Title>
      <Subtitle>{t("auth.loginHint")}</Subtitle>

      {mode === "register" ? (
        <TextInput
          style={styles.input}
          placeholder={t("onboard.name")}
          placeholderTextColor={colors.muted}
          value={firstName}
          onChangeText={setFirstName}
        />
      ) : null}
      <TextInput
        style={styles.input}
        placeholder={t("auth.email")}
        placeholderTextColor={colors.muted}
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder={t("auth.password")}
        placeholderTextColor={colors.muted}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {pending ? <Text style={styles.pending}>{pending}</Text> : null}

      <PrimaryButton
        label={
          busy
            ? t("common.loading")
            : mode === "login"
              ? t("auth.signIn")
              : t("auth.createAccount")
        }
        onPress={onEmailSubmit}
        disabled={busy || !email || !password}
      />
      <PrimaryButton
        label={busy ? t("auth.googleWorking") : t("auth.continueWithGoogle")}
        tone="light"
        onPress={onGoogle}
        disabled={busy}
      />

      <Pressable
        onPress={() => {
          setMode(mode === "login" ? "register" : "login");
          setError("");
          setPending("");
        }}
      >
        <Text style={styles.switch}>
          {mode === "login" ? t("auth.noAccount") : t("auth.haveAccount")}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
    padding: spacing.lg,
    gap: spacing.sm,
    justifyContent: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: colors.white,
    color: colors.text,
  },
  error: { color: colors.danger, fontSize: 13 },
  pending: { color: colors.amber, fontSize: 13, lineHeight: 18 },
  switch: {
    marginTop: spacing.sm,
    textAlign: "center",
    color: colors.teal800,
    fontWeight: "600",
  },
});
