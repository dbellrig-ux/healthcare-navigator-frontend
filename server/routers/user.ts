import { router, publicProcedure, protectedProcedure } from "../_core/trpc";
import { getDb } from "../db";
import { eq } from "drizzle-orm";
import { insuranceProfiles, insuranceCarriers, userAccounts } from "@/drizzle/schema";
import { z } from "zod";

export const userRouter = router({
  /**
   * Save or update the user's insurance profile
   * Called from onboarding flow to store insurance information
   */
  saveInsuranceProfile: protectedProcedure
    .input(
      z.object({
        carrierName: z.string(),
        memberID: z.string(),
        planID: z.string().optional(),
        planName: z.string().optional(),
        planType: z.enum(["PPO", "HMO", "HDHP", "POS", "EPO", "Other"]),
        copay: z.number().optional(),
        deductible: z.number().optional(),
        outOfPocketMax: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db || !ctx.user) {
        throw new Error("User not authenticated");
      }

      try {
        // Get or create the user's userAccount
        const userAccount = await db
          .select()
          .from(userAccounts)
          .where(eq(userAccounts.id, ctx.user.id))
          .limit(1);

        if (!userAccount || userAccount.length === 0) {
          throw new Error("User account not found");
        }

        // Get or create the insurance carrier
        let carrier = await db
          .select()
          .from(insuranceCarriers)
          .where(eq(insuranceCarriers.name, input.carrierName))
          .limit(1);

        let carrierId: number;
        if (carrier.length === 0) {
          // Create new carrier with a code derived from the name
          const code = input.carrierName
            .toLowerCase()
            .replace(/\s+/g, "_")
            .substring(0, 50);
          const result = await db.insert(insuranceCarriers).values({
            name: input.carrierName,
            code,
          });
          carrierId = Number(result[0].insertId);
        } else {
          carrierId = carrier[0].id;
        }

        // Delete any existing insurance profiles for this user (keep only one active)
        await db
          .delete(insuranceProfiles)
          .where(eq(insuranceProfiles.userAccountId, userAccount[0].id));

        // Insert new insurance profile
        const result = await db.insert(insuranceProfiles).values({
          userAccountId: userAccount[0].id,
          carrierId,
          memberID: input.memberID,
          planName: input.planName,
          planType: input.planType,
          copay: input.copay ?? 0,
          deductible: input.deductible ?? 0,
          outOfPocketMax: input.outOfPocketMax ?? 0,
          planYear: new Date().getFullYear(),
        });

        return {
          success: true,
          profileId: Number(result[0].insertId),
          message: "Insurance profile saved successfully",
        };
      } catch (error) {
        console.error("[User Router] Failed to save insurance profile:", error);
        throw error;
      }
    }),

  /**
   * Get the current user's active insurance profile
   * Returns copay, deductible, carrier, Member ID, and plan details
   */
  getInsuranceProfile: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db || !ctx.user) {
      return null;
    }

    try {
      // Get the user's userAccount ID from the user object
      // The user object from OAuth has id field that corresponds to userAccounts.id
      const userAccount = await db
        .select()
        .from(userAccounts)
        .where(eq(userAccounts.id, ctx.user.id))
        .limit(1);

      if (!userAccount || userAccount.length === 0) {
        return null;
      }

      // Get the user's active insurance profile
      const profiles = await db
        .select({
          id: insuranceProfiles.id,
          memberID: insuranceProfiles.memberID,
          planName: insuranceProfiles.planName,
          planType: insuranceProfiles.planType,
          deductible: insuranceProfiles.deductible,
          outOfPocketMax: insuranceProfiles.outOfPocketMax,
          copay: insuranceProfiles.copay,
          coinsurance: insuranceProfiles.coinsurance,
          planYear: insuranceProfiles.planYear,
          carrierName: insuranceCarriers.name,
          carrierCode: insuranceCarriers.code,
        })
        .from(insuranceProfiles)
        .innerJoin(
          insuranceCarriers,
          eq(insuranceProfiles.carrierId, insuranceCarriers.id)
        )
        .where(
          eq(insuranceProfiles.userAccountId, userAccount[0].id)
        )
        .limit(1);

      return profiles.length > 0 ? profiles[0] : null;
    } catch (error) {
      console.error("[User Router] Failed to get insurance profile:", error);
      return null;
    }
  }),
});
