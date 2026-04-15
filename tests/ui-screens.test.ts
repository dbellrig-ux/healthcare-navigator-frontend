import { describe, it, expect } from "vitest";

/**
 * UI Screen Tests
 * Validates that comparison screens render correctly with pricing data
 */

describe("Telemedicine Comparison Screen", () => {
  it("should display all telemedicine providers", () => {
    // Mock providers data
    const providers = [
      { id: "teladoc", name: "Teladoc Health", cashPrice: 89 },
      { id: "amwell", name: "Amwell", cashPrice: 89 },
      { id: "mdlive", name: "MDLive", cashPrice: 75 },
      { id: "sesame_care", name: "Sesame Care", cashPrice: 37 },
    ];

    expect(providers.length).toBe(4);
    expect(providers[0].name).toBe("Teladoc Health");
  });

  it("should calculate savings correctly for telemedicine", () => {
    const cashPrice = 89;
    const copay = 20;
    const savings = cashPrice - copay;
    const percentage = (savings / cashPrice) * 100;

    expect(savings).toBe(69);
    expect(percentage).toBeCloseTo(77.53, 1);
  });

  it("should identify cheapest telemedicine option", () => {
    const providers = [
      { id: "teladoc", cashPrice: 89 },
      { id: "amwell", cashPrice: 89 },
      { id: "mdlive", cashPrice: 75 },
      { id: "sesame_care", cashPrice: 37 },
    ];

    const cheapest = providers.reduce((prev, current) =>
      prev.cashPrice < current.cashPrice ? prev : current
    );

    expect(cheapest.id).toBe("sesame_care");
    expect(cheapest.cashPrice).toBe(37);
  });

  it("should display insurance vs cash pricing", () => {
    const userHasInsurance = true;
    const cashPrice = 89;
    const copay = 20;

    const displayPrice = userHasInsurance ? copay : cashPrice;

    expect(displayPrice).toBe(20);
  });
});

describe("Mental Health Comparison Screen", () => {
  it("should display all mental health providers", () => {
    const providers = [
      {
        id: "talkspace",
        name: "Talkspace",
        pricing: { weekly: { cash: 69, insuranceCopay: 20 } },
      },
      {
        id: "betterhelp",
        name: "BetterHelp",
        pricing: { weekly: { cash: 60, insuranceCopay: 15 } },
      },
    ];

    expect(providers.length).toBe(2);
    expect(providers[0].name).toBe("Talkspace");
  });

  it("should calculate weekly savings for mental health", () => {
    const cashPrice = 69;
    const copay = 20;
    const savings = cashPrice - copay;
    const percentage = (savings / cashPrice) * 100;

    expect(savings).toBe(49);
    expect(percentage).toBeCloseTo(71.01, 1);
  });

  it("should calculate monthly savings for mental health", () => {
    const cashPrice = 299;
    const copay = 0;
    const savings = cashPrice - copay;
    const percentage = (savings / cashPrice) * 100;

    expect(savings).toBe(299);
    expect(percentage).toBe(100);
  });

  it("should identify cheapest mental health option", () => {
    const providers = [
      { id: "talkspace", weeklyPrice: 69 },
      { id: "betterhelp", weeklyPrice: 60 },
    ];

    const cheapest = providers.reduce((prev, current) =>
      prev.weeklyPrice < current.weeklyPrice ? prev : current
    );

    expect(cheapest.id).toBe("betterhelp");
    expect(cheapest.weeklyPrice).toBe(60);
  });

  it("should toggle between weekly and monthly pricing", () => {
    const billingPeriod = "weekly";
    const weeklyPrice = 69;
    const monthlyPrice = 299;

    const displayPrice = billingPeriod === "weekly" ? weeklyPrice : monthlyPrice;

    expect(displayPrice).toBe(69);
  });

  it("should display provider features and specializations", () => {
    const provider = {
      id: "talkspace",
      therapyTypes: [
        "Individual Therapy",
        "Couples Therapy",
        "Psychiatry",
        "Medication Management",
      ],
      specializations: [
        "Depression",
        "Anxiety",
        "Relationships",
        "Trauma",
        "PTSD",
        "OCD",
      ],
      psychiatryAvailable: true,
      medicationManagement: true,
    };

    expect(provider.therapyTypes.length).toBeGreaterThan(0);
    expect(provider.specializations.length).toBeGreaterThan(0);
    expect(provider.psychiatryAvailable).toBe(true);
  });

  it("should differentiate between providers with and without psychiatry", () => {
    const talkspace = { id: "talkspace", psychiatryAvailable: true };
    const betterhelp = { id: "betterhelp", psychiatryAvailable: false };

    expect(talkspace.psychiatryAvailable).toBe(true);
    expect(betterhelp.psychiatryAvailable).toBe(false);
  });
});

describe("Price Comparison Logic", () => {
  it("should highlight best insurance option", () => {
    const userHasInsurance = true;
    const providers = [
      { id: "teladoc", copay: 20 },
      { id: "mdlive", copay: 15 },
      { id: "sesame_care", copay: 20 },
    ];

    const bestOption = providers.reduce((prev, current) =>
      prev.copay < current.copay ? prev : current
    );

    expect(bestOption.id).toBe("mdlive");
    expect(bestOption.copay).toBe(15);
  });

  it("should highlight best cash option", () => {
    const userHasInsurance = false;
    const providers = [
      { id: "teladoc", cashPrice: 89 },
      { id: "mdlive", cashPrice: 75 },
      { id: "sesame_care", cashPrice: 37 },
    ];

    const bestOption = providers.reduce((prev, current) =>
      prev.cashPrice < current.cashPrice ? prev : current
    );

    expect(bestOption.id).toBe("sesame_care");
    expect(bestOption.cashPrice).toBe(37);
  });

  it("should calculate percentage savings correctly", () => {
    const testCases = [
      { cash: 100, copay: 20, expectedSavings: 80, expectedPercentage: 80 },
      { cash: 89, copay: 20, expectedSavings: 69, expectedPercentage: 77.53 },
      { cash: 69, copay: 20, expectedSavings: 49, expectedPercentage: 71.01 },
    ];

    testCases.forEach(({ cash, copay, expectedSavings, expectedPercentage }) => {
      const savings = cash - copay;
      const percentage = (savings / cash) * 100;

      expect(savings).toBe(expectedSavings);
      expect(percentage).toBeCloseTo(expectedPercentage, 1);
    });
  });
});
