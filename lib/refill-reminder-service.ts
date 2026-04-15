import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  getAllPrescriptions,
  getActivePrescriptions,
  getDaysUntilRefill,
  updatePrescription,
  type Prescription,
} from "./prescription-store";

const REMINDER_SETTINGS_KEY = "healthcare_nav_reminder_settings";
const LAST_REMINDER_CHECK_KEY = "healthcare_nav_last_reminder_check";
const SCHEDULED_NOTIFICATIONS_KEY = "healthcare_nav_scheduled_notifications";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ReminderSettings {
  enabled: boolean;
  daysBeforeRefill: number; // Default 2
  notifyTime: string; // "09:00" format (hour:minute)
  includePrice: boolean; // Include price comparison in notification
}

export interface PriceComparisonResult {
  type: "copay_cheapest" | "cash_cheapest" | "discount_cheapest";
  copay: number | null;
  lowestCashPrice: number | null;
  lowestCashPharmacy: string | null;
  discountSource: string | null; // "TrumpRx", "Cost Plus Drugs", "GoodRx"
  discountPrice: number | null;
  bestPrice: number;
  bestSource: string;
  savings: number;
}

interface ScheduledNotification {
  prescriptionId: string;
  notificationId: string;
  scheduledDate: string;
}

// ─── Default Settings ─────────────────────────────────────────────────────────

const DEFAULT_SETTINGS: ReminderSettings = {
  enabled: true,
  daysBeforeRefill: 2,
  notifyTime: "09:00",
  includePrice: true,
};

// ─── Settings Management ──────────────────────────────────────────────────────

