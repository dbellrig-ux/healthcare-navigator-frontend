import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Custom user accounts table for username/password authentication
 * Separate from OAuth users table to support custom auth flow
 */
export const userAccounts = mysqlTable("userAccounts", {
  id: int("id").autoincrement().primaryKey(),
  username: varchar("username", { length: 255 }).notNull().unique(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  passwordHash: varchar("passwordHash", { length: 255 }).notNull(),
  isSelfInsured: boolean("isSelfInsured").default(false).notNull(),
  isVerified: boolean("isVerified").default(false).notNull(),
  phoneNumber: varchar("phoneNumber", { length: 20 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserAccount = typeof userAccounts.$inferSelect;
export type InsertUserAccount = typeof userAccounts.$inferInsert;

/**
 * 2FA verification codes table
 * Stores SMS codes for two-factor authentication
 */
export const verificationCodes = mysqlTable("verificationCodes", {
  id: int("id").autoincrement().primaryKey(),
  userAccountId: int("userAccountId").notNull(),
  code: varchar("code", { length: 6 }).notNull(),
  phoneNumber: varchar("phoneNumber", { length: 20 }).notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  isUsed: boolean("isUsed").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type VerificationCode = typeof verificationCodes.$inferSelect;
export type InsertVerificationCode = typeof verificationCodes.$inferInsert;

/**
 * User sessions table
 * Tracks active sessions for authentication
 */
export const sessions = mysqlTable("sessions", {
  id: int("id").autoincrement().primaryKey(),
  userAccountId: int("userAccountId").notNull(),
  token: varchar("token", { length: 255 }).notNull().unique(),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Session = typeof sessions.$inferSelect;
export type InsertSession = typeof sessions.$inferInsert;

/**
 * Insurance carriers reference table
 * Stores major insurance carriers (Aetna, Blue Cross, Cigna, etc.)
 */
export const insuranceCarriers = mysqlTable("insuranceCarriers", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull().unique(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type InsuranceCarrier = typeof insuranceCarriers.$inferSelect;
export type InsertInsuranceCarrier = typeof insuranceCarriers.$inferInsert;

/**
 * User insurance profiles table
 * Stores insurance information for each user
 */
export const insuranceProfiles = mysqlTable("insuranceProfiles", {
  id: int("id").autoincrement().primaryKey(),
  userAccountId: int("userAccountId").notNull(),
  carrierId: int("carrierId").notNull(),
  memberID: varchar("memberID", { length: 100 }).notNull(),
  planName: varchar("planName", { length: 255 }),
  planType: mysqlEnum("planType", ["PPO", "HMO", "HDHP", "POS", "EPO", "Other"]).notNull(),
  deductible: int("deductible").notNull(),
  outOfPocketMax: int("outOfPocketMax").notNull(),
  copay: int("copay"),
  coinsurance: int("coinsurance"),
  planYear: int("planYear").notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type InsuranceProfile = typeof insuranceProfiles.$inferSelect;
export type InsertInsuranceProfile = typeof insuranceProfiles.$inferInsert;

/**
 * Deductible tracker table
 * Tracks user deductible usage throughout the year
 */
export const deductibleTracker = mysqlTable("deductibleTracker", {
  id: int("id").autoincrement().primaryKey(),
  insuranceProfileId: int("insuranceProfileId").notNull(),
  yearToDateSpent: int("yearToDateSpent").default(0).notNull(),
  remainingDeductible: int("remainingDeductible").notNull(),
  yearToDateOutOfPocket: int("yearToDateOutOfPocket").default(0).notNull(),
  lastUpdated: timestamp("lastUpdated").defaultNow().onUpdateNow().notNull(),
});

export type DeductibleTracker = typeof deductibleTracker.$inferSelect;
export type InsertDeductibleTracker = typeof deductibleTracker.$inferInsert;

/**
 * Healthcare vendors table
 * Stores information about healthcare service providers (labs, imaging, etc.)
 */
export const healthcareVendors = mysqlTable("healthcareVendors", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  category: mysqlEnum("category", ["imaging", "lab", "pharmacy", "dpc", "urgent_care"]).notNull(),
  description: text("description"),
  website: varchar("website", { length: 500 }),
  phone: varchar("phone", { length: 20 }),
  email: varchar("email", { length: 255 }),
  schedulingUrl: varchar("schedulingUrl", { length: 500 }),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type HealthcareVendor = typeof healthcareVendors.$inferSelect;
export type InsertHealthcareVendor = typeof healthcareVendors.$inferInsert;

/**
 * Vendor pricing table
 * Stores cash pricing for specific procedures at each vendor
 */
export const vendorPricing = mysqlTable("vendorPricing", {
  id: int("id").autoincrement().primaryKey(),
  vendorId: int("vendorId").notNull(),
  procedureCode: varchar("procedureCode", { length: 50 }).notNull(), // CPT code or custom code
  procedureName: varchar("procedureName", { length: 255 }).notNull(),
  cashPrice: int("cashPrice").notNull(), // Price in cents
  insurancePrice: int("insurancePrice"), // Typical insurance-negotiated price
  hospitalPrice: int("hospitalPrice"), // Typical hospital price
  region: varchar("region", { length: 50 }), // Optional: regional pricing variations
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type VendorPricing = typeof vendorPricing.$inferSelect;
export type InsertVendorPricing = typeof vendorPricing.$inferInsert;

/**
 * Vendor locations table
 * Stores physical locations for healthcare vendors
 */
export const vendorLocations = mysqlTable("vendorLocations", {
  id: int("id").autoincrement().primaryKey(),
  vendorId: int("vendorId").notNull(),
  city: varchar("city", { length: 100 }).notNull(),
  state: varchar("state", { length: 2 }).notNull(),
  zipCode: varchar("zipCode", { length: 10 }).notNull(),
  address: varchar("address", { length: 255 }),
  phone: varchar("phone", { length: 20 }),
  hours: varchar("hours", { length: 255 }),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type VendorLocation = typeof vendorLocations.$inferSelect;
export type InsertVendorLocation = typeof vendorLocations.$inferInsert;

/**
 * Appointments table
 * Stores appointment bookings for healthcare vendors (Green Imaging, etc.)
 */
export const appointments = mysqlTable("appointments", {
  id: int("id").autoincrement().primaryKey(),
  userAccountId: int("userAccountId").notNull(),
  vendorId: int("vendorId").notNull(),
  vendorLocationId: int("vendorLocationId").notNull(),
  procedureCode: varchar("procedureCode", { length: 50 }).notNull(),
  procedureName: varchar("procedureName", { length: 255 }).notNull(),
  appointmentDate: timestamp("appointmentDate").notNull(),
  appointmentTime: varchar("appointmentTime", { length: 10 }).notNull(),
  duration: int("duration").default(30).notNull(), // in minutes
  patientFirstName: varchar("patientFirstName", { length: 100 }).notNull(),
  patientLastName: varchar("patientLastName", { length: 100 }).notNull(),
  patientPhone: varchar("patientPhone", { length: 20 }).notNull(),
  patientEmail: varchar("patientEmail", { length: 320 }).notNull(),
  insuranceCarrier: varchar("insuranceCarrier", { length: 100 }),
  memberId: varchar("memberId", { length: 100 }),
  status: mysqlEnum("status", ["pending", "confirmed", "completed", "cancelled"]).default("pending").notNull(),
  confirmationCode: varchar("confirmationCode", { length: 50 }).unique(),
  notes: text("notes"),
  reminderSent: boolean("reminderSent").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Appointment = typeof appointments.$inferSelect;
export type InsertAppointment = typeof appointments.$inferInsert;

/**
 * Analytics table
 * Tracks user interactions with key features (popups, buttons, selections)
 */
export const analytics = mysqlTable("analytics", {
  id: int("id").autoincrement().primaryKey(),
  userAccountId: int("userAccountId").notNull(),
  eventType: varchar("eventType", { length: 100 }).notNull(), // e.g., "mobile_care_popup_interaction"
  action: varchar("action", { length: 100 }).notNull(), // e.g., "selected_insurance", "selected_app", "closed_popup"
  serviceType: varchar("serviceType", { length: 100 }).default("none").notNull(),
  insuranceCarrier: varchar("insuranceCarrier", { length: 100 }),
  selectedOption: varchar("selectedOption", { length: 100 }),
  metadata: text("metadata"), // JSON string for additional data
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Analytics = typeof analytics.$inferSelect;
export type InsertAnalytics = typeof analytics.$inferInsert;


/**
 * Engagement Rewards table
 * Tracks rewards earned by users for choosing lower-cost providers
 */
export const engagementRewards = mysqlTable("engagementRewards", {
  id: int("id").autoincrement().primaryKey(),
  userAccountId: int("userAccountId").notNull(),
  procedureType: varchar("procedureType", { length: 100 }).notNull(),
  providerId: int("providerId"),
  providerName: varchar("providerName", { length: 255 }).notNull(),
  rewardAmount: varchar("rewardAmount", { length: 20 }).notNull(),
  status: varchar("status", { length: 50 }).default("pending").notNull(), // pending, approved, mailed, claimed
  claimDate: timestamp("claimDate"),
  approvalDate: timestamp("approvalDate"),
  mailedDate: timestamp("mailedDate"),
  claimedDate: timestamp("claimedDate"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow(),
});

export type EngagementReward = typeof engagementRewards.$inferSelect;
export type InsertEngagementReward = typeof engagementRewards.$inferInsert;

/**
 * Provider Quality Ratings table
 * Stores quality scores and ratings for healthcare providers
 */
export const providerQualityRatings = mysqlTable("providerQualityRatings", {
  id: int("id").autoincrement().primaryKey(),
  providerId: int("providerId").notNull(),
  providerName: varchar("providerName", { length: 255 }).notNull(),
  specialtyType: varchar("specialtyType", { length: 100 }).notNull(),
  qualityScore: varchar("qualityScore", { length: 10 }).notNull(), // 0-5 scale
  patientSatisfaction: varchar("patientSatisfaction", { length: 10 }),
  complicationRate: varchar("complicationRate", { length: 10 }), // percentage
  readmissionRate: varchar("readmissionRate", { length: 10 }), // percentage
  certifications: varchar("certifications", { length: 500 }),
  yearsInPractice: int("yearsInPractice"),
  reviewCount: int("reviewCount").default(0),
  source: varchar("source", { length: 100 }), // CMS, Healthgrades, etc.
  lastUpdated: timestamp("lastUpdated").defaultNow(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ProviderQualityRating = typeof providerQualityRatings.$inferSelect;
export type InsertProviderQualityRating = typeof providerQualityRatings.$inferInsert;

/**
 * Vouchers/Pre-Purchase table
 * Tracks procedure vouchers purchased by users
 */
export const procedureVouchers = mysqlTable("procedureVouchers", {
  id: int("id").autoincrement().primaryKey(),
  userAccountId: int("userAccountId").notNull(),
  voucherId: varchar("voucherId", { length: 50 }).unique().notNull(),
  procedureType: varchar("procedureType", { length: 100 }).notNull(),
  procedureName: varchar("procedureName", { length: 255 }).notNull(),
  providerId: int("providerId"),
  providerName: varchar("providerName", { length: 255 }).notNull(),
  purchasePrice: varchar("purchasePrice", { length: 20 }).notNull(),
  status: varchar("status", { length: 50 }).default("active").notNull(), // active, used, expired, refunded
  expiryDate: timestamp("expiryDate").notNull(),
  usedDate: timestamp("usedDate"),
  refundedDate: timestamp("refundedDate"),
  refundAmount: varchar("refundAmount", { length: 20 }),
  moneyBackGuarantee: boolean("moneyBackGuarantee").default(true),
  voucherCode: varchar("voucherCode", { length: 50 }),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow(),
});

export type ProcedureVoucher = typeof procedureVouchers.$inferSelect;
export type InsertProcedureVoucher = typeof procedureVouchers.$inferInsert;

/**
 * CareCredit Integration table
 * Tracks CareCredit applications and financing options
 */
export const careCreditApplications = mysqlTable("careCreditApplications", {
  id: int("id").autoincrement().primaryKey(),
  userAccountId: int("userAccountId").notNull(),
  applicationId: varchar("applicationId", { length: 100 }).unique(),
  status: varchar("status", { length: 50 }).default("pending").notNull(), // pending, prequalified, approved, denied, completed
  prequalificationScore: varchar("prequalificationScore", { length: 50 }),
  approvalAmount: varchar("approvalAmount", { length: 20 }),
  apr: varchar("apr", { length: 10 }),
  promotionalTerm: varchar("promotionalTerm", { length: 50 }),
  cardNumber: varchar("cardNumber", { length: 50 }), // masked
  expiryDate: timestamp("expiryDate"),
  applicationDate: timestamp("applicationDate").defaultNow(),
  approvalDate: timestamp("approvalDate"),
  denialReason: text("denialReason"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow(),
});

export type CareCreditApplication = typeof careCreditApplications.$inferSelect;
export type InsertCareCreditApplication = typeof careCreditApplications.$inferInsert;
