import { describe, it, expect } from "vitest";
import {
  getZipCodeCoordinates,
  calculateDistance,
  filterProvidersByZipCode,
  sortProvidersByDistance,
  isValidZipCode,
  getZipCodeLocation,
} from "../server/services/zip-code-service";

describe("Zip Code Service", () => {
  describe("getZipCodeCoordinates", () => {
    it("should return coordinates for valid zip code", () => {
      const coords = getZipCodeCoordinates("10001");
      expect(coords).toBeDefined();
      expect(coords?.zipCode).toBe("10001");
      expect(coords?.latitude).toBe(40.7506);
      expect(coords?.longitude).toBe(-73.9972);
      expect(coords?.city).toBe("New York");
      expect(coords?.state).toBe("NY");
    });

    it("should return null for invalid zip code", () => {
      const coords = getZipCodeCoordinates("99999");
      expect(coords).toBeNull();
    });

    it("should handle zip codes with formatting", () => {
      const coords = getZipCodeCoordinates("10001-1234");
      expect(coords).toBeDefined();
      expect(coords?.zipCode).toBe("10001");
    });
  });

  describe("calculateDistance", () => {
    it("should calculate distance between two coordinates", () => {
      // NYC to NYC (same location)
      const distance = calculateDistance(40.7506, -73.9972, 40.7506, -73.9972);
      expect(distance).toBe(0);
    });

    it("should calculate distance between different locations", () => {
      // Manhattan to Brooklyn (approximately 2-3 miles)
      const distance = calculateDistance(40.7506, -73.9972, 40.6782, -73.9442);
      expect(distance).toBeGreaterThan(1);
      expect(distance).toBeLessThan(5);
    });
  });

  describe("isValidZipCode", () => {
    it("should validate correct zip codes", () => {
      expect(isValidZipCode("10001")).toBe(true);
      expect(isValidZipCode("90210")).toBe(true);
      expect(isValidZipCode("12345")).toBe(true);
    });

    it("should reject invalid zip codes", () => {
      expect(isValidZipCode("1001")).toBe(false);
      expect(isValidZipCode("100011")).toBe(false);
      expect(isValidZipCode("abcde")).toBe(false);
      expect(isValidZipCode("")).toBe(false);
    });

    it("should handle formatted zip codes", () => {
      expect(isValidZipCode("10001-1234")).toBe(true);
    });
  });

  describe("filterProvidersByZipCode", () => {
    const mockProviders = [
      {
        id: "1",
        name: "Provider A",
        coords: { latitude: 40.7506, longitude: -73.9972 }, // 10001
      },
      {
        id: "2",
        name: "Provider B",
        coords: { latitude: 40.7169, longitude: -73.9776 }, // 10002
      },
      {
        id: "3",
        name: "Provider C",
        coords: { latitude: 40.6782, longitude: -73.9442 }, // Brooklyn (far)
      },
    ];

    it("should filter providers within radius", () => {
      const filtered = filterProvidersByZipCode(mockProviders, "10001", 5);
      expect(filtered.length).toBeGreaterThan(0);
      // Should include providers within 5 miles
      expect(filtered.some((p) => p.id === "1")).toBe(true);
    });

    it("should return all providers if zip code not found", () => {
      const filtered = filterProvidersByZipCode(mockProviders, "99999", 10);
      expect(filtered.length).toBe(mockProviders.length);
    });

    it("should respect radius parameter", () => {
      const filtered5 = filterProvidersByZipCode(mockProviders, "10001", 5);
      const filtered50 = filterProvidersByZipCode(mockProviders, "10001", 50);
      expect(filtered50.length).toBeGreaterThanOrEqual(filtered5.length);
    });
  });

  describe("sortProvidersByDistance", () => {
    const mockProviders = [
      {
        id: "1",
        name: "Provider A",
        coords: { latitude: 40.7506, longitude: -73.9972 },
      },
      {
        id: "2",
        name: "Provider B",
        coords: { latitude: 40.7169, longitude: -73.9776 },
      },
      {
        id: "3",
        name: "Provider C",
        coords: { latitude: 40.6782, longitude: -73.9442 },
      },
    ];

    it("should sort providers by distance", () => {
      const sorted = sortProvidersByDistance(mockProviders, "10001");
      expect(sorted.length).toBe(3);
      // First provider should be closest (same coordinates)
      expect(sorted[0].id).toBe("1");
    });

    it("should return all providers in sorted order", () => {
      const sorted = sortProvidersByDistance(mockProviders, "10001");
      expect(sorted.length).toBe(mockProviders.length);
    });

    it("should return original order if zip code not found", () => {
      const sorted = sortProvidersByDistance(mockProviders, "99999");
      expect(sorted.length).toBe(mockProviders.length);
    });
  });

  describe("getZipCodeLocation", () => {
    it("should return city and state for valid zip code", () => {
      const location = getZipCodeLocation("10001");
      expect(location).toBeDefined();
      expect(location?.city).toBe("New York");
      expect(location?.state).toBe("NY");
    });

    it("should return null for invalid zip code", () => {
      const location = getZipCodeLocation("99999");
      expect(location).toBeNull();
    });
  });
});
