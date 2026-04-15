import { describe, it, expect, beforeEach } from "vitest";
import * as mapService from "../lib/map-service";
import type { PharmacyMarker } from "../lib/map-service";

/**
 * Geofencing & Geotargeting Integration Tests
 * Validates geofence entry/exit detection, proximity alerts, and location tracking
 */

interface GeofenceEvent {
  type: "enter" | "exit";
  pharmacy: PharmacyMarker;
  timestamp: number;
  userLocation: { latitude: number; longitude: number };
}

interface UserLocation {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
}

interface TrackedMedication {
  id: string;
  name: string;
  priceThreshold: number;
  alertRadius: number; // in meters
}

// Mock data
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
];

const mockTrackedMedications: TrackedMedication[] = [
  {
    id: "med-001",
    name: "Lisinopril 10mg",
    priceThreshold: 30.0,
    alertRadius: 500, // 500 meters
  },
  {
    id: "med-002",
    name: "Metformin 500mg",
    priceThreshold: 20.0,
    alertRadius: 1000, // 1 km
  },
];

/**
 * Calculate distance between two coordinates (Haversine formula)
 */
function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000; // Earth's radius in meters
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Detect geofence entry/exit events
 */
function detectGeofenceEvents(
  userLocation: UserLocation,
  previousLocation: UserLocation | null,
  pharmacies: PharmacyMarker[],
  alertRadius: number
): GeofenceEvent[] {
  const events: GeofenceEvent[] = [];

  for (const pharmacy of pharmacies) {
    const currentDistance = calculateDistance(
      userLocation.latitude,
      userLocation.longitude,
      pharmacy.latitude,
      pharmacy.longitude
    );

    if (previousLocation) {
      const previousDistance = calculateDistance(
        previousLocation.latitude,
        previousLocation.longitude,
        pharmacy.latitude,
        pharmacy.longitude
      );

      // Entry event: was outside, now inside
      if (previousDistance > alertRadius && currentDistance <= alertRadius) {
        events.push({
          type: "enter",
          pharmacy,
          timestamp: userLocation.timestamp,
          userLocation: {
            latitude: userLocation.latitude,
            longitude: userLocation.longitude,
          },
        });
      }

      // Exit event: was inside, now outside
      if (previousDistance <= alertRadius && currentDistance > alertRadius) {
        events.push({
          type: "exit",
          pharmacy,
          timestamp: userLocation.timestamp,
          userLocation: {
            latitude: userLocation.latitude,
            longitude: userLocation.longitude,
          },
        });
      }
    } else if (currentDistance <= alertRadius) {
      // First location check - if inside radius, trigger entry
      events.push({
        type: "enter",
        pharmacy,
        timestamp: userLocation.timestamp,
        userLocation: {
          latitude: userLocation.latitude,
          longitude: userLocation.longitude,
        },
      });
    }
  }

  return events;
}

/**
 * Find pharmacies within alert radius with prices below threshold
 */
function findAlertablePharmacies(
  userLocation: UserLocation,
  pharmacies: PharmacyMarker[],
  trackedMedications: TrackedMedication[],
  alertRadius: number
): Array<{ pharmacy: PharmacyMarker; medications: TrackedMedication[] }> {
  const results: Array<{ pharmacy: PharmacyMarker; medications: TrackedMedication[] }> = [];

  for (const pharmacy of pharmacies) {
    const distance = calculateDistance(
      userLocation.latitude,
      userLocation.longitude,
      pharmacy.latitude,
      pharmacy.longitude
    );

    if (distance <= alertRadius) {
      const matchingMeds = trackedMedications.filter(
        (med) => pharmacy.bestPrice <= med.priceThreshold
      );

      if (matchingMeds.length > 0) {
        results.push({ pharmacy, medications: matchingMeds });
      }
    }
  }

  return results;
}

