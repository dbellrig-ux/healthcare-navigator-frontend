import axios, { AxiosInstance } from "axios";
import {
  RxPricingResult,
  RxSearchResult,
  CopayInfo,
  Medication,
  Pharmacy,
  RxUtilityPricingResponse,
  RxUtilityCopayResponse,
} from "../../lib/rx-types";
import { cache, CACHE_TTL } from "../cache";

/**
 * RxUtility Service
 * Handles all interactions with RxUtility APIs for prescription pricing
 */
export class RxUtilityService {
  private client: AxiosInstance;
  private apiKey: string;
  private apiUrl: string;

  constructor(apiKey?: string, apiUrl?: string) {
    this.apiKey = apiKey || process.env.RXUTILITY_API_KEY || "";
    this.apiUrl = apiUrl || process.env.RXUTILITY_API_URL || "https://api.rxutility.com";

    if (!this.apiKey) {
      console.warn("RXUTILITY_API_KEY not configured. RxUtility API calls will fail.");
    }

    this.client = axios.create({
      baseURL: this.apiUrl,
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      timeout: 30000,
    });
  }

  /**
   * Search for medication prices across all discount cards and cash prices
   */
  async searchMedicationPrices(
    medicationName: string,
    quantity: number,
    latitude?: number,
    longitude?: number,
    zipCode?: string
  ): Promise<RxSearchResult> {
    const cacheKey = `rx:search:${medicationName}:${quantity}:${zipCode || "all"}`;

    // Check cache first
    const cached = cache.get<RxSearchResult>(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const response = await this.client.get("/medications/search", {
        params: {
          name: medicationName,
          quantity,
          latitude,
          longitude,
          zip_code: zipCode,
        },
      });

      const results = this.parseSearchResults(response.data);
      cache.set(cacheKey, results, CACHE_TTL.PRICING);
      return results;
    } catch (error) {
      console.error("Error searching medication prices:", error);
      throw new Error("Failed to search medication prices");
    }
  }

  /**
   * Get prices for a specific medication at specific pharmacies
   */
  async getPricesAtPharmacies(
    medicationName: string,
    quantity: number,
    pharmacyIds: string[]
  ): Promise<RxPricingResult[]> {
    try {
      const response = await this.client.post("/prices/compare", {
        medication_name: medicationName,
        quantity,
        pharmacy_ids: pharmacyIds,
      });

      return response.data.results.map((r: RxUtilityPricingResponse) =>
        this.parsePricingResult(r)
      );
    } catch (error) {
      console.error("Error getting pharmacy prices:", error);
      throw new Error("Failed to get pharmacy prices");
    }
  }

  /**
   * Get copay coupon information for a medication
   */
  async getCopayInfo(medicationName: string): Promise<CopayInfo[]> {
    const cacheKey = `rx:copay:${medicationName}`;

    // Check cache first
    const cached = cache.get<CopayInfo[]>(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const response = await this.client.get("/coupons/copay", {
        params: {
          medication_name: medicationName,
        },
      });

      const coupons = response.data.coupons.map((c: RxUtilityCopayResponse) => ({
        medication: c.medication,
        manufacturer: c.manufacturer,
        copayAmount: c.copay_amount,
        couponCode: c.coupon_code,
        expirationDate: c.expiration_date,
        restrictions: c.restrictions,
      }));

      cache.set(cacheKey, coupons, CACHE_TTL.PRICING);
      return coupons;
    } catch (error) {
      console.error("Error getting copay info:", error);
      return [];
    }
  }

  /**
   * Search for pharmacies by location
   */
  async searchPharmacies(
    latitude: number,
    longitude: number,
    radiusMiles: number = 10
  ): Promise<Pharmacy[]> {
    const cacheKey = `rx:pharmacies:${latitude}:${longitude}:${radiusMiles}`;

    // Check cache first
    const cached = cache.get<Pharmacy[]>(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const response = await this.client.get("/pharmacies/search", {
        params: {
          latitude,
          longitude,
          radius_miles: radiusMiles,
        },
      });

      const pharmacies = response.data.pharmacies.map((p: any) => ({
        id: p.id,
        name: p.name,
        address: p.address,
        city: p.city,
        state: p.state,
        zipCode: p.zip_code,
        phone: p.phone,
        distance: p.distance,
        latitude: p.latitude,
        longitude: p.longitude,
      }));

      cache.set(cacheKey, pharmacies, CACHE_TTL.PRICING);
      return pharmacies;
    } catch (error) {
      console.error("Error searching pharmacies:", error);
      return [];
    }
  }

