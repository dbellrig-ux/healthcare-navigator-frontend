import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import {
  searchProviders,
  autocompleteProviders,
  checkProviderCoverage,
} from "../services/cms-provider-network";

export const cmsProviderNetworkRouter = router({
  /**
   * Search for providers (doctors, hospitals, clinics) near a zip code
   */
  search: publicProcedure
    .input(
      z.object({
        query: z.string().min(1),
        zipcode: z.string().min(5).max(5),
        type: z.enum(["Individual", "Facility", "Individual,Facility"]).default("Individual,Facility"),
        specialty: z.string().optional(),
        year: z.number().optional().default(2025),
      })
    )
    .query(async ({ input }) => {
      try {
        const results = await searchProviders(
          input.query,
          input.zipcode,
          input.type,
          input.specialty,
          input.year
        );
        return {
          success: true,
          total: results.total,
          providers: results.providers,
        };
      } catch (error) {
        console.error("Error searching providers:", error);
        return {
          success: false,
          total: 0,
          providers: [],
          error: "Failed to search providers",
        };
      }
    }),

  /**
   * Autocomplete provider names near a zip code
   */
  autocomplete: publicProcedure
    .input(
      z.object({
        query: z.string().min(3),
        zipcode: z.string().min(5).max(5),
        type: z
          .enum(["Individual", "Facility", "Group", "Individual,Facility,Group"])
          .default("Individual,Facility,Group"),
      })
    )
    .query(async ({ input }) => {
      try {
        const providers = await autocompleteProviders(
          input.query,
          input.zipcode,
          input.type
        );
        return {
          success: true,
          providers,
        };
      } catch (error) {
        console.error("Error autocompleting providers:", error);
        return {
          success: false,
          providers: [],
          error: "Failed to autocomplete providers",
        };
      }
    }),

  /**
   * Check if specific providers are in-network for given insurance plans
   */
  checkCoverage: publicProcedure
    .input(
      z.object({
        providerNpis: z.array(z.string()).min(1),
        planIds: z.array(z.string()).min(1),
        year: z.number().optional().default(2025),
      })
    )
    .query(async ({ input }) => {
      try {
        const coverage = await checkProviderCoverage(
          input.providerNpis,
          input.planIds,
          input.year
        );
        return {
          success: true,
          coverage,
        };
      } catch (error) {
        console.error("Error checking provider coverage:", error);
        return {
          success: false,
          coverage: [],
          error: "Failed to check provider coverage",
        };
      }
    }),
});
