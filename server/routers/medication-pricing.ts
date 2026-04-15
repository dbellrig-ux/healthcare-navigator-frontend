import { router, publicProcedure } from "@/server/_core/trpc";
import { z } from "zod";
import {
  getMedicationPricing,
  getAllMedicationPricing,
  comparePrices,
  getBestPrice,
} from "@/server/services/medication-pricing";

/**
 * Unified Medication Pricing Router
 * 
 * Combines copay, GoodRx, Cost Plus, and TrumpRx pricing into a single response
 * for insured and uninsured users
 */

export const medicationPricingRouter = router({
  /**
   * Get comprehensive pricing for a medication
   * Returns: copay (if insured) + GoodRx + Cost Plus + TrumpRx
   */
  getComparisonPrices: publicProcedure
    .input(
      z.object({
        medicationName: z.string(),
        userCopay: z.number().optional(),
        isInsured: z.boolean().default(false),
      })
    )
    .query(async ({ input }) => {
      const prices: any[] = [];

      // Add copay if user is insured
      if (input.isInsured && input.userCopay) {
        prices.push({
          source: "insurance_copay",
          label: "Insurance Copay",
          price: input.userCopay,
          savings: 0,
          message: `Your copay for ${input.medicationName}`,
        });
      }

      // Get real pricing from all sources
      const medication = await getMedicationPricing(input.medicationName);

      if (medication) {
        // Add Cost Plus pricing if available
        if (medication.prices.costplus !== null) {
          prices.push({
            source: "costplus",
            label: "Cost Plus Drugs",
            price: medication.prices.costplus,
            savings: medication.savings.costplus || 0,
            message: "Mark Cuban's Cost Plus Drugs",
          });
        }

        // Add GoodRx pricing if available
        if (medication.prices.goodrx !== null) {
          prices.push({
            source: "goodrx",
            label: "GoodRx",
            price: medication.prices.goodrx,
            savings: medication.savings.goodrx || 0,
            message: "Available at major pharmacies",
          });
        }

        // Add TrumpRx pricing if available
        if (medication.prices.trumprx !== null) {
          prices.push({
            source: "trumprx",
            label: "TrumpRx",
            price: medication.prices.trumprx,
            savings: medication.savings.trumprx || 0,
            message: "Most-Favored-Nation pricing",
          });
        }
      }

      // Find best price
      const bestPrice = prices.length > 0 
        ? prices.reduce((best, current) => current.price < best.price ? current : best)
        : null;

      return {
        medication: input.medicationName,
        bestPrice,
        allPrices: prices.sort((a, b) => a.price - b.price),
        userMessage: bestPrice
          ? input.isInsured
            ? `Best price for ${input.medicationName}: $${bestPrice.price} (Save $${input.userCopay! - bestPrice.price} vs your copay)`
            : `Best price for ${input.medicationName}: $${bestPrice.price}`
          : `Pricing not available for ${input.medicationName}`,
      };
    }),

  /**
   * Check if cash price is cheaper than copay
   * Used for refill reminders and notifications
   */
  isCashCheaperThanCopay: publicProcedure
    .input(
      z.object({
        medicationName: z.string(),
        userCopay: z.number(),
      })
    )
    .query(async ({ input }) => {
      const bestPrice = await getBestPrice(input.medicationName);

      if (!bestPrice) {
        return {
          medication: input.medicationName,
          copay: input.userCopay,
          cheapestCashPrice: null,
          isCheaper: false,
          savings: 0,
          message: `Pricing not available for ${input.medicationName}`,
        };
      }

      const isCheaper = bestPrice.price < input.userCopay;
      const savings = input.userCopay - bestPrice.price;

      return {
        medication: input.medicationName,
        copay: input.userCopay,
        cheapestCashPrice: bestPrice.price,
        cheapestSource: bestPrice.sourceName,
        isCheaper,
        savings: isCheaper ? savings : 0,
        message: isCheaper
          ? `Save $${savings.toFixed(2)} by paying cash at ${bestPrice.sourceName} for ${input.medicationName}`
          : `Your copay is the best option for ${input.medicationName}`,
      };
    }),

  /**
   * Get pricing for a specific medication from all sources
   */
  getMedication: publicProcedure
    .input(z.object({ medicationName: z.string() }))
    .query(async ({ input }) => {
      return await getMedicationPricing(input.medicationName);
    }),

  /**
   * Get all available medications with pricing
   */
  getAllMedications: publicProcedure.query(async () => {
    return await getAllMedicationPricing();
  }),

  /**
   * Compare prices across all sources for a medication
   */
  comparePrices: publicProcedure
    .input(z.object({ medicationName: z.string() }))
    .query(async ({ input }) => {
      return await comparePrices(input.medicationName);
    }),

  /**
   * Get the best price for a medication
   */
  getBestPrice: publicProcedure
    .input(z.object({ medicationName: z.string() }))
    .query(async ({ input }) => {
      return await getBestPrice(input.medicationName);
    }),
});
