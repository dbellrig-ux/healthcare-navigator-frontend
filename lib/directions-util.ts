import { Linking, Platform } from "react-native";

export interface PharmacyLocation {
  name: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  latitude?: number;
  longitude?: number;
}

/**
 * Opens directions to a pharmacy using Apple Maps (iOS) or Google Maps (Android)
 * Falls back to web browser if native maps are not available
 */
export async function openPharmacyDirections(pharmacy: PharmacyLocation): Promise<void> {
  try {
    const fullAddress = `${pharmacy.address}, ${pharmacy.city}, ${pharmacy.state} ${pharmacy.zipCode}`;
    const encodedAddress = encodeURIComponent(fullAddress);

    if (Platform.OS === "ios") {
      // Use Apple Maps on iOS
      const mapsUrl = `maps://maps.apple.com/?address=${encodedAddress}&q=${encodeURIComponent(pharmacy.name)}`;
      const canOpen = await Linking.canOpenURL(mapsUrl);
      
      if (canOpen) {
        await Linking.openURL(mapsUrl);
      } else {
        // Fallback to web maps
        await openWebMaps(fullAddress, pharmacy.name);
      }
    } else if (Platform.OS === "android") {
      // Use Google Maps on Android
      const mapsUrl = `geo:0,0?q=${encodedAddress}(${encodeURIComponent(pharmacy.name)})`;
      const canOpen = await Linking.canOpenURL(mapsUrl);
      
      if (canOpen) {
        await Linking.openURL(mapsUrl);
      } else {
        // Fallback to web maps
        await openWebMaps(fullAddress, pharmacy.name);
      }
    } else {
      // Web platform - open Google Maps in browser
      await openWebMaps(fullAddress, pharmacy.name);
    }
  } catch (error) {
    console.error("Error opening directions:", error);
    throw new Error("Unable to open directions. Please try again.");
  }
}

/**
 * Opens Google Maps in a web browser
 */
async function openWebMaps(address: string, pharmacyName: string): Promise<void> {
  const encodedAddress = encodeURIComponent(address);
  const url = `https://www.google.com/maps/search/${encodedAddress}`;
  
  const canOpen = await Linking.canOpenURL(url);
  if (canOpen) {
    await Linking.openURL(url);
  } else {
    throw new Error("Unable to open maps application");
  }
}

/**
 * Opens directions using coordinates if available (more accurate)
 */
export async function openPharmacyDirectionsByCoordinates(
  pharmacy: PharmacyLocation & { latitude: number; longitude: number }
): Promise<void> {
  try {
    if (Platform.OS === "ios") {
      // Use Apple Maps with coordinates
      const mapsUrl = `maps://maps.apple.com/?ll=${pharmacy.latitude},${pharmacy.longitude}&q=${encodeURIComponent(pharmacy.name)}`;
      const canOpen = await Linking.canOpenURL(mapsUrl);
      
      if (canOpen) {
        await Linking.openURL(mapsUrl);
      } else {
        await openPharmacyDirections(pharmacy);
      }
    } else if (Platform.OS === "android") {
      // Use Google Maps with coordinates
      const mapsUrl = `geo:${pharmacy.latitude},${pharmacy.longitude}?q=${encodeURIComponent(pharmacy.name)}`;
      const canOpen = await Linking.canOpenURL(mapsUrl);
      
      if (canOpen) {
        await Linking.openURL(mapsUrl);
      } else {
        await openPharmacyDirections(pharmacy);
      }
    } else {
      await openPharmacyDirections(pharmacy);
    }
  } catch (error) {
    console.error("Error opening directions by coordinates:", error);
    throw new Error("Unable to open directions. Please try again.");
  }
}
