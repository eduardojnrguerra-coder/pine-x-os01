import { useMemo, useState } from "react";
import { Alert, Share, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Badge } from "@/src/components/Badge";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { aiConfig } from "@/src/lib/ai/providers";
import { checkOllamaConnection, getAIProviderStatus, getOllamaModels, testOllamaGenerate } from "@/src/lib/ai/ollamaHealth";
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
    title: "Job extraction test",
    prompt: "Extract a job from: Johan called, wants geyser checked tomorrow morning, 0731234567. Return JSON only with customerName, phone, jobTitle, dateTime.",
    expected: "customerName, phone, jobTitle, date/time"
  }
];

export default function AIStatusScreen() {
  const { state } = useApp();
  const [status, setStatus] = useState(getAIProviderStatus());
  const [busy, setBusy] = useState("");
  const [models, setModels] = useState<string[]>([]);
  const [lastResult, setLastResult] = useState<OllamaHealthResult | null>(null);
  const [testResult, setTestResult] = useState("");
  const currentStatus = getAIStatus();

  const debugInfo = useMemo(() => {
    const payload = {
      aiProvider: currentStatus.provider,
      configuredProvider: aiConfig.provider,
      ollamaBaseUrl: currentStatus.baseUrl ?? aiConfig.ollamaBaseUrl,
      model: currentStatus.model ?? aiConfig.ollamaModel,
      lastRequestTimeMs: currentStatus.lastRequestTimeMs ?? 0,
      lastError: currentStatus.lastError ?? "none",
      fallbackUsed: Boolean(currentStatus.fallbackUsed),
      contextUsed: currentStatus.lastContextUsed ?? [],
      contextCounts: currentStatus.contextCounts ?? {
        jobs: state.jobs.filter((job) => job.userId === state.currentUser.id).length,
        customers: state.customers.filter((customer) => customer.userId === state.currentUser.id).length,
        invoices: (state.documents ?? []).filter((document) => document.userId === state.currentUser.id && document.type !== "Quote").length + state.invoices.filter((invoice) => invoice.userId === state.currentUser.id).length
      },
      currentUserId: state.currentUser.id,
      businessId: state.businessId ?? "none",
      productionRule: "Production must call Pine X backend, not public unauthenticated Ollama."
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
      if (result.models) setModels(result.models);
      if (!result.reachable || !result.generateWorks && label !== "models") {
        setTestResult("Ollama is not reachable. The app is using demo AI so everything still works.");
      } else {
        setTestResult(result.response ? `Response: ${result.response}` : "Connection check complete.");
      }
    } finally {
      setBusy("");
    }
  }

  async function runPromptTest(prompt: string, expected: string) {
    await run("prompt", async () => {
      const result = await testOllamaGenerate(prompt);
      if (expected === "parseable JSON" && result.response) {
        try {
          JSON.parse(result.response);
          setTestResult("JSON parsed successfully.");
        } catch {
          setTestResult("Ollama responded, but JSON parsing failed. Demo fallback remains available.");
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

  const connected = status.reachable && status.generateWorks && aiConfig.provider === "ollama";
  const modeLabel = connected ? "Ollama connected" : aiConfig.provider === "ollama" ? "Ollama unavailable. Using demo AI." : "Demo AI mode";

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">AI Status</Text>
      <Text tone="headline">AI Status</Text>
      <Text tone="muted">Check Ollama without making the app depend on it.</Text>

      <Card>
        <View style={styles.row}>
          <View style={styles.grow}>
            <Text tone="title">{modeLabel}</Text>
            <Text tone="muted">{connected ? "Ollama is ready for AI features." : "Ollama is not reachable. The app is using demo AI so everything still works."}</Text>
          </View>
          <Badge label={connected ? "Connected" : "Demo"} tone={connected ? "success" : "warning"} />
        </View>
        <InfoRow label="Current provider" value={aiConfig.provider === "ollama" ? "Ollama" : "Mock"} />
        <InfoRow label="Ollama base URL" value={aiConfig.ollamaBaseUrl} />
        <InfoRow label="Model" value={aiConfig.ollamaModel} />
        <InfoRow label="Connection" value={status.reachable ? "Connected" : "Not Connected"} />
        <InfoRow label="Model found" value={status.modelAvailable ? "Yes" : "No"} />
        <InfoRow label="Last response time" value={status.responseTimeMs ? `${status.responseTimeMs}ms` : "Not tested"} />
        <InfoRow label="Current mode" value={modeLabel} />
      </Card>

      <Card>
        <Text tone="title">Tests</Text>
        <Button title="Test Connection" icon="wifi-outline" loading={busy === "connection"} onPress={() => run("connection", checkOllamaConnection)} />
        <Button title="Test Generate" icon="chatbubble-ellipses-outline" variant="secondary" loading={busy === "generate"} onPress={() => run("generate", () => testOllamaGenerate())} />
        <Button title="Refresh Models" icon="refresh-outline" variant="secondary" loading={busy === "models"} onPress={() => run("models", getOllamaModels)} />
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
        <Text tone="title">Models</Text>
        {models.length ? models.map((model) => <InfoRow key={model} label="Model" value={model} />) : <Text tone="muted">No models loaded yet. Tap Refresh Models.</Text>}
      </Card>

      <Card>
        <Text tone="title">Debug</Text>
        <InfoRow label="AI provider" value={currentStatus.provider} />
        <InfoRow label="Last request time" value={currentStatus.lastRequestTimeMs ? `${currentStatus.lastRequestTimeMs}ms` : "none"} />
        <InfoRow label="Fallback used" value={String(Boolean(currentStatus.fallbackUsed))} />
        <InfoRow label="Context used" value={currentStatus.lastContextUsed?.join(", ") ?? "none"} />
        <InfoRow label="Jobs included" value={String(currentStatus.contextCounts?.jobs ?? 0)} />
        <InfoRow label="Customers included" value={String(currentStatus.contextCounts?.customers ?? 0)} />
        <InfoRow label="Invoices included" value={String(currentStatus.contextCounts?.invoices ?? 0)} />
        <InfoRow label="Current user" value={state.currentUser.id} />
        <InfoRow label="Business" value={state.businessId ?? "none"} />
        <Text tone="muted">Technical error: {lastResult?.error ?? currentStatus.lastError ?? "none"}</Text>
        <Text tone="muted">For production, use the Pine X backend with signed-in user verification. Do not expose Ollama publicly without authentication.</Text>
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
