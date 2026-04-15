/**
 * Geofencing Service
 * Manages location tracking, geofence monitoring, and price alerts
 */

import * as Location from "expo-location";
import * as TaskManager from "expo-task-manager";
import * as Notifications from "expo-notifications";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type {
  UserLocation,
  Geofence,
  UserMedication,
  PharmacyPriceAlert,
  LocationTrackingSettings,
  PharmacyGeofenceData,
  AlertPreferences,
} from "./geofencing-types";

const LOCATION_TASK_NAME = "HEALTHCARE_LOCATION_TRACKING";
const GEOFENCE_TASK_NAME = "HEALTHCARE_GEOFENCE_MONITORING";
const STORAGE_KEYS = {
  MEDICATIONS: "tracked_medications",
  GEOFENCES: "pharmacy_geofences",
  ALERTS: "price_alerts",
  SETTINGS: "location_settings",
  PREFERENCES: "alert_preferences",
  LOCATION_HISTORY: "location_history",
};

/**
 * Initialize location tracking and geofencing
 */
export async function initializeGeofencing(): Promise<void> {
  try {
    // Request location permissions
    const foregroundPermission = await Location.requestForegroundPermissionsAsync();
    if (!foregroundPermission.granted) {
      console.warn("Foreground location permission denied");
      return;
    }

    // Request background location permission
    const backgroundPermission = await Location.requestBackgroundPermissionsAsync();
    if (!backgroundPermission.granted) {
      console.warn("Background location permission denied");
    }

    // Register location tracking task
    await TaskManager.defineTask(LOCATION_TASK_NAME, locationTrackingTask);

    // Register geofence monitoring task
    await TaskManager.defineTask(GEOFENCE_TASK_NAME, geofenceMonitoringTask);

    console.log("Geofencing initialized successfully");
  } catch (error) {
    console.error("Failed to initialize geofencing:", error);
  }
}

/**
 * Start background location tracking
 */
export async function startLocationTracking(settings: LocationTrackingSettings): Promise<void> {
  try {
    if (!settings.isEnabled) {
      await stopLocationTracking();
      return;
    }

    const trackingMode = settings.trackingMode || "foreground";

    if (trackingMode === "foreground" || trackingMode === "both") {
      // Start foreground location updates
      await Location.startLocationUpdatesAsync(LOCATION_TASK_NAME, {
        accuracy: Location.Accuracy.High,
        timeInterval: 60000, // Update every 60 seconds
        distanceInterval: 100, // Or every 100 meters
        foregroundService: {
          notificationTitle: "Healthcare Navigator",
          notificationBody: "Tracking nearby pharmacies for medication deals",
        },
      });
    }

    if (trackingMode === "background" || trackingMode === "both") {
      // Start background location updates
      await Location.startLocationUpdatesAsync(LOCATION_TASK_NAME, {
        accuracy: Location.Accuracy.Balanced,
        timeInterval: 300000, // Update every 5 minutes in background
        distanceInterval: 500, // Or every 500 meters
      });
    }

    // Save settings
    await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));

    console.log("Location tracking started");
  } catch (error) {
    console.error("Failed to start location tracking:", error);
  }
}

/**
 * Stop background location tracking
 */
export async function stopLocationTracking(): Promise<void> {
  try {
    await Location.stopLocationUpdatesAsync(LOCATION_TASK_NAME);
    console.log("Location tracking stopped");
  } catch (error) {
    console.error("Failed to stop location tracking:", error);
  }
}

/**
 * Get current user location
 */
export async function getCurrentLocation(): Promise<UserLocation | null> {
  try {
    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

    return {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      accuracy: location.coords.accuracy || 0,
      timestamp: location.timestamp,
    };
  } catch (error) {
    console.error("Failed to get current location:", error);
    return null;
  }
}

/**
 * Add a medication to track
 */
export async function addTrackedMedication(medication: UserMedication): Promise<void> {
  try {
    const existing = await AsyncStorage.getItem(STORAGE_KEYS.MEDICATIONS);
    const medications = existing ? JSON.parse(existing) : [];

    medications.push({
      ...medication,
      id: medication.id || `med_${Date.now()}`,
      isTracked: true,
      createdAt: medication.createdAt || new Date().toISOString(),
    });

    await AsyncStorage.setItem(STORAGE_KEYS.MEDICATIONS, JSON.stringify(medications));
  } catch (error) {
    console.error("Failed to add tracked medication:", error);
  }
}

