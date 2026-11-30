import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { StatusBar } from "expo-status-bar";
import { Text } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { WebShell } from "./src/components/WebShell";
import type { MainTabParamList, RootStackParamList } from "./src/navigation";
import { DashboardScreen } from "./src/screens/DashboardScreen";
import { HomeScreen } from "./src/screens/HomeScreen";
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
          title: "Overview",
          tabBarLabel: ({ focused }) => (
            <TabLabel label="Overview" focused={focused} />
          ),
          tabBarIcon: () => null,
        }}
      />
      <Tab.Screen
        name="Mentors"
        component={MentorsScreen}
        options={{
          tabBarLabel: ({ focused }) => (
            <TabLabel label="Mentors" focused={focused} />
          ),
          tabBarIcon: () => null,
        }}
      />
      <Tab.Screen
        name="Scholarships"
        component={ScholarshipsScreen}
        options={{
          tabBarLabel: ({ focused }) => (
            <TabLabel label="Funding" focused={focused} />
          ),
          tabBarIcon: () => null,
        }}
      />
      <Tab.Screen
        name="Progress"
        component={ProgressScreen}
        options={{
          tabBarLabel: ({ focused }) => (
            <TabLabel label="Progress" focused={focused} />
          ),
          tabBarIcon: () => null,
        }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <WebShell>
        <NavigationContainer theme={navTheme}>
          <StatusBar style="dark" />
          <Stack.Navigator>
            <Stack.Screen
              name="Home"
              component={HomeScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="Onboard"
              component={OnboardScreen}
              options={{ title: "Get matched" }}
            />
            <Stack.Screen
              name="Main"
              component={MainTabs}
              options={{ headerShown: false }}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </WebShell>
    </SafeAreaProvider>
  );
}
