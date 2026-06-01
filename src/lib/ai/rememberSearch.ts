import { Customer } from "@/src/types";
import { RememberDraft, RememberItem, RememberItemType } from "@/src/types/remember";

function words(text: string) {
  return text.toLowerCase().split(/[^a-z0-9]+/).filter((word) => word.length > 2);
}

function searchableText(item: RememberItem, customers: Customer[] = []) {
  const customer = item.customerId ? customers.find((current) => current.id === item.customerId) : undefined;
  return [
    item.title,
    item.description,
    item.supplierName,
    customer?.name,
    item.partNumber,
    item.serialNumber,
    item.phone,
    item.email,
    item.website,
    item.tags.join(" "),
    item.price,
    item.costPrice,
    item.sellPrice
  ].filter(Boolean).join(" ").toLowerCase();
}

export function searchRememberBook(query: string, items: RememberItem[], customers: Customer[] = []) {
  const terms = words(query);
  if (!query.trim()) return items;
  return rankRememberResults(query, items, customers).filter((result) => result.score > 0).map((result) => result.item);
}

export function rankRememberResults(query: string, items: RememberItem[], customers: Customer[] = []) {
  const terms = words(query);
  return items
    .map((item) => {
      const haystack = searchableText(item, customers);
      const score = terms.reduce((sum, term) => sum + (haystack.includes(term) ? 2 : 0), 0) +
        (haystack.includes(query.toLowerCase()) ? 4 : 0) +
        (query.toLowerCase().includes(item.type.replace("_", " ")) ? 1 : 0);
      return { item, score };
    })
    .sort((a, b) => b.score - a.score || new Date(b.item.updatedAt).getTime() - new Date(a.item.updatedAt).getTime());
}

export function answerFromRememberBook(query: string, results: RememberItem[], customers: Customer[] = []) {
  const first = results[0];
  if (!first) return "I could not find that in Remember Book.";
  const customer = first.customerId ? customers.find((current) => current.id === first.customerId) : undefined;
  const price = first.sellPrice ?? first.price ?? first.costPrice;
  const priceText = typeof price === "number" && price > 0 ? ` Last price: R${price.toLocaleString("en-ZA", { maximumFractionDigits: 0 })}.` : "";
  const ownerText = first.supplierName ? ` Supplier: ${first.supplierName}.` : customer ? ` Customer: ${customer.name}.` : "";
  return `${first.title}: ${first.description || "Saved in Remember Book."}${ownerText}${priceText}`;
}

export function suggestRememberTags(text: string) {
  const lower = text.toLowerCase();
  return [
    lower.includes("supplier") ? "supplier" : undefined,
    lower.includes("warranty") ? "warranty" : undefined,
    lower.includes("price") || lower.includes("r") ? "price" : undefined,
    lower.includes("part") || lower.includes("plug") || lower.includes("filter") ? "part" : undefined
  ].filter(Boolean) as string[];
}

function amountFromText(text: string) {
  const match = text.match(/R\s?(\d+(?:[.,]\d+)?)/i);
  return match ? Number(match[1].replace(",", ".")) || undefined : undefined;
}

export function rememberTypeFromText(text: string): RememberItemType {
  const lower = text.toLowerCase();
  if (lower.includes("supplier") || lower.includes("sells") || lower.includes("bought") || lower.includes("from ")) return "supplier";
  if (lower.includes("warranty")) return "warranty";
  if (lower.includes("part") || lower.includes("plug") || lower.includes("filter") || lower.includes("belt")) return "part";
  if (lower.includes("call-out") || lower.includes("fee") || lower.includes("charge") || lower.includes("price")) return "price";
  if (lower.includes("service")) return "service";
  return "general";
}

export function extractRememberItemFromText(text: string): RememberDraft {
  const clean = text.replace(/^remember\s+(that\s+)?/i, "").replace(/^add\s+/i, "").trim();
  const type = rememberTypeFromText(clean);
  const supplier = clean.match(/\bfrom\s+([^,.;]+)/i)?.[1]?.trim() ?? clean.match(/\bsupplier:\s*([^,.;]+)/i)?.[1]?.trim();
  const price = amountFromText(clean);
  const title = clean.split(/[,.]/)[0]?.trim() || "Saved note";
  return {
    type,
    title: title.length > 80 ? title.slice(0, 80) : title,
    description: clean,
    supplierName: supplier,
    price: type === "price" ? price : undefined,
    costPrice: type === "part" || type === "supplier" ? price : undefined,
    sellPrice: type === "service" || type === "product" ? price : undefined,
    tags: suggestRememberTags(clean),
    source: "assistant"
  };
}

export function rememberItemToLineItem(item: RememberItem) {
  return {
    description: item.title,
    price: item.sellPrice ?? item.price ?? item.costPrice ?? 0,
    quantity: item.quantity ?? 1,
    discount: 0
  };
}