  /**
   * Get all available discount cards for a medication
   */
  async getDiscountCards(medicationName: string, quantity: number): Promise<any[]> {
    try {
      const response = await this.client.get("/discount-cards", {
        params: {
          medication_name: medicationName,
          quantity,
        },
      });

      return response.data.cards || [];
    } catch (error) {
      console.error("Error getting discount cards:", error);
      return [];
    }
  }

  /**
   * Compare prices across all sources for a medication
   */
  async comparePrices(
    medicationName: string,
    quantity: number,
    zipCode?: string
  ): Promise<{
    medication: Medication;
    lowestPrice: number;
    bestOption: string;
    allPrices: RxPricingResult[];
  }> {
    try {
      const searchResults = await this.searchMedicationPrices(
        medicationName,
        quantity,
        undefined,
        undefined,
        zipCode
      );

      const lowestPrice = Math.min(...searchResults.results.map((r) => r.bestPrice));
      const bestResult = searchResults.results.find((r) => r.bestPrice === lowestPrice);

      return {
        medication: searchResults.medication,
        lowestPrice,
        bestOption: bestResult?.bestOption || "cash",
        allPrices: searchResults.results,
      };
    } catch (error) {
      console.error("Error comparing prices:", error);
      throw error;
    }
  }

  /**
   * Parse RxUtility pricing response
   */
  private parsePricingResult(data: RxUtilityPricingResponse): RxPricingResult {
    const prices: any = {};

    if (data.prices.goodrx_price) {
      prices.goodrx = {
        source: "goodrx" as const,
        price: data.prices.goodrx_price,
        couponAvailable: data.coupon_available,
      };
    }

    if (data.prices.singlecare_price) {
      prices.singlecare = {
        source: "singlecare" as const,
        price: data.prices.singlecare_price,
        couponAvailable: data.coupon_available,
      };
    }

    if (data.prices.rxsaver_price) {
      prices.rxsaver = {
        source: "rxsaver" as const,
        price: data.prices.rxsaver_price,
        couponAvailable: data.coupon_available,
      };
    }

    if (data.prices.cash_price) {
      prices.cash = {
        source: "cash" as const,
        price: data.prices.cash_price,
        couponAvailable: false,
      };
    }

    if (data.prices.copay_price) {
      prices.copay = {
        source: "copay" as const,
        price: data.prices.copay_price,
        couponAvailable: data.coupon_available,
      };
    }

    return {
      medication: {
        name: data.medication.name,
        strength: data.medication.strength,
        quantity: data.medication.quantity,
        form: data.medication.form,
      },
      pharmacy: {
        id: data.pharmacy.id,
        name: data.pharmacy.name,
        address: data.pharmacy.address,
        city: "",
        state: "",
        zipCode: "",
        phone: "",
        distance: data.pharmacy.distance,
      },
      prices,
      bestPrice: data.best_price,
      bestOption: data.best_option as any,
      savings: data.savings,
      savingsPercentage: (data.savings / data.best_price) * 100,
    };
  }

  /**
   * Parse search results
   */
  private parseSearchResults(data: any): RxSearchResult {
    const results = data.results.map((r: RxUtilityPricingResponse) =>
      this.parsePricingResult(r)
    );

    const averagePrice =
      results.reduce((sum: number, r: RxPricingResult) => sum + r.bestPrice, 0) /
      results.length;

    return {
      medication: {
        name: data.medication.name,
        strength: data.medication.strength,
        quantity: data.medication.quantity,
        form: data.medication.form,
      },
      results,
      totalPharmacies: results.length,
      averagePrice,
    };
  }

  /**
   * Clear cache (useful for testing)
   */
  clearCache(): void {
    cache.clear();
  }