export async function getReminderSettings(): Promise<ReminderSettings> {
  try {
    const data = await AsyncStorage.getItem(REMINDER_SETTINGS_KEY);
    if (!data) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(data) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveReminderSettings(settings: Partial<ReminderSettings>): Promise<ReminderSettings> {
  const current = await getReminderSettings();
  const updated = { ...current, ...settings };
  await AsyncStorage.setItem(REMINDER_SETTINGS_KEY, JSON.stringify(updated));
  return updated;
}

// ─── Notification Permissions ─────────────────────────────────────────────────

export async function requestNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === "web") return false;

  // Set up Android notification channel
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("refill-reminders", {
      name: "Prescription Refill Reminders",
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#22C55E",
      description: "Smart refill reminders with price comparison",
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  if (existingStatus === "granted") return true;

  const { status } = await Notifications.requestPermissionsAsync();
  return status === "granted";
}

// ─── Price Comparison Logic ───────────────────────────────────────────────────

/**
 * Compare prices across all sources for a prescription.
 * This runs on the client using cached/stored pricing data.
 * For real-time pricing, call the server endpoint.
 */
export function comparePricesForPrescription(
  prescription: Prescription,
  cashPrices?: Array<{ pharmacy: string; price: number }>,
  trumpRxPrice?: { price: number; source: string } | null,
  costPlusPrice?: { price: number; source: string } | null
): PriceComparisonResult {
  const copay = prescription.copay;

  // Find lowest cash price
  let lowestCashPrice: number | null = null;
  let lowestCashPharmacy: string | null = null;
  if (cashPrices && cashPrices.length > 0) {
    const sorted = [...cashPrices].sort((a, b) => a.price - b.price);
    lowestCashPrice = sorted[0].price;
    lowestCashPharmacy = sorted[0].pharmacy;
  }

  // Find best discount price (TrumpRx, Cost Plus, etc.)
  let discountPrice: number | null = null;
  let discountSource: string | null = null;

  if (trumpRxPrice && trumpRxPrice.price > 0) {
    discountPrice = trumpRxPrice.price;
    discountSource = "TrumpRx";
  }

  if (costPlusPrice && costPlusPrice.price > 0) {
    if (discountPrice === null || costPlusPrice.price < discountPrice) {
      discountPrice = costPlusPrice.price;
      discountSource = "Cost Plus Drugs";
    }
  }

  // Also consider stored lowest price from previous checks
  if (prescription.lowestPrice && prescription.lowestPrice > 0) {
    if (lowestCashPrice === null || prescription.lowestPrice < lowestCashPrice) {
      // Use stored price as a fallback
    }
  }

  // Determine the winner
  const candidates: Array<{ price: number; source: string; type: PriceComparisonResult["type"] }> = [];

  if (copay !== null && copay > 0) {
    candidates.push({ price: copay, source: "Your Copay", type: "copay_cheapest" });
  }
  if (lowestCashPrice !== null) {
    candidates.push({ price: lowestCashPrice, source: lowestCashPharmacy || "Cash", type: "cash_cheapest" });
  }
  if (discountPrice !== null) {
    candidates.push({ price: discountPrice, source: discountSource || "Discount", type: "discount_cheapest" });
  }

  // Sort by price
  candidates.sort((a, b) => a.price - b.price);

  if (candidates.length === 0) {
    // No pricing data available
    return {
      type: "copay_cheapest",
      copay,
      lowestCashPrice,
      lowestCashPharmacy,
      discountSource,
      discountPrice,
      bestPrice: 0,
      bestSource: "Unknown",
      savings: 0,
    };
  }

  const winner = candidates[0];
  const highestPrice = candidates[candidates.length - 1]?.price || 0;
  const savings = highestPrice - winner.price;

  return {
    type: winner.type,
    copay,
    lowestCashPrice,
    lowestCashPharmacy,
    discountSource,
    discountPrice,
    bestPrice: winner.price,
    bestSource: winner.source,
    savings: Math.max(0, savings),
  };
}

// ─── Notification Message Templates ───────────────────────────────────────────

/**
 * Generate a friendly, actionable notification message based on price comparison.
 * 
 * Template A: Copay is cheaper than cash or discount
 * Template B: Cash price at a specific pharmacy is the cheapest
 * Template C: TrumpRx or discount program has the best deal
 */
export function generateNotificationMessage(
  prescription: Prescription,
  comparison: PriceComparisonResult
): { title: string; body: string } {
  const medName = prescription.brandName || prescription.medicationName;
  const dosage = prescription.dosage ? ` ${prescription.dosage}` : "";

  // If no pricing data, just send a simple refill reminder
  if (comparison.bestPrice === 0 || comparison.bestSource === "Unknown") {
    return {
      title: `Time to Refill ${medName}`,
      body: `Just a friendly reminder, it's time to fill your ${medName}${dosage}. Tap to check the best prices near you.`,
    };
  }

  switch (comparison.type) {
    case "copay_cheapest":
      // Template A: Copay wins
      return {
        title: `Refill Reminder: ${medName}`,
        body: `Just a friendly reminder, it's time to fill your ${medName}${dosage}. I just completed a quick scan and your copay of $${comparison.copay?.toFixed(2)} is cheaper than cash or discount options. Use your insurance for the best deal!`,
      };

    case "cash_cheapest":
      // Template B: Cash at a specific pharmacy wins
      return {
        title: `Save on ${medName}!`,
        body: `Just a friendly reminder, it's time to fill your ${medName}${dosage}. I just completed a quick scan and the cash price at ${comparison.lowestCashPharmacy} is the cheapest route to wellness at $${comparison.lowestCashPrice?.toFixed(2)}${comparison.copay ? ` (vs $${comparison.copay.toFixed(2)} copay)` : ""}. Save $${comparison.savings.toFixed(2)}!`,
      };

    case "discount_cheapest":
      // Template C: TrumpRx or discount program wins
      return {
        title: `Best Deal on ${medName}!`,
        body: `Just a friendly reminder, it's time to fill your ${medName}${dosage}. I just completed a quick scan and ${comparison.discountSource} has the best deal at $${comparison.discountPrice?.toFixed(2)}${comparison.copay ? ` (vs $${comparison.copay.toFixed(2)} copay)` : ""}. Save $${comparison.savings.toFixed(2)}!`,
      };

    default:
      return {
        title: `Time to Refill ${medName}`,
        body: `Just a friendly reminder, it's time to fill your ${medName}${dosage}. Tap to compare prices and find the best deal.`,
      };
  }
}

// ─── Notification Scheduling ──────────────────────────────────────────────────

/**
 * Get stored scheduled notification IDs
 */
async function getScheduledNotifications(): Promise<ScheduledNotification[]> {
  try {
    const data = await AsyncStorage.getItem(SCHEDULED_NOTIFICATIONS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

/**
 * Save scheduled notification IDs
 */
async function saveScheduledNotifications(notifications: ScheduledNotification[]): Promise<void> {
  await AsyncStorage.setItem(SCHEDULED_NOTIFICATIONS_KEY, JSON.stringify(notifications));
}

/**
 * Cancel all existing refill reminder notifications
 */
export async function cancelAllRefillReminders(): Promise<void> {
  if (Platform.OS === "web") return;

  const scheduled = await getScheduledNotifications();
  for (const notification of scheduled) {
    try {
      await Notifications.cancelScheduledNotificationAsync(notification.notificationId);
    } catch {
      // Notification may have already been delivered or expired
    }
  }
  await saveScheduledNotifications([]);
}

/**
 * Schedule a refill reminder notification for a specific prescription
 */
export async function scheduleRefillReminder(
  prescription: Prescription,
  comparison: PriceComparisonResult,
  settings: ReminderSettings
): Promise<string | null> {
  if (Platform.OS === "web") return null;
  if (!prescription.refillDate) return null;

  const refillDate = new Date(prescription.refillDate);
  const reminderDate = new Date(refillDate);
  reminderDate.setDate(reminderDate.getDate() - settings.daysBeforeRefill);

  // Parse notify time
  const [hours, minutes] = settings.notifyTime.split(":").map(Number);
  reminderDate.setHours(hours || 9, minutes || 0, 0, 0);

  // Don't schedule if the reminder date is in the past
  if (reminderDate <= new Date()) return null;

  const { title, body } = generateNotificationMessage(prescription, comparison);

  try {
    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data: {
          prescriptionId: prescription.id,
          type: "refill_reminder",
          comparison: JSON.stringify(comparison),
        },
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: reminderDate,
        channelId: Platform.OS === "android" ? "refill-reminders" : undefined,
      } as any,
    });

    return notificationId;
  } catch (error) {
    console.error("Error scheduling refill reminder:", error);
    return null;
  }
}

// ─── Main Scheduling Function ─────────────────────────────────────────────────

/**
 * Check all active prescriptions and schedule refill reminders.
 * This should be called:
 * 1. When the app opens
 * 2. After adding/editing a prescription
 * 3. After changing reminder settings
 */
export async function scheduleAllRefillReminders(): Promise<{
  scheduled: number;
  skipped: number;
  errors: number;
}> {
  const settings = await getReminderSettings();
  if (!settings.enabled) {
    await cancelAllRefillReminders();
    return { scheduled: 0, skipped: 0, errors: 0 };
  }

  // Request permissions
  const hasPermission = await requestNotificationPermissions();
  if (!hasPermission) {
    return { scheduled: 0, skipped: 0, errors: 0 };
  }

  // Cancel existing reminders before rescheduling
  await cancelAllRefillReminders();

  const prescriptions = await getActivePrescriptions();
  let scheduled = 0;
  let skipped = 0;
  let errors = 0;
  const newScheduled: ScheduledNotification[] = [];

  for (const rx of prescriptions) {
    if (!rx.refillDate) {
      skipped++;
      continue;
    }

    const daysUntil = getDaysUntilRefill(rx);
    if (daysUntil === null || daysUntil < 0) {
      skipped++;
      continue;
    }

    // Only schedule for prescriptions within the reminder window (+ buffer)
    if (daysUntil > settings.daysBeforeRefill + 30) {
      skipped++;
      continue;
    }

    // Build price comparison from stored data
    const comparison = comparePricesForPrescription(rx);

    try {
      const notificationId = await scheduleRefillReminder(rx, comparison, settings);
      if (notificationId) {
        newScheduled.push({
          prescriptionId: rx.id,
          notificationId,
          scheduledDate: rx.refillDate,
        });
        scheduled++;
      } else {
        skipped++;
      }
    } catch {
      errors++;
    }
  }

  await saveScheduledNotifications(newScheduled);
  return { scheduled, skipped, errors };
}

// ─── Server-Side Price Check ──────────────────────────────────────────────────

/**
 * Fetch fresh prices from the server and update the prescription.
 * Returns the price comparison result.
 * This should be called periodically or when user opens prescription detail.
 */
export async function fetchAndComparePrices(
  prescription: Prescription,
  apiBaseUrl: string
): Promise<PriceComparisonResult> {
  try {
    // Fetch prices from server (RxUtility, TrumpRx, Cost Plus)
    const response = await fetch(`${apiBaseUrl}/api/trpc/pricingComparison.comparePrices`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        medicationName: prescription.medicationName,
        quantity: prescription.quantity,
      }),
    });

    if (response.ok) {
      const data = await response.json();
      const result = data?.result?.data;

      // Build comparison from server data
      const cashPrices: Array<{ pharmacy: string; price: number }> = [];
      let trumpRxPrice: { price: number; source: string } | null = null;
      let costPlusPrice: { price: number; source: string } | null = null;

      if (result?.pharmacyPrices) {
        for (const p of result.pharmacyPrices) {
          cashPrices.push({ pharmacy: p.pharmacyName, price: p.price });
        }
      }

      if (result?.trumpRx?.price) {
        trumpRxPrice = { price: result.trumpRx.price, source: "TrumpRx" };
      }

      if (result?.costPlus?.price) {
        costPlusPrice = { price: result.costPlus.price, source: "Cost Plus Drugs" };
      }

      const comparison = comparePricesForPrescription(
        prescription,
        cashPrices,
        trumpRxPrice,
        costPlusPrice
      );

      // Update prescription with latest price
      if (comparison.bestPrice > 0) {
        await updatePrescription(prescription.id, {
          lowestPrice: comparison.bestPrice,
          lastPriceCheck: new Date().toISOString(),
        } as any);
      }

      return comparison;
    }
  } catch (error) {
    console.error("Error fetching prices for comparison:", error);
  }

  // Fallback to stored data
  return comparePricesForPrescription(prescription);
}

// ─── Notification Handler Setup ───────────────────────────────────────────────

/**
 * Set up the notification handler for foreground notifications.
 * Call this once in the root layout.
 */
export function setupNotificationHandler(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

/**
 * Listen for notification taps and return the prescription ID.
 * Returns a cleanup function.
 */
export function onNotificationTap(
  callback: (prescriptionId: string) => void
): () => void {
  const subscription = Notifications.addNotificationResponseReceivedListener(
    (response) => {
      const data = response.notification.request.content.data;
      if (data?.type === "refill_reminder" && data?.prescriptionId) {
        callback(data.prescriptionId as string);
      }
    }
  );

  return () => subscription.remove();
}
