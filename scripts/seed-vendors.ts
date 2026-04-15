/**
 * Seed script to add healthcare vendors (Green Imaging, etc.) to the database
 * Run with: npx tsx scripts/seed-vendors.ts
 */

import { getDb } from "../server/db.js";
import { healthcareVendors, vendorPricing, vendorLocations } from "../drizzle/schema";

async function seedVendors() {
  const db = await getDb();
  if (!db) {
    console.error("Database not available");
    process.exit(1);
  }

  console.log("🌱 Seeding healthcare vendors...");

  // Check if Green Imaging already exists
  const { eq } = require("drizzle-orm");
  const existingVendors = await db.select().from(healthcareVendors).where(eq(healthcareVendors.code, "green-imaging"));
  
  let greenImagingId: number;
  
  if (existingVendors && existingVendors.length > 0) {
    greenImagingId = existingVendors[0].id;
    console.log(`✅ Green Imaging vendor already exists (ID: ${greenImagingId})`);
  } else {
    // Add Green Imaging vendor
    const greenImagingResult = await db.insert(healthcareVendors).values({
    name: "Green Imaging",
    code: "green-imaging",
    category: "imaging",
    description: "Affordable medical imaging (MRI, CT, X-Ray, Ultrasound, Mammogram) nationwide",
    website: "https://greenimaging.net/",
    phone: "844-968-4647",
    email: "info@greenimaging.net",
    schedulingUrl: "https://greenimaging.net/request-pricing/",
    isActive: true,
  });

    // Get the inserted vendor ID
    const vendors = await db.select().from(healthcareVendors).where(eq(healthcareVendors.code, "green-imaging"));
    if (!vendors || vendors.length === 0) throw new Error("Failed to insert Green Imaging vendor");
    greenImagingId = vendors[0].id;
    console.log(`✅ Added Green Imaging vendor (ID: ${greenImagingId})`);
  }

  // Add Green Imaging pricing for common procedures
  const greenImagingPricing = [
    {
      vendorId: greenImagingId,
      procedureCode: "MRI",
      procedureName: "MRI Scan",
      cashPrice: 39000, // $390 in cents
      insurancePrice: 160000, // $1,600 typical
      hospitalPrice: 350000, // $3,500 hospital average
    },
    {
      vendorId: greenImagingId,
      procedureCode: "XRAY",
      procedureName: "X-Ray (Standard)",
      cashPrice: 5000, // $50 in cents
      insurancePrice: 15000, // $150 typical
      hospitalPrice: 30000, // $300 hospital average
    },
    {
      vendorId: greenImagingId,
      procedureCode: "CT",
      procedureName: "CT Scan",
      cashPrice: 25000, // $250 in cents
      insurancePrice: 100000, // $1,000 typical
      hospitalPrice: 300000, // $3,000 hospital average
    },
    {
      vendorId: greenImagingId,
      procedureCode: "ULTRASOUND",
      procedureName: "Ultrasound (Sonogram)",
      cashPrice: 15000, // $150 in cents
      insurancePrice: 50000, // $500 typical
      hospitalPrice: 100000, // $1,000 hospital average
    },
    {
      vendorId: greenImagingId,
      procedureCode: "MAMMOGRAM",
      procedureName: "Mammogram",
      cashPrice: 12000, // $120 in cents
      insurancePrice: 30000, // $300 typical
      hospitalPrice: 50000, // $500 hospital average
    },
    {
      vendorId: greenImagingId,
      procedureCode: "BONE_DENSITY",
      procedureName: "Bone Density (DEXA)",
      cashPrice: 10000, // $100 in cents
      insurancePrice: 25000, // $250 typical
      hospitalPrice: 40000, // $400 hospital average
    },
  ];

  for (const pricing of greenImagingPricing) {
    await db.insert(vendorPricing).values(pricing);
  }
  console.log(`✅ Added ${greenImagingPricing.length} pricing entries for Green Imaging`);

  // Add Green Imaging locations (sample - they have nationwide coverage)
  const sampleLocations = [
    { state: "CA", city: "Los Angeles", zipCode: "90001" },
    { state: "TX", city: "Houston", zipCode: "77001" },
    { state: "FL", city: "Miami", zipCode: "33101" },
    { state: "NY", city: "New York", zipCode: "10001" },
    { state: "IL", city: "Chicago", zipCode: "60601" },
  ];

  for (const location of sampleLocations) {
    await db.insert(vendorLocations).values({
      vendorId: greenImagingId,
      city: location.city,
      state: location.state,
      zipCode: location.zipCode,
      phone: "844-968-4647",
      hours: "Mon-Fri 7am-6pm CST",
      isActive: true,
    });
  }
  console.log(`✅ Added ${sampleLocations.length} sample locations for Green Imaging`);

  console.log("\n✨ Vendor seeding complete!");
}

seedVendors().catch((error) => {
  console.error("❌ Error seeding vendors:", error);
  process.exit(1);
});
