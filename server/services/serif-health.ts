import axios, { AxiosInstance } from "axios";
import {
  SerifHealthRate,
  SerifHealthDistribution,
  SerifHealthProvider,
  SerifHealthSearchResult,
} from "../../lib/api-types";
import { cache, cacheKeys, CACHE_TTL } from "../cache";

/**
 * Serif Health API Service
 * Handles all interactions with Serif Health pricing APIs
 */
export class SerifHealthService {
  private client: AxiosInstance;
  private apiKey: string;
  private apiUrl: string;

  constructor(apiKey?: string, apiUrl?: string) {
    this.apiKey = apiKey || process.env.SERIF_HEALTH_API_KEY || "";
    this.apiUrl = apiUrl || process.env.SERIF_HEALTH_API_URL || "https://api.serifhealth.com";

    if (!this.apiKey) {
      console.warn("SERIF_HEALTH_API_KEY not configured. Serif Health API calls will fail.");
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
   * Search for providers by procedure, geography, and network
   */
  async searchProviders(
    procedureCode: string,
    geography: string,
    payerId?: string
  ): Promise<SerifHealthProvider[]> {
    const cacheKey = cacheKeys.serifProviders(procedureCode, geography);

    // Check cache first
    const cached = cache.get<SerifHealthProvider[]>(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const response = await this.client.get("/providers/search", {
        params: {
          procedure_code: procedureCode,
          geography,
          payer_id: payerId,
        },
      });

      const providers = response.data.providers || [];
      cache.set(cacheKey, providers, CACHE_TTL.PRICING);
      return providers;
    } catch (error) {
      console.error("Error searching providers:", error);
      throw new Error("Failed to search providers");
    }
  }

  /**
   * Get negotiated rates for a specific provider and procedure
   */
  async getRates(
    procedureCode: string,
    providerNpi: string,
    payerId: string
  ): Promise<SerifHealthRate[]> {
    const cacheKey = cacheKeys.serifRates(procedureCode, payerId);

    // Check cache first
    const cached = cache.get<SerifHealthRate[]>(cacheKey);
    if (cached) {
      return cached.filter((r) => r.providerNpi === providerNpi);
    }

    try {
      const response = await this.client.get("/rates", {
        params: {
          procedure_code: procedureCode,
          provider_npi: providerNpi,
          payer_id: payerId,
        },
      });

      const rates = response.data.rates || [];
      cache.set(cacheKey, rates, CACHE_TTL.PRICING);
      return rates;
    } catch (error) {
      console.error("Error fetching rates:", error);
      throw new Error("Failed to fetch rates");
    }
  }

  /**
   * Get market median and distribution data for a procedure
   */
  async getMarketDistribution(
    procedureCode: string,
    geography: string
  ): Promise<SerifHealthDistribution[]> {
    const cacheKey = cacheKeys.serifDistributions(procedureCode, geography);

    // Check cache first
    const cached = cache.get<SerifHealthDistribution[]>(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const response = await this.client.get("/distributions", {
        params: {
          procedure_code: procedureCode,
          geography,
        },
      });

      const distributions = response.data.distributions || [];
      cache.set(cacheKey, distributions, CACHE_TTL.PRICING);
      return distributions;
    } catch (error) {
      console.error("Error fetching distributions:", error);
      throw new Error("Failed to fetch market distribution");
    }
  }

  /**
   * Check provider network status across payers
   */
  async checkNetworkStatus(providerNpi: string, payerId: string): Promise<boolean> {
    try {
      const response = await this.client.get(`/providers/${providerNpi}/networks`, {
        params: {
          payer_id: payerId,
        },
      });

      return response.data.inNetwork === true;
    } catch (error) {
      console.error("Error checking network status:", error);
      return false;
    }
  }

  /**
   * Search for procedures by code or name
   */
  async searchProcedures(query: string): Promise<any[]> {
    try {
      const response = await this.client.get("/procedures/search", {
        params: {
          q: query,
        },
      });

      return response.data.procedures || [];
    } catch (error) {
      console.error("Error searching procedures:", error);
      return [];
    }
  }

  /**
   * Get comprehensive pricing information for a procedure
   */
  async getPricingInfo(
    procedureCode: string,
    providerNpi: string,
    geography: string,
    payerId: string
  ): Promise<{
    rates: SerifHealthRate[];
    distribution: SerifHealthDistribution[];
    inNetwork: boolean;
  }> {
    try {
      const [rates, distribution, inNetwork] = await Promise.all([
        this.getRates(procedureCode, providerNpi, payerId),
        this.getMarketDistribution(procedureCode, geography),
        this.checkNetworkStatus(providerNpi, payerId),
      ]);

      return {
        rates,
        distribution,
        inNetwork,
      };
    } catch (error) {
      console.error("Error getting pricing info:", error);
      throw error;
    }
  }

  /**
   * Clear cache (useful for testing)
   */
  clearCache(): void {
    cache.clear();
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<boolean> {
    try {
      const response = await this.client.get("/health");
      return response.status === 200;
    } catch (error) {
      console.error("Serif Health API health check failed:", error);
      return false;
    }
  }
}

// Singleton instance
export const serifHealthService = new SerifHealthService();
