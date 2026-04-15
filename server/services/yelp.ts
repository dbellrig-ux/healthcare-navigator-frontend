/**
 * Yelp API Service
 * Provides pharmacy search and geofencing capabilities
 */

import axios from "axios";

interface YelpPharmacy {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string;
  distance: number; // in meters
  rating: number;
  reviewCount: number;
  hours?: {
    open: Array<{
      day: number;
      start: string;
      end: string;
    }>;
    isOpenNow: boolean;
  };
  url: string;
  imageUrl?: string;
}

interface YelpSearchParams {
  latitude: number;
  longitude: number;
  radiusInMeters?: number;
  limit?: number;
  sortBy?: "best_match" | "rating" | "review_count" | "distance";
}

interface YelpBusinessDetails {
  id: string;
  name: string;
  rating: number;
  review_count: number;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  location: {
    address1: string;
    city: string;
    state: string;
    zip_code: string;
  };
  phone: string;
  display_phone: string;
  distance: number;
  url: string;
  image_url: string;
  hours?: Array<{
    open: Array<{
      day: number;
      start: string;
      end: string;
      is_overnight: boolean;
    }>;
    hours_type: string;
    is_open_now: boolean;
  }>;
}

/**
 * Initialize Yelp API client
 */
function getYelpClient() {
  const apiKey = process.env.YELP_API_KEY;
  if (!apiKey) {
    throw new Error("YELP_API_KEY environment variable not set");
  }

  return axios.create({
    baseURL: "https://api.yelp.com/v3",
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
  });
}

/**
 * Search for pharmacies near a location
 */
export async function searchPharmacies(params: YelpSearchParams): Promise<YelpPharmacy[]> {
  try {
    const client = getYelpClient();

    const response = await client.get("/businesses/search", {
      params: {
        latitude: params.latitude,
        longitude: params.longitude,
        radius: params.radiusInMeters || 5000, // Default 5km
        categories: "pharmacies",
        limit: params.limit || 20,
        sort_by: params.sortBy || "distance",
        open_now: true,
      },
    });

    const pharmacies = response.data.businesses.map((business: YelpBusinessDetails) => ({
      id: business.id,
      name: business.name,
      latitude: business.coordinates.latitude,
      longitude: business.coordinates.longitude,
      address: business.location.address1,
      city: business.location.city,
      state: business.location.state,
      zipCode: business.location.zip_code,
      phone: business.display_phone,
      distance: business.distance,
      rating: business.rating,
      reviewCount: business.review_count,
      url: business.url,
      imageUrl: business.image_url,
      hours: business.hours?.[0]
        ? {
            open: business.hours[0].open.map((h: any) => ({
              day: h.day,
              start: h.start,
              end: h.end,
              is_overnight: h.is_overnight,
            })),
            isOpenNow: business.hours[0].is_open_now,
          }
        : undefined,
    }));

    return pharmacies;
  } catch (error) {
    console.error("Error searching pharmacies on Yelp:", error);
    throw error;
  }
}

/**
 * Get detailed information about a specific pharmacy
 */
export async function getPharmacyDetails(businessId: string): Promise<YelpPharmacy | null> {
  try {
    const client = getYelpClient();

    const response = await client.get(`/businesses/${businessId}`);
    const business = response.data as YelpBusinessDetails;

    return {
      id: business.id,
      name: business.name,
      latitude: business.coordinates.latitude,
      longitude: business.coordinates.longitude,
      address: business.location.address1,
      city: business.location.city,
      state: business.location.state,
      zipCode: business.location.zip_code,
      phone: business.display_phone,
      distance: business.distance,
      rating: business.rating,
      reviewCount: business.review_count,
      url: business.url,
      imageUrl: business.image_url,
      hours: business.hours?.[0]
        ? {
            open: business.hours[0].open.map((h: any) => ({
              day: h.day,
              start: h.start,
              end: h.end,
              is_overnight: h.is_overnight,
            })),
            isOpenNow: business.hours[0].is_open_now,
          }
        : undefined,
    };
  } catch (error) {
    console.error(`Error getting pharmacy details for ${businessId}:`, error);
    return null;
  }
}