/**
 * Remove a medication from tracking
 */
export async function removeTrackedMedication(medicationId: string): Promise<void> {
  try {
    const existing = await AsyncStorage.getItem(STORAGE_KEYS.MEDICATIONS);
    if (!existing) return;

    const medications = JSON.parse(existing).filter(
      (m: UserMedication) => m.id !== medicationId
    );

    await AsyncStorage.setItem(STORAGE_KEYS.MEDICATIONS, JSON.stringify(medications));
  } catch (error) {
    console.error("Failed to remove tracked medication:", error);
  }
}

/**
 * Get all tracked medications
 */
export async function getTrackedMedications(): Promise<UserMedication[]> {
  try {
    const existing = await AsyncStorage.getItem(STORAGE_KEYS.MEDICATIONS);
    return existing ? JSON.parse(existing) : [];
  } catch (error) {
    console.error("Failed to get tracked medications:", error);
    return [];
  }
}

/**
 * Add pharmacy geofence
 */
export async function addPharmacyGeofence(geofence: Geofence): Promise<void> {
  try {
    const existing = await AsyncStorage.getItem(STORAGE_KEYS.GEOFENCES);
    const geofences = existing ? JSON.parse(existing) : [];

    geofences.push(geofence);

    await AsyncStorage.setItem(STORAGE_KEYS.GEOFENCES, JSON.stringify(geofences));
  } catch (error) {
    console.error("Failed to add pharmacy geofence:", error);
  }
}

/**
 * Get nearby pharmacies based on current location
 */
export async function getNearbyPharmacies(
  location: UserLocation,
  radiusInMiles: number = 2
): Promise<PharmacyGeofenceData[]> {
  try {
    const geofences = await AsyncStorage.getItem(STORAGE_KEYS.GEOFENCES);
    if (!geofences) return [];

    const pharmacies = JSON.parse(geofences) as Geofence[];
    const radiusInMeters = radiusInMiles * 1609.34;

    // Calculate distance to each pharmacy
    const nearby = pharmacies
      .map((pharmacy) => ({
        ...pharmacy,
        distance: calculateDistance(
          location.latitude,
          location.longitude,
          pharmacy.latitude,
          pharmacy.longitude
        ),
      }))
      .filter((p) => p.distance <= radiusInMeters)
      .map((p) => ({
        pharmacyId: p.id,
        pharmacyName: p.pharmacyName,
        latitude: p.latitude,
        longitude: p.longitude,
        address: p.address,
        distance: p.distance / 1609.34, // Convert to miles
      }));

    return nearby;
  } catch (error) {
    console.error("Failed to get nearby pharmacies:", error);
    return [];
  }
}

/**
 * Send price alert notification
 */
export async function sendPriceAlert(alert: PharmacyPriceAlert): Promise<void> {
  try {
    const preferences = await getAlertPreferences();

    if (!preferences.enableNotifications) return;

    const title = `💊 Great deal on ${alert.medicationName}`;
    const body = `${alert.bestSource.toUpperCase()} has it for $${alert.bestPrice} at ${alert.pharmacyName} (${alert.distance.toFixed(1)} mi away) - Save $${alert.savings.toFixed(2)}!`;

    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: preferences.notificationSound ? "default" : undefined,
        data: {
          pharmacyId: alert.pharmacyId,
          medicationId: alert.medicationId,
          bestPrice: alert.bestPrice,
          savings: alert.savings,
        },
      },
      trigger: null, // Send immediately
    });

    // Save alert to history
    const existing = await AsyncStorage.getItem(STORAGE_KEYS.ALERTS);
    const alerts = existing ? JSON.parse(existing) : [];
    alerts.push(alert);
    await AsyncStorage.setItem(STORAGE_KEYS.ALERTS, JSON.stringify(alerts));
  } catch (error) {
    console.error("Failed to send price alert:", error);
  }
}

/**
 * Get alert preferences
 */
