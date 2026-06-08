import { BusinessProfile } from "@/src/types";
import { PublicBusinessProfile } from "@/src/types/growth";

export const PUBLIC_PROFILE_BASE_URL = "https://pocket.pinexsystems.co.za/b";
export const PUBLIC_JOIN_BASE_URL = "https://pocket.pinexsystems.co.za/join";

export function slugifyBusinessName(value: string) {
  const slug = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || `business-${Date.now().toString().slice(-5)}`;
}

export function publicProfileUrl(slug: string) {
  return `${PUBLIC_PROFILE_BASE_URL}/${slug}`;
}

export function publicRequestUrl(slug: string) {
  return `${publicProfileUrl(slug)}?request=quote`;
}

export function referralCodeFromBusinessName(value: string, fallback = "POCKET") {
  const base = value.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
  return base || fallback;
}

export function referralLink(code: string) {
  return `${PUBLIC_JOIN_BASE_URL}?ref=${encodeURIComponent(code)}`;
}

export function createDefaultPublicProfile(input: {
  profile: BusinessProfile;
  userId?: string;
  businessId?: string;
}): PublicBusinessProfile {
  const now = new Date().toISOString();
  const businessName = input.profile.businessName || "My Business";
  return {
    id: `public-profile-${input.businessId ?? "local"}`,
    userId: input.userId,
    businessId: input.businessId,
    slug: slugifyBusinessName(businessName),
    businessName,
    logoUri: input.profile.logoUri,
    description: input.profile.businessType
      ? `${businessName} helps customers with ${input.profile.businessType.toLowerCase()} work.`
      : "A local service business ready to help.",
    services: [],
    areaServed: input.profile.serviceArea,
    phone: input.profile.phone,
    whatsapp: input.profile.whatsapp || input.profile.phone,
    email: input.profile.email,
    openingHours: "Monday to Friday, 08:00 - 17:00",
    reviewLink: "",
    isPublished: false,
    brandingEnabled: true,
    createdAt: now,
    updatedAt: now
  };
}

export function mergePublicProfileWithBusinessProfile(
  publicProfile: PublicBusinessProfile | undefined,
  profile: BusinessProfile,
  userId?: string,
  businessId?: string
) {
  const fallback = createDefaultPublicProfile({ profile, userId, businessId });
  return {
    ...fallback,
    ...publicProfile,
    userId: publicProfile?.userId ?? userId,
    businessId: publicProfile?.businessId ?? businessId,
    businessName: publicProfile?.businessName || profile.businessName || fallback.businessName,
    logoUri: publicProfile?.logoUri ?? profile.logoUri,
    areaServed: publicProfile?.areaServed || profile.serviceArea,
    phone: publicProfile?.phone || profile.phone,
    whatsapp: publicProfile?.whatsapp || profile.whatsapp || profile.phone,
    email: publicProfile?.email || profile.email
  };
}

export function publicProfileShareMessage(profile: PublicBusinessProfile) {
  return [
    `${profile.businessName}`,
    profile.description,
    "",
    `Services: ${profile.services.length ? profile.services.join(", ") : "Ask us for a quote"}`,
    `Area: ${profile.areaServed || "Local service area"}`,
    "",
    publicProfileUrl(profile.slug)
  ].join("\n");
}

export function bookingRequestShareMessage(profile: PublicBusinessProfile) {
  return [
    `Hi, you can request a quote from ${profile.businessName} here:`,
    "",
    publicRequestUrl(profile.slug)
  ].join("\n");
}
