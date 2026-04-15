import { publicProcedure, router } from "../_core/trpc";
import { z } from "zod";
import {
  searchFDADrugs,
  getDrugByGenericName,
  getDrugByBrandName,
  getDrugStrengths,
  getDrugForms,
} from "../services/fda-drug-service";

export const fdaDrugsRouter = router({
  /**
   * Search for drugs by name (generic, brand, or ingredient)
   */
  search: publicProcedure
    .input(
      z.object({
        query: z.string().min(2, "Search query must be at least 2 characters"),
        limit: z.number().min(1).max(100).default(20),
      })
    )
    .query(async ({ input }) => {
      try {
        const result = await searchFDADrugs(input.query, input.limit);
        return {
          success: true,
          data: result,
          error: null,
        };
      } catch (error) {
        return {
          success: false,
          data: null,
          error:
            error instanceof Error
              ? error.message
              : "Failed to search drugs",
        };
      }
    }),

  /**
   * Get drug details by generic name
   */
  getByGenericName: publicProcedure
    .input(z.object({ genericName: z.string().min(1) }))
    .query(async ({ input }) => {
      try {
        const drug = await getDrugByGenericName(input.genericName);
        return {
          success: !!drug,
          data: drug,
          error: drug ? null : "Drug not found",
        };
      } catch (error) {
        return {
          success: false,
          data: null,
          error:
            error instanceof Error ? error.message : "Failed to get drug",
        };
      }
    }),

  /**
   * Get drug details by brand name
   */
  getByBrandName: publicProcedure
    .input(z.object({ brandName: z.string().min(1) }))
    .query(async ({ input }) => {
      try {
        const drug = await getDrugByBrandName(input.brandName);
        return {
          success: !!drug,
          data: drug,
          error: drug ? null : "Drug not found",
        };
      } catch (error) {
        return {
          success: false,
          data: null,
          error:
            error instanceof Error ? error.message : "Failed to get drug",
        };
      }
    }),

  /**
   * Get all available strengths for a drug
   */
  getStrengths: publicProcedure
    .input(z.object({ genericName: z.string().min(1) }))
    .query(async ({ input }) => {
      try {
        const strengths = await getDrugStrengths(input.genericName);
        return {
          success: true,
          data: strengths,
          error: null,
        };
      } catch (error) {
        return {
          success: false,
          data: [],
          error:
            error instanceof Error
              ? error.message
              : "Failed to get strengths",
        };
      }
    }),

  /**
   * Get all available dosage forms for a drug
   */
  getForms: publicProcedure
    .input(z.object({ genericName: z.string().min(1) }))
    .query(async ({ input }) => {
      try {
        const forms = await getDrugForms(input.genericName);
        return {
          success: true,
          data: forms,
          error: null,
        };
      } catch (error) {
        return {
          success: false,
          data: [],
          error:
            error instanceof Error ? error.message : "Failed to get forms",
        };
      }
    }),
});
