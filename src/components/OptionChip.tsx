import { Pressable, StyleSheet } from "react-native";
import { colors } from "@/src/theme";
import { Text } from "@/src/components/Text";

export function OptionChip({ label, selected, onPress, testID }: { label: string; selected: boolean; onPress: () => void; testID?: string }) {
  return (
    <Pressable testID={testID} onPress={onPress} style={[styles.chip, selected && styles.selected]}>
      <Text style={[styles.text, selected && styles.selectedText]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 48,
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    backgroundColor: colors.surface
  },
  selected: {
    borderColor: colors.forest,
    backgroundColor: colors.forest
  },
  text: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: "900"
  },
  selectedText: {
    color: colors.surface
  }
});
