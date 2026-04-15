import { describe, it, expect } from "vitest";
import {
  calculateInsuranceResponsibility,
  comparePricing,
  calculateFacilityFeeImpact,
  findLowestCostProvider,
} from "./server/services/pricing-comparison";

describe("Pricing Comparison Service", () => {
  const mockPlan = {
    deductible: 250000, // $2,500
    outOfPocketMax: 500000, // $5,000
    copay: 5000, // $50
    coinsurance: 20,
    yearToDateSpent: 85000, // $850
  };

  describe("calculateInsuranceResponsibility", () => {
    it("should calculate responsibility when deductible is not met", () => {
      const result = calculateInsuranceResponsibility(100000, mockPlan); // $1,000 procedure
      
      // Deductible remaining: $2,500 - $850 = $1,650
      // Procedure cost: $1,000
      // Patient pays: $1,000 toward deductible
      expect(result.deductibleRemaining).toBe(100000);
      expect(result.totalResponsibility).toBe(100000);
    });

    it("should calculate responsibility when deductible is met", () => {
      const planWithMetDeductible = {
        ...mockPlan,
        yearToDateSpent: 250000, // Deductible already met
      };
      
      const result = calculateInsuranceResponsibility(100000, planWithMetDeductible);
      
      // Copay applies: $50
      expect(result.copay).toBe(5000);
      expect(result.deductibleRemaining).toBe(0);
      expect(result.totalResponsibility).toBe(5000);
    });

    it("should calculate coinsurance when copay is not defined", () => {
      const planWithCoinsurance = {
        ...mockPlan,
        copay: undefined,
        yearToDateSpent: 250000,
      };
      
      const result = calculateInsuranceResponsibility(100000, planWithCoinsurance);
      
      // 20% coinsurance on $1,000 = $200
      expect(result.coinsurance).toBe(20000);
      expect(result.totalResponsibility).toBe(20000);
    });
  });

  describe("comparePricing", () => {
    it("should recommend cash pricing when it's cheaper", () => {
      const result = comparePricing(50000, 100000, mockPlan); // Cash: $500, Insurance: $1,000
      
      expect(result.recommendation).toBe("cash");
      expect(result.savings).toBeGreaterThan(0);
      expect(result.savingsPercent).toBeGreaterThan(0);
    });

    it("should recommend insurance when it's cheaper", () => {
      const result = comparePricing(100000, 50000, mockPlan); // Cash: $1,000, Insurance: $500
      
      expect(result.recommendation).toBe("insurance");
    });

    it("should calculate savings percentage correctly", () => {
      const result = comparePricing(50000, 100000, mockPlan);
      
      // Insurance responsibility: $100,000 (deductible not met)
      // Cash price: $50,000
      // Savings: $50,000
      // Savings %: (50000 / 100000) * 100 = 50%
      expect(result.savingsPercent).toBeCloseTo(50, 0);
    });
  });

  describe("calculateFacilityFeeImpact", () => {
    it("should calculate facility fee correctly", () => {
      const result = calculateFacilityFeeImpact(100000, 15); // $1,000 base, 15% facility fee
      
      expect(result.facilityFee).toBe(15000); // $150
      expect(result.totalPrice).toBe(115000); // $1,150
      expect(result.impactPercent).toBe(15);
    });

    it("should handle zero facility fee", () => {
      const result = calculateFacilityFeeImpact(100000, 0);
      
      expect(result.facilityFee).toBe(0);
      expect(result.totalPrice).toBe(100000);
    });
  });

  describe("findLowestCostProvider", () => {
    it("should find the provider with lowest total cost", () => {
      const providers = [
        { name: "Provider A", npi: "1234567890", cashPrice: 100000, facilityFeePercent: 10, inNetwork: true },
        { name: "Provider B", npi: "0987654321", cashPrice: 80000, facilityFeePercent: 15, inNetwork: true },
        { name: "Provider C", npi: "1111111111", cashPrice: 90000, facilityFeePercent: 5, inNetwork: false },
      ];

      const result = findLowestCostProvider(providers, mockPlan);

      // Provider A: $100,000 + 10% = $110,000
      // Provider B: $80,000 + 15% = $92,000 (lowest)
      // Provider C: $90,000 + 5% = $94,500
      expect(result.provider.name).toBe("Provider B");
      expect(result.totalCost).toBe(92000);
    });

    it("should calculate savings compared to average", () => {
      const providers = [
        { name: "Provider A", npi: "1234567890", cashPrice: 100000, facilityFeePercent: 10, inNetwork: true },
        { name: "Provider B", npi: "0987654321", cashPrice: 80000, facilityFeePercent: 15, inNetwork: true },
      ];

      const result = findLowestCostProvider(providers, mockPlan);

      // Average: (110000 + 92000) / 2 = 101000
      // Savings: 101000 - 92000 = 9000
      expect(result.savings).toBeGreaterThan(0);
    });
  });

  describe("Cash vs Insurance Pricing Examples", () => {
    it("Example 1: MRI scan", () => {
      const mriPlan = {
        deductible: 250000, // $2,500
        outOfPocketMax: 500000,
        copay: undefined,
        coinsurance: 20,
        yearToDateSpent: 0,
      };

      const result = comparePricing(80000, 150000, mriPlan); // Cash: $800, Insurance: $1,500

      expect(result.recommendation).toBe("cash");
      expect(result.savings).toBeGreaterThan(0);
    });

    it("Example 2: Virtual visit", () => {
      const virtualPlan = {
        deductible: 250000,
        outOfPocketMax: 500000,
        copay: 3000, // $30 copay
        coinsurance: 20,
        yearToDateSpent: 250000, // Deductible met
      };

      const result = comparePricing(4000, 6000, virtualPlan); // Cash: $40, Insurance: $60 copay

      // With copay of $30, insurance is cheaper than cash at $40
      expect(result.recommendation).toBe("insurance");
      expect(result.estimatedPatientResponsibility).toBe(3000); // Copay
    });
  });
});
