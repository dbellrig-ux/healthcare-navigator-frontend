import { describe, it, expect } from "vitest";
import * as mapService from "../lib/map-service";
import type { PharmacyMarker } from "../lib/map-service";

/**
 * Pharmacy Map & Price Comparison Tests
 * Validates map rendering, price comparisons, filtering, and user interactions
 */

const mockPharmacies: PharmacyMarker[] = [
  {
    id: "cvs-001",
    name: "CVS Pharmacy",
    latitude: 40.7128,
    longitude: -74.006,
    address: "123 Main St",
    city: "New York",
    state: "NY",
    zipCode: "10001",
    phone: "(212) 555-0101",
    distance: 500,
    rating: 4.5,
    reviewCount: 150,
    url: "https://cvs.com",
    bestPrice: 24.99,
    bestSource: "GoodRx",
    savings: 75.01,
    savingsPercentage: 75.0,
    isHighlighted: true,
  },
  {
    id: "walgreens-001",
    name: "Walgreens",
    latitude: 40.7228,
    longitude: -74.006,
    address: "456 Park Ave",
    city: "New York",
    state: "NY",
    zipCode: "10002",
    phone: "(212) 555-0102",
    distance: 1200,
    rating: 4.2,
    reviewCount: 120,
    url: "https://walgreens.com",
    bestPrice: 32.5,
    bestSource: "SingleCare",
    savings: 67.5,
    savingsPercentage: 67.5,
    isHighlighted: false,
  },
  {
    id: "walmart-001",
    name: "Walmart Pharmacy",
    latitude: 40.7328,
    longitude: -74.006,
    address: "789 Broadway",
    city: "New York",
    state: "NY",
    zipCode: "10003",
    phone: "(212) 555-0103",
    distance: 2000,
    rating: 3.8,
    reviewCount: 95,
    url: "https://walmart.com",
    bestPrice: 45.0,
    bestSource: "Cash",
    savings: 55.0,
    savingsPercentage: 55.0,
    isHighlighted: false,
  },
  {
    id: "duane-reade-001",
    name: "Duane Reade",
    latitude: 40.7428,
    longitude: -74.006,
    address: "321 5th Ave",
    city: "New York",
    state: "NY",
    zipCode: "10004",
    phone: "(212) 555-0104",
    distance: 2500,
    rating: 4.0,
    reviewCount: 110,
    url: "https://duanereade.com",
    bestPrice: 38.99,
    bestSource: "TrumpRx",
    savings: 61.01,
    savingsPercentage: 61.0,
    isHighlighted: false,
  },
];

