import { useEffect, useState } from "react";
import { Alert, Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Badge } from "@/src/components/Badge";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { draftEmailReply, mockEmailConnector } from "@/src/lib/integrations/email";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";
import { EmailMessage } from "@/src/types/email";
import { formatDate } from "@/src/utils/format";

export default function EmailDemo() {
  const { addCustomer, addJob } = useApp();
  const [messages, setMessages] = useState<EmailMessage[]>([]);
  const [selected, setSelected] = useState<EmailMessage | null>(null);

  useEffect(() => {
    mockEmailConnector.listMessages().then(setMessages);
  }, []);

  function createCustomer(message: EmailMessage) {
    const contact = mockEmailConnector.extractContact(message);
    addCustomer({
      name: contact.name,
      phone: contact.phone ?? "",
      whatsapp: contact.phone ?? "",
      email: contact.email,
      address: "",
      notes: "Created from email demo."
    });
    Alert.alert("Customer created", `${contact.name} was added from the demo email.`);
  }

  function createJob(message: EmailMessage) {
    const extracted = mockEmailConnector.createJobFromEmail(message);
    if (!extracted) {
      Alert.alert("No job found", "This demo email looks like an update, not a customer job.");
      return;
    }
    const customerId = addCustomer({
      name: extracted.customerName,
      phone: extracted.customerPhone ?? "",
      whatsapp: extracted.customerPhone ?? "",
      email: extracted.customerEmail,
      address: "",
      notes: "Created from email demo."
    });
    addJob({
      customerId,
      customerName: extracted.customerName,
      customerPhone: extracted.customerPhone,
      title: extracted.title,
      description: extracted.notes,
      dueDate: extracted.requestedDate ?? new Date().toISOString(),
      scheduledAt: extracted.requestedDate ?? new Date().toISOString(),
      price: extracted.estimatedPrice ?? 0,
      amount: extracted.estimatedPrice ?? 0,
      status: "New",
      notes: extracted.notes,
      latestUpdate: "Created from email demo."
    });
    Alert.alert("Job created", `${extracted.title} was added from the demo email.`);
  }

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Email demo</Text>
      <Text tone="headline">Email import demo</Text>
      <Text tone="muted">No real email credentials are stored here.</Text>
      <Card>
        {messages.map((message) => (
          <Pressable key={message.id} onPress={() => setSelected(message)} style={styles.emailRow}>
            <View style={styles.grow}>
              <Text>{message.fromName}</Text>
              <Text tone="muted">{message.subject}</Text>
            </View>
            <Badge label={message.kind.replace(/_/g, " ")} tone="neutral" />
          </Pressable>
        ))}
      </Card>
      {selected ? (
        <Card style={styles.previewCard}>
          <Text tone="label">Email demo</Text>
          <Text tone="title">{selected.subject}</Text>
          <Text tone="muted">{selected.fromName} - {formatDate(selected.receivedAt)}</Text>
          <Text>{selected.body}</Text>
          <View style={styles.actions}>
            <Button title="Create Customer" icon="person-add-outline" variant="secondary" onPress={() => createCustomer(selected)} />
            <Button title="Create Job" icon="briefcase-outline" onPress={() => createJob(selected)} />
            <Button title="Draft Reply" icon="mail-outline" variant="secondary" onPress={() => Alert.alert("Reply draft", draftEmailReply(selected))} />
          </View>
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  emailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingVertical: spacing.sm
  },
  grow: {
    flex: 1
  },
  previewCard: {
    backgroundColor: "#FFFCF7",
    borderColor: "#E9E1D2"
  },
  actions: {
    gap: spacing.sm
  }
});
