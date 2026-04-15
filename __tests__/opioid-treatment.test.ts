import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock fetch globally
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe("Opioid Treatment Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should call CMS API with correct state filter", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [
        {
          NPI: "1234567890",
          "PROVIDER NAME": "Test OTP Clinic",
          "ADDRESS LINE 1": "123 Main St",
          "ADDRESS LINE 2": "",
          CITY: "DALLAS",
          STATE: "TX",
          ZIP: "75201",
          PHONE: "2145551234",
          "MEDICARE ID EFFECTIVE DATE": "01/01/2020",
        },
      ],
    });

    const { searchOTPProviders } = await import(
      "../server/services/opioid-treatment"
    );
    const result = await searchOTPProviders({ state: "TX" });

    expect(mockFetch).toHaveBeenCalledTimes(1);
    const calledUrl = mockFetch.mock.calls[0][0] as string;
    expect(calledUrl).toContain("filter%5BSTATE%5D=TX");
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe("Test OTP Clinic");
    expect(result[0].city).toBe("DALLAS");
    expect(result[0].state).toBe("TX");
    expect(result[0].phone).toBe("(214) 555-1234");
  });

  it("should filter by city when provided", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [
        {
          NPI: "9876543210",
          "PROVIDER NAME": "Houston Recovery Center",
          "ADDRESS LINE 1": "456 Oak Ave",
          "ADDRESS LINE 2": "Suite 200",
          CITY: "HOUSTON",
          STATE: "TX",
          ZIP: "77001",
          PHONE: "7135559876",
          "MEDICARE ID EFFECTIVE DATE": "06/15/2021",
        },
      ],
    });

    const { searchOTPProviders } = await import(
      "../server/services/opioid-treatment"
    );
    const result = await searchOTPProviders({ state: "TX", city: "HOUSTON" });

    const calledUrl = mockFetch.mock.calls[0][0] as string;
    expect(calledUrl).toContain("filter%5BCITY%5D=HOUSTON");
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe("Houston Recovery Center");
  });

  it("should filter by zip prefix client-side", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [
        {
          NPI: "1111111111",
          "PROVIDER NAME": "Clinic A",
          "ADDRESS LINE 1": "100 First St",
          "ADDRESS LINE 2": "",
          CITY: "DALLAS",
          STATE: "TX",
          ZIP: "75201",
          PHONE: "2145551111",
          "MEDICARE ID EFFECTIVE DATE": "01/01/2020",
        },
        {
          NPI: "2222222222",
          "PROVIDER NAME": "Clinic B",
          "ADDRESS LINE 1": "200 Second St",
          "ADDRESS LINE 2": "",
          CITY: "HOUSTON",
          STATE: "TX",
          ZIP: "77001",
          PHONE: "7135552222",
          "MEDICARE ID EFFECTIVE DATE": "01/01/2020",
        },
      ],
    });

    const { searchOTPProviders } = await import(
      "../server/services/opioid-treatment"
    );
    const result = await searchOTPProviders({ state: "TX", zip: "75201" });

    expect(result).toHaveLength(1);
    expect(result[0].name).toBe("Clinic A");
    expect(result[0].zip).toBe("75201");
  });

  it("should throw error when CMS API returns non-OK", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
    });

    const { searchOTPProviders } = await import(
      "../server/services/opioid-treatment"
    );

    await expect(searchOTPProviders({ state: "TX" })).rejects.toThrow(
      "CMS API error: 500"
    );
  });

  it("should format 10-digit phone numbers correctly", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [
        {
          NPI: "3333333333",
          "PROVIDER NAME": "Phone Test Clinic",
          "ADDRESS LINE 1": "300 Third St",
          "ADDRESS LINE 2": "",
          CITY: "AUSTIN",
          STATE: "TX",
          ZIP: "73301",
          PHONE: "5125553333",
          "MEDICARE ID EFFECTIVE DATE": "01/01/2020",
        },
      ],
    });

    const { searchOTPProviders } = await import(
      "../server/services/opioid-treatment"
    );
    const result = await searchOTPProviders({ state: "TX" });

    expect(result[0].phone).toBe("(512) 555-3333");
  });

  it("should return empty array when no results", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [],
    });

    const { searchOTPProviders } = await import(
      "../server/services/opioid-treatment"
    );
    const result = await searchOTPProviders({ state: "ZZ" });

    expect(result).toHaveLength(0);
  });
});
