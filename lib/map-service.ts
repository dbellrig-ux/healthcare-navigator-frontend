/**
 * Map Service
 * Handles pharmacy location clustering, price highlighting, and map interactions
 */

export interface PharmacyMarker {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string;
  distance: number;
  rating: number;
  reviewCount: number;
  url: string;
  imageUrl?: string;
  bestPrice: number;
  bestSource: string;
  savings: number;
  savingsPercentage: number;
  isHighlighted: boolean;
  clusterSize?: number;
}

export interface MapRegion {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
}

export interface PriceRange {
  min: number;
  max: number;
}

/**
 * Calculate map region to fit all pharmacies
 */
export function calculateMapRegion(
  pharmacies: PharmacyMarker[],
  userLocation?: { latitude: number; longitude: number }
): MapRegion {
  if (pharmacies.length === 0) {
    // Default to user location or San Francisco
    const lat = userLocation?.latitude ?? 37.7749;
    const lon = userLocation?.longitude ?? -122.4194;
    return {
      latitude: lat,
      longitude: lon,
      latitudeDelta: 0.05,
      longitudeDelta: 0.05,
    };
  }

  const allLocations = userLocation ? [userLocation, ...pharmacies] : pharmacies;

  const latitudes = allLocations.map((loc) => loc.latitude);
  const longitudes = allLocations.map((loc) => loc.longitude);

  const minLat = Math.min(...latitudes);
  const maxLat = Math.max(...latitudes);
  const minLon = Math.min(...longitudes);
  const maxLon = Math.max(...longitudes);

  const centerLat = (minLat + maxLat) / 2;
  const centerLon = (minLon + maxLon) / 2;

  // Add 20% padding
  const latDelta = (maxLat - minLat) * 1.2;
  const lonDelta = (maxLon - minLon) * 1.2;

  return {
    latitude: centerLat,
    longitude: centerLon,
    latitudeDelta: Math.max(latDelta, 0.05),
    longitudeDelta: Math.max(lonDelta, 0.05),
  };
}

/**
 * Cluster pharmacies for dense areas
 */
export function clusterPharmacies(
  pharmacies: PharmacyMarker[],
  clusterRadius: number = 100 // meters
): PharmacyMarker[] {
  const clustered: PharmacyMarker[] = [];
  const processed = new Set<number>();

  for (let i = 0; i < pharmacies.length; i++) {
    if (processed.has(i)) continue;

    const cluster: PharmacyMarker[] = [pharmacies[i]];
    processed.add(i);

    for (let j = i + 1; j < pharmacies.length; j++) {
      if (processed.has(j)) continue;

      const distance = calculateDistance(
        pharmacies[i].latitude,
        pharmacies[i].longitude,
        pharmacies[j].latitude,
        pharmacies[j].longitude
      );

      if (distance <= clusterRadius) {
        cluster.push(pharmacies[j]);
        processed.add(j);
      }
    }

    if (cluster.length === 1) {
      clustered.push(cluster[0]);
    } else {
      // Create cluster marker at average location
      const avgLat = cluster.reduce((sum, p) => sum + p.latitude, 0) / cluster.length;
      const avgLon = cluster.reduce((sum, p) => sum + p.longitude, 0) / cluster.length;
      const bestPharmacy = cluster.reduce((best, p) =>
        p.bestPrice < best.bestPrice ? p : best
      );

      clustered.push({
        ...bestPharmacy,
        latitude: avgLat,
        longitude: avgLon,
        clusterSize: cluster.length,
      });
    }
  }

  return clustered;
}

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
 * Filter pharmacies by price range
 */
export function filterByPriceRange(
  pharmacies: PharmacyMarker[],
  priceRange: PriceRange
): PharmacyMarker[] {
  return pharmacies.filter((p) => p.bestPrice >= priceRange.min && p.bestPrice <= priceRange.max);
}

/**
 * Highlight best-price pharmacies
 */
export function highlightBestPrices(
  pharmacies: PharmacyMarker[],
  topN: number = 3
): PharmacyMarker[] {
  const sorted = [...pharmacies].sort((a, b) => a.bestPrice - b.bestPrice);
  const bestPriceThreshold = sorted[Math.min(topN - 1, pharmacies.length - 1)]?.bestPrice ?? 0;

  return pharmacies.map((p) => ({
    ...p,
    isHighlighted: p.bestPrice <= bestPriceThreshold,
  }));
}

/**
 * Sort pharmacies by distance from user
 */
