/**
 * Geofencing and Location Tracking Types
 */

export interface UserLocation {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
}

export interface Geofence {
  id: string;
  pharmacyId: string;
  pharmacyName: string;
  latitude: number;
  longitude: number;
  radius: number; // in meters
  address: string;
  isActive: boolean;
}

export interface UserMedication {
  id: string;
  name: string;
  strength: string;
  quantity: number;
  form: string;
  ndc?: string;
  isTracked: boolean;
  createdAt: string;
}

export interface PharmacyPriceAlert {
  id: string;
  medicationId: string;
  medicationName: string;
  pharmacyId: string;
  pharmacyName: string;
  latitude: number;
  longitude: number;
  distance: number; // in miles
  bestPrice: number;
  bestSource: "goodrx" | "singlecare" | "rxsaver" | "trumprx" | "cash";
  savings: number;
  savingsPercentage: number;
  alertedAt: string;
  isRead: boolean;
}

export interface GeofenceEvent {
  id: string;
  geofenceId: string;
  pharmacyId: string;
  pharmacyName: string;
  eventType: "enter" | "exit";
  latitude: number;
  longitude: number;
  timestamp: string;
  medicationsOnAlert: UserMedication[];
  bestPrices: Record<string, { price: number; source: string }>;
}

export interface LocationTrackingSettings {
  isEnabled: boolean;
  geofenceRadius: number; // in meters, default 500m
  alertFrequency: "immediate" | "daily" | "weekly"; // how often to alert
  alertTimeWindow?: {
    startHour: number;
    endHour: number;
  };
  trackingMode: "background" | "foreground" | "both";
  privacyMode: boolean; // if true, don't store location history
}

export interface LocationHistory {
  id: string;
  latitude: number;
  longitude: number;
  timestamp: string;
  address?: string;
  nearbyPharmacies: string[]; // pharmacy IDs
}

export interface PharmacyGeofenceData {
  pharmacyId: string;
  pharmacyName: string;
  latitude: number;
  longitude: number;
  address: string;
  distance: number;
  bestMedicationMatch?: {
    medicationId: string;
    medicationName: string;
    bestPrice: number;
    source: string;
    savings: number;
  };
}

export interface AlertPreferences {
  userId: string;
  enableLocationAlerts: boolean;
  enablePriceAlerts: boolean;
  enableNotifications: boolean;
  notificationSound: boolean;
  notificationVibration: boolean;
  minimumSavingsThreshold: number; // only alert if savings > this amount
  minimumSavingsPercentage: number; // only alert if savings % > this amount
  excludedPharmacies: string[]; // pharmacy IDs to exclude from alerts
  preferredPharmacies: string[]; // prioritize these pharmacies
}

export interface GeofenceNotification {
  id: string;
  title: string;
  body: string;
  data: {
    pharmacyId: string;
    pharmacyName: string;
    medicationId: string;
    medicationName: string;
    bestPrice: number;
    savings: number;
    source: string;
  };
  timestamp: string;
  isRead: boolean;
}

export interface BackgroundLocationTask {
  taskName: string;
  taskType: "location" | "geofence";
  isRunning: boolean;
  lastUpdate: string;
  error?: string;
}

export interface LocationPermissions {
  foreground: "granted" | "denied" | "undetermined";
  background: "granted" | "denied" | "undetermined";
  always: "granted" | "denied" | "undetermined";
}
