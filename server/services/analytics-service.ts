import { getDb } from "@/server/db";
import { analytics, type InsertAnalytics } from "@/drizzle/schema";
import { eq } from "drizzle-orm";

export interface TrackEventParams {
  userAccountId: number;
  eventType: string;
  action: string;
  serviceType?: string;
  insuranceCarrier?: string;
  selectedOption?: string;
  metadata?: Record<string, any>;
}

export class AnalyticsService {
  static async trackEvent(params: TrackEventParams) {
    const db = await getDb();
    if (!db) throw new Error("Database not available");
    
    const result = await db.insert(analytics).values({
      userAccountId: params.userAccountId,
      eventType: params.eventType,
      action: params.action,
      serviceType: params.serviceType || "none",
      insuranceCarrier: params.insuranceCarrier,
      selectedOption: params.selectedOption,
      metadata: params.metadata ? JSON.stringify(params.metadata) : null,
    });

    return result;
  }

  static async getEventsByUser(userAccountId: number, eventType?: string) {
    const db = await getDb();
    if (!db) throw new Error("Database not available");
    
    if (eventType) {
      return db
        .select()
        .from(analytics)
        .where(
          eq(analytics.userAccountId, userAccountId)
        );
    }

    return db
      .select()
      .from(analytics)
      .where(eq(analytics.userAccountId, userAccountId));
  }

  static async getMobileCarePopupAnalytics(userAccountId: number) {
    const db = await getDb();
    if (!db) throw new Error("Database not available");
    
    return db
      .select()
      .from(analytics)
      .where(
        eq(analytics.userAccountId, userAccountId)
      );
  }
}
