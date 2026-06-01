import { Component, PropsWithChildren } from "react";
import { StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button } from "@/src/components/Button";
import { Text } from "@/src/components/Text";
import { trackEvent } from "@/src/lib/analytics/analytics";
import { colors, spacing } from "@/src/theme";

type ErrorBoundaryState = {
  hasError: boolean;
};

export class ErrorBoundary extends Component<PropsWithChildren, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    trackEvent("app_error_caught", { screen: "error_boundary", status: error.name }).catch(() => undefined);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <View style={styles.wrap}>
        <Text tone="headline">Something went wrong</Text>
        <Text tone="muted">Your saved work is still on this phone. Go back Home and try that action again.</Text>
        <Button
          title="Go Home"
          icon="home-outline"
          testID="errorBoundary.goHomeButton"
          onPress={() => {
            this.setState({ hasError: false });
            router.replace("/(tabs)");
          }}
        />
      </View>
    );
  }
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    justifyContent: "center",
    gap: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.background
  }
});
