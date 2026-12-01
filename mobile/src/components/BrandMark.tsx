import { Image, StyleSheet, Text, View } from "react-native";
import { colors } from "../theme";

export function BrandMark({
  size = 40,
  showWordmark = false,
  light = false,
}: {
  size?: number;
  showWordmark?: boolean;
  light?: boolean;
}) {
  return (
    <View style={styles.row}>
      <Image
        source={require("../../assets/icon.png")}
        style={{ width: size, height: size, borderRadius: size * 0.22 }}
        accessibilityLabel="BrightFuture"
      />
      {showWordmark ? (
        <Text style={[styles.wordmark, light && styles.wordmarkLight]}>
          BrightFuture
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  wordmark: {
    fontSize: 22,
    fontWeight: "900",
    letterSpacing: -0.6,
    color: colors.teal950,
  },
  wordmarkLight: { color: colors.white },
});
