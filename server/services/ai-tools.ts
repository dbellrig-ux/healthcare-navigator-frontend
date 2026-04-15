/**
 * AI Tool Use / Function Calling Service
 * Provides tools that the AI can call to take actions
 */

import { getDrugByGenericName } from "./fda-drug-service";
import { RxUtilityService } from "./rxutility";

export interface DrugInteraction {
  drug1: string;
  drug2: string;
  severity: "mild" | "moderate" | "severe";
  description: string;
}

export interface InsuranceFormularyInfo {
  medication: string;
  covered: boolean;
  tier: number; // 1 = generic, 2 = preferred brand, 3 = non-preferred, 4 = specialty
  requiresPriorAuth: boolean;
  requiresStepTherapy: boolean;
  copay?: number;
}

export interface PharmacyOption {
  name: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  distance?: number;
  price: number;
  source: string; // "cash", "discount_card", "insurance"
}

/**
 * Check for drug interactions between two medications
 * Returns severity level and description
 */
export async function checkDrugInteraction(
  drug1: string,
  drug2: string
): Promise<DrugInteraction | null> {
  // Common drug interactions database
  const interactions: Record<string, Record<string, DrugInteraction>> = {
    warfarin: {
      aspirin: {
        drug1: "warfarin",
        drug2: "aspirin",
        severity: "severe",
        description:
          "Increased bleeding risk. NSAIDs can increase warfarin effects.",
      },
      ibuprofen: {
        drug1: "warfarin",
        drug2: "ibuprofen",
        severity: "severe",
        description:
          "Increased bleeding risk. NSAIDs can increase warfarin effects.",
      },
      naproxen: {
        drug1: "warfarin",
        drug2: "naproxen",
        severity: "severe",
        description:
          "Increased bleeding risk. NSAIDs can increase warfarin effects.",
      },
    },
    ssri: {
      tramadol: {
        drug1: "SSRI",
        drug2: "tramadol",
        severity: "moderate",
        description:
          "Risk of serotonin syndrome. Monitor for agitation, confusion, rapid heart rate.",
      },
      maoi: {
        drug1: "SSRI",
        drug2: "MAOI",
        severity: "severe",
        description:
          "Severe serotonin syndrome risk. Do not combine without medical supervision.",
      },
    },
    metformin: {
      alcohol: {
        drug1: "metformin",
        drug2: "alcohol",
        severity: "moderate",
        description:
          "Increased risk of lactic acidosis. Limit alcohol consumption.",
      },
    },
    lisinopril: {
      potassium: {
        drug1: "lisinopril",
        drug2: "potassium supplements",
        severity: "moderate",
        description:
          "ACE inhibitors can increase potassium levels. Monitor levels regularly.",
      },
    },
  };

  const drug1Lower = drug1.toLowerCase();
  const drug2Lower = drug2.toLowerCase();

  // Check both directions
  if (interactions[drug1Lower]?.[drug2Lower]) {
    return interactions[drug1Lower][drug2Lower];
  }
  if (interactions[drug2Lower]?.[drug1Lower]) {
    return interactions[drug2Lower][drug1Lower];
  }

  return null;
}

/**
 * Check insurance formulary coverage for a medication
 * Returns tier level and copay information
 */
export async function checkInsuranceFormulary(
  medication: string,
  insurancePlan?: string
): Promise<InsuranceFormularyInfo> {
  // Mock formulary data - in production, this would call an insurance API
  // For now, return generic tier information based on medication type

  const medication_lower = medication.toLowerCase();

  // Generic medications (Tier 1)
  const generics = [
    "lisinopril",
    "metformin",
    "atorvastatin",
    "amlodipine",
    "omeprazole",
  ];
  if (generics.some((g) => medication_lower.includes(g))) {
    return {
      medication,
      covered: true,
      tier: 1,
      requiresPriorAuth: false,
      requiresStepTherapy: false,
      copay: 10,
    };
  }

  // Preferred brand medications (Tier 2)
  const preferredBrand = ["lipitor", "nexium", "humira"];
  if (preferredBrand.some((b) => medication_lower.includes(b))) {
    return {
      medication,
      covered: true,
      tier: 2,
      requiresPriorAuth: false,
      requiresStepTherapy: false,
      copay: 30,
    };
  }

  // Non-preferred medications (Tier 3)
  const nonPreferred = ["viagra", "cialis", "lantus"];
  if (nonPreferred.some((n) => medication_lower.includes(n))) {
    return {
      medication,
      covered: true,
      tier: 3,
      requiresPriorAuth: true,
      requiresStepTherapy: true,
      copay: 50,
    };
  }

  // Specialty medications (Tier 4)
  const specialty = ["humira", "dupixent", "keytruda"];
  if (specialty.some((s) => medication_lower.includes(s))) {
    return {
      medication,
      covered: true,
      tier: 4,
      requiresPriorAuth: true,
      requiresStepTherapy: false,
      copay: 100,
    };
  }

  // Default: assume covered at Tier 2
  return {
    medication,
    covered: true,
    tier: 2,
    requiresPriorAuth: false,
    requiresStepTherapy: false,
    copay: 30,
  };
}

/**
 * Find nearby pharmacies with pricing
 * Returns top 3 pharmacies sorted by price
 */
export async function findNearbyPharmacies(
  medication: string,
  zipCode: string,
  quantity: number = 30
): Promise<PharmacyOption[]> {
  try {
    const rxService = new RxUtilityService();
    const prices = await rxService.getPharmacyPricesWithDetails(medication, quantity, zipCode);
    return prices.slice(0, 3).map((p: any) => ({
      name: p.pharmacyName,
      address: p.address,
      city: p.city,
      state: p.state,
      zipCode: p.zipCode,
      distance: p.distance,
      price: p.price,
      source: p.bestOption,
    }));
  } catch (error) {
    console.error("Error finding nearby pharmacies:", error);
    return [];
  }
}

/**
 * Get medication information from FDA
 * Returns manufacturer, ingredients, class
 */
export async function getMedicationInfo(medication: string) {
  try {
    const info = await getDrugByGenericName(medication);
    if (info) {
      return {
        medication,
        manufacturer: info.manufacturerName?.[0] || "Unknown",
        activeIngredients: info.activeIngredients?.map((i: any) => `${i.name} ${i.strength}`) || [],
        pharmacClass: info.pharmacClass?.[0] || "Unknown",
        dosageForm: info.dosageForm || "Unknown",
      };
    }
    return null;
  } catch (error) {
    console.error("Error getting medication info:", error);
    return null;
  }
}

/**
 * Compare cash vs insurance pricing
 * Returns recommendation based on copay and cash price
 */
export function compareCashVsInsurance(
  cashPrice: number,
  copay: number
): { recommendation: string; savings: number } {
  if (cashPrice < copay) {
    return {
      recommendation: "cash",
      savings: copay - cashPrice,
    };
  }
  return {
    recommendation: "insurance",
    savings: 0,
  };
}

/**
 * Get generic alternative for a brand medication
 * Returns generic name if available
 */
export function getGenericAlternative(brandName: string): string | null {
  const brandToGeneric: Record<string, string> = {
    lipitor: "atorvastatin",
    nexium: "esomeprazole",
    advair: "fluticasone/salmeterol",
    humira: "adalimumab",
    lantus: "insulin glargine",
    viagra: "sildenafil",
    cialis: "tadalafil",
    tylenol: "acetaminophen",
    advil: "ibuprofen",
    motrin: "ibuprofen",
  };

  return brandToGeneric[brandName.toLowerCase()] || null;
}
