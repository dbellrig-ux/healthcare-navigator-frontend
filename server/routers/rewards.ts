import { router, publicProcedure } from "../_core/trpc";
import { RewardsService } from "../services/rewards-service";
import { z } from "zod";

export const rewardsRouter = router({
  getUserRewards: publicProcedure
    .input(z.object({ userAccountId: z.number() }))
    .query(async ({ input }) => {
      return await RewardsService.getUserRewards(input.userAccountId);
    }),

  getPendingRewards: publicProcedure
    .input(z.object({ userAccountId: z.number() }))
    .query(async ({ input }) => {
      return await RewardsService.getPendingRewards(input.userAccountId);
    }),

  getTotalRewardsEarned: publicProcedure
    .input(z.object({ userAccountId: z.number() }))
    .query(async ({ input }) => {
      return await RewardsService.getTotalRewardsEarned(input.userAccountId);
    }),

  createReward: publicProcedure
    .input(
      z.object({
        userAccountId: z.number(),
        procedureType: z.string(),
        providerId: z.number().optional(),
        providerName: z.string(),
        rewardAmount: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      return await RewardsService.createReward(input);
    }),

  updateRewardStatus: publicProcedure
    .input(
      z.object({
        rewardId: z.number(),
        status: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      return await RewardsService.updateRewardStatus(input.rewardId, input.status);
    }),

  calculateRewardAmount: publicProcedure
    .input(
      z.object({
        procedurePrice: z.number(),
        averagePrice: z.number(),
        rewardPercentage: z.number().optional(),
      })
    )
    .query(({ input }) => {
      return RewardsService.calculateRewardAmount(
        input.procedurePrice,
        input.averagePrice,
        input.rewardPercentage
      );
    }),
});