export async function getAlertPreferences(): Promise<AlertPreferences> {
  try {
    const existing = await AsyncStorage.getItem(STORAGE_KEYS.PREFERENCES);
    if (!existing) {
      return {
        userId: "",
        enableLocationAlerts: true,
        enablePriceAlerts: true,
        enableNotifications: true,
        notificationSound: true,
        notificationVibration: true,
        minimumSavingsThreshold: 5,
        minimumSavingsPercentage: 10,
        excludedPharmacies: [],
        preferredPharmacies: [],
      };
    }
    return JSON.parse(existing);
  } catch (error) {
    console.error("Failed to get alert preferences:", error);
    return {
      userId: "",
      enableLocationAlerts: true,
      enablePriceAlerts: true,
      enableNotifications: true,
      notificationSound: true,
      notificationVibration: true,
      minimumSavingsThreshold: 5,
      minimumSavingsPercentage: 10,
      excludedPharmacies: [],
      preferredPharmacies: [],
    };
  }
}

/**
 * Update alert preferences
 */
export async function updateAlertPreferences(
  preferences: Partial<AlertPreferences>
): Promise<void> {
  try {
    const existing = await getAlertPreferences();
    const updated = { ...existing, ...preferences };
    await AsyncStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(updated));
  } catch (error) {
    console.error("Failed to update alert preferences:", error);
  }
}

/**
 * Calculate distance between two coordinates using Haversine formula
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
 * Location tracking background task
 */
async function locationTrackingTask(taskData: any): Promise<void> {
  try {
    const { locations } = taskData;
    if (locations.length === 0) return;

    const location = locations[locations.length - 1];
    const userLocation: UserLocation = {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      accuracy: location.coords.accuracy || 0,
      timestamp: location.timestamp,
    };

    // Save location to history
    const history = await AsyncStorage.getItem(STORAGE_KEYS.LOCATION_HISTORY);
    const locations_history = history ? JSON.parse(history) : [];
    locations_history.push({
      ...userLocation,
      timestamp: new Date(userLocation.timestamp).toISOString(),
    });

    // Keep only last 100 locations
    if (locations_history.length > 100) {
      locations_history.shift();
    }

    await AsyncStorage.setItem(
      STORAGE_KEYS.LOCATION_HISTORY,
      JSON.stringify(locations_history)
    );

    console.log("Location updated:", userLocation);
  } catch (error) {
    console.error("Location tracking task error:", error);
  }
}

/**
 * Geofence monitoring background task
 */
async function geofenceMonitoringTask(taskData: any): Promise<void> {
  try {
    const { locations } = taskData;
    if (locations.length === 0) return;

    const location = locations[locations.length - 1];
    const userLocation: UserLocation = {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      accuracy: location.coords.accuracy || 0,
      timestamp: location.timestamp,
    };

    // Get nearby pharmacies
    const nearby = await getNearbyPharmacies(userLocation, 2);
    if (nearby.length === 0) return;

    // Get tracked medications
    const medications = await getTrackedMedications();
    if (medications.length === 0) return;

    // Get preferences
    const preferences = await getAlertPreferences();

    // Check for price alerts (this would integrate with your pricing API)
    for (const pharmacy of nearby) {
      if (preferences.excludedPharmacies.includes(pharmacy.pharmacyId)) continue;

      for (const medication of medications) {
        // In production, this would call your pricing API
        // For now, we'll create a mock alert
        const mockAlert: PharmacyPriceAlert = {
          id: `alert_${Date.now()}`,
          medicationId: medication.id,
          medicationName: medication.name,
          pharmacyId: pharmacy.pharmacyId,
          pharmacyName: pharmacy.pharmacyName,
          latitude: pharmacy.latitude,
          longitude: pharmacy.longitude,
          distance: pharmacy.distance,
          bestPrice: 25.5,
          bestSource: "goodrx",
          savings: 19.5,
          savingsPercentage: 43.33,
          alertedAt: new Date().toISOString(),
          isRead: false,
        };

        // Only send if savings meet threshold
        if (
          mockAlert.savings >= preferences.minimumSavingsThreshold &&
          mockAlert.savingsPercentage >= preferences.minimumSavingsPercentage
        ) {
          await sendPriceAlert(mockAlert);
        }
      }
    }
  } catch (error) {
    console.error("Geofence monitoring task error:", error);
  }
}

/**
 * Clear all location history
 */
export async function clearLocationHistory(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.LOCATION_HISTORY);
  } catch (error) {
    console.error("Failed to clear location history:", error);
  }
}
