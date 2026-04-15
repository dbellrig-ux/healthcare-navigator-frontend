import { getDb } from "../db";
import { engagementRewards, type InsertEngagementReward } from "../../drizzle/schema";
import { eq, and } from "drizzle-orm";

export class RewardsService {
  static async createReward(data: InsertEngagementReward) {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");
    const result = await db.insert(engagementRewards).values(data);
    return result;
  }

  static async getUserRewards(userAccountId: number) {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");
    const rewards = await db
      .select()
      .from(engagementRewards)
      .where(eq(engagementRewards.userAccountId, userAccountId));
    return rewards;
  }

  static async getPendingRewards(userAccountId: number) {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");
    const rewards = await db
      .select()
      .from(engagementRewards)
      .where(
        and(
          eq(engagementRewards.userAccountId, userAccountId),
          eq(engagementRewards.status, "pending")
        )
      );
    return rewards;
  }

  static async getTotalRewardsEarned(userAccountId: number) {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");
    const rewards = await db
      .select()
      .from(engagementRewards)
      .where(eq(engagementRewards.userAccountId, userAccountId));

    const total = rewards.reduce((sum: number, reward: any) => {
      const amount = parseFloat(reward.rewardAmount);
      return sum + (isNaN(amount) ? 0 : amount);
    }, 0);

    return total;
  }

  static async updateRewardStatus(
    rewardId: number,
    status: string,
    updateData?: Record<string, any>
  ) {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");
    const result = await db
      .update(engagementRewards)
      .set({
        status,
        ...updateData,
      })
      .where(eq(engagementRewards.id, rewardId));
    return result;
  }

  static calculateRewardAmount(
    procedurePrice: number,
    averagePrice: number,
    rewardPercentage: number = 0.1
  ): number {
    const savings = averagePrice - procedurePrice;
    if (savings <= 0) return 0;

    const reward = savings * rewardPercentage;
    return Math.min(Math.max(reward, 50), 1500);
  }
}
