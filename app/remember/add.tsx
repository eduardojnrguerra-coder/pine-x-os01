import { useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Field } from "@/src/components/Field";
import { OptionChip } from "@/src/components/OptionChip";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { useApp } from "@/src/state/AppContext";
import { spacing } from "@/src/theme";
import { RememberItemType } from "@/src/types/remember";

const typeOptions: Array<{ id: RememberItemType; label: string }> = [
  { id: "supplier", label: "Supplier" },
  { id: "part", label: "Part" },
  { id: "service", label: "Service" },
  { id: "product", label: "Product Sold" },
  { id: "price", label: "Price" },
  { id: "job_note", label: "Job Note" },
  { id: "customer_note", label: "Customer Note" },
  { id: "warranty", label: "Warranty" },
  { id: "general", label: "Other" }
];

function paramValue(value?: string | string[]) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

function paramType(value?: string | string[]): RememberItemType {
  const clean = paramValue(value);
  return typeOptions.some((option) => option.id === clean) ? clean as RememberItemType : "general";
}

export default function AddRememberItem() {
  const params = useLocalSearchParams<{ jobId?: string; customerId?: string; title?: string; description?: string; type?: RememberItemType; price?: string }>();
  const { state, addRememberItem } = useApp();
  const [type, setType] = useState<RememberItemType>(paramType(params.type));
  const [title, setTitle] = useState(paramValue(params.title));
  const [description, setDescription] = useState(paramValue(params.description));
  const [supplierName, setSupplierName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [price, setPrice] = useState(paramValue(params.price));
  const [costPrice, setCostPrice] = useState("");
  const [sellPrice, setSellPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState("");
  const [partNumber, setPartNumber] = useState("");
  const [serialNumber, setSerialNumber] = useState("");
  const [warrantyUntil, setWarrantyUntil] = useState("");
  const [customerId, setCustomerId] = useState(paramValue(params.customerId));
  const [jobId, setJobId] = useState(paramValue(params.jobId));
  const [tags, setTags] = useState("");

  function save() {
    if (!title.trim() && !description.trim()) {
      Alert.alert("Add something to remember", "Give it a title or a short note.");
      return;
    }
    addRememberItem({
      type,
      title: title.trim() || description.trim().slice(0, 60),
      description: description.trim(),
      supplierName: supplierName.trim() || undefined,
      customerId: customerId || undefined,
      jobId: jobId || undefined,
      phone: phone.trim() || undefined,
      email: email.trim() || undefined,
      website: website.trim() || undefined,
      price: Number(price) || undefined,
      costPrice: Number(costPrice) || undefined,
      sellPrice: Number(sellPrice) || undefined,
      quantity: Number(quantity) || undefined,
      unit: unit.trim() || undefined,
      partNumber: partNumber.trim() || undefined,
      serialNumber: serialNumber.trim() || undefined,
      warrantyUntil: warrantyUntil.trim() || undefined,
      tags: tags.split(",").map((tag) => tag.trim()).filter(Boolean),
      photos: [],
      source: paramValue(params.jobId) ? "job" : "manual"
    });
    Alert.alert("Saved", "Saved. You can search for this later.");
    router.replace("/remember" as never);
  }

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Remember Book</Text>
      <Text tone="headline">What do you want to remember?</Text>
      <Text tone="muted">Save suppliers, parts, prices, and notes you want to find later.</Text>

      <Card>
        <Text tone="title">Choose type</Text>
        <View style={styles.chips}>
          {typeOptions.map((option) => (
            <OptionChip key={option.id} label={option.label} selected={type === option.id} onPress={() => setType(option.id)} />
          ))}
        </View>
      </Card>

      <Card>
        <Field label={type === "supplier" ? "Supplier name" : type === "part" ? "Part name" : type === "service" ? "Service name" : type === "product" ? "Product" : type === "warranty" ? "Item/product" : "Title"} value={title} onChangeText={setTitle} />
        <Field label={type === "job_note" ? "What was done / parts used" : "Notes"} value={description} multiline onChangeText={setDescription} />
        {type === "supplier" || type === "part" || type === "warranty" ? <Field label="Supplier" value={supplierName} onChangeText={setSupplierName} /> : null}
        {type === "supplier" ? (
          <>
            <Field label="Phone" value={phone} keyboardType="phone-pad" onChangeText={setPhone} />
            <Field label="Email" value={email} keyboardType="email-address" onChangeText={setEmail} />
            <Field label="Website" value={website} autoCapitalize="none" onChangeText={setWebsite} />
          </>
        ) : null}
        {type === "part" || type === "service" || type === "product" || type === "price" || type === "job_note" ? (
          <>
            <Field label="Normal price / price charged" value={price} keyboardType="numeric" onChangeText={setPrice} />
            <Field label="Cost price" value={costPrice} keyboardType="numeric" onChangeText={setCostPrice} />
            <Field label="Selling price" value={sellPrice} keyboardType="numeric" onChangeText={setSellPrice} />
          </>
        ) : null}
        {type === "part" ? (
          <>
            <Field label="Part number" value={partNumber} onChangeText={setPartNumber} />
            <Field label="Quantity" value={quantity} keyboardType="numeric" onChangeText={setQuantity} />
            <Field label="Unit" value={unit} placeholder="each, bag, litre" onChangeText={setUnit} />
          </>
        ) : null}
        {type === "warranty" ? (
          <>
            <Field label="Serial number" value={serialNumber} onChangeText={setSerialNumber} />
            <Field label="Warranty until" value={warrantyUntil} placeholder="2027-06-01" onChangeText={setWarrantyUntil} />
          </>
        ) : null}
        {type === "product" || type === "customer_note" || type === "warranty" ? (
          <View style={styles.chips}>
            {state.customers.slice(0, 8).map((customer) => (
              <OptionChip key={customer.id} label={customer.name} selected={customerId === customer.id} onPress={() => setCustomerId(customer.id)} />
            ))}
          </View>
        ) : null}
        {type === "job_note" || type === "warranty" ? (
          <View style={styles.chips}>
            {state.jobs.slice(0, 8).map((job) => (
              <OptionChip key={job.id} label={job.title} selected={jobId === job.id} onPress={() => setJobId(job.id)} />
            ))}
          </View>
        ) : null}
        <Field label="Tags" value={tags} placeholder="brakes, supplier, price" onChangeText={setTags} />
      </Card>

      <Button title="Save to Remember Book" icon="bookmark-outline" variant="success" onPress={save} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  }
});
