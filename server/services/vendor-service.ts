import { getDb } from "../db.js";
import { healthcareVendors, vendorPricing, vendorLocations } from "../../drizzle/schema.js";
import { eq, and } from "drizzle-orm";

/**
 * Vendor Service
 * Manages healthcare vendors (labs, imaging, etc.) and their pricing
 */

export async function getVendorsByCategory(category: "imaging" | "lab" | "pharmacy" | "dpc" | "urgent_care") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .select()
    .from(healthcareVendors)
    .where(and(eq(healthcareVendors.category, category), eq(healthcareVendors.isActive, true)));
}

export async function getVendorDetails(vendorId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const vendor = await db.select().from(healthcareVendors).where(eq(healthcareVendors.id, vendorId)).limit(1);

  if (!vendor || vendor.length === 0) return null;

  const pricing = await db.select().from(vendorPricing).where(eq(vendorPricing.vendorId, vendorId));

  const locations = await db.select().from(vendorLocations).where(eq(vendorLocations.vendorId, vendorId));

  return { vendor: vendor[0], pricing, locations };
}

export async function getProcedurePricing(vendorId: number, procedureCode: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .select()
    .from(vendorPricing)
    .where(and(eq(vendorPricing.vendorId, vendorId), eq(vendorPricing.procedureCode, procedureCode)))
    .limit(1);
}

export async function getVendorsByLocation(state: string, category?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const locations = await db.select().from(vendorLocations).where(eq(vendorLocations.state, state));

  const vendorIds = [...new Set(locations.map((l: any) => l.vendorId))];

  if (vendorIds.length === 0) return [];

  const query = db.select().from(healthcareVendors).where(eq(healthcareVendors.isActive, true));

  const vendors = await query;
  return vendors.filter((v: any) => vendorIds.includes(v.id));
}

export async function compareProcedurePricing(procedureCode: string, category?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  let vendors = await db.select().from(healthcareVendors).where(eq(healthcareVendors.isActive, true));

  if (category) {
    vendors = vendors.filter((v: any) => v.category === category);
  }

  const comparisons = await Promise.all(
    vendors.map(async (vendor: any) => {
      const pricing = await db
        .select()
        .from(vendorPricing)
        .where(and(eq(vendorPricing.vendorId, vendor.id), eq(vendorPricing.procedureCode, procedureCode)))
        .limit(1);
      return { vendor, pricing: pricing[0] || null };
    })
  );

  return comparisons
    .filter((c: any) => c.pricing)
    .sort((a: any, b: any) => (a.pricing?.cashPrice || 0) - (b.pricing?.cashPrice || 0));
}

export async function getNearbyVendors(state: string, category?: string) {
  return getVendorsByLocation(state, category);
}

export function calculateSavings(cashPrice: number, hospitalPrice?: number | null, insurancePrice?: number | null) {
  const savings = {
    vsHospital: hospitalPrice ? Math.round(((hospitalPrice - cashPrice) / hospitalPrice) * 100) : null,
    vsInsurance: insurancePrice ? Math.round(((insurancePrice - cashPrice) / insurancePrice) * 100) : null,
    cashPrice,
    hospitalPrice,
    insurancePrice,
  };
  return savings;
}
