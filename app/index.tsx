import { ActivityIndicator, View } from "react-native";
import { Redirect } from "expo-router";
import { useApp } from "@/src/state/AppContext";
import { colors } from "@/src/theme";

export default function Index() {
  const { state, hydrated } = useApp();

  if (!hydrated) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
        <ActivityIndicator color={colors.forest} />
      </View>
    );
  }

  return <Redirect href={state.onboardingComplete ? "/(tabs)" : "/onboarding"} />;
}
