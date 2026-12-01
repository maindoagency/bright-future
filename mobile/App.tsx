import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { Text } from "react-native";
import { I18nextProvider, useTranslation } from "react-i18next";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { WebShell } from "./src/components/WebShell";
import i18n, { loadStoredLanguage } from "./src/i18n";
import type { MainTabParamList, RootStackParamList } from "./src/navigation";
import { AuthScreen } from "./src/screens/AuthScreen";
import { DashboardScreen } from "./src/screens/DashboardScreen";
import { HomeScreen } from "./src/screens/HomeScreen";
import { JobLiftScreen } from "./src/screens/JobLiftScreen";
import { MentorsScreen } from "./src/screens/MentorsScreen";
import { OnboardScreen } from "./src/screens/OnboardScreen";
import { ProgressScreen } from "./src/screens/ProgressScreen";
import { ScholarshipsScreen } from "./src/screens/ScholarshipsScreen";
import { colors } from "./src/theme";

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.bg,
    card: colors.bg,
    text: colors.text,
    border: colors.border,
    primary: colors.teal800,
  },
};

function TabLabel({
  label,
  focused,
}: {
  label: string;
  focused: boolean;
}) {
  return (
    <Text
      style={{
        fontSize: 11,
        fontWeight: focused ? "700" : "500",
        color: focused ? colors.teal800 : colors.muted,
        marginBottom: 2,
      }}
    >
      {label}
    </Text>
  );
}

function MainTabs() {
  const { t } = useTranslation();
  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.bg },
        headerTitleStyle: { fontWeight: "800", color: colors.teal950 },
        headerShadowVisible: false,
        tabBarStyle: {
          backgroundColor: colors.bg,
          borderTopColor: colors.border,
        },
        tabBarActiveTintColor: colors.teal800,
        tabBarInactiveTintColor: colors.muted,
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          title: t("dashboard.title"),
          tabBarLabel: ({ focused }) => (
            <TabLabel label={t("tabs.home")} focused={focused} />
          ),
          tabBarIcon: () => null,
        }}
      />
      <Tab.Screen
        name="Mentors"
        component={MentorsScreen}
        options={{
          title: t("tabs.mentors"),
          tabBarLabel: ({ focused }) => (
            <TabLabel label={t("tabs.mentors")} focused={focused} />
          ),
          tabBarIcon: () => null,
        }}
      />
      <Tab.Screen
        name="Scholarships"
        component={ScholarshipsScreen}
        options={{
          title: t("tabs.scholarships"),
          tabBarLabel: ({ focused }) => (
            <TabLabel label={t("tabs.scholarships")} focused={focused} />
          ),
          tabBarIcon: () => null,
        }}
      />
      <Tab.Screen
        name="JobLift"
        component={JobLiftScreen}
        options={{
          title: t("tabs.joblift"),
          tabBarLabel: ({ focused }) => (
            <TabLabel label={t("tabs.joblift")} focused={focused} />
          ),
          tabBarIcon: () => null,
        }}
      />
      <Tab.Screen
        name="Progress"
        component={ProgressScreen}
        options={{
          title: t("tabs.progress"),
          tabBarLabel: ({ focused }) => (
            <TabLabel label={t("tabs.progress")} focused={focused} />
          ),
          tabBarIcon: () => null,
        }}
      />
    </Tab.Navigator>
  );
}

function RootNavigator() {
  const { t } = useTranslation();
  return (
    <NavigationContainer theme={navTheme}>
      <StatusBar style="dark" />
      <Stack.Navigator>
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Auth"
          component={AuthScreen}
          options={{ title: t("auth.loginTitle") }}
        />
        <Stack.Screen
          name="Onboard"
          component={OnboardScreen}
          options={{ title: t("getMatched") }}
        />
        <Stack.Screen
          name="Main"
          component={MainTabs}
          options={{ headerShown: false }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    void loadStoredLanguage().finally(() => setReady(true));
  }, []);

  if (!ready) {
    return null;
  }

  return (
    <I18nextProvider i18n={i18n}>
      <SafeAreaProvider>
        <WebShell>
          <RootNavigator />
        </WebShell>
      </SafeAreaProvider>
    </I18nextProvider>
  );
}