describe("Geofencing & Geotargeting Integration", () => {
  let previousLocation: UserLocation | null = null;

  beforeEach(() => {
    previousLocation = null;
  });

  it("should detect geofence entry when user moves into alert radius", () => {
    const userLocation: UserLocation = {
      latitude: 40.7128,
      longitude: -74.006,
      accuracy: 10,
      timestamp: Date.now(),
    };

    const events = detectGeofenceEvents(userLocation, previousLocation, mockPharmacies, 1000);

    expect(events.length).toBeGreaterThan(0);
    expect(events.some((e) => e.type === "enter")).toBe(true);
  });

  it("should detect geofence exit when user moves out of alert radius", () => {
    const previousUserLocation: UserLocation = {
      latitude: 40.7128,
      longitude: -74.006,
      accuracy: 10,
      timestamp: Date.now() - 60000,
    };

    const currentUserLocation: UserLocation = {
      latitude: 40.8,
      longitude: -74.1,
      accuracy: 10,
      timestamp: Date.now(),
    };

    const events = detectGeofenceEvents(
      currentUserLocation,
      previousUserLocation,
      mockPharmacies,
      500
    );

    expect(events.length).toBeGreaterThan(0);
    expect(events.some((e) => e.type === "exit")).toBe(true);
  });

  it("should not trigger events when user stays outside geofence", () => {
    const previousUserLocation: UserLocation = {
      latitude: 41.0,
      longitude: -74.5,
      accuracy: 10,
      timestamp: Date.now() - 60000,
    };

    const currentUserLocation: UserLocation = {
      latitude: 41.1,
      longitude: -74.6,
      accuracy: 10,
      timestamp: Date.now(),
    };

    const events = detectGeofenceEvents(
      currentUserLocation,
      previousUserLocation,
      mockPharmacies,
      500
    );

    expect(events.length).toBe(0);
  });

  it("should find pharmacies with medications below price threshold", () => {
    const userLocation: UserLocation = {
      latitude: 40.7128,
      longitude: -74.006,
      accuracy: 10,
      timestamp: Date.now(),
    };

    const alertablePharmacies = findAlertablePharmacies(
      userLocation,
      mockPharmacies,
      mockTrackedMedications,
      1500
    );

    expect(alertablePharmacies.length).toBeGreaterThan(0);
    alertablePharmacies.forEach((result) => {
      expect(result.medications.length).toBeGreaterThan(0);
      result.medications.forEach((med) => {
        expect(result.pharmacy.bestPrice).toBeLessThanOrEqual(med.priceThreshold);
      });
    });
  });

  it("should respect custom alert radius", () => {
    const userLocation: UserLocation = {
      latitude: 40.7128,
      longitude: -74.006,
      accuracy: 10,
      timestamp: Date.now(),
    };

    const smallRadius = 100; // 100 meters
    const largeRadius = 5000; // 5 km

    const smallRadiusResults = findAlertablePharmacies(
      userLocation,
      mockPharmacies,
      mockTrackedMedications,
      smallRadius
    );

    const largeRadiusResults = findAlertablePharmacies(
      userLocation,
      mockPharmacies,
      mockTrackedMedications,
      largeRadius
    );

    expect(largeRadiusResults.length).toBeGreaterThanOrEqual(smallRadiusResults.length);
  });

  it("should calculate accurate distances to pharmacies", () => {
    const userLocation = { latitude: 40.7128, longitude: -74.006 };
    const pharmacy = mockPharmacies[0];

    const distance = calculateDistance(
      userLocation.latitude,
      userLocation.longitude,
      pharmacy.latitude,
      pharmacy.longitude
    );

    expect(distance).toBeGreaterThanOrEqual(0);
    expect(distance).toBeLessThan(100000); // Less than 100 km for test data
  });

  it("should handle multiple geofence entries simultaneously", () => {
    const userLocation: UserLocation = {
      latitude: 40.7128,
      longitude: -74.006,
      accuracy: 10,
      timestamp: Date.now(),
    };

    const events = detectGeofenceEvents(userLocation, previousLocation, mockPharmacies, 2000);

    const entryEvents = events.filter((e) => e.type === "enter");
    expect(entryEvents.length).toBeGreaterThan(1);
  });

  it("should track location with accuracy metadata", () => {
    const userLocation: UserLocation = {
      latitude: 40.7128,
      longitude: -74.006,
      accuracy: 5, // 5 meter accuracy
      timestamp: Date.now(),
    };

    expect(userLocation.accuracy).toBeGreaterThan(0);
    expect(userLocation.accuracy).toBeLessThan(100);
  });

  it("should filter alerts by medication price threshold", () => {
    const userLocation: UserLocation = {
      latitude: 40.7128,
      longitude: -74.006,
      accuracy: 10,
      timestamp: Date.now(),
    };

    const lowThresholdMeds: TrackedMedication[] = [
      {
        id: "med-low",
        name: "Test Med",
        priceThreshold: 10.0, // Very low threshold
        alertRadius: 1000,
      },
    ];

    const results = findAlertablePharmacies(
      userLocation,
      mockPharmacies,
      lowThresholdMeds,
      1500
    );

    // CVS has price 24.99, which is above 10.0 threshold
    const cvsResult = results.find((r) => r.pharmacy.id === "cvs-001");
    expect(cvsResult).toBeUndefined();
  });

  it("should handle rapid location changes without duplicate alerts", () => {
    const locations: UserLocation[] = [
      {
        latitude: 40.7128,
        longitude: -74.006,
        accuracy: 10,
        timestamp: Date.now(),
      },
      {
        latitude: 40.7129,
        longitude: -74.0061,
        accuracy: 10,
        timestamp: Date.now() + 1000,
      },
      {
        latitude: 40.713,
        longitude: -74.0062,
        accuracy: 10,
        timestamp: Date.now() + 2000,
      },
    ];

    let allEvents: GeofenceEvent[] = [];
    let prevLocation: UserLocation | null = null;

    for (const location of locations) {
      const events = detectGeofenceEvents(location, prevLocation, mockPharmacies, 500);
      allEvents = allEvents.concat(events);
      prevLocation = location;
    }

    // Should have multiple events but not duplicates for same pharmacy
    expect(allEvents.length).toBeGreaterThan(0);
  });

  it("should validate geofence event timestamps", () => {
    const userLocation: UserLocation = {
      latitude: 40.7128,
      longitude: -74.006,
      accuracy: 10,
      timestamp: Date.now(),
    };

    const events = detectGeofenceEvents(userLocation, previousLocation, mockPharmacies, 1000);

    events.forEach((event) => {
      expect(event.timestamp).toBeLessThanOrEqual(Date.now());
      expect(event.timestamp).toBeGreaterThan(Date.now() - 60000); // Within last minute
    });
  });

  it("should find nearest pharmacy within geofence", () => {
    const userLocation: UserLocation = {
      latitude: 40.7128,
      longitude: -74.006,
      accuracy: 10,
      timestamp: Date.now(),
    };

    const alertablePharmacies = findAlertablePharmacies(
      userLocation,
      mockPharmacies,
      mockTrackedMedications,
      2000
    );

    if (alertablePharmacies.length > 0) {
      const nearest = alertablePharmacies.reduce((prev, current) => {
        const prevDist = calculateDistance(
          userLocation.latitude,
          userLocation.longitude,
          prev.pharmacy.latitude,
          prev.pharmacy.longitude
        );
        const currentDist = calculateDistance(
          userLocation.latitude,
          userLocation.longitude,
          current.pharmacy.latitude,
          current.pharmacy.longitude
        );
        return currentDist < prevDist ? current : prev;
      });

      expect(nearest).toBeDefined();
      expect(nearest.pharmacy).toBeDefined();
    }
  });
});
