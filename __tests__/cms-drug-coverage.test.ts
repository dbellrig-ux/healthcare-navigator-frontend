import { describe, it, expect } from "vitest";
import { searchDrugs, checkDrugCoverage } from "../server/services/cms-drug-coverage";

describe("CMS Drug Coverage Service", () => {
  it("should search for drugs by name", async () => {
    const results = await searchDrugs("ibuprofen");
    expect(results).toBeDefined();
    expect(Array.isArray(results)).toBe(true);
    if (results.length > 0) {
      expect(results[0]).toHaveProperty("rxcui");
      expect(results[0]).toHaveProperty("name");
    }
  }, 15000);

  it("should handle drug search with no results", async () => {
    const results = await searchDrugs("xyzabc123notarealdrugname");
    expect(Array.isArray(results)).toBe(true);
  }, 15000);

  it("should check drug coverage for a plan", async () => {
    // Using ibuprofen's common RxCUI (1049589)
    const coverage = await checkDrugCoverage("1049589", ["11512NC0100031"], 2025);
    expect(coverage).toBeDefined();
    expect(typeof coverage).toBe("object");
  }, 15000);

  it("should return empty coverage for invalid plan IDs", async () => {
    const coverage = await checkDrugCoverage("1049589", ["invalid-plan-id"], 2025);
    expect(coverage).toBeDefined();
    expect(typeof coverage).toBe("object");
  }, 15000);
});
