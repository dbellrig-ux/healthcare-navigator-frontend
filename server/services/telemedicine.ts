/**
 * Telemedicine Service
 * Handles telemedicine provider pricing and availability
 */

import { cache, CACHE_TTL } from "../cache";
import type { TelemedicineProvider } from "../../lib/virtual-care-types";

const TELEMEDICINE_PROVIDERS: Record<string, TelemedicineProvider> = {
  teladoc: {
    id: "teladoc",
    name: "Teladoc Health",
    description: "24/7 virtual healthcare with comprehensive services",
    cashPrice: 89,
    insurancePrice: 0,
    insuranceCopay: 20,
    website: "https://www.teladochealth.com",
    availability: "24/7",
    waitTime: "15-30 minutes",
    features: [
      "Video consultations",
      "Phone consultations",
      "Prescription services",
      "Mental health support",
      "Chronic condition management",
      "Dermatology",
      "Nutrition",
    ],
    specialties: [
      "General Practice",
      "Urgent Care",
      "Mental Health",
      "Dermatology",
      "Nutrition",
    ],
  },

  amwell: {
    id: "amwell",
    name: "Amwell",
    description: "On-demand telehealth with specialist network",
    cashPrice: 89,
    insurancePrice: 0,
    insuranceCopay: 25,
    website: "https://www.amwell.com",
    availability: "24/7",
    waitTime: "15-45 minutes",
    features: [
      "Video consultations",
      "Phone consultations",
      "Prescription services",
      "Specialist access",
      "Insurance integration",
      "Behavioral health",
    ],
    specialties: [
      "General Practice",
      "Behavioral Health",
      "Dermatology",
      "Orthopedics",
      "Cardiology",
    ],
  },

  mdlive: {
    id: "mdlive",
    name: "MDLive",
    description: "Affordable telemedicine with behavioral health focus",
    cashPrice: 75,
    insurancePrice: 0,
    insuranceCopay: 15,
    website: "https://www.mdlive.com",
    availability: "24/7",
    waitTime: "10-30 minutes",
    features: [
      "Video consultations",
      "Phone consultations",
      "Prescription services",
      "Behavioral health",
      "Urgent care",
      "Chronic disease management",
    ],
    specialties: [
      "General Practice",
      "Behavioral Health",
      "Urgent Care",
      "Cold & Flu",
      "Allergies",
    ],
  },

  sesame_care: {
    id: "sesame_care",
    name: "Sesame Care",
    description: "Affordable direct-pay telemedicine",
    cashPrice: 37,
    insurancePrice: 0,
    insuranceCopay: 20,
    website: "https://sesamecare.com",
    availability: "Same-day",
    waitTime: "Minutes to hours",
    features: [
      "Video consultations",
      "Prescription services",
      "Affordable pricing",
      "No insurance required",
      "Direct-pay model",
      "Fast access",
    ],
    specialties: [
      "General Practice",
      "Urgent Care",
      "Dermatology",
      "Mental Health",
    ],
  },
};

export class TelemedicineService {
  /**
   * Get all telemedicine providers
   */
  async getAllProviders(): Promise<TelemedicineProvider[]> {
    const cacheKey = "telemedicine:all-providers";

    const cached = cache.get<TelemedicineProvider[]>(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const providers = Object.values(TELEMEDICINE_PROVIDERS);
      cache.set(cacheKey, providers, CACHE_TTL.PRICING);
      return providers;
    } catch (error) {
      console.error("Error getting telemedicine providers:", error);
      return [];
    }
  }

  /**
   * Get provider by ID
   */
  async getProvider(providerId: string): Promise<TelemedicineProvider | null> {
    const cacheKey = `telemedicine:provider:${providerId}`;

    const cached = cache.get<TelemedicineProvider | null>(cacheKey);
    if (cached !== undefined) {
      return cached;
    }

    try {
      const provider = TELEMEDICINE_PROVIDERS[providerId] || null;
      cache.set(cacheKey, provider, CACHE_TTL.PRICING);
      return provider;
    } catch (error) {
      console.error("Error getting telemedicine provider:", error);
      return null;
    }
  }

  /**
   * Get pricing for a provider
   */
  async getPricing(
    providerId: string,
    userHasInsurance: boolean
  ): Promise<{ cash: number; insurance: number; copay: number } | null> {
    const provider = await this.getProvider(providerId);
    if (!provider) return null;

    return {
      cash: provider.cashPrice,
      insurance: provider.insurancePrice,
      copay: provider.insuranceCopay,
    };
  }

  /**
   * Compare all providers by price
   */
  async compareByPrice(userHasInsurance: boolean): Promise<
    Array<{
      provider: TelemedicineProvider;
      price: number;
      savings?: number;
    }>
  > {
    const providers = await this.getAllProviders();

    const comparison = providers.map((provider) => {
      const price = userHasInsurance ? provider.insuranceCopay : provider.cashPrice;
      const lowestCashPrice = Math.min(
        ...Object.values(TELEMEDICINE_PROVIDERS).map((p) => p.cashPrice)
      );
      const savings = userHasInsurance ? provider.cashPrice - price : 0;

      return {
        provider,
        price,
        savings: savings > 0 ? savings : undefined,
      };
    });

    // Sort by price (lowest first)
    return comparison.sort((a, b) => a.price - b.price);
  }

  /**
   * Find best option for user
   */
  async findBestOption(
    userHasInsurance: boolean
  ): Promise<TelemedicineProvider | null> {
    const comparison = await this.compareByPrice(userHasInsurance);
    return comparison.length > 0 ? comparison[0].provider : null;
  }

  /**
   * Get providers by specialty
   */
  async getProvidersBySpecialty(specialty: string): Promise<TelemedicineProvider[]> {
    const providers = await this.getAllProviders();
    return providers.filter((p) =>
      p.specialties.some((s) => s.toLowerCase().includes(specialty.toLowerCase()))
    );
  }

  /**
   * Calculate savings between insurance and cash
   */
  calculateSavings(
    cashPrice: number,
    insuranceCopay: number
  ): {
    savings: number;
    savingsPercentage: number;
  } {
    const savings = cashPrice - insuranceCopay;
    const savingsPercentage = (savings / cashPrice) * 100;

    return {
      savings: Math.max(0, savings),
      savingsPercentage: Math.max(0, savingsPercentage),
    };
  }

  /**
   * Clear cache
   */
  clearCache(): void {
    cache.clear();
  }
}

export const telemedicineService = new TelemedicineService();
