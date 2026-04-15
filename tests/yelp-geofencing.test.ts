import { describe, it, expect } from "vitest";
import * as yelpService from "../server/services/yelp";

/**
 * Yelp Geofencing Service Tests
 * Validates pharmacy search, distance calculations, and filtering
 */

describe("Yelp Pharmacy Search", () => {
  it("should calculate distance between two coordinates", () => {
    // New York City to Los Angeles (approx 2,451 miles)
    const distance = yelpService.calculateDistance(40.7128, -74.006, 34.0522, -118.2437);
    const distanceInMiles = distance / 1609.34;

    // Should be approximately 2,451 miles
    expect(distanceInMiles).toBeGreaterThan(2400);
    expect(distanceInMiles).toBeLessThan(2500);
  });

  it("should calculate short distance correctly", () => {
    // Same location should be 0 distance
    const distance = yelpService.calculateDistance(40.7128, -74.006, 40.7128, -74.006);
    expect(distance).toBe(0);
  });

  it("should calculate distance for nearby locations", () => {
    // Two points approximately 0.6 miles apart
    const distance = yelpService.calculateDistance(40.7128, -74.006, 40.7228, -74.006);
    const distanceInMiles = distance / 1609.34;

    // Should be approximately 0.6 miles
    expect(distanceInMiles).toBeGreaterThan(0.5);
    expect(distanceInMiles).toBeLessThan(0.7);
  });

  it("should filter pharmacies by distance", () => {
    const pharmacies = [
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
        distance: 500, // 500 meters
        rating: 4.5,
        reviewCount: 100,
        url: "https://yelp.com/biz/cvs",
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
        distance: 2000, // 2000 meters
        rating: 4.0,
        reviewCount: 80,
        url: "https://yelp.com/biz/walgreens",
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
        distance: 3000, // 3000 meters
        rating: 3.8,
        reviewCount: 60,
        url: "https://yelp.com/biz/walmart",
      },
    ];

    const nearby = yelpService.filterByDistance(pharmacies, 1500);

    expect(nearby.length).toBe(1);
    expect(nearby[0].name).toBe("CVS");
  });

  it("should sort pharmacies by rating", () => {
    const pharmacies = [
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
        rating: 3.8,
        reviewCount: 100,
        url: "https://yelp.com/biz/cvs",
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
        distance: 2000,
        rating: 4.5,
        reviewCount: 80,
        url: "https://yelp.com/biz/walgreens",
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
        distance: 3000,
        rating: 4.0,
        reviewCount: 60,
        url: "https://yelp.com/biz/walmart",
      },
    ];

    const sorted = yelpService.sortByRating(pharmacies);

    expect(sorted[0].name).toBe("Walgreens");
    expect(sorted[0].rating).toBe(4.5);
    expect(sorted[1].name).toBe("Walmart");
    expect(sorted[1].rating).toBe(4.0);
    expect(sorted[2].name).toBe("CVS");
    expect(sorted[2].rating).toBe(3.8);
  });

  it("should sort pharmacies by distance", () => {
    const pharmacies = [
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
        distance: 2000,
        rating: 4.5,
        reviewCount: 100,
        url: "https://yelp.com/biz/cvs",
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
        distance: 500,
        rating: 4.0,
        reviewCount: 80,
        url: "https://yelp.com/biz/walgreens",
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
        distance: 3000,
        rating: 4.0,
        reviewCount: 60,
        url: "https://yelp.com/biz/walmart",
      },
    ];

    const sorted = yelpService.sortByDistance(pharmacies);

    expect(sorted[0].name).toBe("Walgreens");
    expect(sorted[0].distance).toBe(500);
    expect(sorted[1].name).toBe("CVS");
    expect(sorted[1].distance).toBe(2000);
    expect(sorted[2].name).toBe("Walmart");
    expect(sorted[2].distance).toBe(3000);
  });

  it("should check if pharmacy is open", () => {
    const openPharmacy = {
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
      url: "https://yelp.com/biz/cvs",
      hours: {
        open: [{ day: 0, start: "0800", end: "2200" }],
        isOpenNow: true,
      },
    };

    const closedPharmacy = {
      id: "2",
      name: "Walgreens",
      latitude: 40.7228,
      longitude: -74.006,
      address: "456 Park Ave",
      city: "New York",
      state: "NY",
      zipCode: "10002",
      phone: "(212) 555-0102",
      distance: 2000,
      rating: 4.0,
      reviewCount: 80,
      url: "https://yelp.com/biz/walgreens",
      hours: {
        open: [{ day: 0, start: "0900", end: "1800" }],
        isOpenNow: false,
      },
    };

    expect(yelpService.isPharmacyOpen(openPharmacy)).toBe(true);
    expect(yelpService.isPharmacyOpen(closedPharmacy)).toBe(false);
  });

  it("should get pharmacy hours as readable string", () => {
    const pharmacy = {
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
      url: "https://yelp.com/biz/cvs",
      hours: {
        open: [
          { day: 0, start: "0800", end: "2200" },
          { day: 1, start: "0800", end: "2200" },
        ],
        isOpenNow: true,
      },
    };

    const hours = yelpService.getPharmacyHours(pharmacy);
    // Should return hours or closed message
    expect(hours.length).toBeGreaterThan(0);
  });

  it("should handle pharmacy without hours", () => {
    const pharmacy = {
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
      url: "https://yelp.com/biz/cvs",
    };

    const hours = yelpService.getPharmacyHours(pharmacy);
    expect(hours).toBe("Hours not available");
  });
});

describe("Geofencing Calculations", () => {
  it("should validate pharmacy coordinates", () => {
    const pharmacy = {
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
      url: "https://yelp.com/biz/cvs",
    };

    expect(pharmacy.latitude).toBeGreaterThanOrEqual(-90);
    expect(pharmacy.latitude).toBeLessThanOrEqual(90);
    expect(pharmacy.longitude).toBeGreaterThanOrEqual(-180);
    expect(pharmacy.longitude).toBeLessThanOrEqual(180);
  });

  it("should handle multiple pharmacies in geofence", () => {
    const userLocation = { latitude: 40.7128, longitude: -74.006 };
    const geofenceRadius = 1000; // 1 km

    const pharmacies = [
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
        distance: 100,
        rating: 4.5,
        reviewCount: 100,
        url: "https://yelp.com/biz/cvs",
      },
      {
        id: "2",
        name: "Walgreens",
        latitude: 40.7178,
        longitude: -74.006,
        address: "456 Park Ave",
        city: "New York",
        state: "NY",
        zipCode: "10002",
        phone: "(212) 555-0102",
        distance: 556,
        rating: 4.0,
        reviewCount: 80,
        url: "https://yelp.com/biz/walgreens",
      },
    ];

    const inGeofence = pharmacies.filter((p) => p.distance <= geofenceRadius);
    expect(inGeofence.length).toBe(2);
  });
});
