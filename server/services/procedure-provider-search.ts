/**
 * Procedure-Provider Search Service
 * Combines procedure pricing data with CMS provider network data
 * to show in-network providers alongside cash pricing options.
 */

import { searchProviders, ProviderSearchResult } from "./cms-provider-network";

/**
 * Maps common procedure names to CMS provider specialties/facility types
 * so we can search for relevant in-network providers when a user searches a procedure.
 */
const PROCEDURE_TO_SPECIALTY_MAP: Record<string, { specialties: string[]; facilityType: string; providerType: "Facility" | "Individual" | "Individual,Facility" }> = {
  "MRI Scan": { specialties: ["Diagnostic Radiology", "Radiology"], facilityType: "Facility", providerType: "Facility" },
  "CT Scan": { specialties: ["Diagnostic Radiology", "Radiology"], facilityType: "Facility", providerType: "Facility" },
  "X-Ray": { specialties: ["Diagnostic Radiology", "Radiology"], facilityType: "Facility", providerType: "Individual,Facility" },
  "Blood Test": { specialties: ["Clinical Pathology", "Pathology"], facilityType: "Facility", providerType: "Facility" },
  "Physical Therapy": { specialties: ["Physical Therapy", "Physical Medicine"], facilityType: "Individual,Facility", providerType: "Individual,Facility" },
  "Ultrasound": { specialties: ["Diagnostic Radiology", "Radiology"], facilityType: "Facility", providerType: "Individual,Facility" },
  "Colonoscopy": { specialties: ["Gastroenterology"], facilityType: "Facility", providerType: "Individual,Facility" },
  "Mammogram": { specialties: ["Diagnostic Radiology", "Radiology"], facilityType: "Facility", providerType: "Facility" },
  "EKG": { specialties: ["Cardiology", "Internal Medicine"], facilityType: "Individual,Facility", providerType: "Individual,Facility" },
  "Annual Physical": { specialties: ["Family Medicine", "Internal Medicine", "General Practice"], facilityType: "Individual", providerType: "Individual" },
  "Comprehensive Metabolic Panel": { specialties: ["Clinical Pathology", "Pathology"], facilityType: "Facility", providerType: "Facility" },
  "Cholesterol Test": { specialties: ["Clinical Pathology", "Pathology"], facilityType: "Facility", providerType: "Facility" },
  "Thyroid Test": { specialties: ["Clinical Pathology", "Pathology"], facilityType: "Facility", providerType: "Facility" },
};

/**
 * Typical insurance copay/coinsurance estimates by procedure type.
 * These are representative ranges for common plan types.
 */
const PROCEDURE_COPAY_ESTIMATES: Record<string, { copayRange: [number, number]; coinsurancePercent: number; notes: string }> = {
  "MRI Scan": { copayRange: [100, 400], coinsurancePercent: 20, notes: "After deductible. Varies by plan: HMO copay $100-250, PPO coinsurance 20-30%." },
  "CT Scan": { copayRange: [75, 300], coinsurancePercent: 20, notes: "After deductible. Outpatient facility fee may apply." },
  "X-Ray": { copayRange: [20, 75], coinsurancePercent: 15, notes: "Often covered with low copay. May be free if preventive." },
  "Blood Test": { copayRange: [0, 30], coinsurancePercent: 10, notes: "Preventive labs often $0. Diagnostic labs may have copay." },
  "Physical Therapy": { copayRange: [30, 75], coinsurancePercent: 20, notes: "Per visit copay. Plans may limit visits per year (20-60)." },
  "Ultrasound": { copayRange: [50, 200], coinsurancePercent: 20, notes: "After deductible. Prenatal ultrasounds often covered at 100%." },
  "Colonoscopy": { copayRange: [0, 250], coinsurancePercent: 20, notes: "Preventive screening at age 45+ is $0. Diagnostic may apply deductible." },
  "Mammogram": { copayRange: [0, 50], coinsurancePercent: 10, notes: "Preventive mammograms covered at $0 under ACA. Diagnostic may have copay." },
  "EKG": { copayRange: [20, 75], coinsurancePercent: 15, notes: "Often bundled with office visit copay." },
  "Annual Physical": { copayRange: [0, 0], coinsurancePercent: 0, notes: "Covered at 100% under ACA preventive care. No copay, no deductible." },
  "Comprehensive Metabolic Panel": { copayRange: [0, 30], coinsurancePercent: 10, notes: "Preventive labs often $0. Diagnostic may have copay." },
  "Cholesterol Test": { copayRange: [0, 25], coinsurancePercent: 10, notes: "Preventive screening covered at $0 under ACA." },
  "Thyroid Test": { copayRange: [0, 30], coinsurancePercent: 10, notes: "Diagnostic test. May apply to deductible." },
};