export function sortByDistance(
  pharmacies: PharmacyMarker[],
  userLocation: { latitude: number; longitude: number }
): PharmacyMarker[] {
  return [...pharmacies].sort((a, b) => {
    const distA = calculateDistance(
      userLocation.latitude,
      userLocation.longitude,
      a.latitude,
      a.longitude
    );
    const distB = calculateDistance(
      userLocation.latitude,
      userLocation.longitude,
      b.latitude,
      b.longitude
    );
    return distA - distB;
  });
}

/**
 * Get marker color based on price tier
 */
export function getMarkerColor(
  pharmacy: PharmacyMarker,
  minPrice: number,
  maxPrice: number
): string {
  const priceRange = maxPrice - minPrice;
  const pricePercentage = (pharmacy.bestPrice - minPrice) / priceRange;

  if (pharmacy.isHighlighted) {
    return "#22C55E"; // Green for best prices
  } else if (pricePercentage < 0.33) {
    return "#3B82F6"; // Blue for good prices
  } else if (pricePercentage < 0.67) {
    return "#F59E0B"; // Amber for medium prices
  } else {
    return "#EF4444"; // Red for higher prices
  }
}

/**
 * Format marker title with price
 */
export function formatMarkerTitle(pharmacy: PharmacyMarker): string {
  if (pharmacy.clusterSize) {
    return `${pharmacy.clusterSize} pharmacies`;
  }
  return `${pharmacy.name} - $${pharmacy.bestPrice.toFixed(2)}`;
}

/**
 * Format marker description with savings
 */
export function formatMarkerDescription(pharmacy: PharmacyMarker): string {
  return `${pharmacy.bestSource.toUpperCase()} - Save $${pharmacy.savings.toFixed(2)} (${pharmacy.savingsPercentage.toFixed(1)}%)`;
}

/**
 * Get price range from pharmacies
 */
export function getPriceRange(pharmacies: PharmacyMarker[]): PriceRange {
  if (pharmacies.length === 0) {
    return { min: 0, max: 100 };
  }

  const prices = pharmacies.map((p) => p.bestPrice);
  return {
    min: Math.floor(Math.min(...prices)),
    max: Math.ceil(Math.max(...prices)),
  };
}

/**
 * Calculate average price
 */
export function getAveragePrice(pharmacies: PharmacyMarker[]): number {
  if (pharmacies.length === 0) return 0;
  const sum = pharmacies.reduce((acc, p) => acc + p.bestPrice, 0);
  return sum / pharmacies.length;
}

/**
 * Get statistics for pharmacies
 */
export function getPharmacyStats(pharmacies: PharmacyMarker[]) {
  const priceRange = getPriceRange(pharmacies);
  const avgPrice = getAveragePrice(pharmacies);
  const totalSavings = pharmacies.reduce((sum, p) => sum + p.savings, 0);
  const avgSavings = totalSavings / pharmacies.length;

  return {
    totalPharmacies: pharmacies.length,
    priceRange,
    averagePrice: avgPrice,
    totalSavings,
    averageSavings: avgSavings,
    bestPrice: priceRange.min,
    worstPrice: priceRange.max,
  };
}

/**
 * Find nearest pharmacy
 */
export function findNearestPharmacy(
  pharmacies: PharmacyMarker[],
  userLocation: { latitude: number; longitude: number }
): PharmacyMarker | null {
  if (pharmacies.length === 0) return null;

  return pharmacies.reduce((nearest, current) => {
    const nearestDist = calculateDistance(
      userLocation.latitude,
      userLocation.longitude,
      nearest.latitude,
      nearest.longitude
    );
    const currentDist = calculateDistance(
      userLocation.latitude,
      userLocation.longitude,
      current.latitude,
      current.longitude
    );
    return currentDist < nearestDist ? current : nearest;
  });
}

/**
 * Find cheapest pharmacy
 */
export function findCheapestPharmacy(pharmacies: PharmacyMarker[]): PharmacyMarker | null {
  if (pharmacies.length === 0) return null;
  return pharmacies.reduce((cheapest, current) =>
    current.bestPrice < cheapest.bestPrice ? current : cheapest
  );
}

/**
 * Convert distance to readable format
 */
export function formatDistance(distanceInMeters: number): string {
  if (distanceInMeters < 1000) {
    return `${Math.round(distanceInMeters)} m`;
  }
  return `${(distanceInMeters / 1000).toFixed(1)} km`;
}
