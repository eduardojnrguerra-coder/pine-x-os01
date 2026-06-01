import { useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Badge } from "@/src/components/Badge";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Field } from "@/src/components/Field";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { getBusinessPack } from "@/src/businessPacks";
import { answerFromRememberBook, searchRememberBook } from "@/src/lib/ai/rememberSearch";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";
import { RememberItem, RememberItemType } from "@/src/types/remember";
import { formatDate, formatMoney } from "@/src/utils/format";

type Filter = "all" | "supplier" | "part" | "service" | "price" | "job_note" | "customer_note" | "warranty";

const filters: Array<{ id: Filter; label: string }> = [
  { id: "all", label: "All" },
  { id: "supplier", label: "Suppliers" },
  { id: "part", label: "Parts" },
  { id: "service", label: "Services" },
  { id: "price", label: "Prices" },
  { id: "job_note", label: "Job Notes" },
  { id: "customer_note", label: "Customers" },
  { id: "warranty", label: "Warranty" }
];

export default function RememberBook() {
  const { state, updateRememberItem } = useApp();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const businessPack = getBusinessPack(state.profile.businessType);
  const scopedItems = state.rememberItems.filter((item) => item.userId === state.currentUser.id && (!state.businessId || item.businessId === state.businessId));
  const results = useMemo(() => {
    const filtered = filter === "all" ? scopedItems : scopedItems.filter((item) => item.type === filter);
    return query.trim() ? searchRememberBook(query, filtered, state.customers) : filtered;
  }, [filter, query, scopedItems, state.customers]);
  const answer = query.trim() ? answerFromRememberBook(query, results, state.customers) : "";

  function touchItem(item: RememberItem) {
    updateRememberItem(item.id, { lastUsedAt: new Date().toISOString() });
  }

  return (
    <Screen>
      <Text tone="label">Remember Book</Text>
      <Text tone="headline">Remember Book</Text>
      <Text tone="muted">{businessPack.rememberCategories.map((item) => item.label).slice(0, 5).join(", ")}.</Text>
      <Text>Save it once. Find it later.</Text>

      <Field label="Search anything you saved..." value={query} onChangeText={setQuery} />
      <Button title="+ Remember Something" icon="add-circle-outline" onPress={() => router.push("/remember/add" as never)} />

      <View style={styles.filters}>
        {filters.map((item) => (
          <Pressable key={item.id} style={[styles.filterChip, filter === item.id && styles.filterSelected]} onPress={() => setFilter(item.id)}>
            <Text style={[styles.filterText, filter === item.id && styles.filterTextSelected]}>{item.label}</Text>
          </Pressable>
        ))}
      </View>

      <Card>
        <Text tone="title">{businessPack.name} categories</Text>
        <View style={styles.filters}>
          {businessPack.rememberCategories.map((item, index) => (
            <Badge key={`${item.label}-${index}`} label={item.label} tone="neutral" />
          ))}
        </View>
      </Card>

      {answer ? (
        <Card style={styles.answerCard}>
          <Text tone="title">AI search is using simple search for now</Text>
          <Text>{answer}</Text>
        </Card>
      ) : null}

      {results.length ? results.map((item) => (
        <RememberCard key={item.id} item={item} customerName={state.customers.find((customer) => customer.id === item.customerId)?.name} onPress={() => touchItem(item)} />
      )) : (
        <Card>
          <Text tone="title">Nothing saved yet.</Text>
          <Text tone="muted">Add parts, suppliers, prices, or notes you want to find later.</Text>
          <Button title="Remember Something" icon="add-circle-outline" onPress={() => router.push("/remember/add" as never)} />
        </Card>
      )}
    </Screen>
  );
}

export function typeLabel(type: RememberItemType) {
  return type.replace("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function RememberCard({ item, customerName, onPress }: { item: RememberItem; customerName?: string; onPress: () => void }) {
  const price = item.sellPrice ?? item.price ?? item.costPrice;
  return (
    <Pressable onPress={onPress}>
      <Card>
        <View style={styles.row}>
          <View style={styles.grow}>
            <Text tone="title">{item.title}</Text>
            <Text tone="muted">{item.description}</Text>
            {item.supplierName || customerName ? <Text>{item.supplierName ?? customerName}</Text> : null}
            {item.tags.length ? <Text tone="muted">{item.tags.join(", ")}</Text> : null}
            <Text tone="muted">Updated {formatDate(item.updatedAt)}</Text>
          </View>
          <View style={styles.meta}>
            <Badge label={typeLabel(item.type)} tone="neutral" />
            {typeof price === "number" ? <Badge label={formatMoney(price)} tone="success" /> : null}
          </View>
        </View>
        <View style={styles.actions}>
          <Button title="Open item" icon="eye-outline" size="small" variant="secondary" onPress={onPress} />
          <Button title="Add to Quote" icon="document-text-outline" size="small" variant="secondary" onPress={() => router.push(`/documents/create?rememberItemId=${item.id}` as never)} />
          <Button title="Add to Job" icon="briefcase-outline" size="small" variant="secondary" onPress={() => router.push("/jobs/add" as never)} />
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  filters: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  filterChip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: colors.surface
  },
  filterSelected: {
    backgroundColor: colors.forest,
    borderColor: colors.forest
  },
  filterText: {
    color: colors.forest,
    fontWeight: "900"
  },
  filterTextSelected: {
    color: colors.surface
  },
  answerCard: {
    borderColor: colors.gold,
    backgroundColor: "#FFFCF7"
  },
  row: {
    flexDirection: "row",
    gap: spacing.sm
  },
  grow: {
    flex: 1
  },
  meta: {
    alignItems: "flex-end",
    gap: spacing.xs
  },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  }
});