  /**
   * Get lowest prices sorted by distance (automatic location discovery)
   */
  async getLowestPricesByDistance(
    medicationName: string,
    quantity: number,
    zipCode?: string,
    radiusMiles: number = 10
  ): Promise<{
    medication: Medication;
    lowestPrice: number;
    lowestPricePharmacy: Pharmacy;
    nearbyPharmacies: (Pharmacy & { price: number; savings: number })[];
  } | null> {
    try {
      // Get prices at nearby pharmacies
      const pharmacies = await this.searchPharmacies(0, 0, radiusMiles);
      if (!pharmacies || pharmacies.length === 0) {
        return null;
      }

      // Get prices for each pharmacy
      const results = await this.getPricesAtPharmacies(
        medicationName,
        quantity,
        pharmacies.map((p) => p.id)
      );

      if (!results || results.length === 0) {
        return null;
      }

      // Sort by price and distance
      const sortedResults = results.sort((a, b) => {
        const priceDiff = a.bestPrice - b.bestPrice;
        if (priceDiff !== 0) return priceDiff;
        const distA = a.pharmacy.distance || 0;
        const distB = b.pharmacy.distance || 0;
        return distA - distB;
      });

      const lowestResult = sortedResults[0];
      const nearbyPharmacies = sortedResults.map((r) => ({
        ...r.pharmacy,
        price: r.bestPrice,
        savings: r.savings,
      }));

      return {
        medication: lowestResult.medication,
        lowestPrice: lowestResult.bestPrice,
        lowestPricePharmacy: lowestResult.pharmacy,
        nearbyPharmacies,
      };
    } catch (error) {
      console.error("Error getting lowest prices by distance:", error);
      return null;
    }
  }

  /**
   * Get prices sorted by distance for multiple medications
   */
  async compareMultipleMedicationsByDistance(
    medications: Array<{ name: string; quantity: number }>,
    zipCode?: string,
    radiusMiles: number = 10
  ): Promise<
    Array<{
      medication: Medication;
      lowestPrice: number;
      lowestPricePharmacy: Pharmacy;
      nearbyPharmacies: (Pharmacy & { price: number; savings: number })[];
    }>
  > {
    const results = [];

    for (const med of medications) {
      const result = await this.getLowestPricesByDistance(
        med.name,
        med.quantity,
        zipCode,
        radiusMiles
      );
      if (result) {
        results.push(result);
      }
    }

    return results;
  }

  /**
   * Get pharmacy prices with all details (name, address, hours, phone)
   */
  async getPharmacyPricesWithDetails(
    medicationName: string,
    quantity: number,
    zipCode?: string
  ): Promise<
    Array<{
      pharmacyId: string;
      pharmacyName: string;
      address: string;
      city: string;
      state: string;
      zipCode: string;
      phone?: string;
      distance: number;
      price: number;
      savings: number;
      bestOption: string;
    }>
  > {
    try {
      const searchResults = await this.searchMedicationPrices(
        medicationName,
        quantity,
        undefined,
        undefined,
        zipCode
      );

      if (!searchResults || !searchResults.results) {
        return [];
      }

      // Sort by price
      const sorted = [...searchResults.results].sort(
        (a, b) => a.bestPrice - b.bestPrice
      );

      return sorted.map((r) => ({
        pharmacyId: r.pharmacy.id,
        pharmacyName: r.pharmacy.name,
        address: r.pharmacy.address,
        city: r.pharmacy.city,
        state: r.pharmacy.state,
        zipCode: r.pharmacy.zipCode,
        phone: r.pharmacy.phone || "",
        distance: r.pharmacy.distance || 0,
        price: r.bestPrice,
        savings: r.savings,
        bestOption: r.bestOption,
      }));
    } catch (error) {
      console.error("Error getting pharmacy prices with details:", error);
      return [];
    }
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<boolean> {
    try {
      const response = await this.client.get("/health");
      return response.status === 200;
    } catch (error) {
      console.error("RxUtility API health check failed:", error);
      return false;
    }
  }
}

// Singleton instance
export const rxutilityService = new RxUtilityService();
