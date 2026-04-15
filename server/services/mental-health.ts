/**
 * Mental Health Service
 * Handles mental health provider pricing and availability
 */

import { cache, CACHE_TTL } from "../cache";
import type { MentalHealthServiceOption } from "../../lib/virtual-care-types";

const MENTAL_HEALTH_PROVIDERS: Record<string, MentalHealthServiceOption> = {
  talkspace: {
    id: "talkspace",
    name: "Talkspace",
    description: "#1 rated online therapy with 1M+ users",

    pricing: {
      weekly: {
        cash: 69,
        insurance: 0,
        insuranceCopay: 20,
      },
      monthly: {
        cash: 299,
        insurance: 0,
        insuranceCopay: 0,
      },
    },

    therapyTypes: [
      "Individual Therapy",
      "Couples Therapy",
      "Teen Therapy",
      "Psychiatry",
      "Medication Management",
    ],
    psychiatryAvailable: true,
    medicationManagement: true,

    website: "https://www.talkspace.com",
    providerCount: 85000,
    specializations: [
      "Depression",
      "Anxiety",
      "Relationships",
      "Trauma",
      "PTSD",
      "OCD",
      "Eating Disorders",
      "Parenting",
      "LGBTQIA+",
      "Chronic Illness",
    ],
    features: [
      "Video sessions",
      "Phone sessions",
      "Unlimited messaging",
      "Fast matching (2 days)",
      "Easy provider switching",
      "Insurance integration",
      "Personalized podcasts",
    ],

    rating: 4.8,
    reviewCount: 60000,
  },

  betterhelp: {
    id: "betterhelp",
    name: "BetterHelp",
    description: "Affordable online therapy with large provider network",

    pricing: {
      weekly: {
        cash: 60,
        insurance: 0,
        insuranceCopay: 15,
      },
      monthly: {
        cash: 240,
        insurance: 0,
        insuranceCopay: 0,
      },
    },

    therapyTypes: [
      "Individual Therapy",
      "Couples Therapy",
      "Teen Therapy (Limited)",
    ],
    psychiatryAvailable: false,
    medicationManagement: false,

    website: "https://www.betterhelp.com",
    providerCount: 30000,
    specializations: [
      "Anxiety",
      "Depression",
      "Relationships",
      "Stress",
      "Family Conflict",
      "Grief",
      "Self-Esteem",
      "Workplace Issues",
    ],
    features: [
      "Video sessions",
      "Phone sessions",
      "Chat sessions",
      "Flexible scheduling",
      "Easy provider switching",
      "Affordable pricing",
      "Mobile app",
    ],

    rating: 4.6,
    reviewCount: 50000,
  },
};

export class MentalHealthService {
  /**
   * Get all mental health providers
   */
  async getAllProviders(): Promise<MentalHealthServiceOption[]> {
    const cacheKey = "mental-health:all-providers";

    const cached = cache.get<MentalHealthServiceOption[]>(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const providers = Object.values(MENTAL_HEALTH_PROVIDERS);
      cache.set(cacheKey, providers, CACHE_TTL.PRICING);
      return providers;
    } catch (error) {
      console.error("Error getting mental health providers:", error);
      return [];
    }
  }

  /**
   * Get provider by ID
   */
  async getProvider(providerId: string): Promise<MentalHealthServiceOption | null> {
    const cacheKey = `mental-health:provider:${providerId}`;

    const cached = cache.get<MentalHealthServiceOption | null>(cacheKey);
    if (cached !== undefined) {
      return cached;
    }

    try {
      const provider = MENTAL_HEALTH_PROVIDERS[providerId] || null;
      cache.set(cacheKey, provider, CACHE_TTL.PRICING);
      return provider;
    } catch (error) {
      console.error("Error getting mental health provider:", error);
      return null;
    }
  }

  /**
   * Get pricing for a provider (weekly)
   */
  async getWeeklyPricing(
    providerId: string,
    userHasInsurance: boolean
  ): Promise<{ cash: number; insurance: number; copay: number } | null> {
    const provider = await this.getProvider(providerId);
    if (!provider) return null;

    return {
      cash: provider.pricing.weekly.cash,
      insurance: provider.pricing.weekly.insurance,
      copay: provider.pricing.weekly.insuranceCopay,
    };
  }

  /**
   * Get pricing for a provider (monthly)
   */
  async getMonthlyPricing(
    providerId: string,
    userHasInsurance: boolean
  ): Promise<{ cash: number; insurance: number; copay: number } | null> {
    const provider = await this.getProvider(providerId);
    if (!provider || !provider.pricing.monthly) return null;

    return {
      cash: provider.pricing.monthly.cash,
      insurance: provider.pricing.monthly.insurance,
      copay: provider.pricing.monthly.insuranceCopay,
    };
  }

  /**
   * Compare all providers by price (weekly)
   */
  async compareByPrice(userHasInsurance: boolean): Promise<
    Array<{
      provider: MentalHealthServiceOption;
      weeklyPrice: number;
      monthlyPrice?: number;
      savings?: number;
    }>
  > {
    const providers = await this.getAllProviders();

    const comparison = providers.map((provider) => {
      const weeklyPrice = userHasInsurance
        ? provider.pricing.weekly.insuranceCopay
        : provider.pricing.weekly.cash;

      const monthlyPrice = provider.pricing.monthly
        ? userHasInsurance
          ? provider.pricing.monthly.insuranceCopay
          : provider.pricing.monthly.cash
        : undefined;

      const savings = userHasInsurance
        ? provider.pricing.weekly.cash - weeklyPrice
        : 0;

      return {
        provider,
        weeklyPrice,
        monthlyPrice,
        savings: savings > 0 ? savings : undefined,
      };
    });

    // Sort by price (lowest first)
    return comparison.sort((a, b) => a.weeklyPrice - b.weeklyPrice);
  }

  /**
   * Find best option for user
   */
  async findBestOption(
    userHasInsurance: boolean
  ): Promise<MentalHealthServiceOption | null> {
    const comparison = await this.compareByPrice(userHasInsurance);
    return comparison.length > 0 ? comparison[0].provider : null;
  }

  /**
   * Get providers with psychiatry
   */
  async getProvidersWithPsychiatry(): Promise<MentalHealthServiceOption[]> {
    const providers = await this.getAllProviders();
    return providers.filter((p) => p.psychiatryAvailable);
  }

  /**
   * Get providers by specialization
   */
  async getProvidersBySpecialization(
    specialization: string
  ): Promise<MentalHealthServiceOption[]> {
    const providers = await this.getAllProviders();
    return providers.filter((p) =>
      p.specializations.some((s) =>
        s.toLowerCase().includes(specialization.toLowerCase())
      )
    );
  }

  /**
   * Calculate savings between insurance and cash (weekly)
   */
  calculateWeeklySavings(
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
   * Calculate savings between insurance and cash (monthly)
   */
  calculateMonthlySavings(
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

export const mentalHealthService = new MentalHealthService();