/**
 * Search for pharmacies by name
 */
export async function searchPharmaciesByName(
  name: string,
  latitude: number,
  longitude: number,
  radiusInMeters?: number
): Promise<YelpPharmacy[]> {
  try {
    const client = getYelpClient();

    const response = await client.get("/businesses/search", {
      params: {
        term: `${name} pharmacy`,
        latitude,
        longitude,
        radius: radiusInMeters || 5000,
        limit: 20,
        sort_by: "distance",
      },
    });

    const pharmacies = response.data.businesses.map((business: YelpBusinessDetails) => ({
      id: business.id,
      name: business.name,
      latitude: business.coordinates.latitude,
      longitude: business.coordinates.longitude,
      address: business.location.address1,
      city: business.location.city,
      state: business.location.state,
      zipCode: business.location.zip_code,
      phone: business.display_phone,
      distance: business.distance,
      rating: business.rating,
      reviewCount: business.review_count,
      url: business.url,
      imageUrl: business.image_url,
      hours: business.hours?.[0]
        ? {
            open: business.hours[0].open.map((h: any) => ({
              day: h.day,
              start: h.start,
              end: h.end,
              is_overnight: h.is_overnight,
            })),
            isOpenNow: business.hours[0].is_open_now,
          }
        : undefined,
    }));

    return pharmacies;
  } catch (error) {
    console.error("Error searching pharmacies by name on Yelp:", error);
    throw error;
  }
}

/**
 * Get pharmacy reviews
 */
export async function getPharmacyReviews(
  businessId: string,
  limit: number = 5
): Promise<
  Array<{
    text: string;
    rating: number;
    user: { name: string };
    timeCreated: string;
  }>
> {
  try {
    const client = getYelpClient();

    const response = await client.get(`/businesses/${businessId}/reviews`, {
      params: {
        limit,
      },
    });

    return response.data.reviews.map((review: any) => ({
      text: review.text,
      rating: review.rating,
      user: { name: review.user.name },
      timeCreated: review.time_created,
    }));
  } catch (error) {
    console.error(`Error getting pharmacy reviews for ${businessId}:`, error);
    return [];
  }
}

/**
 * Calculate distance between two coordinates (Haversine formula)
 */
export function calculateDistance(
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
 * Filter pharmacies by distance
 */
export function filterByDistance(
  pharmacies: YelpPharmacy[],
  maxDistanceInMeters: number
): YelpPharmacy[] {
  return pharmacies.filter((p) => p.distance <= maxDistanceInMeters);
}

/**
 * Sort pharmacies by rating
 */
export function sortByRating(pharmacies: YelpPharmacy[]): YelpPharmacy[] {
  return [...pharmacies].sort((a, b) => b.rating - a.rating);
}

/**
 * Sort pharmacies by distance
 */
export function sortByDistance(pharmacies: YelpPharmacy[]): YelpPharmacy[] {
  return [...pharmacies].sort((a, b) => a.distance - b.distance);
}

/**
 * Check if pharmacy is currently open
 */
export function isPharmacyOpen(pharmacy: YelpPharmacy): boolean {
  return pharmacy.hours?.isOpenNow ?? false;
}

/**
 * Get opening hours as readable string
 */
export function getPharmacyHours(pharmacy: YelpPharmacy): string {
  if (!pharmacy.hours?.open) return "Hours not available";

  const today = new Date().getDay();
  const todayHours = pharmacy.hours.open.find((h) => h.day === today);

  if (!todayHours) return "Closed today";

  const start = todayHours.start.slice(0, 2) + ":" + todayHours.start.slice(2);
  const end = todayHours.end.slice(0, 2) + ":" + todayHours.end.slice(2);

  return `${start} - ${end}`;
}
