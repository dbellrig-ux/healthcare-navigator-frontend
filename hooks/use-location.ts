import { useState, useEffect } from "react";
import { Platform } from "react-native";
import * as Location from "expo-location";

export interface UserLocation {
  latitude: number;
  longitude: number;
  state?: string;
  city?: string;
  zip?: string;
}

export interface LocationState {
  location: UserLocation | null;
  loading: boolean;
  error: string | null;
  permissionGranted: boolean;
  requestPermission: () => Promise<void>;
}

export function useLocation(): LocationState {
  const [location, setLocation] = useState<UserLocation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [permissionGranted, setPermissionGranted] = useState(false);

  const requestPermission = async () => {
    setLoading(true);
    setError(null);

    try {
      // Check if location services are enabled
      if (Platform.OS !== "web") {
        const servicesEnabled = await Location.hasServicesEnabledAsync();
        if (!servicesEnabled) {
          setError("Location services are disabled. Please enable them in Settings.");
          setLoading(false);
          return;
        }
      }

      // Request foreground permission
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setError("Location permission denied. Enable in Settings to see nearby providers.");
        setPermissionGranted(false);
        setLoading(false);
        return;
      }

      setPermissionGranted(true);

      // Get current position
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const coords = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };

      // Reverse geocode to get state/city
      try {
        const [geo] = await Location.reverseGeocodeAsync(coords);
        if (geo) {
          setLocation({
            ...coords,
            state: geo.region || undefined,
            city: geo.city || undefined,
            zip: geo.postalCode || undefined,
          });
        } else {
          setLocation(coords);
        }
      } catch {
        // Fallback without geocoding
        setLocation(coords);
      }
    } catch (e: any) {
      setError(e.message || "Failed to get location");
    } finally {
      setLoading(false);
    }
  };

  return {
    location,
    loading,
    error,
    permissionGranted,
    requestPermission,
  };
}