export interface InNetworkProvider {
  npi: string;
  name: string;
  providerType: string;
  specialty: string;
  address: string;
  city: string;
  state: string;
  zipcode: string;
  phone: string;
  distance: number;
  accepting: string;
  estimatedCopay: { low: number; high: number };
  coinsurancePercent: number;
  copayNotes: string;
}

export interface ProcedureComparisonResult {
  procedure: string;
  zipcode: string;
  inNetworkProviders: InNetworkProvider[];
  copayEstimate: { low: number; high: number };
  coinsurancePercent: number;
  copayNotes: string;
  totalInNetworkFound: number;
}

/**
 * Search for in-network providers that perform a given procedure near a zip code.
 * Returns providers with estimated copay/cost information.
 */
export async function searchProcedureProviders(
  procedure: string,
  zipcode: string
): Promise<ProcedureComparisonResult> {
  const mapping = PROCEDURE_TO_SPECIALTY_MAP[procedure];
  const copayInfo = PROCEDURE_COPAY_ESTIMATES[procedure] || {
    copayRange: [50, 200] as [number, number],
    coinsurancePercent: 20,
    notes: "Copay varies by plan. Contact your insurer for exact cost.",
  };

  // Default result if no mapping found
  if (!mapping) {
    // Try a generic search with the procedure name
    try {
      const results = await searchProviders(procedure, zipcode, "Individual,Facility");
      return {
        procedure,
        zipcode,
        inNetworkProviders: results.providers.slice(0, 10).map((p) => formatProvider(p, copayInfo)),
        copayEstimate: { low: copayInfo.copayRange[0], high: copayInfo.copayRange[1] },
        coinsurancePercent: copayInfo.coinsurancePercent,
        copayNotes: copayInfo.notes,
        totalInNetworkFound: results.total,
      };
    } catch {
      return {
        procedure,
        zipcode,
        inNetworkProviders: [],
        copayEstimate: { low: copayInfo.copayRange[0], high: copayInfo.copayRange[1] },
        coinsurancePercent: copayInfo.coinsurancePercent,
        copayNotes: copayInfo.notes,
        totalInNetworkFound: 0,
      };
    }
  }

  // Search using the mapped specialties
  const allProviders: ProviderSearchResult[] = [];

  for (const specialty of mapping.specialties) {
    try {
      const results = await searchProviders(specialty, zipcode, mapping.providerType);
      allProviders.push(...results.providers);
    } catch (error) {
      console.error(`Error searching for ${specialty}:`, error);
    }
  }

  // Deduplicate by NPI
  const seen = new Set<string>();
  const uniqueProviders = allProviders.filter((p) => {
    if (seen.has(p.provider.npi)) return false;
    seen.add(p.provider.npi);
    return true;
  });

  // Sort by distance
  uniqueProviders.sort((a, b) => a.distance - b.distance);

  return {
    procedure,
    zipcode,
    inNetworkProviders: uniqueProviders.slice(0, 10).map((p) => formatProvider(p, copayInfo)),
    copayEstimate: { low: copayInfo.copayRange[0], high: copayInfo.copayRange[1] },
    coinsurancePercent: copayInfo.coinsurancePercent,
    copayNotes: copayInfo.notes,
    totalInNetworkFound: uniqueProviders.length,
  };
}

function formatProvider(
  p: ProviderSearchResult,
  copayInfo: { copayRange: [number, number]; coinsurancePercent: number; notes: string }
): InNetworkProvider {
  return {
    npi: p.provider.npi,
    name: p.provider.name,
    providerType: p.provider.provider_type,
    specialty: p.provider.specialties[0] || p.provider.taxonomy || "General",
    address: [p.address.street1, p.address.street2].filter(Boolean).join(", "),
    city: p.address.city,
    state: p.address.state,
    zipcode: p.address.zipcode,
    phone: p.address.phone,
    distance: p.distance,
    accepting: p.provider.accepting,
    estimatedCopay: { low: copayInfo.copayRange[0], high: copayInfo.copayRange[1] },
    coinsurancePercent: copayInfo.coinsurancePercent,
    copayNotes: copayInfo.notes,
  };
}
