import { Alert, Modal, StyleSheet, View } from "react-native";
import { useEffect } from "react";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Text } from "@/src/components/Text";
import { getPlan, PlanId } from "@/src/config/plans";
import { trackSafeEvent } from "@/src/lib/analytics/track";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";

type UpgradeModalProps = {
  visible: boolean;
  requiredPlan: PlanId;
  title: string;
  message: string;
  onClose: () => void;
  onStartTrial: () => void;
  onUnlockPlan?: () => void;
};

export function UpgradeModal({ visible, requiredPlan, title, message, onClose, onStartTrial, onUnlockPlan }: UpgradeModalProps) {
  const plan = getPlan(requiredPlan);
  const { saveUpgradeInterest } = useApp();

  useEffect(() => {
    if (visible) trackSafeEvent("upgrade_modal_shown", { screen: "upgrade_modal", plan: requiredPlan }).catch(() => undefined);
  }, [visible, requiredPlan]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Card style={styles.modal}>
          <Text tone="label">Upgrade when ready</Text>
          <Text tone="title">{title}</Text>
          <Text>{message}</Text>
          <Text tone="muted">{plan.name} is built for: {plan.bestFor}. {plan.outcome}</Text>
          <Text tone="muted">Your data is safe. If a plan expires, Pocket OS keeps your existing records and only limits new paid actions.</Text>
          <Button title={requiredPlan === "pro" ? "Start 14-Day Pro Trial" : "Upgrade"} icon="sparkles-outline" testID="upgrade.startTrialButton" onPress={() => {
            trackSafeEvent("upgrade_started", { screen: "upgrade_modal", plan: requiredPlan }).catch(() => undefined);
            saveUpgradeInterest(requiredPlan, "upgrade_modal");
            Alert.alert("Interest saved", "Payments are not live in this beta. Your interest has been saved and Pine X will contact you.");
            onStartTrial();
            onClose();
          }} />
          {onUnlockPlan && requiredPlan !== "pro" ? (
            <Button title={`Register ${plan.name} interest`} icon="arrow-forward-outline" variant="secondary" onPress={() => {
              saveUpgradeInterest(requiredPlan, "upgrade_modal_secondary");
              Alert.alert("Interest saved", "Payments are not live in this beta. Your interest has been saved and Pine X will contact you.");
              onClose();
            }} />
          ) : null}
          <Button title="Maybe later" icon="close-outline" variant="ghost" onPress={() => {
            trackSafeEvent("upgrade_cancelled", { screen: "upgrade_modal", plan: requiredPlan }).catch(() => undefined);
            onClose();
          }} />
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
