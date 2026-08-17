import { useMemo, useState } from "react";
import { Alert, Share, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Badge } from "@/src/components/Badge";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { HelpIcon } from "@/src/components/help/HelpIcon";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { aiConfig } from "@/src/lib/ai/providers";
import { checkGatewayConnection, getAIProviderStatus, testGatewayGenerate, testOllamaThroughGateway } from "@/src/lib/ai/ollamaHealth";
import { getAIStatus, setRuntimeAIProviderOverride } from "@/src/lib/ai/status";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";
import { OllamaHealthResult } from "@/src/types/ai";

const testPrompts = [
  {
    title: "Simple connection",
    prompt: "Reply with only the word connected.",
    expected: "connected"
  },
  {
    title: "JSON test",
    prompt: "Return JSON only with status connected and model working.",
    expected: "parseable JSON"
  },
  {
    title: "Safe job extraction",
    prompt: "Extract a job from: Johan called, wants geyser checked tomorrow morning, 0731234567. Return JSON only with customerName, phone, jobTitle, dateTime.",
    expected: "customerName, phone, jobTitle, date/time"
  }
];

export default function AIStatusScreen() {
  const { state } = useApp();
  const [status, setStatus] = useState(getAIProviderStatus());
  const [busy, setBusy] = useState("");
  const [lastResult, setLastResult] = useState<OllamaHealthResult | null>(null);
  const [testResult, setTestResult] = useState("");
  const currentStatus = getAIStatus();

  const debugInfo = useMemo(() => {
    const payload = {
      configuredProvider: aiConfig.provider,
      activeProvider: currentStatus.provider,
      gatewayUrl: currentStatus.gatewayUrl ?? aiConfig.gatewayUrl,
      ollamaModel: currentStatus.model ?? aiConfig.ollamaModel,
      gatewayReachable: Boolean(currentStatus.gatewayReachable),
      ollamaReachable: Boolean(currentStatus.ollamaReachable),
      generateWorks: Boolean(currentStatus.generateWorks),
      lastRequestTimeMs: currentStatus.lastRequestTimeMs ?? 0,
      lastError: currentStatus.lastError ?? "none",
      fallbackUsed: Boolean(currentStatus.fallbackUsed),
      contextUsed: currentStatus.lastContextUsed ?? [],
      contextCounts: currentStatus.contextCounts ?? {
        jobs: state.jobs.filter((job) => job.userId === state.currentUser.id).length,
        customers: state.customers.filter((customer) => customer.userId === state.currentUser.id).length,
        invoices: (state.documents ?? []).filter((document) => document.userId === state.currentUser.id && document.type !== "Quote").length + state.invoices.filter((invoice) => invoice.userId === state.currentUser.id).length
      },
      directOllamaDevMode: aiConfig.provider === "direct-ollama-dev" ? "development only" : "off",
      productionRule: "Production app builds must call the Pine X AI Gateway. Direct Ollama URLs are not used in production."
    };
    return JSON.stringify(payload, null, 2);
  }, [currentStatus, state]);

  async function run(label: string, action: () => Promise<OllamaHealthResult>) {
    setBusy(label);
    setTestResult("");
    try {
      const result = await action();
      setLastResult(result);
      setStatus(getAIProviderStatus());
      if (!result.gatewayReachable && result.provider === "gateway") {
        setTestResult("AI unavailable. The gateway could not be reached, so the app will fall back safely.");
      } else if (result.gatewayReachable && result.ollamaReachable === false) {
        setTestResult("Gateway is online, but Ollama is not reachable behind it.");
      } else if (result.response) {
        setTestResult(`Response: ${result.response}`);
      } else {
        setTestResult("Connection check complete.");
      }
    } finally {
      setBusy("");
    }
  }

  async function runPromptTest(prompt: string, expected: string) {
    await run("prompt", async () => {
      const result = await testGatewayGenerate(prompt);
      if (expected === "parseable JSON" && result.response) {
        try {
          JSON.parse(result.response);
          setTestResult("JSON parsed successfully.");
        } catch {
          setTestResult("Gateway responded, but JSON parsing failed. Safe fallback remains available.");
        }
      }
      return result;
    });
  }

  function switchToDemoMode() {
    setRuntimeAIProviderOverride("mock");
    setStatus(getAIProviderStatus());
    setTestResult("Demo AI mode is active for this app session.");
  }

  async function copyDebugInfo() {
    await Share.share({ message: debugInfo }).catch(() => {
      Alert.alert("Debug info", debugInfo);
    });
  }

  const connected = status.provider === "gateway" && status.gatewayReachable && status.ollamaReachable !== false;
  const aiUnavailable = status.provider === "gateway" && (!status.gatewayReachable || status.ollamaReachable === false);
  const modeLabel = connected ? "Pine X AI connected" : aiUnavailable ? "AI unavailable" : status.modeLabel;

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">AI Status</Text>
      <Text tone="headline">Pine X AI Status</Text>
      <Text tone="muted">Production AI runs through the Pine X AI Gateway before Ollama is reached.</Text>

      <Card>
        <View style={styles.row}>
          <View style={styles.grow}>
            <Text tone="title">{modeLabel}</Text>
            <Text tone="muted">{connected ? "The gateway is ready for Pocket OS AI features." : "AI calls will fail safely or use demo fallback until the gateway is healthy."}</Text>
          </View>
          <HelpIcon articleId="ai_settings" />
          <Badge label={connected ? "Connected" : status.provider === "mock" ? "Demo" : "Check"} tone={connected ? "success" : "warning"} />
        </View>
        <InfoRow label="Provider mode" value={aiConfig.provider} />
        <InfoRow label="Gateway URL" value={aiConfig.gatewayUrl} />
        <InfoRow label="Ollama model" value={aiConfig.ollamaModel} />
        <InfoRow label="Gateway status" value={status.gatewayReachable ? "Connected" : "Not tested / unavailable"} />
        <InfoRow label="Ollama status" value={status.ollamaReachable ? "Reachable through gateway" : status.ollamaReachable === false ? "Unavailable" : "Not tested"} />
        <InfoRow label="Last test result" value={(lastResult?.error ?? testResult) || "Not tested"} />
        <InfoRow label="Response time" value={status.responseTimeMs ? `${status.responseTimeMs}ms` : "Not tested"} />
        <InfoRow label="Fallback mode" value={status.fallbackUsed ? "On" : "Off"} />
      </Card>

      {aiConfig.provider === "direct-ollama-dev" ? (
        <Card>
          <Text tone="title">Direct Ollama dev mode</Text>
          <Text tone="muted">This mode is only for local development. Production builds must use the Pine X AI Gateway and must not call Ollama directly.</Text>
        </Card>
      ) : null}

      <Card>
        <Text tone="title">Tests</Text>
        <Button title="Test Gateway" icon="wifi-outline" loading={busy === "gateway"} onPress={() => run("gateway", checkGatewayConnection)} />
        <Button title="Test Ollama Through Gateway" icon="pulse-outline" variant="secondary" loading={busy === "ollama"} onPress={() => run("ollama", testOllamaThroughGateway)} />
        <Button title="Test Generate" icon="chatbubble-ellipses-outline" variant="secondary" loading={busy === "generate"} onPress={() => run("generate", () => testGatewayGenerate())} />
        <Button title="Switch to Demo Mode" icon="shield-checkmark-outline" variant="secondary" onPress={switchToDemoMode} />
        <Button title="Copy Debug Info" icon="copy-outline" variant="secondary" onPress={copyDebugInfo} />
      </Card>

      <Card>
        <Text tone="title">Test prompts</Text>
        {testPrompts.map((test) => (
          <View key={test.title} style={styles.promptBox}>
            <Text>{test.title}</Text>
            <Text tone="muted">Expected: {test.expected}</Text>
            <Button title="Run" icon="play-outline" size="small" variant="secondary" loading={busy === "prompt"} onPress={() => runPromptTest(test.prompt, test.expected)} />
          </View>
        ))}
        {testResult ? <Text tone="muted">{testResult}</Text> : null}
      </Card>

      <Card>
        <Text tone="title">Debug</Text>
        <InfoRow label="Active provider" value={currentStatus.provider} />
        <InfoRow label="Last request time" value={currentStatus.lastRequestTimeMs ? `${currentStatus.lastRequestTimeMs}ms` : "none"} />
        <InfoRow label="Fallback used" value={String(Boolean(currentStatus.fallbackUsed))} />
        <InfoRow label="Context used" value={currentStatus.lastContextUsed?.join(", ") ?? "none"} />
        <InfoRow label="Jobs included" value={String(currentStatus.contextCounts?.jobs ?? 0)} />
        <InfoRow label="Customers included" value={String(currentStatus.contextCounts?.customers ?? 0)} />
        <InfoRow label="Invoices included" value={String(currentStatus.contextCounts?.invoices ?? 0)} />
        <Text tone="muted">Technical error: {lastResult?.error ?? currentStatus.lastError ?? "none"}</Text>
        <Text tone="muted">Debug info excludes raw prompts, uploaded documents, OCR text, and sensitive personal data.</Text>
      </Card>
    </Screen>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text tone="muted">{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm
  },
  grow: {
    flex: 1
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.sm,
    paddingVertical: spacing.xs
  },
  infoValue: {
    flex: 1,
    color: colors.ink,
    fontWeight: "900",
    textAlign: "right"
  },
  promptBox: {
    gap: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm
  }
});
