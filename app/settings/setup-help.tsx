import { useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Field } from "@/src/components/Field";
import { OptionChip } from "@/src/components/OptionChip";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { useApp } from "@/src/state/AppContext";
import { spacing } from "@/src/theme";
import { SetupHelpRequest } from "@/src/types/billing";

const helpOptions = ["Import data", "Invoice setup", "Services", "Automations", "AI setup"];
const budgets: SetupHelpRequest["budgetRange"][] = ["R999", "R1,999", "R2,999", "Not sure"];

export default function SetupHelp() {
  const { state, saveSetupHelpRequest } = useApp();
  const [name, setName] = useState(state.profile.ownerName);
  const [phone, setPhone] = useState(state.profile.phone);
  const [helpWith, setHelpWith] = useState<string[]>(["Import data"]);
  const [budgetRange, setBudgetRange] = useState<SetupHelpRequest["budgetRange"]>("Not sure");
  const [notes, setNotes] = useState("");

  function toggle(item: string) {
    setHelpWith((current) => current.includes(item) ? current.filter((value) => value !== item) : [...current, item]);
  }

  function submit() {
    saveSetupHelpRequest({ name, phone, helpWith, budgetRange, notes });
    Alert.alert("Setup help requested", "Your setup/import help request is saved. Pine X will contact you.", [{ text: "OK", onPress: () => router.back() }]);
  }

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Done-for-you setup</Text>
      <Text tone="headline">Request setup help</Text>
      <Text tone="muted">R999 to R2,999 once-off. No payment is taken inside the app.</Text>
      <Card>
        <Field label="Name" value={name} onChangeText={setName} />
        <Field label="Phone" value={phone} keyboardType="phone-pad" onChangeText={setPhone} />
        <Text tone="title">Help with</Text>
        <View style={styles.chips}>
          {helpOptions.map((item) => <OptionChip key={item} label={item} selected={helpWith.includes(item)} onPress={() => toggle(item)} />)}
        </View>
        <Text tone="title">Budget range</Text>
        <View style={styles.chips}>
          {budgets.map((item) => <OptionChip key={item} label={item} selected={budgetRange === item} onPress={() => setBudgetRange(item)} />)}
        </View>
        <Field label="Notes" value={notes} multiline onChangeText={setNotes} />
        <Button title="Request Setup Help" icon="mail-outline" onPress={submit} disabled={!name.trim() || !phone.trim()} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }
});
