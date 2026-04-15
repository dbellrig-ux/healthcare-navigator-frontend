import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import * as insuranceService from "../services/insurance-service";

export const insuranceRouter = router({
  getCarriers: publicProcedure.query(async () => {
    try {
      const carriers = await insuranceService.getInsuranceCarriers();
      return { success: true, carriers };
    } catch (error) {
      console.error("Error fetching carriers:", error);
      return { success: false, carriers: [], error: "Failed to fetch carriers" };
    }
  }),

  createProfile: publicProcedure
    .input(
      z.object({
        userAccountId: z.number(),
        carrierId: z.number(),
        memberID: z.string(),
        planName: z.string().optional(),
        planType: z.enum(["PPO", "HMO", "HDHP", "POS", "EPO", "Other"]),
        deductible: z.number(),
        outOfPocketMax: z.number(),
        copay: z.number().optional(),
        coinsurance: z.number().optional(),
        planYear: z.number(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        await insuranceService.createInsuranceProfile(input);
        return { success: true };
      } catch (error) {
        console.error("Error creating insurance profile:", error);
        return { success: false, error: "Failed to create insurance profile" };
      }
    }),

  getUserProfile: publicProcedure
    .input(z.object({ userAccountId: z.number() }))
    .query(async ({ input }) => {
      try {
        const profile = await insuranceService.getUserInsuranceProfile(input.userAccountId);
        return { success: true, profile: profile[0] || null };
      } catch (error) {
        console.error("Error fetching user insurance profile:", error);
        return { success: false, profile: null, error: "Failed to fetch profile" };
      }
    }),

  getDeductibleTracker: publicProcedure
    .input(z.object({ insuranceProfileId: z.number() }))
    .query(async ({ input }) => {
      try {
        const tracker = await insuranceService.getDeductibleTracker(input.insuranceProfileId);
        return { success: true, tracker: tracker[0] || null };
      } catch (error) {
        console.error("Error fetching deductible tracker:", error);
        return { success: false, tracker: null, error: "Failed to fetch tracker" };
      }
    }),

  updateDeductibleTracker: publicProcedure
    .input(
      z.object({
        trackerId: z.number(),
        yearToDateSpent: z.number(),
        yearToDateOutOfPocket: z.number().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        await insuranceService.updateDeductibleTracker(input.trackerId, {
          yearToDateSpent: input.yearToDateSpent,
          yearToDateOutOfPocket: input.yearToDateOutOfPocket,
        });
        return { success: true };
      } catch (error) {
        console.error("Error updating deductible tracker:", error);
        return { success: false, error: "Failed to update tracker" };
      }
    }),
});
