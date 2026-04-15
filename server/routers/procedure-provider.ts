import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import { searchProcedureProviders } from "../services/procedure-provider-search";

export const procedureProviderRouter = router({
  /**
   * Search for in-network providers that perform a given procedure near a zip code.
   * Returns providers with estimated copay/cost alongside cash pricing data.
   */
  searchByProcedure: publicProcedure
    .input(
      z.object({
        procedure: z.string().min(1),
        zipcode: z.string().min(5).max(5),
      })
    )
    .query(async ({ input }) => {
      try {
        const result = await searchProcedureProviders(input.procedure, input.zipcode);
        return {
          success: true,
          ...result,
        };
      } catch (error) {
        console.error("Error searching procedure providers:", error);
        return {
          success: false,
          procedure: input.procedure,
          zipcode: input.zipcode,
          inNetworkProviders: [],
          copayEstimate: { low: 0, high: 0 },
          coinsurancePercent: 0,
          copayNotes: "",
          totalInNetworkFound: 0,
          error: "Failed to search in-network providers",
        };
      }
    }),
});
