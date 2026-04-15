import { describe, it, expect } from "vitest";
import * as mapService from "../lib/map-service";
import type { PharmacyMarker } from "../lib/map-service";

/**
 * Pharmacy Map Service Tests
 * Validates map region calculations, pharmacy clustering, and filtering
 */

describe("Pharmacy Map Service", () => {
  const mockPharmacies: PharmacyMarker[] = [
    {
      id: "1",
      name: "CVS",
      latitude: 40.7128,
      longitude: -74.006,
      address: "123 Main St",
      city: "New York",
      state: "NY",
      zipCode: "10001",
      phone: "(212) 555-0101",
      distance: 500,
      rating: 4.5,
      reviewCount: 100,
      url: "https://cvs.com",
      bestPrice: 24.99,
      bestSource: "GoodRx",
      savings: 75.01,
      savingsPercentage: 75.0,
      isHighlighted: true,
    },
    {
      id: "2",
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
      reviewCount: 80,
      url: "https://walgreens.com",
      bestPrice: 32.5,
      bestSource: "SingleCare",
      savings: 67.5,
      savingsPercentage: 67.5,
      isHighlighted: false,
    },
    {
      id: "3",
      name: "Walmart",
      latitude: 40.7328,
      longitude: -74.006,
      address: "789 Broadway",
      city: "New York",
      state: "NY",
      zipCode: "10003",
      phone: "(212) 555-0103",
      distance: 2000,
      rating: 3.8,
      reviewCount: 60,
      url: "https://walmart.com",
      bestPrice: 45.0,
      bestSource: "Cash",
      savings: 55.0,
      savingsPercentage: 55.0,
      isHighlighted: false,
    },
  ];

  it("should calculate map region for pharmacies", () => {
    const region = mapService.calculateMapRegion(mockPharmacies);

    expect(region.latitude).toBeDefined();
    expect(region.longitude).toBeDefined();
    expect(region.latitudeDelta).toBeGreaterThan(0);
    expect(region.longitudeDelta).toBeGreaterThan(0);
  });

  it("should calculate map region with user location", () => {
    const userLocation = { latitude: 40.7580, longitude: -73.9855 };
    const region = mapService.calculateMapRegion(mockPharmacies, userLocation);

    expect(region.latitude).toBeDefined();
    expect(region.longitude).toBeDefined();
  });

  it("should cluster nearby pharmacies", () => {
    const clustered = mapService.clusterPharmacies(mockPharmacies, 100000); // Large radius to cluster all

    expect(clustered.length).toBeLessThanOrEqual(mockPharmacies.length);
  });

  it("should filter pharmacies by price range", () => {
    const filtered = mapService.filterByPriceRange(mockPharmacies, {
      min: 20,
      max: 35,
    });

    expect(filtered.length).toBeGreaterThan(0);
    filtered.forEach((p) => {
      expect(p.bestPrice).toBeGreaterThanOrEqual(20);
      expect(p.bestPrice).toBeLessThanOrEqual(35);
    });
  });

  it("should highlight best-price pharmacies", () => {
    const highlighted = mapService.highlightBestPrices(mockPharmacies, 2);

    const highlightedCount = highlighted.filter((p) => p.isHighlighted).length;
    expect(highlightedCount).toBeGreaterThan(0);
  });

  it("should sort pharmacies by distance", () => {
    const userLocation = { latitude: 40.7128, longitude: -74.006 };
    const sorted = mapService.sortByDistance(mockPharmacies, userLocation);

    for (let i = 0; i < sorted.length - 1; i++) {
      expect(sorted[i].distance).toBeLessThanOrEqual(sorted[i + 1].distance);
    }
  });

  it("should get marker color based on price tier", () => {
    const color = mapService.getMarkerColor(mockPharmacies[0], 20, 50);
    expect(color).toBeDefined();
    expect(color).toMatch(/^#[0-9A-F]{6}$/i);
  });

  it("should format marker title with price", () => {
    const title = mapService.formatMarkerTitle(mockPharmacies[0]);
    expect(title).toContain("CVS");
    expect(title).toContain("$");
  });

  it("should format marker description with savings", () => {
    const description = mapService.formatMarkerDescription(mockPharmacies[0]);
    expect(description).toContain("GOODRX");
    expect(description).toContain("Save");
  });

  it("should get price range from pharmacies", () => {
    const range = mapService.getPriceRange(mockPharmacies);

    expect(range.min).toBeLessThanOrEqual(range.max);
    expect(range.min).toBe(24);
    expect(range.max).toBe(45);
  });

  it("should calculate average price", () => {
    const avgPrice = mapService.getAveragePrice(mockPharmacies);

    expect(avgPrice).toBeGreaterThan(0);
    expect(avgPrice).toBeLessThanOrEqual(45.0);
  });

  it("should get pharmacy statistics", () => {
    const stats = mapService.getPharmacyStats(mockPharmacies);

    expect(stats.totalPharmacies).toBe(3);
    expect(stats.priceRange.min).toBe(24);
    expect(stats.priceRange.max).toBe(45);
    expect(stats.averagePrice).toBeGreaterThan(0);
    expect(stats.totalSavings).toBeGreaterThan(0);
  });

  it("should find nearest pharmacy", () => {
    const userLocation = { latitude: 40.7128, longitude: -74.006 };
    const nearest = mapService.findNearestPharmacy(mockPharmacies, userLocation);

    expect(nearest).toBeDefined();
    expect(nearest?.id).toBe("1"); // CVS is at user location
  });

  it("should find cheapest pharmacy", () => {
    const cheapest = mapService.findCheapestPharmacy(mockPharmacies);

    expect(cheapest).toBeDefined();
    expect(cheapest?.bestPrice).toBe(24.99);
  });

  it("should format distance in readable format", () => {
    const distanceM = mapService.formatDistance(500);
    expect(distanceM).toBe("500 m");

    const distanceKm = mapService.formatDistance(5000);
    expect(distanceKm).toBe("5.0 km");
  });

  it("should handle empty pharmacy list", () => {
    const emptyList: PharmacyMarker[] = [];

    const region = mapService.calculateMapRegion(emptyList);
    expect(region).toBeDefined();

    const range = mapService.getPriceRange(emptyList);
    expect(range.min).toBe(0);
    expect(range.max).toBe(100);

    const nearest = mapService.findNearestPharmacy(emptyList, {
      latitude: 40.7128,
      longitude: -74.006,
    });
    expect(nearest).toBeNull();
  });
});
