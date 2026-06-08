import { StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button } from "@/src/components/Button";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { colors, spacing } from "@/src/theme";

type ErrorFallbackScreenProps = {
  error?: Error;
  onRetry: () => void;
};

export function ErrorFallbackScreen({ error, onRetry }: ErrorFallbackScreenProps) {
  return (
    <Screen>
      <View style={styles.wrap}>
        <Text tone="headline">Something went wrong</Text>
        <Text>Pocket OS had a problem on this screen. Your saved data should still be safe.</Text>
        <Button title="Try again" icon="refresh-outline" testID="error.tryAgainButton" onPress={onRetry} />
        <Button title="Go Home" icon="home-outline" testID="error.goHomeButton" variant="secondary" onPress={() => {
          onRetry();
          router.replace("/(tabs)" as never);
        }} />
        <Button title="Report Problem" icon="flag-outline" testID="error.reportProblemButton" variant="secondary" onPress={() => {
          onRetry();
          router.push("/settings/report-problem?screen=error_boundary" as never);
        }} />
        {__DEV__ && error ? (
          <View style={styles.devBox}>
            <Text tone="title">Development details</Text>
            <Text>{error.name}: {error.message}</Text>
          </View>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    justifyContent: "center",
    gap: spacing.md
  },
  devBox: {
    gap: spacing.xs,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    backgroundColor: colors.background
  }
});
