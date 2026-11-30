import { Platform, StyleSheet, View, type ViewProps } from "react-native";
import { colors } from "../theme";

/** Centers content on wide web viewports so RN web does not stretch edge-to-edge. */
export function WebShell({ style, children, ...props }: ViewProps) {
  if (Platform.OS !== "web") {
    return (
      <View style={[{ flex: 1 }, style]} {...props}>
        {children}
      </View>
    );
  }

  return (
    <View style={styles.outer} {...props}>
      <View style={[styles.inner, style]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    flex: 1,
    backgroundColor: colors.bgDeep,
    alignItems: "center",
  },
  inner: {
    flex: 1,
    width: "100%",
    maxWidth: 480,
    backgroundColor: colors.bg,
    overflow: "hidden",
    ...Platform.select({
      web: {
        boxShadow:
          "0 0 0 1px rgba(11,46,42,0.08), 0 18px 50px rgba(0,0,0,0.18)",
      },
      default: {},
    }),
  },
});
