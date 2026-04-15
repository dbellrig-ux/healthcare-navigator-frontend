import { describe, it, expect } from "vitest";

describe("CMS Marketplace API Key Validation", () => {
  it("should have CMS_MARKETPLACE_API_KEY set", () => {
    const key = process.env.CMS_MARKETPLACE_API_KEY;
    expect(key).toBeDefined();
    expect(key!.length).toBeGreaterThan(10);
  });

  it("should successfully call the CMS counties endpoint", async () => {
    const key = process.env.CMS_MARKETPLACE_API_KEY;
    const response = await fetch(
      `https://marketplace.api.healthcare.gov/api/v1/counties/by/zip/27360?apikey=${key}`
    );
    expect(response.ok).toBe(true);
    const data = await response.json();
    expect(data.counties).toBeDefined();
    expect(data.counties.length).toBeGreaterThan(0);
    expect(data.counties[0].state).toBe("NC");
  }, 15000);
});
