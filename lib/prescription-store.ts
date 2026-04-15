import AsyncStorage from "@react-native-async-storage/async-storage";

const PRESCRIPTIONS_KEY = "healthcare_nav_prescriptions";

export interface Prescription {
  id: string;
  medicationName: string;
  brandName: string | null;
  dosage: string;
  quantity: number;
  daysSupply: number;
  fillDate: string | null; // YYYY-MM-DD
  refillDate: string | null; // YYYY-MM-DD (calculated)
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
  copay: number | null; // User's copay for this medication
  lowestPrice: number | null; // Last known lowest cash/discount price
  lastPriceCheck: string | null; // ISO date of last price check
  imageUrl: string | null; // S3 URL of scanned pill bottle image
  createdAt: string; // ISO date
  updatedAt: string; // ISO date
  isActive: boolean;
}

export type PrescriptionInput = Omit<Prescription, "id" | "createdAt" | "updatedAt" | "isActive">;

function generateId(): string {
  return `rx_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
}

export async function getAllPrescriptions(): Promise<Prescription[]> {
  try {
    const data = await AsyncStorage.getItem(PRESCRIPTIONS_KEY);
    if (!data) return [];
    const prescriptions: Prescription[] = JSON.parse(data);
    return prescriptions.sort((a, b) => {
      // Active prescriptions first, then by refill date (soonest first)
      if (a.isActive !== b.isActive) return a.isActive ? -1 : 1;
      if (a.refillDate && b.refillDate) return a.refillDate.localeCompare(b.refillDate);
      if (a.refillDate) return -1;
      if (b.refillDate) return 1;
      return b.updatedAt.localeCompare(a.updatedAt);
    });
  } catch (error) {
    console.error("Error loading prescriptions:", error);
    return [];
  }
}

export async function getActivePrescriptions(): Promise<Prescription[]> {
  const all = await getAllPrescriptions();
  return all.filter((p) => p.isActive);
}

export async function getPrescription(id: string): Promise<Prescription | null> {
  const all = await getAllPrescriptions();
  return all.find((p) => p.id === id) || null;
}

export async function addPrescription(input: PrescriptionInput): Promise<Prescription> {
  const now = new Date().toISOString();
  const prescription: Prescription = {
    ...input,
    id: generateId(),
    createdAt: now,
    updatedAt: now,
    isActive: true,
  };

  const all = await getAllPrescriptions();
  all.push(prescription);
  await AsyncStorage.setItem(PRESCRIPTIONS_KEY, JSON.stringify(all));
  return prescription;
}

export async function updatePrescription(
  id: string,
  updates: Partial<PrescriptionInput>
): Promise<Prescription | null> {
  const all = await getAllPrescriptions();
  const index = all.findIndex((p) => p.id === id);
  if (index === -1) return null;

  all[index] = {
    ...all[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  await AsyncStorage.setItem(PRESCRIPTIONS_KEY, JSON.stringify(all));
  return all[index];
}

export async function deletePrescription(id: string): Promise<boolean> {
  const all = await getAllPrescriptions();
  const filtered = all.filter((p) => p.id !== id);
  if (filtered.length === all.length) return false;
  await AsyncStorage.setItem(PRESCRIPTIONS_KEY, JSON.stringify(filtered));
  return true;
}

export async function deactivatePrescription(id: string): Promise<Prescription | null> {
  return updatePrescription(id, { isActive: false } as any);
}

/**
 * Get prescriptions that need refill within the next N days
 */
export async function getPrescriptionsNeedingRefill(withinDays: number = 3): Promise<Prescription[]> {
  const active = await getActivePrescriptions();
  const now = new Date();
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() + withinDays);

  return active.filter((p) => {
    if (!p.refillDate) return false;
    const refillDate = new Date(p.refillDate);
    return refillDate <= cutoff && refillDate >= now;
  });
}

/**
 * Get prescriptions that are overdue for refill
 */
export async function getOverduePrescriptions(): Promise<Prescription[]> {
  const active = await getActivePrescriptions();
  const now = new Date();

  return active.filter((p) => {
    if (!p.refillDate) return false;
    const refillDate = new Date(p.refillDate);
    return refillDate < now;
  });
}

/**
 * Calculate days until refill for a prescription
 */
export function getDaysUntilRefill(prescription: Prescription): number | null {
  if (!prescription.refillDate) return null;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const refillDate = new Date(prescription.refillDate);
  refillDate.setHours(0, 0, 0, 0);
  const diffTime = refillDate.getTime() - now.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Check if a prescription's cash price beats the copay
 */
export function isCashPriceBetterThanCopay(prescription: Prescription): boolean | null {
  if (prescription.copay === null || prescription.lowestPrice === null) return null;
  return prescription.lowestPrice < prescription.copay;
}
