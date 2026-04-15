import { useState, useCallback } from "react";
import {
  ScrollView,
  Text,
  View,
  Pressable,
  ActivityIndicator,
  Alert,
  Platform,
  StyleSheet,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { trpc } from "@/lib/trpc";
import {
  addPrescription,
  type PrescriptionInput,
} from "@/lib/prescription-store";

interface ScanResult {
  medicationName: string;
  brandName: string | null;
  dosage: string;
  quantity: number;
  daysSupply: number;
  fillDate: string | null;
  refillDate: string | null;
  refillsRemaining: number | null;
  prescriber: string | null;
  pharmacyName: string | null;
  pharmacyAddress: string | null;
  pharmacyPhone: string | null;
  rxNumber: string | null;
  directions: string | null;
  ndc: string | null;
  manufacturer: string | null;
  expirationDate: string | null;
}

export default function PillScannerScreen() {
  const colors = useColors();
  const router = useRouter();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState<"capture" | "scanning" | "results" | "saved">("capture");

  const uploadMutation = trpc.uploadImage.useMutation();
  const scanMutation = trpc.scanPillBottle.useMutation();

  const pickImage = useCallback(async (source: "camera" | "library") => {
    try {
      let result: ImagePicker.ImagePickerResult;

      if (source === "camera") {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== "granted") {
          Alert.alert("Permission Needed", "Camera permission is required to scan pill bottles.");
          return;
        }
        result = await ImagePicker.launchCameraAsync({
          allowsEditing: true,
          aspect: [3, 4],
          quality: 0.8,
          base64: true,
        });
      } else {
        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          allowsEditing: true,
          aspect: [3, 4],
          quality: 0.8,
          base64: true,
        });
      }

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        setImageUri(asset.uri);
        setScanResult(null);

        if (Platform.OS !== "web") {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }

        // Upload and scan
        await scanImage(asset.base64!, asset.mimeType || "image/jpeg");
      }
    } catch (error) {
      console.error("Error picking image:", error);
      Alert.alert("Error", "Failed to capture image. Please try again.");
    }
  }, []);

  const scanImage = async (base64: string, mimeType: string) => {
    setStep("scanning");
    setScanning(true);

    try {
      // Step 1: Upload to S3
      const uploadResult = await uploadMutation.mutateAsync({
        base64,
        mimeType,
        fileName: `pill-bottle-${Date.now()}.jpg`,
      });

      if (!uploadResult.success || !uploadResult.url) {
        throw new Error(uploadResult.error || "Upload failed");
      }

      // Step 2: Analyze with LLM vision
      const scanResponse = await scanMutation.mutateAsync({
        imageUrl: uploadResult.url,
      });

      if (!scanResponse.success || !scanResponse.data) {
        throw new Error(scanResponse.error || "Scan failed");
      }

      setScanResult(scanResponse.data as ScanResult);
      setStep("results");

      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (error) {
      console.error("Error scanning:", error);
      Alert.alert("Scan Failed", "Could not read the pill bottle label. Please try again with a clearer photo.");
      setStep("capture");
    } finally {
      setScanning(false);
    }
  };

  const handleSavePrescription = async () => {
    if (!scanResult) return;
    setSaving(true);

    try {
      const input: PrescriptionInput = {
        medicationName: scanResult.medicationName,
        brandName: scanResult.brandName,
        dosage: scanResult.dosage,
        quantity: scanResult.quantity,
        daysSupply: scanResult.daysSupply,
        fillDate: scanResult.fillDate,
        refillDate: scanResult.refillDate,
        refillsRemaining: scanResult.refillsRemaining,
        prescriber: scanResult.prescriber,
        pharmacyName: scanResult.pharmacyName,
        pharmacyAddress: scanResult.pharmacyAddress,
        pharmacyPhone: scanResult.pharmacyPhone,
        rxNumber: scanResult.rxNumber,
        directions: scanResult.directions,
        ndc: scanResult.ndc,
        manufacturer: scanResult.manufacturer,
        expirationDate: scanResult.expirationDate,
        copay: null,
        lowestPrice: null,
        lastPriceCheck: null,
        imageUrl: imageUri,
      };

      await addPrescription(input);
      setStep("saved");

      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (error) {
      console.error("Error saving prescription:", error);
      Alert.alert("Error", "Failed to save prescription. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setImageUri(null);
    setScanResult(null);
    setStep("capture");
  };

  const handleViewPrescriptions = () => {
    router.push("/(tabs)/my-prescriptions" as any);
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable
            onPress={() => router.push("/" as any)}
            style={({ pressed }) => [styles.backButton, { opacity: pressed ? 0.6 : 1 }]}
          >
            <IconSymbol name="chevron.left" size={24} color={colors.foreground} />
          </Pressable>
          <Text className="text-xl font-bold text-foreground">Scan Pill Bottle</Text>
          <View style={styles.backButton} />
        </View>

        {/* Capture Step */}
        {step === "capture" && (
          <View style={styles.captureContainer}>
            <View style={[styles.scanArea, { borderColor: colors.primary }]}>
              {imageUri ? (
                <Image
                  source={{ uri: imageUri }}
                  style={styles.previewImage}
                  contentFit="contain"
                />
              ) : (
                <View style={styles.placeholderContainer}>
                  <IconSymbol name="camera.fill" size={64} color={colors.muted} />
                  <Text className="text-lg font-semibold text-foreground mt-4">
                    Scan Your Pill Bottle
                  </Text>
                  <Text className="text-sm text-muted text-center mt-2 px-8">
                    Take a photo of your prescription label and we'll extract all the details automatically
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.buttonRow}>
              <Pressable
                onPress={() => pickImage("camera")}
                style={({ pressed }) => [
                  styles.captureButton,
                  { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] },
                ]}
              >
                <IconSymbol name="camera.fill" size={22} color="#FFFFFF" />
                <Text style={styles.captureButtonText}>Take Photo</Text>
              </Pressable>

              <Pressable
                onPress={() => pickImage("library")}
                style={({ pressed }) => [
                  styles.captureButton,
                  { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, opacity: pressed ? 0.8 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] },
                ]}
              >
                <IconSymbol name="photo.fill" size={22} color={colors.foreground} />
                <Text style={[styles.captureButtonText, { color: colors.foreground }]}>
                  From Gallery
                </Text>
              </Pressable>
            </View>

            <View style={[styles.tipCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <IconSymbol name="info.circle.fill" size={20} color={colors.primary} />
              <Text className="text-sm text-muted flex-1 ml-3">
                For best results, make sure the prescription label is clearly visible, well-lit, and in focus. Include the full label with medication name, dosage, and pharmacy info.
              </Text>
            </View>
          </View>
        )}

        {/* Scanning Step */}
        {step === "scanning" && (
          <View style={styles.scanningContainer}>
            {imageUri && (
              <Image
                source={{ uri: imageUri }}
                style={styles.scanningImage}
                contentFit="contain"
              />
            )}
            <View style={styles.scanningOverlay}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text className="text-lg font-semibold text-foreground mt-4">
                Reading Label...
              </Text>
              <Text className="text-sm text-muted text-center mt-2">
                Our AI is extracting prescription details from your pill bottle
              </Text>
            </View>
          </View>
        )}

        {/* Results Step */}
        {step === "results" && scanResult && (
          <View style={styles.resultsContainer}>
            <View style={[styles.successBanner, { backgroundColor: `${colors.success}15` }]}>
              <IconSymbol name="checkmark.circle.fill" size={24} color={colors.success} />
              <Text style={[styles.successText, { color: colors.success }]}>
                Label scanned successfully!
              </Text>
            </View>

            {/* Medication Header */}
            <View style={[styles.medCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={[styles.medIconContainer, { backgroundColor: `${colors.primary}15` }]}>
                <IconSymbol name="pill.fill" size={28} color={colors.primary} />
              </View>
              <View style={styles.medInfo}>
                <Text className="text-lg font-bold text-foreground">
                  {scanResult.medicationName}
                </Text>
                {scanResult.brandName && (
                  <Text className="text-sm text-muted">Brand: {scanResult.brandName}</Text>
                )}
                <Text className="text-sm text-primary font-semibold mt-1">
                  {scanResult.dosage}
                </Text>
              </View>
            </View>

            {/* Details Grid */}
            <View style={styles.detailsGrid}>
              <DetailRow
                label="Quantity"
                value={scanResult.quantity ? `${scanResult.quantity} tablets` : "Not found"}
                colors={colors}
              />
              <DetailRow
                label="Days Supply"
                value={scanResult.daysSupply ? `${scanResult.daysSupply} days` : "Not found"}
                colors={colors}
              />
              <DetailRow
                label="Fill Date"
                value={scanResult.fillDate || "Not found"}
                colors={colors}
              />
              <DetailRow
                label="Refill Date"
                value={scanResult.refillDate || "Not calculated"}
                colors={colors}
                highlight={!!scanResult.refillDate}
              />
              <DetailRow
                label="Refills Remaining"
                value={scanResult.refillsRemaining !== null ? `${scanResult.refillsRemaining}` : "Not found"}
                colors={colors}
              />
              <DetailRow
                label="Directions"
                value={scanResult.directions || "Not found"}
                colors={colors}
              />
              <DetailRow
                label="Prescriber"
                value={scanResult.prescriber || "Not found"}
                colors={colors}
              />
              <DetailRow
                label="Pharmacy"
                value={scanResult.pharmacyName || "Not found"}
                colors={colors}
              />
              {scanResult.pharmacyPhone && (
                <DetailRow
                  label="Pharmacy Phone"
                  value={scanResult.pharmacyPhone}
                  colors={colors}
                />
              )}
              <DetailRow
                label="Rx Number"
                value={scanResult.rxNumber || "Not found"}
                colors={colors}
              />
              {scanResult.manufacturer && (
                <DetailRow
                  label="Manufacturer"
                  value={scanResult.manufacturer}
                  colors={colors}
                />
              )}
              {scanResult.expirationDate && (
                <DetailRow
                  label="Expiration"
                  value={scanResult.expirationDate}
                  colors={colors}
                />
              )}
            </View>

            {/* Action Buttons */}
            <View style={styles.actionButtons}>
              <Pressable
                onPress={handleSavePrescription}
                disabled={saving}
                style={({ pressed }) => [
                  styles.primaryButton,
                  { backgroundColor: colors.primary, opacity: pressed || saving ? 0.8 : 1 },
                ]}
              >
                {saving ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <IconSymbol name="plus.circle.fill" size={20} color="#FFFFFF" />
                )}
                <Text style={styles.primaryButtonText}>
                  {saving ? "Saving..." : "Save to My Prescriptions"}
                </Text>
              </Pressable>

              <Pressable
                onPress={handleReset}
                style={({ pressed }) => [
                  styles.secondaryButton,
                  { borderColor: colors.border, opacity: pressed ? 0.8 : 1 },
                ]}
              >
                <IconSymbol name="camera.fill" size={20} color={colors.foreground} />
                <Text style={[styles.secondaryButtonText, { color: colors.foreground }]}>
                  Scan Another
                </Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* Saved Step */}
        {step === "saved" && (
          <View style={styles.savedContainer}>
            <View style={[styles.savedCircle, { backgroundColor: `${colors.success}15` }]}>
              <IconSymbol name="checkmark.circle.fill" size={56} color={colors.success} />
            </View>
            <Text className="text-2xl font-bold text-foreground mt-6">Prescription Saved!</Text>
            <Text className="text-base text-muted text-center mt-3 px-8">
              {scanResult?.medicationName} has been added to your prescriptions.
              {scanResult?.refillDate && ` We'll remind you when it's time to refill.`}
            </Text>

            <View style={styles.savedActions}>
              <Pressable
                onPress={handleViewPrescriptions}
                style={({ pressed }) => [
                  styles.primaryButton,
                  { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 },
                ]}
              >
                <IconSymbol name="doc.text.fill" size={20} color="#FFFFFF" />
                <Text style={styles.primaryButtonText}>View My Prescriptions</Text>
              </Pressable>

              <Pressable
                onPress={handleReset}
                style={({ pressed }) => [
                  styles.secondaryButton,
                  { borderColor: colors.border, opacity: pressed ? 0.8 : 1 },
                ]}
              >
                <IconSymbol name="camera.fill" size={20} color={colors.foreground} />
                <Text style={[styles.secondaryButtonText, { color: colors.foreground }]}>
                  Scan Another Bottle
                </Text>
              </Pressable>
            </View>
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

function DetailRow({
  label,
  value,
  colors,
  highlight = false,
}: {
  label: string;
  value: string;
  colors: any;
  highlight?: boolean;
}) {
  return (
    <View style={[styles.detailRow, { borderBottomColor: colors.border }]}>
      <Text style={[styles.detailLabel, { color: colors.muted }]}>{label}</Text>
      <Text
        style={[
          styles.detailValue,
          { color: highlight ? colors.primary : colors.foreground },
          highlight && styles.detailValueHighlight,
        ]}
        numberOfLines={2}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  captureContainer: {
    paddingHorizontal: 20,
    gap: 20,
  },
  scanArea: {
    height: 320,
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: "dashed",
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  previewImage: {
    width: "100%",
    height: "100%",
  },
  placeholderContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  buttonRow: {
    flexDirection: "row",
    gap: 12,
  },
  captureButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
  },
  captureButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },
  tipCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  scanningContainer: {
    paddingHorizontal: 20,
    alignItems: "center",
    gap: 24,
  },
  scanningImage: {
    width: "100%",
    height: 250,
    borderRadius: 16,
  },
  scanningOverlay: {
    alignItems: "center",
    paddingVertical: 20,
  },
  resultsContainer: {
    paddingHorizontal: 20,
    gap: 16,
    paddingBottom: 40,
  },
  successBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 14,
    borderRadius: 12,
  },
  successText: {
    fontSize: 15,
    fontWeight: "600",
  },
  medCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 14,
  },
  medIconContainer: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  medInfo: {
    flex: 1,
  },
  detailsGrid: {
    gap: 0,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 0.5,
  },
  detailLabel: {
    fontSize: 14,
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: "500",
    flex: 1.5,
    textAlign: "right",
  },
  detailValueHighlight: {
    fontWeight: "700",
  },
  actionButtons: {
    gap: 12,
    marginTop: 8,
  },
  primaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  secondaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  savedContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingTop: 60,
  },
  savedCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  savedActions: {
    width: "100%",
    gap: 12,
    marginTop: 32,
  },
});
