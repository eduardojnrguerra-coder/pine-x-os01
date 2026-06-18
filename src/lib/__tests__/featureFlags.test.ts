import { isPrivateLanUrl, productionSafetyChecks } from "@/src/lib/featureFlags";

describe("production AI safety checks", () => {
  it("detects private LAN Ollama URLs", () => {
    expect(isPrivateLanUrl("http://192.168.50.181:11434")).toBe(true);
    expect(isPrivateLanUrl("http://127.0.0.1:11434")).toBe(true);
    expect(isPrivateLanUrl("https://api.pinexsystems.co.za")).toBe(false);
  });

  it("rejects direct Ollama mode in production", () => {
    const warnings = productionSafetyChecks(
      { provider: "direct-ollama-dev", ollamaBaseUrl: "http://192.168.50.181:11434" },
      { production: true }
    );

    expect(warnings).toContain("Production must not use direct Ollama dev mode.");
    expect(warnings).toContain("Production must not use direct Ollama LAN IPs.");
  });
});
