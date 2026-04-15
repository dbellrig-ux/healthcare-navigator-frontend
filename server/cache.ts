/**
 * Simple in-memory cache with TTL support
 * In production, this should be replaced with Redis
 */

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

class Cache {
  private store: Map<string, CacheEntry<any>> = new Map();

  /**
   * Set a value in cache with TTL (in seconds)
   */
  set<T>(key: string, value: T, ttlSeconds: number = 3600): void {
    const expiresAt = Date.now() + ttlSeconds * 1000;
    this.store.set(key, { value, expiresAt });
  }

  /**
   * Get a value from cache
   */
  get<T>(key: string): T | null {
    const entry = this.store.get(key);

    if (!entry) {
      return null;
    }

    // Check if expired
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }

    return entry.value as T;
  }

  /**
   * Check if key exists and is not expired
   */
  has(key: string): boolean {
    const entry = this.store.get(key);

    if (!entry) {
      return false;
    }

    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return false;
    }

    return true;
  }

  /**
   * Delete a value from cache
   */
  delete(key: string): boolean {
    return this.store.delete(key);
  }

  /**
   * Clear all cache
   */
  clear(): void {
    this.store.clear();
  }

  /**
   * Get cache size
   */
  size(): number {
    return this.store.size;
  }
}

// Singleton instance
export const cache = new Cache();

/**
 * Cache key generators for different data types
 */
export const cacheKeys = {
  // Pricing data - cache for 24 hours
  serifRates: (procedureCode: string, payerId: string) =>
    `serif:rates:${procedureCode}:${payerId}`,
  serifDistributions: (procedureCode: string, geography: string) =>
    `serif:distributions:${procedureCode}:${geography}`,
  serifProviders: (procedureCode: string, geography: string) =>
    `serif:providers:${procedureCode}:${geography}`,

  // Eligibility data - cache for 1 hour
  pverifyEligibility: (memberId: string, payerId: string) =>
    `pverify:eligibility:${memberId}:${payerId}`,
  pverifyEstimation: (memberId: string, procedureCode: string) =>
    `pverify:estimation:${memberId}:${procedureCode}`,

  // Provider networks - cache for 7 days
  providerNetworks: (npi: string) => `networks:${npi}`,
};

/**
 * Cache TTL constants (in seconds)
 */
export const CACHE_TTL = {
  PRICING: 24 * 60 * 60, // 24 hours
  ELIGIBILITY: 60 * 60, // 1 hour
  NETWORKS: 7 * 24 * 60 * 60, // 7 days
  SHORT: 5 * 60, // 5 minutes
};
