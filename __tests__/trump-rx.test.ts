import { describe, it, expect } from "vitest";
import {
  getTrumpRxPrice,
  getAllTrumpRxMedications,
  calculateTrumpRxSavings,
} from "../server/services/trump-rx-pricing";

describe("Trump Rx Pricing Service", () => {
  it("should find Trump Rx price by brand name", async () => {
    const result = await getTrumpRxPrice("Wegovy");
    expect(result).toBeDefined();
    expect(result?.name).toContain("Wegovy");
    expect(result?.trumpPrice).toBeLessThan(result?.originalPrice || Infinity);
  });

  it("should find Trump Rx price by generic name", async () => {
    const result = await getTrumpRxPrice("semaglutide");
    expect(result).toBeDefined();
    expect(result?.genericName).toBe("semaglutide");
  });

  it("should return null for non-existent medication", async () => {
    const result = await getTrumpRxPrice("nonexistentdrug123");
    expect(result).toBeNull();
  });

  it("should return all 43 Trump Rx medications", async () => {
    const medications = await getAllTrumpRxMedications();
    expect(medications.length).toBe(43);
    expect(medications[0]).toHaveProperty("name");
    expect(medications[0]).toHaveProperty("trumpPrice");
  });

  it("should calculate savings correctly", () => {
    const savings = calculateTrumpRxSavings(100, 500);
    expect(savings).toBe(400);
  });

  it("should not return negative savings", () => {
    const savings = calculateTrumpRxSavings(600, 500);
    expect(savings).toBe(0);
  });

  it("should have discount percentages for most medications", async () => {
    const medications = await getAllTrumpRxMedications();
    const withDiscount = medications.filter((m) => m.discount !== null);
    expect(withDiscount.length).toBeGreaterThan(35);
  });

  it("should have Insulin Lispro with null discount", async () => {
    const result = await getTrumpRxPrice("Insulin Lispro");
    expect(result?.discount).toBeNull();
    expect(result?.originalPrice).toBeNull();
  });
});
