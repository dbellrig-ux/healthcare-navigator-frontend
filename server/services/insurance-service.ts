import { getDb } from "../db";
import {
  insuranceCarriers,
  insuranceProfiles,
  deductibleTracker,
  type InsertInsuranceProfile,
  type InsertDeductibleTracker,
} from "../../drizzle/schema";
import { eq, and } from "drizzle-orm";

/**
 * Insurance Service
 * Handles insurance profile management and deductible tracking
 */

export async function getInsuranceCarriers() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(insuranceCarriers);
}

export async function getInsuranceCarrierByCode(code: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .select()
    .from(insuranceCarriers)
    .where(eq(insuranceCarriers.code, code))
    .limit(1);
}

export async function createInsuranceCarrier(name: string, code: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(insuranceCarriers).values({ name, code });
  return result;
}

export async function getUserInsuranceProfile(userAccountId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .select()
    .from(insuranceProfiles)
    .where(
      and(
        eq(insuranceProfiles.userAccountId, userAccountId),
        eq(insuranceProfiles.isActive, true)
      )
    )
    .limit(1);
}

export async function createInsuranceProfile(
  data: InsertInsuranceProfile
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(insuranceProfiles).values(data);
  return result;
}

export async function updateInsuranceProfile(
  profileId: number,
  data: Partial<InsertInsuranceProfile>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .update(insuranceProfiles)
    .set(data)
    .where(eq(insuranceProfiles.id, profileId));
}

export async function getDeductibleTracker(insuranceProfileId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .select()
    .from(deductibleTracker)
    .where(eq(deductibleTracker.insuranceProfileId, insuranceProfileId))
    .limit(1);
}

export async function createDeductibleTracker(
  data: InsertDeductibleTracker
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(deductibleTracker).values(data);
  return result;
}

export async function updateDeductibleTracker(
  trackerId: number,
  data: Partial<InsertDeductibleTracker>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .update(deductibleTracker)
    .set(data)
    .where(eq(deductibleTracker.id, trackerId));
}

/**
 * Calculate remaining deductible
 */
export function calculateRemainingDeductible(
  totalDeductible: number,
  yearToDateSpent: number
): number {
  const remaining = totalDeductible - yearToDateSpent;
  return Math.max(0, remaining);
}

/**
 * Format currency for display (cents to dollars)
 */
export function formatCurrency(cents: number): string {
  return (cents / 100).toFixed(2);
}

/**
 * Get deductible progress percentage
 */
export function getDeductibleProgress(
  totalDeductible: number,
  yearToDateSpent: number
): number {
  if (totalDeductible === 0) return 0;
  const progress = (yearToDateSpent / totalDeductible) * 100;
  return Math.min(100, Math.max(0, progress));
}
