/**
 * CMS Marketplace API Drug Coverage Service
 * Queries the CMS Healthcare.gov Marketplace API to check drug coverage
 * and copay/tier information for specific insurance plans
 */

const CMS_API_BASE = "https://marketplace.api.healthcare.gov/api/v1";
const CMS_API_KEY = process.env.CMS_MARKETPLACE_API_KEY;

export interface DrugCoverageInfo {
  covered: boolean;
  tier?: string; // "Generic", "Brand", "Specialty", etc.
  copay?: number;
  coinsurance?: number;
  deductibleApplies?: boolean;
  notes?: string;
}

export interface DrugAutocompleteResult {
  rxcui: string;
  name: string;
  strength?: string;
}

/**
 * Search for drugs by name using CMS autocomplete
 */
export async function searchDrugs(query: string): Promise<DrugAutocompleteResult[]> {
  if (!CMS_API_KEY) {
    throw new Error("CMS_MARKETPLACE_API_KEY not configured");
  }

  try {
    const url = new URL(`${CMS_API_BASE}/drugs/autocomplete`);
    url.searchParams.set("q", query);
    url.searchParams.set("apikey", CMS_API_KEY);

    const response = await fetch(url.toString());
    if (!response.ok) {
      throw new Error(`CMS API error: ${response.status}`);
    }

    const data = (await response.json()) as any;
    return (data.results || []).map((drug: any) => ({
      rxcui: drug.rxcui,
      name: drug.name,
      strength: drug.strength,
    }));
  } catch (error) {
    console.error("Error searching drugs:", error);
    return [];
  }
}

/**
 * Check if a drug is covered under specific plans and get coverage details
 */
export async function checkDrugCoverage(
  drugRxcui: string,
  planIds: string[],
  year: number = 2025
): Promise<Record<string, DrugCoverageInfo>> {
  if (!CMS_API_KEY) {
    throw new Error("CMS_MARKETPLACE_API_KEY not configured");
  }

  if (!drugRxcui || planIds.length === 0) {
    return {};
  }

  try {
    const url = new URL(`${CMS_API_BASE}/drugs/covered`);
    url.searchParams.set("drugs", drugRxcui);
    url.searchParams.set("planids", planIds.join(","));
    url.searchParams.set("year", year.toString());
    url.searchParams.set("apikey", CMS_API_KEY);

    const response = await fetch(url.toString());
    if (!response.ok) {
      throw new Error(`CMS API error: ${response.status}`);
    }

    const data = (await response.json()) as any;
    const coverage: Record<string, DrugCoverageInfo> = {};

    // Parse coverage results for each plan
    if (data.covered_drugs) {
      for (const planId in data.covered_drugs) {
        const planCoverage = data.covered_drugs[planId];
        if (planCoverage && planCoverage.length > 0) {
          const drugInfo = planCoverage[0];
          coverage[planId] = {
            covered: true,
            tier: drugInfo.formulary_status || "Covered",
            copay: drugInfo.copay_amount ? parseFloat(drugInfo.copay_amount) : undefined,
            coinsurance: drugInfo.coinsurance_rate ? parseFloat(drugInfo.coinsurance_rate) : undefined,
            deductibleApplies: drugInfo.deductible_applies === true,
            notes: drugInfo.notes,
          };
        } else {
          coverage[planId] = { covered: false };
        }
      }
    }

    return coverage;
  } catch (error) {
    console.error("Error checking drug coverage:", error);
    return {};
  }
}

/**
 * Get plan details including formulary information
 */
export async function getPlanDetails(planId: string, year: number = 2025): Promise<any> {
  if (!CMS_API_KEY) {
    throw new Error("CMS_MARKETPLACE_API_KEY not configured");
  }

  try {
    const url = new URL(`${CMS_API_BASE}/plans/${planId}`);
    url.searchParams.set("year", year.toString());
    url.searchParams.set("apikey", CMS_API_KEY);

    const response = await fetch(url.toString());
    if (!response.ok) {
      throw new Error(`CMS API error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Error getting plan details:", error);
    return null;
  }
}
