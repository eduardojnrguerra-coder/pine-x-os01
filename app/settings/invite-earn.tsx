import { Alert, Linking, Share, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { HelpIcon } from "@/src/components/help/HelpIcon";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { trackGrowthEvent } from "@/src/lib/analytics/growthEvents";
import { referralCodeFromBusinessName, referralLink } from "@/src/lib/growth/publicBusinessProfile";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";

export default function InviteEarn() {
  const { state, updateReferralInfo, saveReferral, saveShareEvent } = useApp();
  const code = state.referralInfo?.referralCode ?? referralCodeFromBusinessName(state.profile.businessName, state.businessId ?? "POCKET");
  const link = state.referralInfo?.referralLink ?? referralLink(code);
  const referrals = state.referrals ?? [];

  function ensureReferral() {
    updateReferralInfo({
      referralCode: code,
      referralLink: link,
      referralStatus: state.referralInfo?.referralStatus ?? "clicked",
      rewardEarned: state.referralInfo?.rewardEarned ?? false,
      createdAt: state.referralInfo?.createdAt ?? new Date().toISOString()
    });
  }

  function share(channel: "whatsapp" | "share_sheet") {
    ensureReferral();
    const message = `Invite another business owner to Pine X Pocket OS. When they become a paying user, you both get 1 month of Pro free.\n\n${link}`;
    saveReferral({
      referralCode: code,
      referralLink: link,
      status: "clicked",
      rewardStatus: "pending"
    });
    saveShareEvent({ type: "referral_link", target: link, channel });
    trackGrowthEvent("referral_link_shared", { screen: "invite_earn", source: channel, entityType: "referral" }).catch(() => undefined);
    if (channel === "whatsapp") {
      Linking.openURL(`https://wa.me/?text=${encodeURIComponent(message)}`)
        .catch(() => Alert.alert("Could not open WhatsApp", "Use Share Referral Link instead."));
      return;
    }
    Share.share({ message, url: link }).catch(() => undefined);
  }

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Invite & Earn</Text>
      <Text tone="headline">Invite another business owner.</Text>
      <Text tone="muted">When they become a paying user, you both get 1 month of Pro free.</Text>

      <Card style={styles.linkCard}>
        <View style={styles.helpHeader}>
          <Text tone="title">Your referral code</Text>
          <HelpIcon articleId="referral_link" />
        </View>
        <Text style={styles.code}>{code}</Text>
        <Text tone="muted">{link}</Text>
        <Button title="Share on WhatsApp" icon="logo-whatsapp" onPress={() => share("whatsapp")} />
        <Button title="Copy / Share Referral Link" icon="share-social-outline" variant="secondary" onPress={() => share("share_sheet")} />
      </Card>

      <Card>
        <Text tone="title">Referral tracking</Text>
        <Info label="Clicked" value={referrals.filter((item) => item.status === "clicked").length} />
        <Info label="Signed up" value={referrals.filter((item) => item.status === "signed_up").length} />
        <Info label="Paid" value={referrals.filter((item) => item.status === "paid").length} />
        <Info label="Reward earned" value={state.referralInfo?.rewardEarned ? 1 : 0} />
      </Card>

      <Card style={styles.placeholder}>
        <Text tone="title">Founding 100</Text>
        <Text tone="muted">Position tracking is ready for backend data. Invite another business owner to move up once waitlist ranking is connected.</Text>
        <Button title="Join the Founding 100" icon="ribbon-outline" variant="secondary" onPress={() => router.push("/settings/founding-offer" as never)} />
      </Card>
    </Screen>
  );
}

function Info({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.infoRow}>
      <Text>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  linkCard: {
    borderColor: "#D7D2C6",
    backgroundColor: "#FCFBF7"
  },
  code: {
    color: colors.forest,
    fontSize: 26,
    fontWeight: "900"
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.sm
  },
  infoValue: {
    color: colors.ink,
    fontWeight: "900"
  },
  placeholder: {
    borderStyle: "dashed"
  },
  helpHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md
  }
});
