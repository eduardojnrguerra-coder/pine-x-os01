import { Alert } from "react-native";
import * as Clipboard from "expo-clipboard";

export async function copyTextToClipboard(label: string, value: string) {
  try {
    await Clipboard.setStringAsync(value);
    Alert.alert(`${label} copied`, value);
    return true;
  } catch {
    Alert.alert(label, value);
    return false;
  }
}
