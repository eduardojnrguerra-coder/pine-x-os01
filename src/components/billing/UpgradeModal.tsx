import { Alert, Modal, StyleSheet, View } from "react-native";
import { useEffect } from "react";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Text } from "@/src/components/Text";
import { getBillingPlan } from "@/src/lib/billing/plans";
import { mockSubscriptionProvider } from "@/src/lib/billing/mockSubscriptionProvider";
import { trackSafeEvent } from "@/src/lib/analytics/track";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";
import type { BillingPlanId } from "@/src/types/billing";

type Props = {
  visible: boolean;
  requiredPlan: BillingPlanId;
  title: string;
  message: string;
  source?: string;
  onClose: () => void;
  onUpgrade?: () => void;
};

export function UpgradeModal({ visible, requiredPlan, title, message, source = "upgrade_modal", onClose, onUpgrade }: Props) {
  const plan = getBillingPlan(requiredPlan);
  const { saveUpgradeInterest } = useApp();

  useEffect(() => {
    if (visible) {
      trackSafeEvent("upgrade_modal_shown", { screen: source, plan: requiredPlan }).catch(() => undefined);
    }
  }, [visible, requiredPlan, source]);

  async function upgrade() {
    trackSafeEvent("upgrade_started", { screen: source, plan: requiredPlan }).catch(() => undefined);
    saveUpgradeInterest(requiredPlan, source);
    const result = await mockSubscriptionProvider.purchasePlan(requiredPlan);
    Alert.alert("Upgrade interest saved", result.message);
    onUpgrade?.();
    onClose();
  }

  function maybeLater() {
    trackSafeEvent("upgrade_cancelled", { screen: source, plan: requiredPlan }).catch(() => undefined);
    onClose();
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={maybeLater}>
      <View style={styles.backdrop}>
        <Card style={styles.modal}>
          <Text tone="label">Upgrade when ready</Text>
          <Text tone="headline">{title}</Text>
          <Text>{message}</Text>
          <Text tone="muted">{plan.name}: {plan.bestFor}</Text>
          {requiredPlan === "pro" || requiredPlan === "founding_100" || requiredPlan === "founding100" ? (
            <Text tone="muted">Start 14-Day Pro Trial placeholder. Real App Store / Google Play billing will connect later.</Text>
          ) : null}
          <Text tone="muted">Your data is safe. If a plan expires, Pocket OS keeps your existing records and only limits new paid actions.</Text>
          <Button title={requiredPlan === "pro" ? "Start 14-Day Pro Trial" : "Upgrade"} icon="arrow-forward-outline" onPress={upgrade} />
          <Button title="Maybe later" icon="close-outline" variant="ghost" onPress={maybeLater} />
        </Card>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "center",
    padding: spacing.md,
    backgroundColor: "rgba(23,32,27,0.48)"
  },
  modal: {
    borderColor: colors.forest
  }
});

