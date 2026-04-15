import { router, publicProcedure } from "../_core/trpc";
import { QualityRatingsService } from "../services/quality-ratings-service";
import { z } from "zod";

export const qualityRouter = router({
  getProviderQualityRating: publicProcedure
    .input(z.object({ providerId: z.number() }))
    .query(async ({ input }) => {
      return await QualityRatingsService.getProviderQualityRating(input.providerId);
    }),

  getQualityRatingsBySpecialty: publicProcedure
    .input(z.object({ specialtyType: z.string() }))
    .query(async ({ input }) => {
      return await QualityRatingsService.getQualityRatingsBySpecialty(input.specialtyType);
    }),

  getTopRatedProviders: publicProcedure
    .input(
      z.object({
        specialtyType: z.string(),
        limit: z.number().optional(),
      })
    )
    .query(async ({ input }) => {
      return await QualityRatingsService.getTopRatedProviders(
        input.specialtyType,
        input.limit || 10
      );
    }),

  addQualityRating: publicProcedure
    .input(
      z.object({
        providerId: z.number(),
        providerName: z.string(),
        specialtyType: z.string(),
        qualityScore: z.string(),
        patientSatisfaction: z.string().optional(),
        complicationRate: z.string().optional(),
        readmissionRate: z.string().optional(),
        certifications: z.string().optional(),
        yearsInPractice: z.number().optional(),
        source: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      return await QualityRatingsService.addQualityRating(input);
    }),

  getQualityBadge: publicProcedure
    .input(z.object({ score: z.number() }))
    .query(({ input }) => {
      return QualityRatingsService.getQualityBadge(input.score);
    }),
});
