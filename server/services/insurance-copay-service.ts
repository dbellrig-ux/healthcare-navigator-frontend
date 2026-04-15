import { getDb } from "../db";
import { insuranceProfiles } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

export class InsuranceCopayService {
  /**
   * Get user's active insurance profile with copay information
   */
  static async getUserInsuranceProfile(userAccountId: number) {
    try {
      const db = await getDb();
      if (!db) return null;

      const profile = await db
        .select()
        .from(insuranceProfiles)
        .where(eq(insuranceProfiles.userAccountId, userAccountId))
        .limit(1);

      return profile[0] || null;
    } catch (error) {
      console.error("Error fetching insurance profile:", error);
      return null;
    }
  }

  /**
   * Get copay amount for a specific medication based on insurance plan
   * Returns copay amount or null if no insurance profile
   */
  static async getMedicationCopay(userAccountId: number, medicationId: string) {
    const profile = await this.getUserInsuranceProfile(userAccountId);
    
    if (!profile) {
      return null;
    }

    // Return the copay amount from the insurance profile
    // In a real system, this would check formulary and tier information
    return profile.copay || null;
  }

  /**
   * Get all copay information for user's insurance plan
   */
  static async getInsuranceCopayInfo(userAccountId: number) {
    const profile = await this.getUserInsuranceProfile(userAccountId);
    
    if (!profile) {
      return null;
    }

    return {
      carrierId: profile.carrierId,
      planName: profile.planName,
      planType: profile.planType,
      copay: profile.copay,
      coinsurance: profile.coinsurance,
      deductible: profile.deductible,
      outOfPocketMax: profile.outOfPocketMax,
      memberID: profile.memberID,
      isActive: profile.isActive,
    };
  }

  /**
   * Calculate total cost for a medication with insurance
   * Considers deductible met status and copay
   */
  static calculateInsuranceCost(
    copayAmount: number | null | undefined,
    deductibleMet: boolean,
    coinsurancePercent: number = 20
  ): number | null {
    if (!copayAmount && copayAmount !== 0) {
      return null;
    }

    // If deductible not met, user pays full price (simplified)
    // In reality, this would depend on plan type and tier
    if (!deductibleMet) {
      return copayAmount;
    }

    // If deductible met, user pays copay
    return copayAmount;
  }

  /**
   * Compare costs: insurance copay vs cash vs discount cards
   */
  static compareCosts(
    copayAmount: number | null | undefined,
    cashPrice: number,
    discountCardPrices: Record<string, number>
  ) {
    const comparison: Record<string, { price: number; savings: number; type: string }> = {};

    // Add insurance copay if available
    if (copayAmount || copayAmount === 0) {
      comparison.insurance = {
        price: copayAmount,
        savings: cashPrice - copayAmount,
        type: "Insurance Copay",
      };
    }

    // Add cash price
    comparison.cash = {
      price: cashPrice,
      savings: 0,
      type: "Cash Price",
    };

    // Add discount cards
    Object.entries(discountCardPrices).forEach(([card, price]) => {
      comparison[card] = {
        price,
        savings: cashPrice - price,
        type: "Discount Card",
      };
    });

    // Find best price
    const bestPrice = Math.min(...Object.values(comparison).map((c) => c.price));
    const bestOption = Object.entries(comparison).find(
      ([, c]) => c.price === bestPrice
    );

    return {
      comparison,
      bestPrice,
      bestOption: bestOption ? bestOption[0] : null,
      bestSavings: cashPrice - bestPrice,
    };
  }
}
