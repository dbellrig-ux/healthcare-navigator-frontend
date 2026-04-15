import { router, publicProcedure } from "../_core/trpc";
import { CareCreditService } from "../services/carecredit-service";
import { z } from "zod";

export const careCreditRouter = router({
  getUserApplications: publicProcedure
    .input(z.object({ userAccountId: z.number() }))
    .query(async ({ input }) => {
      return await CareCreditService.getUserApplications(input.userAccountId);
    }),

  getLatestApplication: publicProcedure
    .input(z.object({ userAccountId: z.number() }))
    .query(async ({ input }) => {
      return await CareCreditService.getLatestApplication(input.userAccountId);
    }),

  createApplication: publicProcedure
    .input(
      z.object({
        userAccountId: z.number(),
        status: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      return await CareCreditService.createApplication({
        userAccountId: input.userAccountId,
        status: input.status || "pending",
      });
    }),

  updateApplicationStatus: publicProcedure
    .input(
      z.object({
        applicationId: z.number(),
        status: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      return await CareCreditService.updateApplicationStatus(
        input.applicationId,
        input.status
      );
    }),

  getCareCreditInfo: publicProcedure.query(() => {
    return CareCreditService.getCareCreditInfo();
  }),

  getPrequalificationInfo: publicProcedure.query(() => {
    return CareCreditService.getPrequalificationInfo();
  }),

  getApplicationMethods: publicProcedure.query(() => {
    return CareCreditService.getApplicationMethods();
  }),
});
