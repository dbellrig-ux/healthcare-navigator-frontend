import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the CMS provider network service
vi.mock("../server/services/cms-provider-network", () => ({
  searchProviders: vi.fn().mockResolvedValue({
    total: 3,
    providers: [
      {
        provider: {
          npi: "1234567890",
          name: "Bay Area Radiology Center",
          provider_type: "Facility",
          specialties: ["Diagnostic Radiology"],
          facility_types: ["Imaging Center"],
          accepting: "accepting",
          gender: "unknown",
          languages: [],
          taxonomy: "Radiology",
        },
        address: {
          street1: "100 Main St",
          street2: "",
          city: "San Francisco",
          state: "CA",
          zipcode: "94102",
          phone: "4155551234",
        },
        distance: 1.5,
      },
      {
        provider: {
          npi: "9876543210",
          name: "Dr. Sarah Chen",
          provider_type: "Individual",
          specialties: ["Diagnostic Radiology"],
          facility_types: [],
          accepting: "accepting",
          gender: "Female",
          languages: ["English", "Mandarin"],
          taxonomy: "Radiology",
        },
        address: {
          street1: "200 Oak Ave",
          street2: "Suite 300",
          city: "San Francisco",
          state: "CA",
          zipcode: "94103",
          phone: "4155555678",
        },
        distance: 3.2,
      },
      {
        provider: {
          npi: "5555555555",
          name: "Pacific Imaging Group",
          provider_type: "Facility",
          specialties: ["Radiology"],
          facility_types: ["Imaging Center"],
          accepting: "not accepting",
          gender: "unknown",
          languages: [],
          taxonomy: "Radiology",
        },
        address: {
          street1: "300 Pine St",
          street2: "",
          city: "San Francisco",
          state: "CA",
          zipcode: "94104",
          phone: "4155559999",
        },
        distance: 5.0,
      },
    ],
  }),
}));

describe("Procedure-Provider Search Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.CMS_MARKETPLACE_API_KEY = "test-key";
  });

  it("should import and export the searchProcedureProviders function", async () => {
    const { searchProcedureProviders } = await import(
      "../server/services/procedure-provider-search"
    );
    expect(typeof searchProcedureProviders).toBe("function");
  });

  it("should return in-network providers with copay estimates for MRI Scan", async () => {
    const { searchProcedureProviders } = await import(
      "../server/services/procedure-provider-search"
    );
    const result = await searchProcedureProviders("MRI Scan", "94102");

    expect(result.procedure).toBe("MRI Scan");
    expect(result.zipcode).toBe("94102");
    expect(result.inNetworkProviders.length).toBeGreaterThan(0);
    expect(result.copayEstimate.low).toBe(100);
    expect(result.copayEstimate.high).toBe(400);
    expect(result.coinsurancePercent).toBe(20);
    expect(result.copayNotes).toContain("deductible");
  });

  it("should include correct fields for each in-network provider", async () => {
    const { searchProcedureProviders } = await import(
      "../server/services/procedure-provider-search"
    );
    const result = await searchProcedureProviders("MRI Scan", "94102");
    const provider = result.inNetworkProviders[0];

    expect(provider).toHaveProperty("npi");
    expect(provider).toHaveProperty("name");
    expect(provider).toHaveProperty("providerType");
    expect(provider).toHaveProperty("specialty");
    expect(provider).toHaveProperty("address");
    expect(provider).toHaveProperty("city");
    expect(provider).toHaveProperty("state");
    expect(provider).toHaveProperty("zipcode");
    expect(provider).toHaveProperty("phone");
    expect(provider).toHaveProperty("distance");
    expect(provider).toHaveProperty("accepting");
    expect(provider).toHaveProperty("estimatedCopay");
    expect(provider.estimatedCopay).toHaveProperty("low");
    expect(provider.estimatedCopay).toHaveProperty("high");
    expect(provider).toHaveProperty("coinsurancePercent");
    expect(provider).toHaveProperty("copayNotes");
  });

  it("should sort providers by distance", async () => {
    const { searchProcedureProviders } = await import(
      "../server/services/procedure-provider-search"
    );
    const result = await searchProcedureProviders("MRI Scan", "94102");

    for (let i = 1; i < result.inNetworkProviders.length; i++) {
      expect(result.inNetworkProviders[i].distance).toBeGreaterThanOrEqual(
        result.inNetworkProviders[i - 1].distance
      );
    }
  });

  it("should return $0 copay for Annual Physical (ACA preventive)", async () => {
    const { searchProcedureProviders } = await import(
      "../server/services/procedure-provider-search"
    );
    const result = await searchProcedureProviders("Annual Physical", "94102");

    expect(result.copayEstimate.low).toBe(0);
    expect(result.copayEstimate.high).toBe(0);
    expect(result.coinsurancePercent).toBe(0);
    expect(result.copayNotes).toContain("100%");
  });

  it("should handle unknown procedures with default copay range", async () => {
    const { searchProcedureProviders } = await import(
      "../server/services/procedure-provider-search"
    );
    const result = await searchProcedureProviders("Unknown Procedure XYZ", "94102");

    expect(result.copayEstimate.low).toBe(50);
    expect(result.copayEstimate.high).toBe(200);
    expect(result.coinsurancePercent).toBe(20);
  });

  it("should deduplicate providers by NPI", async () => {
    const { searchProcedureProviders } = await import(
      "../server/services/procedure-provider-search"
    );
    const result = await searchProcedureProviders("MRI Scan", "94102");

    const npis = result.inNetworkProviders.map((p) => p.npi);
    const uniqueNpis = new Set(npis);
    expect(npis.length).toBe(uniqueNpis.size);
  });
});
