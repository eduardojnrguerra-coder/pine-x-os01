import { Alert, Modal, StyleSheet, View } from "react-native";
import { useEffect } from "react";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Text } from "@/src/components/Text";
import { getPlan, PlanId } from "@/src/config/plans";
import { trackEvent } from "@/src/lib/analytics/analytics";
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
    if (visible) trackEvent("upgrade_prompt_seen", { screen: "upgrade_modal", plan: requiredPlan }).catch(() => undefined);
  }, [visible, requiredPlan]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Card style={styles.modal}>
          <Text tone="label">Unlock when you need it</Text>
          <Text tone="title">{title}</Text>
          <Text>{message}</Text>
          <Text tone="muted">{plan.name} is built for: {plan.bestFor}. {plan.outcome}</Text>
          <Text tone="muted">Payments are not live in this beta. Your interest will be saved and Pine X will contact you.</Text>
          <Button title={`Register ${plan.name} interest`} icon="sparkles-outline" testID="upgrade.startTrialButton" onPress={() => {
            trackEvent("trial_cta_clicked", { screen: "upgrade_modal", plan: "pro" }).catch(() => undefined);
            saveUpgradeInterest(requiredPlan, "upgrade_modal");
            Alert.alert("Interest saved", "Payments are not live in this beta. Your interest has been saved and Pine X will contact you.");
            onClose();
          }} />
          {onUnlockPlan && requiredPlan !== "pro" ? (
            <Button title={`Register ${plan.name} interest`} icon="arrow-forward-outline" variant="secondary" onPress={() => {
              saveUpgradeInterest(requiredPlan, "upgrade_modal_secondary");
              Alert.alert("Interest saved", "Payments are not live in this beta. Your interest has been saved and Pine X will contact you.");
              onClose();
            }} />
          ) : null}
          <Button title="Not now" icon="close-outline" variant="ghost" onPress={onClose} />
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
