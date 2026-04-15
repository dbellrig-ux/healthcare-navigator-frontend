import axios from "axios";

const FDA_API_BASE = "https://api.fda.gov/drug";

export interface FDADrug {
  genericName: string[];
  brandName: string[];
  manufacturerName: string[];
  dosageForm: string[];
  route: string[];
  substanceName: string[];
  rxcui: string[];
  pharmacClass: string[];
  activeIngredients: Array<{
    name: string;
    strength: string;
  }>;
  spl_id: string;
}

export interface FDASearchResult {
  drugs: FDADrug[];
  total: number;
  skip: number;
  limit: number;
}

/**
 * Search FDA drug database by generic name, brand name, or ingredient
 */
export async function searchFDADrugs(
  query: string,
  limit: number = 20
): Promise<FDASearchResult> {
  try {
    // Search by generic name first
    const response = await axios.get(`${FDA_API_BASE}/label.json`, {
      params: {
        search: query, // Simple text search - FDA API searches across all fields
        limit: Math.min(limit * 2, 100), // Request more results to filter duplicates
      },
      timeout: 5000,
    });

    const drugs: FDADrug[] = (response.data.results || []).map((result: any) => ({
      genericName: result.generic_name || [],
      brandName: result.brand_name || [],
      manufacturerName: result.manufacturer_name || [],
      dosageForm: result.dosage_form || [],
      route: result.route || [],
      substanceName: result.substance_name || [],
      rxcui: result.rxcui || [],
      pharmacClass: [
        ...(result.pharm_class_moa || []),
        ...(result.pharm_class_epc || []),
      ],
      activeIngredients: (result.active_ingredients || []).map((ing: any) => ({
        name: ing.name || "",
        strength: ing.strength || "Unknown",
      })),
      spl_id: result.spl_id || "",
    }));

    return {
      drugs,
      total: response.data.meta?.total || 0,
      skip: response.data.meta?.skip || 0,
      limit: response.data.meta?.limit || limit,
    };
  } catch (error) {
    console.error("FDA drug search error:", error);
    throw new Error("Failed to search FDA drug database");
  }
}

/**
 * Get drug details by generic name
 */
export async function getDrugByGenericName(
  genericName: string
): Promise<FDADrug | null> {
  try {
    const response = await axios.get(`${FDA_API_BASE}/label.json`, {
      params: {
        search: `generic_name:"${genericName}"`,
        limit: 1,
      },
      timeout: 5000,
    });

    const result = response.data.results?.[0];
    if (!result) return null;

    return {
      genericName: result.generic_name || [],
      brandName: result.brand_name || [],
      manufacturerName: result.manufacturer_name || [],
      dosageForm: result.dosage_form || [],
      route: result.route || [],
      substanceName: result.substance_name || [],
      rxcui: result.rxcui || [],
      pharmacClass: [
        ...(result.pharm_class_moa || []),
        ...(result.pharm_class_epc || []),
      ],
      activeIngredients: (result.active_ingredients || []).map((ing: any) => ({
        name: ing.name || "",
        strength: ing.strength || "Unknown",
      })),
      spl_id: result.spl_id || "",
    };
  } catch (error) {
    console.error("FDA drug lookup error:", error);
    return null;
  }
}

/**
 * Get drug details by brand name
 */
export async function getDrugByBrandName(
  brandName: string
): Promise<FDADrug | null> {
  try {
    const response = await axios.get(`${FDA_API_BASE}/label.json`, {
      params: {
        search: `brand_name:"${brandName}"`,
        limit: 1,
      },
      timeout: 5000,
    });

    const result = response.data.results?.[0];
    if (!result) return null;

    return {
      genericName: result.generic_name || [],
      brandName: result.brand_name || [],
      manufacturerName: result.manufacturer_name || [],
      dosageForm: result.dosage_form || [],
      route: result.route || [],
      substanceName: result.substance_name || [],
      rxcui: result.rxcui || [],
      pharmacClass: [
        ...(result.pharm_class_moa || []),
        ...(result.pharm_class_epc || []),
      ],
      activeIngredients: (result.active_ingredients || []).map((ing: any) => ({
        name: ing.name || "",
        strength: ing.strength || "Unknown",
      })),
      spl_id: result.spl_id || "",
    };
  } catch (error) {
    console.error("FDA drug lookup error:", error);
    return null;
  }
}

/**
 * Get all available strengths for a drug
 */
export async function getDrugStrengths(
  genericName: string
): Promise<string[]> {
  try {
    const response = await axios.get(`${FDA_API_BASE}/label.json`, {
      params: {
        search: `generic_name:"${genericName}"`,
        limit: 100,
      },
      timeout: 5000,
    });

    const strengths = new Set<string>();
    (response.data.results || []).forEach((result: any) => {
      (result.active_ingredients || []).forEach((ing: any) => {
        if (ing.strength) {
          strengths.add(ing.strength);
        }
      });
    });

    return Array.from(strengths).sort();
  } catch (error) {
    console.error("FDA strength lookup error:", error);
    return [];
  }
}

/**
 * Get all available dosage forms for a drug
 */
export async function getDrugForms(genericName: string): Promise<string[]> {
  try {
    const response = await axios.get(`${FDA_API_BASE}/label.json`, {
      params: {
        search: `generic_name:"${genericName}"`,
        limit: 100,
      },
      timeout: 5000,
    });

    const forms = new Set<string>();
    (response.data.results || []).forEach((result: any) => {
      (result.dosage_form || []).forEach((form: string) => {
        forms.add(form);
      });
    });

    return Array.from(forms).sort();
  } catch (error) {
    console.error("FDA form lookup error:", error);
    return [];
  }
}
