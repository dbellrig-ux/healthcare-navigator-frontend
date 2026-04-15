import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock fetch globally
const mockFetch = vi.fn();
global.fetch = mockFetch;

// Set env before importing module
process.env.CMS_MARKETPLACE_API_KEY = "test-api-key";

describe("CMS Provider Network Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("searchProviders", () => {
    it("should search providers by name and zip code", async () => {
      const { searchProviders } = await import("../server/services/cms-provider-network");

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          total: 2,
          providers: [
            {
              provider: {
                npi: "1234567890",
                name: "DR. JOHN SMITH",
                provider_type: "Individual",
                specialties: ["Family Medicine"],
                facility_types: [],
                accepting: "accepting",
                gender: "Male",
                languages: ["EN (English)"],
                taxonomy: "Family Medicine",
              },
              address: {
                street1: "123 Main St",
                street2: "",
                city: "Philadelphia",
                state: "PA",
                zipcode: "19123",
                phone: "2155551234",
              },
              distance: 1.5,
            },
            {
              provider: {
                npi: "0987654321",
                name: "CITY HOSPITAL",
                provider_type: "Facility",
                specialties: [],
                facility_types: ["HOSPITAL"],
                accepting: "unknown",
                gender: "unknown",
                languages: [],
                taxonomy: "General Acute Care Hospital",
              },
              address: {
                street1: "456 Oak Ave",
                street2: "Suite 100",
                city: "Philadelphia",
                state: "PA",
                zipcode: "19107",
                phone: "2155555678",
              },
              distance: 2.3,
            },
          ],
        }),
      });

      const result = await searchProviders("smith", "19123", "Individual,Facility");

      expect(mockFetch).toHaveBeenCalledTimes(1);
      const calledUrl = mockFetch.mock.calls[0][0];
      expect(calledUrl).toContain("/providers/search");
      expect(calledUrl).toContain("q=smith");
      expect(calledUrl).toContain("zipcode=19123");
      expect(calledUrl).toContain("apikey=test-api-key");

      expect(result.total).toBe(2);
      expect(result.providers).toHaveLength(2);
      expect(result.providers[0].provider.name).toBe("DR. JOHN SMITH");
      expect(result.providers[0].provider.npi).toBe("1234567890");
      expect(result.providers[0].address.city).toBe("Philadelphia");
      expect(result.providers[0].distance).toBe(1.5);
      expect(result.providers[1].provider.provider_type).toBe("Facility");
    });

    it("should handle API errors gracefully", async () => {
      const { searchProviders } = await import("../server/services/cms-provider-network");

      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
      });

      const result = await searchProviders("test", "19123");
      expect(result.total).toBe(0);
      expect(result.providers).toEqual([]);
    });
  });

  describe("autocompleteProviders", () => {
    it("should autocomplete provider names", async () => {
      const { autocompleteProviders } = await import("../server/services/cms-provider-network");

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          providers: [
            {
              npi: "1111111111",
              name: "KENSINGTON HOSPITAL",
              provider_type: "Facility",
              specialties: [],
              facility_types: ["HOSPITAL"],
              accepting: "unknown",
              gender: "unknown",
              languages: [],
              taxonomy: "General Acute Care Hospital",
            },
          ],
        }),
      });

      const result = await autocompleteProviders("kens", "19123", "Individual,Facility,Group");

      expect(mockFetch).toHaveBeenCalledTimes(1);
      const calledUrl = mockFetch.mock.calls[0][0];
      expect(calledUrl).toContain("/providers/autocomplete");
      expect(calledUrl).toContain("q=kens");

      expect(result).toHaveLength(1);
      expect(result[0].name).toBe("KENSINGTON HOSPITAL");
    });

    it("should return empty for queries under 3 characters", async () => {
      const { autocompleteProviders } = await import("../server/services/cms-provider-network");

      const result = await autocompleteProviders("ab", "19123");
      expect(result).toEqual([]);
      expect(mockFetch).not.toHaveBeenCalled();
    });
  });

  describe("checkProviderCoverage", () => {
    it("should check if providers are covered by plans", async () => {
      const { checkProviderCoverage } = await import("../server/services/cms-provider-network");

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          coverage: [
            {
              npi: "1234567890",
              plan_id: "83761GA0040002",
              coverage: "Covered",
              addresses: [{ street1: "123 Main St", city: "Atlanta", state: "GA" }],
              accepting: "accepting",
            },
            {
              npi: "1234567890",
              plan_id: "99999XX0010001",
              coverage: "NotCovered",
              addresses: [],
              accepting: "unknown",
            },
          ],
        }),
      });

      const result = await checkProviderCoverage(
        ["1234567890"],
        ["83761GA0040002", "99999XX0010001"]
      );

      expect(mockFetch).toHaveBeenCalledTimes(1);
      const calledUrl = mockFetch.mock.calls[0][0];
      expect(calledUrl).toContain("/providers/covered");
      expect(calledUrl).toContain("providerids=1234567890");
      expect(calledUrl).toContain("planids=83761GA0040002%2C99999XX0010001");

      expect(result).toHaveLength(2);
      expect(result[0].coverage).toBe("Covered");
      expect(result[1].coverage).toBe("NotCovered");
    });

    it("should return empty for empty inputs", async () => {
      const { checkProviderCoverage } = await import("../server/services/cms-provider-network");

      const result = await checkProviderCoverage([], ["plan1"]);
      expect(result).toEqual([]);
      expect(mockFetch).not.toHaveBeenCalled();
    });
  });
});
