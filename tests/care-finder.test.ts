import { describe, it, expect } from "vitest";
import {
  searchProviders,
  getAllProviderTypes,
  getProvidersByType,
  calculateDistance,
  attachDistances,
  sortProviders,
  type CareType,
  type Coordinates,
  type HealthcareProvider,
} from "../server/services/care-finder";

const NYC_COORDS: Coordinates = { latitude: 40.7484, longitude: -73.9967 };

describe("Care Finder Service", () => {
  describe("getAllProviderTypes", () => {
    it("should return all 6 care types", async () => {
      const types = await getAllProviderTypes();
      expect(types).toHaveLength(6);
      expect(types.map((t) => t.type)).toEqual([
        "dpc", "specialist", "urgent_care", "emergency", "telehealth", "retail_clinic",
      ]);
    });

    it("should have required fields including count", async () => {
      const types = await getAllProviderTypes();
      types.forEach((type) => {
        expect(type).toHaveProperty("type");
        expect(type).toHaveProperty("label");
        expect(type).toHaveProperty("icon");
        expect(type).toHaveProperty("description");
        expect(type).toHaveProperty("count");
        expect(type.count).toBeGreaterThan(0);
      });
    });
  });

  describe("getProvidersByType", () => {
    it("should return DPC providers", async () => {
      const providers = await getProvidersByType("dpc");
      expect(providers.length).toBeGreaterThan(0);
      expect(providers[0].type).toBe("dpc");
      expect(providers[0]).toHaveProperty("monthlyFee");
    });

    it("should return specialist providers", async () => {
      const providers = await getProvidersByType("specialist");
      expect(providers.length).toBeGreaterThan(0);
      expect(providers[0].type).toBe("specialist");
      expect(providers[0]).toHaveProperty("specialties");
    });

    it("should return urgent care providers", async () => {
      const providers = await getProvidersByType("urgent_care");
      expect(providers.length).toBeGreaterThan(0);
      expect(providers[0].type).toBe("urgent_care");
      expect(providers[0]).toHaveProperty("avgWaitTime");
    });

    it("should return emergency providers", async () => {
      const providers = await getProvidersByType("emergency");
      expect(providers.length).toBeGreaterThan(0);
      expect(providers[0].type).toBe("emergency");
      expect(providers[0].hours).toBe("24/7");
    });

    it("should return telehealth providers", async () => {
      const providers = await getProvidersByType("telehealth");
      expect(providers.length).toBeGreaterThan(0);
      expect(providers[0].type).toBe("telehealth");
      expect(providers[0].location).toContain("Virtual");
    });

    it("should return retail clinic providers", async () => {
      const providers = await getProvidersByType("retail_clinic");
      expect(providers.length).toBeGreaterThan(0);
      expect(providers[0].type).toBe("retail_clinic");
    });
  });

  describe("Location-Based Search", () => {
    it("should attach distances when user location provided", async () => {
      const providers = await getProvidersByType("dpc", NYC_COORDS);
      expect(providers.length).toBeGreaterThan(0);
      providers.forEach((p) => {
        expect(p.distance).toBeDefined();
        expect(typeof p.distance).toBe("number");
        expect(p.distance!).toBeGreaterThanOrEqual(0);
      });
    });

    it("should sort by distance by default", async () => {
      const providers = await getProvidersByType("urgent_care", NYC_COORDS, "distance");
      for (let i = 1; i < providers.length; i++) {
        expect(providers[i].distance!).toBeGreaterThanOrEqual(providers[i - 1].distance!);
      }
    });

    it("should sort by rating when requested", async () => {
      const providers = await getProvidersByType("specialist", NYC_COORDS, "rating");
      for (let i = 1; i < providers.length; i++) {
        expect(providers[i].rating).toBeLessThanOrEqual(providers[i - 1].rating);
      }
    });

    it("should sort by price when requested", async () => {
      const providers = await getProvidersByType("urgent_care", NYC_COORDS, "price");
      for (let i = 1; i < providers.length; i++) {
        const priceA = providers[i - 1].cashPrice ?? providers[i - 1].monthlyFee ?? 9999;
        const priceB = providers[i].cashPrice ?? providers[i].monthlyFee ?? 9999;
        expect(priceB).toBeGreaterThanOrEqual(priceA);
      }
    });

    it("telehealth should have 0 distance", async () => {
      const providers = await getProvidersByType("telehealth", NYC_COORDS);
      providers.forEach((p) => {
        expect(p.distance).toBe(0);
      });
    });

    it("should return providers without distance when no user location", async () => {
      const providers = await getProvidersByType("dpc");
      providers.forEach((p) => {
        expect(p.distance).toBeUndefined();
      });
    });
  });

  describe("calculateDistance", () => {
    it("should return 0 for same coordinates", () => {
      const d = calculateDistance(NYC_COORDS, NYC_COORDS);
      expect(d).toBe(0);
    });

    it("should calculate reasonable NYC to Brooklyn distance", () => {
      const brooklyn: Coordinates = { latitude: 40.6892, longitude: -73.9857 };
      const d = calculateDistance(NYC_COORDS, brooklyn);
      expect(d).toBeGreaterThan(2);
      expect(d).toBeLessThan(10);
    });

    it("should calculate reasonable NYC to Jersey City distance", () => {
      const jc: Coordinates = { latitude: 40.7178, longitude: -74.0431 };
      const d = calculateDistance(NYC_COORDS, jc);
      expect(d).toBeGreaterThan(1);
      expect(d).toBeLessThan(10);
    });
  });

  describe("Provider Details", () => {
    it("all providers should have coordinates", async () => {
      const allTypes: CareType[] = ["dpc", "specialist", "urgent_care", "emergency", "telehealth", "retail_clinic"];
      for (const type of allTypes) {
        const providers = await getProvidersByType(type);
        providers.forEach((p) => {
          expect(p.coords).toBeDefined();
          expect(typeof p.coords.latitude).toBe("number");
          expect(typeof p.coords.longitude).toBe("number");
        });
      }
    });

    it("DPC providers should have monthly fee", async () => {
      const providers = await getProvidersByType("dpc");
      providers.forEach((p) => {
        expect(p.monthlyFee).toBeGreaterThan(0);
      });
    });

    it("Specialists should have specialties array", async () => {
      const providers = await getProvidersByType("specialist");
      providers.forEach((p) => {
        expect(Array.isArray(p.specialties)).toBe(true);
        expect(p.specialties!.length).toBeGreaterThan(0);
      });
    });

    it("Urgent care should have wait times", async () => {
      const providers = await getProvidersByType("urgent_care");
      providers.forEach((p) => {
        expect(typeof p.avgWaitTime).toBe("number");
        expect(p.avgWaitTime!).toBeGreaterThan(0);
      });
    });

    it("All providers should accept at least one payment method", async () => {
      const allTypes: CareType[] = ["dpc", "specialist", "urgent_care", "emergency", "telehealth", "retail_clinic"];
      for (const type of allTypes) {
        const providers = await getProvidersByType(type);
        providers.forEach((p) => {
          expect(p.acceptsInsurance || p.acceptsCash).toBe(true);
        });
      }
    });

    it("should have at least 3 services per provider", async () => {
      const providers = await getProvidersByType("dpc");
      providers.forEach((p) => {
        expect(p.services.length).toBeGreaterThanOrEqual(3);
      });
    });
  });
});
