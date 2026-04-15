import { router, publicProcedure } from "@/server/_core/trpc";
import { z } from "zod";
import {
  getTrumpRxPrice,
  getAllTrumpRxMedications,
  calculateTrumpRxSavings,
} from "@/server/services/trump-rx-pricing";

export const trumpRxRouter = router({
  getPrice: publicProcedure
    .input(z.object({ medicationName: z.string() }))
    .query(async ({ input }: any) => {
      return await getTrumpRxPrice(input.medicationName);
    }),

  getAllMedications: publicProcedure.query(async () => {
    return await getAllTrumpRxMedications();
  }),

  calculateSavings: publicProcedure
    .input(
      z.object({
        trumpPrice: z.number(),
        otherPrice: z.number(),
      })
    )
    .query(({ input }: any) => {
      return calculateTrumpRxSavings(input.trumpPrice, input.otherPrice);
    }),
});
