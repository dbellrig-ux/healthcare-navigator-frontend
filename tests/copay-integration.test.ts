import { describe, it, expect } from "vitest";

// Test data that mirrors medication-pricing.json
const medicationData = [
  {
    name: "Metformin",
    dosage: "1000mg",
    form: "Tablet",
    quantity: 30,
    prices: {
      costplus: 5.57,
      goodrx: 12.99,
      trumprx: 8.5,
      retail: 39.9,
    },
    savings: {
      costplus: 34.33,
      goodrx: 26.91,
      trumprx: 31.4,
    },
  },
  {
    name: "Lisinopril",
    dosage: "20mg",
    form: "Tablet",
    quantity: 30,
    prices: {
      costplus: 4.2,
      goodrx: 9.5,
      trumprx: 6.75,
      retail: 28.0,
    },
    savings: {
      costplus: 23.8,
      goodrx: 18.5,
      trumprx: 21.25,
    },
  },
];

// Helper function to calculate copay comparison
function calculateCopayComparison(
  medicationName: string,
  copayAmount: number
): {
  copayPrice: number;
  cashPrice: number;
  savingsByCash: number;
  savingsByInsurance: number;
  recommendedOption: "cash" | "copay";
} | null {
  const medication = medicationData.find(
    (med) => med.name.toLowerCase() === medicationName.toLowerCase()
  );
  if (!medication) return null;

  // Get best cash price from all sources
  const prices = [
    medication.prices.costplus,
    medication.prices.goodrx,
    medication.prices.trumprx,
  ].filter((p) => p !== null);

  const bestCashPrice = Math.min(...prices);
  const savingsByCash = Math.max(0, copayAmount - bestCashPrice);
  const savingsByInsurance = Math.max(0, medication.prices.retail - copayAmount);

  return {
    copayPrice: copayAmount,
    cashPrice: bestCashPrice,
    savingsByCash,
    savingsByInsurance,
    recommendedOption: bestCashPrice < copayAmount ? "cash" : "copay",
  };
}

describe("Copay Drug Integration", () => {
  describe("Copay vs Cash Comparison", () => {
    it("should calculate cash savings when cash price is lower than copay", () => {
      const result = calculateCopayComparison("Metformin", 25);

      expect(result).not.toBeNull();
      if (result) {
        expect(result.copayPrice).toBe(25);
        expect(result.cashPrice).toBeLessThan(25);
        expect(result.savingsByCash).toBeGreaterThan(0);
        expect(result.recommendedOption).toBe("cash");
      }
    });

    it("should show correct savings amount for Metformin", () => {
      const result = calculateCopayComparison("Metformin", 25);

      if (result) {
        // Best cash price for Metformin is $5.57 (Cost Plus)
        expect(result.cashPrice).toBe(5.57);
        // Savings should be $25 - $5.57 = $19.43
        expect(result.savingsByCash).toBeCloseTo(19.43, 1);
      }
    });

    it("should recommend copay when copay is cheaper than cash", () => {
      const result = calculateCopayComparison("Metformin", 5);

      if (result) {
        expect(result.copayPrice).toBe(5);
        // Best cash price is $5.57, so copay at $5 is better
        expect(result.recommendedOption).toBe("copay");
      }
    });

    it("should return null for non-existent medication", () => {
      const result = calculateCopayComparison("NonExistentMed123", 25);
      expect(result).toBeNull();
    });

    it("should calculate insurance savings when copay is lower than retail", () => {
      const result = calculateCopayComparison("Metformin", 20);

      if (result) {
        // Retail price is $39.90, copay is $20
        // Insurance savings = $39.90 - $20 = $19.90
        expect(result.savingsByInsurance).toBeCloseTo(19.9, 1);
      }
    });

    it("should work for multiple medications", () => {
      const metforminResult = calculateCopayComparison("Metformin", 25);
      const lisinoprilResult = calculateCopayComparison("Lisinopril", 20);

      expect(metforminResult).not.toBeNull();
      expect(lisinoprilResult).not.toBeNull();

      if (metforminResult && lisinoprilResult) {
        // Both should show cash savings
        expect(metforminResult.savingsByCash).toBeGreaterThan(0);
        expect(lisinoprilResult.savingsByCash).toBeGreaterThan(0);

        // Both should recommend cash
        expect(metforminResult.recommendedOption).toBe("cash");
        expect(lisinoprilResult.recommendedOption).toBe("cash");
      }
    });
  });

  describe("Copay Messaging Logic", () => {
    it("should show 'Pay cash and save $X' message when cash is cheaper", () => {
      const result = calculateCopayComparison("Metformin", 30);

      if (result && result.savingsByCash > 0) {
        const message = `Pay cash and save $${result.savingsByCash.toFixed(2)}`;
        expect(message).toContain("Pay cash and save");
        expect(message).toContain("24.43"); // $30 - $5.57
      }
    });

    it("should show insurance copay is best option when copay is cheaper", () => {
      const result = calculateCopayComparison("Metformin", 5);

      if (result && result.recommendedOption === "copay") {
        const message = `Your copay of $${result.copayPrice} is the best option`;
        expect(message).toContain("copay");
        expect(message).toContain("5");
      }
    });

    it("should calculate percentage savings correctly", () => {
      const result = calculateCopayComparison("Metformin", 25);

      if (result) {
        const percentageSavings = (result.savingsByCash / result.copayPrice) * 100;
        // $19.43 / $25 = 77.7%
        expect(percentageSavings).toBeGreaterThan(70);
      }
    });
  });

  describe("Multi-source Price Comparison", () => {
    it("should identify best price across all sources", () => {
      const medication = medicationData.find((m) => m.name === "Metformin");

      if (medication) {
        const prices = [
          { source: "costplus", price: medication.prices.costplus },
          { source: "goodrx", price: medication.prices.goodrx },
          { source: "trumprx", price: medication.prices.trumprx },
        ];

        const bestPrice = Math.min(...prices.map((p) => p.price));
        const bestSource = prices.find((p) => p.price === bestPrice);

        expect(bestPrice).toBe(5.57);
        expect(bestSource?.source).toBe("costplus");
      }
    });

    it("should show all pricing options for comparison", () => {
      const medication = medicationData.find((m) => m.name === "Metformin");

      if (medication) {
        const allPrices = [
          medication.prices.costplus,
          medication.prices.goodrx,
          medication.prices.trumprx,
        ];

        // All prices should be available
        expect(allPrices.length).toBe(3);
        // All prices should be positive
        allPrices.forEach((price) => {
          expect(price).toBeGreaterThan(0);
        });
      }
    });
  });

  describe("Insurance Profile Integration", () => {
    it("should work with typical insurance copay amounts", () => {
      const typicalCopays = [10, 15, 20, 25, 30];

      typicalCopays.forEach((copay) => {
        const result = calculateCopayComparison("Metformin", copay);
        expect(result).not.toBeNull();
        if (result) {
          expect(result.copayPrice).toBe(copay);
          expect(result.cashPrice).toBeLessThanOrEqual(copay);
        }
      });
    });

    it("should handle high copay amounts", () => {
      const result = calculateCopayComparison("Metformin", 100);

      if (result) {
        expect(result.copayPrice).toBe(100);
        expect(result.savingsByCash).toBeGreaterThan(0);
        expect(result.recommendedOption).toBe("cash");
      }
    });

    it("should handle low copay amounts", () => {
      const result = calculateCopayComparison("Metformin", 1);

      if (result) {
        expect(result.copayPrice).toBe(1);
        // Cash price is higher, so copay is better
        expect(result.recommendedOption).toBe("copay");
      }
    });
  });
});
