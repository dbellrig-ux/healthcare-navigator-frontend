import { getDb } from "../db";
import { careCreditApplications, type InsertCareCreditApplication } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

export class CareCreditService {
  static async createApplication(data: InsertCareCreditApplication) {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");
    const result = await db.insert(careCreditApplications).values(data);
    return result;
  }

  static async getUserApplications(userAccountId: number) {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");
    const applications = await db
      .select()
      .from(careCreditApplications)
      .where(eq(careCreditApplications.userAccountId, userAccountId));
    return applications;
  }

  static async getLatestApplication(userAccountId: number) {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");
    const applications = await db
      .select()
      .from(careCreditApplications)
      .where(eq(careCreditApplications.userAccountId, userAccountId));
    
    if (applications.length === 0) return null;
    return applications[applications.length - 1];
  }

  static async updateApplicationStatus(
    applicationId: number,
    status: string,
    updateData?: Record<string, any>
  ) {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");
    const result = await db
      .update(careCreditApplications)
      .set({
        status,
        ...updateData,
      })
      .where(eq(careCreditApplications.id, applicationId));
    return result;
  }

  static getCareCreditInfo() {
    return {
      name: "CareCredit",
      description: "Health & wellness financing credit card",
      website: "https://www.carecredit.com/",
      applyUrl: "https://www.carecredit.com/apply/",
      phoneNumber: "(800) 677-0718",
      features: [
        "No Annual Fee",
        "Flexible financing options",
        "Accepted at 285,000+ locations",
        "Promotional financing available",
        "Rewards Mastercard available",
      ],
      apr: "32.99%",
      penaltyApr: "39.99%",
      minAge: 18,
      minAgePhone: 21,
      acceptedLocations: "285,000+",
    };
  }

  static getPrequalificationInfo() {
    return {
      description: "Check if you prequalify for CareCredit",
      benefits: [
        "Soft credit check (no impact to credit score)",
        "See if you prequalify instantly",
        "No obligation to apply",
      ],
      url: "https://www.carecredit.com/apply/",
    };
  }

  static getApplicationMethods() {
    return [
      {
        method: "Online",
        url: "https://www.carecredit.com/apply/",
        minAge: 18,
        description: "Apply online for CareCredit or CareCredit Rewards Mastercard",
      },
      {
        method: "Phone",
        phone: "(800) 677-0718",
        minAge: 21,
        description: "Call to apply for CareCredit credit card",
      },
      {
        method: "At Provider Location",
        minAge: 18,
        description: "Apply at participating healthcare provider offices",
      },
    ];
  }
}
