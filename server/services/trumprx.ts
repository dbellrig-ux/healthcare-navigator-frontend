/**
 * TrumpRx Service
 * Handles TrumpRx pricing data integration
 * TrumpRx is a government platform with Most-Favored-Nation pricing
 */

import { cache, CACHE_TTL } from "../cache";

export interface TrumpRxMedication {
  name: string;
  manufacturer: string;
  price: number;
  strength?: string;
  quantity?: number;
  directLink: string;
  savings: number;
  savingsPercentage: number;
}

/**
 * Known TrumpRx medications and prices
 * This database will be updated as more manufacturers join the program
 * In production, this should be fetched from an API or database
 */
const TRUMPRX_MEDICATIONS: Record<string, TrumpRxMedication> = {
  // AstraZeneca medications
  "plavix-75mg": {
    name: "Plavix (Clopidogrel)",
    manufacturer: "Sanofi",
    price: 16.0,
    strength: "75mg",
    quantity: 30,
    directLink: "https://trumprx.gov/medications/plavix",
    savings: 740.0,
    savingsPercentage: 97.9,
  },

  // Merck medications
  "januvia-100mg": {
    name: "Januvia (Sitagliptin)",
    manufacturer: "Merck",
    price: 100.0,
    strength: "100mg",
    quantity: 30,
    directLink: "https://trumprx.gov/medications/januvia",
    savings: 230.0,
    savingsPercentage: 69.7,
  },

  // Eli Lilly - Insulin medications
  "humalog-100": {
    name: "Humalog (Insulin Lispro)",
    manufacturer: "Eli Lilly",
    price: 35.0,
    strength: "100 units/mL",
    quantity: 10,
    directLink: "https://trumprx.gov/medications/humalog",
    savings: 265.0,
    savingsPercentage: 88.3,
  },

  // Add more medications as they join TrumpRx
};

export class TrumpRxService {
  /**
   * Search for a medication on TrumpRx
   */
  async searchMedication(
    medicationName: string,
    strength?: string
  ): Promise<TrumpRxMedication | null> {
    const cacheKey = `trumprx:search:${medicationName}:${strength || "all"}`;

    // Check cache first
    const cached = cache.get<TrumpRxMedication | null>(cacheKey);
    if (cached !== undefined) {
      return cached;
    }

    try {
      // Search in known medications
      const searchKey = `${medicationName.toLowerCase()}-${strength || ""}`.replace(/\s+/g, "-");

      for (const [key, med] of Object.entries(TRUMPRX_MEDICATIONS)) {
        if (
          key.includes(medicationName.toLowerCase()) ||
          med.name.toLowerCase().includes(medicationName.toLowerCase())
        ) {
          if (!strength || med.strength?.includes(strength)) {
            cache.set(cacheKey, med, CACHE_TTL.PRICING);
            return med;
          }
        }
      }

      cache.set(cacheKey, null, CACHE_TTL.PRICING);
      return null;
    } catch (error) {
      console.error("Error searching TrumpRx medication:", error);
      return null;
    }
  }

  /**
   * Get all available TrumpRx medications
   */
  async getAllMedications(): Promise<TrumpRxMedication[]> {
    const cacheKey = "trumprx:all-medications";

    // Check cache first
    const cached = cache.get<TrumpRxMedication[]>(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const medications = Object.values(TRUMPRX_MEDICATIONS);
      cache.set(cacheKey, medications, CACHE_TTL.PRICING);
      return medications;
    } catch (error) {
      console.error("Error getting TrumpRx medications:", error);
      return [];
    }
  }

  /**
   * Check if a medication is available on TrumpRx
   */
  async isAvailable(medicationName: string): Promise<boolean> {
    const medication = await this.searchMedication(medicationName);
    return medication !== null;
  }

  /**
   * Get TrumpRx price for a medication
   */
  async getPrice(medicationName: string, strength?: string): Promise<number | null> {
    const medication = await this.searchMedication(medicationName, strength);
    return medication ? medication.price : null;
  }

  /**
   * Get TrumpRx direct link for a medication
   */
  async getDirectLink(medicationName: string): Promise<string | null> {
    const medication = await this.searchMedication(medicationName);
    return medication ? medication.directLink : null;
  }

  /**
   * Calculate savings compared to cash price
   */
  calculateSavings(cashPrice: number, trumprxPrice: number): {
    savings: number;
    savingsPercentage: number;
  } {
    const savings = cashPrice - trumprxPrice;
    const savingsPercentage = (savings / cashPrice) * 100;

    return {
      savings: Math.max(0, savings),
      savingsPercentage: Math.max(0, savingsPercentage),
    };
  }

  /**
   * Add a new TrumpRx medication to the database
   * (For future API integration)
   */
  addMedication(key: string, medication: TrumpRxMedication): void {
    TRUMPRX_MEDICATIONS[key] = medication;
    cache.clear(); // Clear cache when adding new medication
  }

  /**
   * Update an existing TrumpRx medication
   */
  updateMedication(key: string, updates: Partial<TrumpRxMedication>): void {
    if (TRUMPRX_MEDICATIONS[key]) {
      TRUMPRX_MEDICATIONS[key] = {
        ...TRUMPRX_MEDICATIONS[key],
        ...updates,
      };
      cache.clear(); // Clear cache when updating
    }
  }

  /**
   * Clear cache
   */
  clearCache(): void {
    cache.clear();
  }
}

// Singleton instance
export const trumprxService = new TrumpRxService();
