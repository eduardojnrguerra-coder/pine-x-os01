import { useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Badge } from "@/src/components/Badge";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Field } from "@/src/components/Field";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { globalSearch, SearchGroup } from "@/src/lib/search/globalSearch";
import { useApp } from "@/src/state/AppContext";
import { spacing } from "@/src/theme";

const groups: SearchGroup[] = ["Customers", "Assets", "Jobs", "Money", "Remember Book", "Calendar"];

export default function SmartSearch() {
  const { state } = useApp();
  const [query, setQuery] = useState("");
  const results = useMemo(() => globalSearch(query, state), [query, state]);

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Smart Search</Text>
      <Text tone="headline">Find anything in Pocket OS</Text>
      <Text tone="muted">Try Ruben Polo, unpaid invoices, brake pads, geyser tomorrow, or jobs waiting for parts.</Text>
      <Field label="Search" value={query} onChangeText={setQuery} />

      {query.trim() ? groups.map((group) => {
        const groupResults = results.filter((result) => result.group === group);
        if (!groupResults.length) return null;
        return (
          <Card key={group}>
            <View style={styles.header}>
              <Text tone="title">{group}</Text>
              <Badge label={String(groupResults.length)} tone="neutral" />
            </View>
            {groupResults.map((result) => (
              <Pressable key={`${result.group}-${result.id}`} style={styles.resultRow} onPress={() => result.route ? router.push(result.route as never) : undefined}>
                <View style={styles.grow}>
                  <Text>{result.title}</Text>
                  <Text tone="muted">{result.subtitle}</Text>
                </View>
                <Button title="Open" icon="arrow-forward-outline" size="small" variant="secondary" onPress={() => result.route ? router.push(result.route as never) : undefined} />
              </Pressable>
            ))}
          </Card>
        );
      }) : (
        <Card>
          <Text tone="title">Search across the whole app.</Text>
          <Text tone="muted">Normal search works without AI. The assistant can summarise results when AI is available.</Text>
        </Card>
      )}

      {query.trim() && !results.length ? (
        <Card>
          <Text tone="title">No results yet.</Text>
          <Text tone="muted">Try a customer, vehicle, part, job stage, invoice status, or Remember Book note.</Text>
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.sm
  },
  resultRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: "#E7E4DA",
    paddingVertical: spacing.sm
  },
  grow: {
    flex: 1
  }
});
