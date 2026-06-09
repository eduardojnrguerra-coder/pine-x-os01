import { useState } from "react";
import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Field } from "@/src/components/Field";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";

export default function ServicesSetup() {
  const { state, addServiceType, removeServiceType, updateSetupTask, addRememberItem } = useApp();
  const [service, setService] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");

  function add() {
    const cleanService = service.trim();
    if (!cleanService) return;
    addServiceType(cleanService);
    addRememberItem({
      type: "service",
      title: cleanService,
      description: description.trim() || `Standard ${cleanService} line item.`,
      price: Number(price) || undefined,
      quantity: 1,
      tags: ["pricebook", "service"],
      source: "manual"
    });
    setService("");
    setDescription("");
    setPrice("");
    updateSetupTask("services", "started");
  }

  function done() {
    updateSetupTask("services", state.serviceTypes.length ? "complete" : "started");
    router.back();
  }

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Setup Centre</Text>
      <Text tone="headline">Services You Offer</Text>
      <Text tone="muted">Add common job types so new jobs and quotes are faster.</Text>

      <Card>
        <Field label="Service/job type" value={service} placeholder="Geyser repair, brake service, garden clean-up" onChangeText={setService} />
        <Field label="Description for quote/invoice" value={description} placeholder="What customers will see on the quote" onChangeText={setDescription} />
        <Field label="Default price (optional)" value={price} keyboardType="numeric" placeholder="1250" onChangeText={setPrice} />
        <Button title="Add to Pricebook" icon="add-circle-outline" onPress={add} disabled={!service.trim()} />
      </Card>

      <Card>
        <Text tone="title">Your pricebook</Text>
        <Text tone="muted">These appear when creating quotes and invoices, so you do not type the same line items again.</Text>
        {state.serviceTypes.length ? state.serviceTypes.map((item) => (
          <Pressable key={item} style={styles.serviceRow} onPress={() => removeServiceType(item)}>
            <Text>{item}</Text>
            <Text tone="muted">Tap to remove</Text>
          </Pressable>
        )) : <Text tone="muted">No services yet. Add your most common jobs.</Text>}
      </Card>

      <Button title="Done" icon="checkmark-outline" variant="success" onPress={done} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  serviceRow: {
    gap: spacing.xs,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md
  }
});
