import { getDb } from "../db";
import { providerQualityRatings, type InsertProviderQualityRating } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

export class QualityRatingsService {
  static async addQualityRating(data: InsertProviderQualityRating) {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");
    const result = await db.insert(providerQualityRatings).values(data);
    return result;
  }

  static async getProviderQualityRating(providerId: number) {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");
    const rating = await db
      .select()
      .from(providerQualityRatings)
      .where(eq(providerQualityRatings.providerId, providerId));
    return rating.length > 0 ? rating[0] : null;
  }

  static async getQualityRatingsBySpecialty(specialtyType: string) {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");
    const ratings = await db
      .select()
      .from(providerQualityRatings)
      .where(eq(providerQualityRatings.specialtyType, specialtyType));
    return ratings;
  }

  static async updateQualityRating(providerId: number, data: Partial<InsertProviderQualityRating>) {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");
    const result = await db
      .update(providerQualityRatings)
      .set(data)
      .where(eq(providerQualityRatings.providerId, providerId));
    return result;
  }

  static async getTopRatedProviders(specialtyType: string, limit: number = 10) {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");
    const providers = await db
      .select()
      .from(providerQualityRatings)
      .where(eq(providerQualityRatings.specialtyType, specialtyType));

    return providers
      .sort((a, b) => parseFloat(b.qualityScore) - parseFloat(a.qualityScore))
      .slice(0, limit);
  }

  static getQualityBadge(score: number): string {
    if (score >= 4.5) return "Excellent";
    if (score >= 4.0) return "Very Good";
    if (score >= 3.5) return "Good";
    if (score >= 3.0) return "Acceptable";
    return "Needs Improvement";
  }
}
