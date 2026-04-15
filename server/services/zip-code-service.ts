/**
 * Zip Code Service
 * Converts zip codes to coordinates and provides radius-based filtering
 */

interface ZipCodeCoordinates {
  zipCode: string;
  latitude: number;
  longitude: number;
  city: string;
  state: string;
}

// Mock US zip code database with major cities
const ZIP_CODE_DATABASE: Record<string, ZipCodeCoordinates> = {
  "10001": { zipCode: "10001", latitude: 40.7506, longitude: -73.9972, city: "New York", state: "NY" },
  "10002": { zipCode: "10002", latitude: 40.7169, longitude: -73.9776, city: "New York", state: "NY" },
  "10003": { zipCode: "10003", latitude: 40.7303, longitude: -73.9897, city: "New York", state: "NY" },
  "10009": { zipCode: "10009", latitude: 40.7262, longitude: -73.9776, city: "New York", state: "NY" },
  "10010": { zipCode: "10010", latitude: 40.7353, longitude: -73.9863, city: "New York", state: "NY" },
  "10011": { zipCode: "10011", latitude: 40.7437, longitude: -74.0027, city: "New York", state: "NY" },
  "10012": { zipCode: "10012", latitude: 40.7267, longitude: -74.0021, city: "New York", state: "NY" },
  "10013": { zipCode: "10013", latitude: 40.7186, longitude: -74.0084, city: "New York", state: "NY" },
  "10014": { zipCode: "10014", latitude: 40.7373, longitude: -74.0027, city: "New York", state: "NY" },
  "10016": { zipCode: "10016", latitude: 40.7473, longitude: -73.9769, city: "New York", state: "NY" },
  "10017": { zipCode: "10017", latitude: 40.7527, longitude: -73.9772, city: "New York", state: "NY" },
  "10018": { zipCode: "10018", latitude: 40.7566, longitude: -73.9897, city: "New York", state: "NY" },
  "10019": { zipCode: "10019", latitude: 40.7659, longitude: -73.9776, city: "New York", state: "NY" },
  "10020": { zipCode: "10020", latitude: 40.7614, longitude: -73.9776, city: "New York", state: "NY" },
  "10021": { zipCode: "10021", latitude: 40.7689, longitude: -73.9563, city: "New York", state: "NY" },
  "10022": { zipCode: "10022", latitude: 40.7614, longitude: -73.9776, city: "New York", state: "NY" },
  "10023": { zipCode: "10023", latitude: 40.7744, longitude: -73.9897, city: "New York", state: "NY" },
  "10024": { zipCode: "10024", latitude: 40.7829, longitude: -73.9776, city: "New York", state: "NY" },
  "10025": { zipCode: "10025", latitude: 40.8005, longitude: -73.9776, city: "New York", state: "NY" },
  "10026": { zipCode: "10026", latitude: 40.8207, longitude: -73.9776, city: "New York", state: "NY" },
  // Add more zip codes as needed
};

/**
 * Get coordinates for a zip code
 */
export function getZipCodeCoordinates(zipCode: string): ZipCodeCoordinates | null {
  const normalized = zipCode.replace(/\D/g, "").slice(0, 5);
  return ZIP_CODE_DATABASE[normalized] || null;
}

/**
 * Calculate distance between two coordinates using Haversine formula (miles)
 */
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 3959; // Earth's radius in miles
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
 * Filter providers by distance from zip code
 */
export function filterProvidersByZipCode(
  providers: any[],
  zipCode: string,
  radiusMiles: number
): any[] {
  const coords = getZipCodeCoordinates(zipCode);
  if (!coords) return providers; // Return all if zip code not found

  return providers.filter((provider) => {
    if (!provider.coords) return false;
    const distance = calculateDistance(
      coords.latitude,
      coords.longitude,
      provider.coords.latitude,
      provider.coords.longitude
    );
    return distance <= radiusMiles;
  });
}

/**
 * Sort providers by distance from zip code
 */
export function sortProvidersByDistance(providers: any[], zipCode: string): any[] {
  const coords = getZipCodeCoordinates(zipCode);
  if (!coords) return providers;

  return [...providers].sort((a, b) => {
    if (!a.coords || !b.coords) return 0;
    const distA = calculateDistance(
      coords.latitude,
      coords.longitude,
      a.coords.latitude,
      a.coords.longitude
    );
    const distB = calculateDistance(
      coords.latitude,
      coords.longitude,
      b.coords.latitude,
      b.coords.longitude
    );
    return distA - distB;
  });
}

/**
 * Get city and state for a zip code
 */
export function getZipCodeLocation(zipCode: string): { city: string; state: string } | null {
  const coords = getZipCodeCoordinates(zipCode);
  return coords ? { city: coords.city, state: coords.state } : null;
}

/**
 * Validate zip code format
 */
export function isValidZipCode(zipCode: string): boolean {
  const normalized = zipCode.replace(/\D/g, "");
  return normalized.length === 5;
}
