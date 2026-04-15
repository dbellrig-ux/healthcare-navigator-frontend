import { z } from "zod";
import { router, publicProcedure } from "../_core/trpc";
import { searchOTPProviders } from "../services/opioid-treatment";

export const opioidTreatmentRouter = router({
  searchProviders: publicProcedure
    .input(
      z.object({
        state: z.string().optional(),
        city: z.string().optional(),
        zip: z.string().optional(),
        size: z.number().optional().default(20),
      })
    )
    .query(async ({ input }) => {
      try {
        const providers = await searchOTPProviders(input);
        return { providers, total: providers.length };
      } catch (error: any) {
        return { providers: [], total: 0, error: error.message };
      }
    }),
});
