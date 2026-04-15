import AsyncStorage from "@react-native-async-storage/async-storage";

export interface UserContext {
  // Insurance Information
  insurancePlan?: string; // e.g., "Blue Cross PPO", "Aetna HMO"
  insuranceProvider?: string; // e.g., "Blue Cross", "Aetna"
  copay?: number; // Default copay amount
  deductible?: number; // Annual deductible
  deductibleMet?: number; // Amount already spent toward deductible
  maxOutOfPocket?: number; // Maximum out-of-pocket for the year
  memberId?: string; // Insurance member ID
  groupNumber?: string; // Insurance group number

  // Medical History
  conditions?: string[]; // e.g., ["hypertension", "diabetes", "asthma"]
  allergies?: string[]; // e.g., ["penicillin", "sulfa drugs"]
  surgeries?: string[]; // e.g., ["appendectomy 2020", "knee surgery 2022"]
  familyHistory?: string[]; // e.g., ["heart disease", "cancer"]

  // Preferences
  preferredPharmacy?: string; // e.g., "CVS", "Walgreens"
  preferredPharmacyAddress?: string;
  preferredDoctor?: string;
  preferredHospital?: string;
  zipCode?: string; // For location-based searches
  timezone?: string; // For notification timing

  // Healthcare Preferences
  preferCash?: boolean; // Prefer cash pricing over insurance
  preferGeneric?: boolean; // Prefer generic medications
  preferTelemedicine?: boolean; // Interested in virtual care
  preferDPC?: boolean; // Interested in Direct Primary Care

  // Metadata
  createdAt?: string;
  updatedAt?: string;
}

const STORAGE_KEY = "user_context";

/**
 * Get the user's context data
 */
export async function getUserContext(): Promise<UserContext> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : {};
  } catch (error) {
    console.error("Error reading user context:", error);
    return {};
  }
}

/**
 * Save or update user context data
 */
export async function saveUserContext(context: Partial<UserContext>): Promise<UserContext> {
  try {
    const existing = await getUserContext();
    const updated: UserContext = {
      ...existing,
      ...context,
      updatedAt: new Date().toISOString(),
    };
    if (!existing.createdAt) {
      updated.createdAt = new Date().toISOString();
    }
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch (error) {
    console.error("Error saving user context:", error);
    throw error;
  }
}

/**
 * Update a specific field in user context
 */
export async function updateUserContextField<K extends keyof UserContext>(
  key: K,
  value: UserContext[K]
): Promise<UserContext> {
  return saveUserContext({ [key]: value } as Partial<UserContext>);
}

/**
 * Add an item to an array field (e.g., add a condition, allergy, surgery)
 */
export async function addToUserContextArray(
  field: "conditions" | "allergies" | "surgeries" | "familyHistory",
  item: string
): Promise<UserContext> {
  const context = await getUserContext();
  const current = context[field] || [];
  if (!current.includes(item)) {
    current.push(item);
  }
  return saveUserContext({ [field]: current } as Partial<UserContext>);
}

/**
 * Remove an item from an array field
 */
export async function removeFromUserContextArray(
  field: "conditions" | "allergies" | "surgeries" | "familyHistory",
  item: string
): Promise<UserContext> {
  const context = await getUserContext();
  const current = context[field] || [];
  const updated = current.filter((i) => i !== item);
  return saveUserContext({ [field]: updated } as Partial<UserContext>);
}

/**
 * Clear all user context data
 */
export async function clearUserContext(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error("Error clearing user context:", error);
    throw error;
  }
}

/**
 * Check if user has completed onboarding (has essential info)
 */
export async function isOnboardingComplete(): Promise<boolean> {
  const context = await getUserContext();
  return !!(
    context.insurancePlan &&
    context.zipCode &&
    (context.conditions?.length || 0) > 0
  );
}
