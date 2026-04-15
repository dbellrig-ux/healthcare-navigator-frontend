import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import { searchDrugs, checkDrugCoverage, getPlanDetails } from "../services/cms-drug-coverage";

export const cmsDrugCoverageRouter = router({
  /**
   * Search for drugs by name using CMS autocomplete
   */
  searchDrugs: publicProcedure
    .input(
      z.object({
        query: z.string().min(1),
      })
    )
    .query(async ({ input }) => {
      try {
        const results = await searchDrugs(input.query);
        return {
          success: true,
          drugs: results,
        };
      } catch (error) {
        console.error("Error searching drugs:", error);
        return {
          success: false,
          drugs: [],
          error: "Failed to search drugs",
        };
      }
    }),

  /**
   * Check drug coverage under specific insurance plans
   * Returns copay, tier, and coverage status for each plan
   */
  checkCoverage: publicProcedure
    .input(
      z.object({
        drugRxcui: z.string(),
        planIds: z.array(z.string()),
        year: z.number().optional().default(2025),
      })
    )
    .query(async ({ input }) => {
      try {
        const coverage = await checkDrugCoverage(input.drugRxcui, input.planIds, input.year);
        return {
          success: true,
          coverage,
        };
      } catch (error) {
        console.error("Error checking drug coverage:", error);
        return {
          success: false,
          coverage: {},
          error: "Failed to check drug coverage",
        };
      }
    }),

  /**
   * Get plan details including formulary information
   */
  getPlanDetails: publicProcedure
    .input(
      z.object({
        planId: z.string(),
        year: z.number().optional().default(2025),
      })
    )
    .query(async ({ input }) => {
      try {
        const plan = await getPlanDetails(input.planId, input.year);
        return {
          success: true,
          plan,
        };
      } catch (error) {
        console.error("Error getting plan details:", error);
        return {
          success: false,
          plan: null,
          error: "Failed to get plan details",
        };
      }
    }),
});
