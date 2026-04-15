import { router, publicProcedure } from "../_core/trpc";
import { z } from "zod";
import {
  getVendorsByCategory,
  getVendorDetails,
  getProcedurePricing,
  getVendorsByLocation,
  compareProcedurePricing,
  getNearbyVendors,
  calculateSavings,
} from "../services/vendor-service.js";

export const vendorRouter = router({
  /**
   * Get all vendors in a category (imaging, lab, etc.)
   */
  getByCategory: publicProcedure
    .input(z.object({ category: z.enum(["imaging", "lab", "pharmacy", "dpc", "urgent_care"]) }))
    .query(async ({ input }) => {
      return getVendorsByCategory(input.category);
    }),

  /**
   * Get vendor details with pricing and locations
   */
  getDetails: publicProcedure.input(z.object({ vendorId: z.number() })).query(async ({ input }) => {
    return getVendorDetails(input.vendorId);
  }),

  /**
   * Get pricing for a specific procedure at a vendor
   */
  getProcedurePricing: publicProcedure
    .input(z.object({ vendorId: z.number(), procedureCode: z.string() }))
    .query(async ({ input }) => {
      const pricing = await getProcedurePricing(input.vendorId, input.procedureCode);
      return pricing && pricing.length > 0 ? pricing[0] : null;
    }),

  /**
   * Get vendors by location (state)
   */
  getByLocation: publicProcedure
    .input(z.object({ state: z.string(), category: z.enum(["imaging", "lab", "pharmacy", "dpc", "urgent_care"]).optional() }))
    .query(async ({ input }) => {
      return getVendorsByLocation(input.state, input.category);
    }),

  /**
   * Compare pricing across vendors for a procedure
   */
  comparePricing: publicProcedure
    .input(z.object({ procedureCode: z.string(), category: z.enum(["imaging", "lab", "pharmacy", "dpc", "urgent_care"]).optional() }))
    .query(async ({ input }) => {
      return compareProcedurePricing(input.procedureCode, input.category);
    }),

  /**
   * Get nearby vendors
   */
  getNearby: publicProcedure
    .input(z.object({ state: z.string(), category: z.enum(["imaging", "lab", "pharmacy", "dpc", "urgent_care"]).optional() }))
    .query(async ({ input }) => {
      return getNearbyVendors(input.state, input.category);
    }),

  /**
   * Calculate savings for a procedure
   */
  calculateSavings: publicProcedure
    .input(z.object({ cashPrice: z.number(), hospitalPrice: z.number().optional(), insurancePrice: z.number().optional() }))
    .query(({ input }) => {
      return calculateSavings(input.cashPrice, input.hospitalPrice, input.insurancePrice);
    }),
});
