import { router, publicProcedure } from "@/server/_core/trpc";
import { z } from "zod";

/**
 * Unified Procedure Pricing Router
 * 
 * For insured users: Shows copay + Teladoc (if eligible, 0 copay) + cash alternatives
 * For uninsured users: Shows cash prices only
 */

export const procedurePricingRouter = router({
  /**
   * Get comprehensive pricing for a procedure
   * Returns: copay + Teladoc (if eligible) + cash alternatives
   */
  getComparisonPrices: publicProcedure
    .input(
      z.object({
        procedureName: z.string(),
        userCopay: z.number().optional(),
        isInsured: z.boolean().default(false),
      })
    )
    .query(async ({ input }: any) => {
      const prices: any[] = [];

      // Check if procedure is Teladoc-eligible
      const teladocEligible = [
        "mental health",
        "therapy",
        "psychiatry",
        "primary care",
        "follow-up",
        "consultation",
        "counseling",
      ].some(keyword => input.procedureName.toLowerCase().includes(keyword));

      // Add Teladoc option if eligible and user is insured
      if (teladocEligible && input.isInsured) {
        prices.push({
          source: "teladoc",
          label: "Teladoc (0 Copay)",
          price: 0,
          copay: 0,
          savings: input.userCopay || 0,
          message: "Unlimited primary care, specialty care, and mental health visits",
          icon: "phone.fill",
        });
      }

      // Add copay if user is insured
      if (input.isInsured && input.userCopay) {
        prices.push({
          source: "insurance_copay",
          label: "Insurance Copay",
          price: input.userCopay,
          copay: input.userCopay,
          savings: 0,
          message: `Your copay for ${input.procedureName}`,
          icon: "creditcard.fill",
        });
      }

      // Check if procedure is imaging
      if (
        input.procedureName.toLowerCase().includes("imaging") ||
        input.procedureName.toLowerCase().includes("mri") ||
        input.procedureName.toLowerCase().includes("ct") ||
        input.procedureName.toLowerCase().includes("xray")
      ) {
        prices.push({
          source: "green_imaging",
          label: "Green Imaging",
          price: 150, // placeholder
          savings: input.userCopay ? input.userCopay - 150 : 0,
          message: "Negotiated cash rate for imaging",
          icon: "photo.fill",
        });
      }

      // Check if procedure is surgical
      if (
        input.procedureName.toLowerCase().includes("surgery") ||
        input.procedureName.toLowerCase().includes("surgical")
      ) {
        prices.push({
          source: "oklahoma_surgical",
          label: "Oklahoma Surgical Center",
          price: 2500, // placeholder
          savings: input.userCopay ? input.userCopay - 2500 : 0,
          message: "Negotiated cash rate for surgery",
          icon: "scalpel.fill",
        });
      }

      // Check if procedure is primary care
      if (
        input.procedureName.toLowerCase().includes("primary care") ||
        input.procedureName.toLowerCase().includes("checkup") ||
        input.procedureName.toLowerCase().includes("physical")
      ) {
        prices.push({
          source: "dpc",
          label: "Direct Primary Care",
          price: 50, // typical monthly DPC fee
          savings: input.userCopay ? input.userCopay - 50 : 0,
          message: "Monthly membership includes unlimited visits",
          icon: "heart.fill",
        });
      }

      // Find best price
      const bestPrice = prices.length > 0
        ? prices.reduce((best, current) =>
            current.price < best.price ? current : best
          )
        : null;

      return {
        procedure: input.procedureName,
        bestPrice,
        allPrices: prices.sort((a, b) => a.price - b.price),
        teladocEligible,
        userMessage: bestPrice
          ? `Best price for ${input.procedureName}: $${bestPrice.price} via ${bestPrice.label}`
          : `No pricing options found for ${input.procedureName}`,
      };
    }),

  /**
   * Check if Teladoc is available for a procedure
   */
  isTeladocEligible: publicProcedure
    .input(z.object({ procedureName: z.string() }))
    .query(async ({ input }: any) => {
      const teladocEligible = [
        "mental health",
        "therapy",
        "psychiatry",
        "primary care",
        "follow-up",
        "consultation",
        "counseling",
      ].some(keyword => input.procedureName.toLowerCase().includes(keyword));

      return {
        procedure: input.procedureName,
        teladocEligible,
        message: teladocEligible
          ? "This service is available on Teladoc with 0 copay"
          : "This service is not available on Teladoc",
      };
    }),
});