describe("Pharmacy Map & Price Comparison", () => {
  describe("Map Region Calculation", () => {
    it("should calculate map region to fit all pharmacies", () => {
      const region = mapService.calculateMapRegion(mockPharmacies);

      expect(region.latitude).toBeDefined();
      expect(region.longitude).toBeDefined();
      expect(region.latitudeDelta).toBeGreaterThan(0);
      expect(region.longitudeDelta).toBeGreaterThan(0);
    });

    it("should include user location in map region calculation", () => {
      const userLocation = { latitude: 40.7580, longitude: -73.9855 };
      const region = mapService.calculateMapRegion(mockPharmacies, userLocation);

      expect(region.latitude).toBeDefined();
      expect(region.longitude).toBeDefined();
      expect(region.latitudeDelta).toBeGreaterThan(0);
    });

    it("should handle empty pharmacy list", () => {
      const region = mapService.calculateMapRegion([]);

      expect(region.latitude).toBeDefined();
      expect(region.longitude).toBeDefined();
      expect(region.latitudeDelta).toBeGreaterThan(0);
    });

    it("should add padding to map region", () => {
      const region = mapService.calculateMapRegion(mockPharmacies);
      const minLat = Math.min(...mockPharmacies.map((p) => p.latitude));
      const maxLat = Math.max(...mockPharmacies.map((p) => p.latitude));

      const rawDelta = maxLat - minLat;
      expect(region.latitudeDelta).toBeGreaterThan(rawDelta);
    });
  });

  describe("Price Comparison & Filtering", () => {
    it("should identify cheapest pharmacy", () => {
      const cheapest = mapService.findCheapestPharmacy(mockPharmacies);

      expect(cheapest).toBeDefined();
      expect(cheapest?.id).toBe("cvs-001");
      expect(cheapest?.bestPrice).toBe(24.99);
    });

    it("should identify most expensive pharmacy", () => {
      const priceRange = mapService.getPriceRange(mockPharmacies);

      expect(priceRange.max).toBe(45);
      const mostExpensive = mockPharmacies.find((p) => p.bestPrice === priceRange.max);
      expect(mostExpensive?.id).toBe("walmart-001");
    });

    it("should filter pharmacies by price range", () => {
      const filtered = mapService.filterByPriceRange(mockPharmacies, {
        min: 30,
        max: 40,
      });

      expect(filtered.length).toBeGreaterThan(0);
      filtered.forEach((p) => {
        expect(p.bestPrice).toBeGreaterThanOrEqual(30);
        expect(p.bestPrice).toBeLessThanOrEqual(40);
      });
    });

    it("should calculate price range correctly", () => {
      const range = mapService.getPriceRange(mockPharmacies);

      expect(range.min).toBe(24);
      expect(range.max).toBe(45);
    });

    it("should calculate average price", () => {
      const avgPrice = mapService.getAveragePrice(mockPharmacies);
      const expectedAvg = (24.99 + 32.5 + 45.0 + 38.99) / 4;

      expect(avgPrice).toBeCloseTo(expectedAvg, 1);
    });

    it("should highlight best-price pharmacies", () => {
      const highlighted = mapService.highlightBestPrices(mockPharmacies, 2);

      const highlightedCount = highlighted.filter((p) => p.isHighlighted).length;
      expect(highlightedCount).toBeGreaterThan(0);
    });

    it("should calculate savings correctly", () => {
      mockPharmacies.forEach((pharmacy) => {
        expect(pharmacy.savings).toBeGreaterThan(0);
        expect(pharmacy.savingsPercentage).toBeGreaterThan(0);
        expect(pharmacy.savingsPercentage).toBeLessThanOrEqual(100);
      });
    });
  });

  describe("Distance & Location Sorting", () => {
    it("should sort pharmacies by distance", () => {
      const userLocation = { latitude: 40.7128, longitude: -74.006 };
      const sorted = mapService.sortByDistance(mockPharmacies, userLocation);

      for (let i = 0; i < sorted.length - 1; i++) {
        expect(sorted[i].distance).toBeLessThanOrEqual(sorted[i + 1].distance);
      }
    });

    it("should find nearest pharmacy", () => {
      const userLocation = { latitude: 40.7128, longitude: -74.006 };
      const nearest = mapService.findNearestPharmacy(mockPharmacies, userLocation);

      expect(nearest).toBeDefined();
      expect(nearest?.id).toBe("cvs-001");
    });
  });

  describe("Pharmacy Clustering", () => {
    it("should cluster nearby pharmacies", () => {
      const clustered = mapService.clusterPharmacies(mockPharmacies, 100000);

      expect(clustered.length).toBeLessThanOrEqual(mockPharmacies.length);
    });

    it("should preserve cluster size information", () => {
      const clustered = mapService.clusterPharmacies(mockPharmacies, 100000);

      const withClusterSize = clustered.filter((p) => p.clusterSize && p.clusterSize > 1);
      if (withClusterSize.length > 0) {
        withClusterSize.forEach((p) => {
          expect(p.clusterSize).toBeGreaterThan(1);
        });
      }
    });

    it("should not cluster distant pharmacies", () => {
      const clustered = mapService.clusterPharmacies(mockPharmacies, 100);

      expect(clustered.length).toBe(mockPharmacies.length);
    });
  });

  describe("User Interactions", () => {
    it("should support pharmacy selection", () => {
      const selectedPharmacy = mockPharmacies[0];

      expect(selectedPharmacy).toBeDefined();
      expect(selectedPharmacy.id).toBe("cvs-001");
      expect(selectedPharmacy.name).toBe("CVS Pharmacy");
    });

    it("should provide pharmacy details for info window", () => {
      const pharmacy = mockPharmacies[0];

      expect(pharmacy.name).toBeDefined();
      expect(pharmacy.address).toBeDefined();
      expect(pharmacy.phone).toBeDefined();
      expect(pharmacy.rating).toBeDefined();
      expect(pharmacy.distance).toBeDefined();
    });

    it("should support price filter interactions", () => {
      const filters = ["all", "best", "good", "value"];

      filters.forEach((filter) => {
        let filtered = mockPharmacies;

        if (filter === "best") {
          filtered = mapService.highlightBestPrices(filtered, 1);
        } else if (filter === "good") {
          filtered = mapService.highlightBestPrices(filtered, 2);
        } else if (filter === "value") {
          const priceRange = mapService.getPriceRange(filtered);
          const midpoint = (priceRange.min + priceRange.max) / 2;
          filtered = filtered.filter((p) => p.bestPrice <= midpoint);
        }

        expect(filtered.length).toBeGreaterThan(0);
      });
    });
  });

  describe("Data Validation", () => {
    it("should validate pharmacy data structure", () => {
      mockPharmacies.forEach((pharmacy) => {
        expect(pharmacy.id).toBeDefined();
        expect(pharmacy.name).toBeDefined();
        expect(pharmacy.latitude).toBeDefined();
        expect(pharmacy.longitude).toBeDefined();
        expect(pharmacy.address).toBeDefined();
        expect(pharmacy.city).toBeDefined();
        expect(pharmacy.state).toBeDefined();
        expect(pharmacy.zipCode).toBeDefined();
        expect(pharmacy.phone).toBeDefined();
        expect(pharmacy.distance).toBeGreaterThanOrEqual(0);
        expect(pharmacy.rating).toBeGreaterThan(0);
        expect(pharmacy.rating).toBeLessThanOrEqual(5);
        expect(pharmacy.reviewCount).toBeGreaterThanOrEqual(0);
        expect(pharmacy.bestPrice).toBeGreaterThan(0);
        expect(pharmacy.savings).toBeGreaterThanOrEqual(0);
        expect(pharmacy.savingsPercentage).toBeGreaterThanOrEqual(0);
      });
    });

    it("should validate coordinates are within valid ranges", () => {
      mockPharmacies.forEach((pharmacy) => {
        expect(pharmacy.latitude).toBeGreaterThanOrEqual(-90);
        expect(pharmacy.latitude).toBeLessThanOrEqual(90);
        expect(pharmacy.longitude).toBeGreaterThanOrEqual(-180);
        expect(pharmacy.longitude).toBeLessThanOrEqual(180);
      });
    });

    it("should validate price source", () => {
      const validSources = ["GoodRx", "SingleCare", "RxSaver", "TrumpRx", "Cash"];

      mockPharmacies.forEach((pharmacy) => {
        expect(validSources).toContain(pharmacy.bestSource);
      });
    });
  });
});
