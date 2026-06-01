import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { useApp } from "@/src/state/AppContext";
import { spacing } from "@/src/theme";

export default function Customers() {
  const { state } = useApp();

  return (
    <Screen>
      <View style={styles.header}>
        <View>
          <Text tone="label">Customers</Text>
          <Text tone="headline">People who pay you</Text>
        </View>
        <Button title="Add customer" icon="person-add-outline" onPress={() => router.push("/customers/add")} />
      </View>

      {state.customers.map((customer) => (
        <Pressable key={customer.id} onPress={() => router.push(`/customers/${customer.id}`)}>
          <Card>
            <Text tone="title">{customer.name}</Text>
            <Text>{customer.phone}</Text>
            <Text tone="muted">{customer.address}</Text>
          </Card>
        </Pressable>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.md
  }
});
