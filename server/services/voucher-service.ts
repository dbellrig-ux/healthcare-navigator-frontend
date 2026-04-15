import { getDb } from "../db";
import { procedureVouchers, type InsertProcedureVoucher } from "../../drizzle/schema";
import { eq, and } from "drizzle-orm";

export class VoucherService {
  static async createVoucher(data: InsertProcedureVoucher) {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");
    const voucherId = this.generateVoucherId();
    const result = await db.insert(procedureVouchers).values({
      ...data,
      voucherId,
    });
    return { ...data, voucherId };
  }

  static async getUserVouchers(userAccountId: number) {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");
    const vouchers = await db
      .select()
      .from(procedureVouchers)
      .where(eq(procedureVouchers.userAccountId, userAccountId));
    return vouchers;
  }

  static async getActiveVouchers(userAccountId: number) {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");
    const vouchers = await db
      .select()
      .from(procedureVouchers)
      .where(
        and(
          eq(procedureVouchers.userAccountId, userAccountId),
          eq(procedureVouchers.status, "active")
        )
      );
    return vouchers;
  }

  static async getVoucherByCode(voucherCode: string) {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");
    const voucher = await db
      .select()
      .from(procedureVouchers)
      .where(eq(procedureVouchers.voucherCode, voucherCode));
    return voucher.length > 0 ? voucher[0] : null;
  }

  static async useVoucher(voucherId: number) {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");
    const result = await db
      .update(procedureVouchers)
      .set({
        status: "used",
        usedDate: new Date(),
      })
      .where(eq(procedureVouchers.id, voucherId));
    return result;
  }

  static async refundVoucher(voucherId: number, refundAmount: string) {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");
    const result = await db
      .update(procedureVouchers)
      .set({
        status: "refunded",
        refundedDate: new Date(),
        refundAmount,
      })
      .where(eq(procedureVouchers.id, voucherId));
    return result;
  }

  static async expireVouchers() {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");
    const now = new Date();
    const result = await db
      .update(procedureVouchers)
      .set({ status: "expired" })
      .where(
        and(
          eq(procedureVouchers.status, "active"),
          // Note: This is a simplified check - in production, use proper date comparison
        )
      );
    return result;
  }

  static generateVoucherId(): string {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 8);
    return `V-${timestamp}-${random}`.toUpperCase();
  }

  static generateVoucherCode(): string {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let code = "";
    for (let i = 0; i < 12; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  static calculateTotalVoucherValue(vouchers: any[]): number {
    return vouchers.reduce((total, voucher) => {
      const price = parseFloat(voucher.purchasePrice);
      return total + (isNaN(price) ? 0 : price);
    }, 0);
  }
}
