import * as Contacts from "expo-contacts";
import { Customer } from "@/src/types";
import { PhoneContactPreview } from "@/src/types/contacts";

function normalise(value?: string) {
  return (value ?? "").replace(/[^\dA-Za-z@.]/g, "").toLowerCase();
}

export function contactDuplicate(contact: Pick<PhoneContactPreview, "name" | "phone" | "email">, customers: Customer[]) {
  const phone = normalise(contact.phone);
  const email = normalise(contact.email);
  const name = normalise(contact.name);
  return customers.some((customer) =>
    (phone && normalise(customer.phone) === phone) ||
    (email && normalise(customer.email) === email) ||
    (name && normalise(customer.name) === name)
  );
}

export async function requestContactsAccess() {
  const permission = await Contacts.requestPermissionsAsync();
  return permission.status === "granted";
}

export async function loadPhoneContacts(customers: Customer[]): Promise<PhoneContactPreview[]> {
  const granted = await requestContactsAccess();
  if (!granted) throw new Error("permission_denied");
  const result = await Contacts.getContactsAsync({
    fields: [Contacts.Fields.PhoneNumbers, Contacts.Fields.Emails]
  });
  return result.data
    .map((contact) => {
      const phone = contact.phoneNumbers?.[0]?.number ?? "";
      const email = contact.emails?.[0]?.email ?? "";
      return {
        deviceContactId: contact.id,
        name: contact.name ?? [contact.firstName, contact.lastName].filter(Boolean).join(" "),
        phone,
        email,
        selected: false
      };
    })
    .filter((contact) => contact.name && (contact.phone || contact.email))
    .map((contact) => ({
      ...contact,
      duplicate: contactDuplicate(contact, customers)
    }));
}

export async function saveCustomerToPhoneContact(customer: Customer) {
  const granted = await requestContactsAccess();
  if (!granted) throw new Error("permission_denied");
  const id = await Contacts.addContactAsync({
    contactType: Contacts.ContactTypes.Person,
    name: customer.name,
    phoneNumbers: customer.phone ? [{ number: customer.phone, label: "mobile" }] : undefined,
    emails: customer.email ? [{ email: customer.email, label: "work" }] : undefined,
    addresses: customer.address ? [{ street: customer.address, label: "work" }] : undefined,
    note: customer.notes
  });
  return id;
}

export async function updatePhoneContact(customer: Customer) {
  if (!customer.deviceContactId) throw new Error("missing_contact_id");
  const granted = await requestContactsAccess();
  if (!granted) throw new Error("permission_denied");
  await Contacts.updateContactAsync({
    id: customer.deviceContactId,
    contactType: Contacts.ContactTypes.Person,
    name: customer.name,
    phoneNumbers: customer.phone ? [{ number: customer.phone, label: "mobile" }] : undefined,
    emails: customer.email ? [{ email: customer.email, label: "work" }] : undefined,
    addresses: customer.address ? [{ street: customer.address, label: "work" }] : undefined,
    note: customer.notes
  });
  return customer.deviceContactId;
}
