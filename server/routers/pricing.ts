import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import {
  comparePricing,
  calculateInsuranceResponsibility,
  formatPriceForDisplay,
  getPricingExplanation,
  calculateFacilityFeeImpact,
  findLowestCostProvider,
} from "../services/pricing-comparison";

export const pricingRouter = router({
  compareProcedurePricing: publicProcedure
    .input(
      z.object({
        procedureCode: z.string(),
        procedureName: z.string(),
        cashPrice: z.number(),
        insurancePrice: z.number(),
        deductible: z.number(),
        copay: z.number().optional(),
        coinsurance: z.number().optional(),
        yearToDateSpent: z.number(),
      })
    )
    .query(async ({ input }) => {
      try {
        const plan = {
          deductible: input.deductible,
          outOfPocketMax: input.deductible * 2, // Estimate OOP max
          copay: input.copay,
          coinsurance: input.coinsurance,
          yearToDateSpent: input.yearToDateSpent,
        };

        const pricing = comparePricing(input.cashPrice, input.insurancePrice, plan);
        const explanation = getPricingExplanation(pricing);

        return {
          success: true,
          procedureCode: input.procedureCode,
          procedureName: input.procedureName,
          pricing,
          explanation,
        };
      } catch (error) {
        console.error("Error comparing pricing:", error);
        return {
          success: false,
          error: "Failed to compare pricing",
        };
      }
    }),

  calculateFacilityFeeImpact: publicProcedure
    .input(
      z.object({
        basePrice: z.number(),
        facilityFeePercent: z.number(),
      })
    )
    .query(async ({ input }) => {
      try {
        const impact = calculateFacilityFeeImpact(input.basePrice, input.facilityFeePercent);
        return {
          success: true,
          ...impact,
        };
      } catch (error) {
        console.error("Error calculating facility fee:", error);
        return {
          success: false,
          error: "Failed to calculate facility fee",
        };
      }
    }),

  findLowestCostProvider: publicProcedure
    .input(
      z.object({
        providers: z.array(
          z.object({
            name: z.string(),
            npi: z.string(),
            cashPrice: z.number(),
            facilityFeePercent: z.number(),
            inNetwork: z.boolean(),
          })
        ),
        deductible: z.number(),
        copay: z.number().optional(),
        coinsurance: z.number().optional(),
        yearToDateSpent: z.number(),
      })
    )
    .query(async ({ input }) => {
      try {
        const plan = {
          deductible: input.deductible,
          outOfPocketMax: input.deductible * 2,
          copay: input.copay,
          coinsurance: input.coinsurance,
          yearToDateSpent: input.yearToDateSpent,
        };

        const result = findLowestCostProvider(input.providers, plan);

        return {
          success: true,
          lowestCostProvider: result.provider,
          totalCost: result.totalCost,
          savings: result.savings,
          formattedCost: formatPriceForDisplay(result.totalCost),
          formattedSavings: formatPriceForDisplay(result.savings),
        };
      } catch (error) {
        console.error("Error finding lowest cost provider:", error);
        return {
          success: false,
          error: "Failed to find lowest cost provider",
        };
      }
    }),

  getInsuranceResponsibility: publicProcedure
    .input(
      z.object({
        insurancePrice: z.number(),
        deductible: z.number(),
        copay: z.number().optional(),
        coinsurance: z.number().optional(),
        yearToDateSpent: z.number(),
      })
    )
    .query(async ({ input }) => {
      try {
        const plan = {
          deductible: input.deductible,
          outOfPocketMax: input.deductible * 2,
          copay: input.copay,
          coinsurance: input.coinsurance,
          yearToDateSpent: input.yearToDateSpent,
        };

        const responsibility = calculateInsuranceResponsibility(input.insurancePrice, plan);

        return {
          success: true,
          ...responsibility,
          formatted: {
            copay: formatPriceForDisplay(responsibility.copay),
            coinsurance: formatPriceForDisplay(responsibility.coinsurance),
            deductibleRemaining: formatPriceForDisplay(responsibility.deductibleRemaining),
            totalResponsibility: formatPriceForDisplay(responsibility.totalResponsibility),
          },
        };
      } catch (error) {
        console.error("Error calculating insurance responsibility:", error);
        return {
          success: false,
          error: "Failed to calculate insurance responsibility",
        };
      }
    }),
});
