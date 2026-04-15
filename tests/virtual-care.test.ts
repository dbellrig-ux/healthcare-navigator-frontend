import { describe, it, expect, beforeEach } from "vitest";
import { telemedicineService } from "../server/services/telemedicine";
import { mentalHealthService } from "../server/services/mental-health";

describe("Telemedicine Service", () => {
  beforeEach(() => {
    telemedicineService.clearCache();
  });

  it("should get all telemedicine providers", async () => {
    const providers = await telemedicineService.getAllProviders();
    expect(providers.length).toBeGreaterThan(0);
    expect(providers[0]).toHaveProperty("id");
    expect(providers[0]).toHaveProperty("name");
    expect(providers[0]).toHaveProperty("cashPrice");
  });

  it("should get a specific provider by ID", async () => {
    const providers = await telemedicineService.getAllProviders();
    const provider = providers.find((p) => p.id === "teladoc");
    expect(provider).toBeDefined();
    expect(provider?.id).toBe("teladoc");
    expect(provider?.name).toBe("Teladoc Health");
  });

  it("should return null for non-existent provider", async () => {
    const provider = await telemedicineService.getProvider("non-existent");
    expect(provider).toBeNull();
  });

  it("should get pricing for a provider", async () => {
    const providers = await telemedicineService.getAllProviders();
    const teladoc = providers.find((p) => p.id === "teladoc");
    expect(teladoc).toBeDefined();
    expect(teladoc?.cashPrice).toBe(89);
    expect(teladoc?.insuranceCopay).toBe(20);
  });

  it("should compare providers by price for uninsured", async () => {
    const comparison = await telemedicineService.compareByPrice(false);
    expect(comparison.length).toBeGreaterThan(0);
    // Should be sorted by price (lowest first)
    for (let i = 1; i < comparison.length; i++) {
      expect(comparison[i].price).toBeGreaterThanOrEqual(comparison[i - 1].price);
    }
  });

  it("should find best option for uninsured", async () => {
    const provider = await telemedicineService.findBestOption(false);
    expect(provider).not.toBeNull();
    // Sesame Care should be cheapest at $37
    expect(provider?.id).toBe("sesame_care");
    expect(provider?.cashPrice).toBe(37);
  });

  it("should get providers by specialty", async () => {
    const providers = await telemedicineService.getProvidersBySpecialty("Mental Health");
    expect(providers.length).toBeGreaterThan(0);
    providers.forEach((provider) => {
      expect(provider.specialties.some((s) => s.includes("Mental"))).toBe(true);
    });
  });

  it("should calculate savings correctly", () => {
    const savings = telemedicineService.calculateSavings(89, 20);
    expect(savings.savings).toBe(69);
    expect(savings.savingsPercentage).toBeCloseTo(77.53, 1);
  });
});

describe("Mental Health Service", () => {
  beforeEach(() => {
    mentalHealthService.clearCache();
  });

  it("should get all mental health providers", async () => {
    const providers = await mentalHealthService.getAllProviders();
    expect(providers.length).toBeGreaterThan(0);
    expect(providers[0]).toHaveProperty("id");
    expect(providers[0]).toHaveProperty("name");
    expect(providers[0]).toHaveProperty("pricing");
  });

  it("should get a specific provider by ID", async () => {
    const providers = await mentalHealthService.getAllProviders();
    const provider = providers.find((p) => p.id === "talkspace");
    expect(provider).toBeDefined();
    expect(provider?.id).toBe("talkspace");
    expect(provider?.name).toBe("Talkspace");
  });

  it("should return null for non-existent provider", async () => {
    const provider = await mentalHealthService.getProvider("non-existent");
    expect(provider).toBeNull();
  });

  it("should get weekly pricing for a provider", async () => {
    const providers = await mentalHealthService.getAllProviders();
    const provider = providers.find((p) => p.id === "talkspace");
    expect(provider).toBeDefined();
    if (provider) {
      expect(provider.pricing.weekly.cash).toBe(69);
      expect(provider.pricing.weekly.insuranceCopay).toBe(20);
    }
  });

  it("should get monthly pricing for a provider", async () => {
    const providers = await mentalHealthService.getAllProviders();
    const provider = providers.find((p) => p.id === "talkspace");
    expect(provider).toBeDefined();
    if (provider && provider.pricing.monthly) {
      expect(provider.pricing.monthly.cash).toBe(299);
    }
  });

  it("should compare providers by price for uninsured", async () => {
    const comparison = await mentalHealthService.compareByPrice(false);
    expect(comparison.length).toBeGreaterThan(0);
    // Should be sorted by price (lowest first)
    for (let i = 1; i < comparison.length; i++) {
      expect(comparison[i].weeklyPrice).toBeGreaterThanOrEqual(
        comparison[i - 1].weeklyPrice
      );
    }
  });

  it("should find best option for uninsured", async () => {
    const provider = await mentalHealthService.findBestOption(false);
    expect(provider).not.toBeNull();
    // BetterHelp should be cheapest at $60/week
    expect(provider?.id).toBe("betterhelp");
    expect(provider?.pricing.weekly.cash).toBe(60);
  });

  it("should get providers with psychiatry", async () => {
    const providers = await mentalHealthService.getProvidersWithPsychiatry();
    expect(providers.length).toBeGreaterThan(0);
    providers.forEach((provider) => {
      expect(provider.psychiatryAvailable).toBe(true);
    });
  });

  it("should get providers by specialization", async () => {
    const providers = await mentalHealthService.getProvidersBySpecialization("anxiety");
    expect(providers.length).toBeGreaterThan(0);
    providers.forEach((provider) => {
      expect(
        provider.specializations.some((s) => s.toLowerCase().includes("anxiety"))
      ).toBe(true);
    });
  });

  it("should calculate weekly savings correctly", () => {
    const savings = mentalHealthService.calculateWeeklySavings(69, 20);
    expect(savings.savings).toBe(49);
    expect(savings.savingsPercentage).toBeCloseTo(71.01, 1);
  });

  it("should calculate monthly savings correctly", () => {
    const savings = mentalHealthService.calculateMonthlySavings(299, 0);
    expect(savings.savings).toBe(299);
    expect(savings.savingsPercentage).toBe(100);
  });

  it("talkspace should have psychiatry", async () => {
    const providers = await mentalHealthService.getAllProviders();
    const provider = providers.find((p) => p.id === "talkspace");
    expect(provider).toBeDefined();
    if (provider) {
      expect(provider.psychiatryAvailable).toBe(true);
      expect(provider.medicationManagement).toBe(true);
    }
  });

  it("betterhelp should not have psychiatry", async () => {
    const providers = await mentalHealthService.getAllProviders();
    const provider = providers.find((p) => p.id === "betterhelp");
    expect(provider).toBeDefined();
    if (provider) {
      expect(provider.psychiatryAvailable).toBe(false);
      expect(provider.medicationManagement).toBe(false);
    }
  });
});
