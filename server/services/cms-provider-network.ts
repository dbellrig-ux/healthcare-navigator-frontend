/**
 * CMS Marketplace API Provider Network Service
 * Queries the CMS Healthcare.gov Marketplace API to search for healthcare
 * providers (doctors, facilities, groups) and check their network coverage
 * under specific insurance plans.
 */

const CMS_API_BASE = "https://marketplace.api.healthcare.gov/api/v1";
const CMS_API_KEY = process.env.CMS_MARKETPLACE_API_KEY;

export type ProviderType = "Individual" | "Facility" | "Group";

export interface ProviderAddress {
  street1: string;
  street2: string;
  city: string;
  state: string;
  zipcode: string;
  phone: string;
}

export interface Provider {
  npi: string;
  name: string;
  provider_type: ProviderType;
  specialties: string[];
  facility_types: string[];
  accepting: string;
  gender: string;
  languages: string[];
  taxonomy: string;
}

export interface ProviderSearchResult {
  provider: Provider;
  address: ProviderAddress;
  distance: number;
}

export interface ProviderCoverageResult {
  npi: string;
  plan_id: string;
  coverage: "Covered" | "NotCovered";
  addresses: ProviderAddress[];
  accepting: string;
}

/**
 * Search for providers near a zip code
 */
export async function searchProviders(
  query: string,
  zipcode: string,
  type: ProviderType | "Individual,Facility" = "Individual,Facility",
  specialty?: string,
  year: number = 2025
): Promise<{ total: number; providers: ProviderSearchResult[] }> {
  if (!CMS_API_KEY) {
    throw new Error("CMS_MARKETPLACE_API_KEY not configured");
  }

  try {
    const url = new URL(`${CMS_API_BASE}/providers/search`);
    url.searchParams.set("q", query);
    url.searchParams.set("zipcode", zipcode);
    url.searchParams.set("type", type);
    url.searchParams.set("year", year.toString());
    url.searchParams.set("apikey", CMS_API_KEY);
    if (specialty) {
      url.searchParams.set("specialty", specialty);
    }

    const response = await fetch(url.toString());
    if (!response.ok) {
      throw new Error(`CMS API error: ${response.status}`);
    }

    const data = (await response.json()) as any;
    return {
      total: data.total || 0,
      providers: (data.providers || []).map((item: any) => ({
        provider: {
          npi: item.provider?.npi || "",
          name: item.provider?.name || "",
          provider_type: item.provider?.provider_type || "Individual",
          specialties: item.provider?.specialties || [],
          facility_types: item.provider?.facility_types || [],
          accepting: item.provider?.accepting || "unknown",
          gender: item.provider?.gender || "unknown",
          languages: item.provider?.languages || [],
          taxonomy: item.provider?.taxonomy || "",
        },
        address: {
          street1: item.address?.street1 || "",
          street2: item.address?.street2 || "",
          city: item.address?.city || "",
          state: item.address?.state || "",
          zipcode: item.address?.zipcode || "",
          phone: item.address?.phone || "",
        },
        distance: item.distance || 0,
      })),
    };
  } catch (error) {
    console.error("Error searching providers:", error);
    return { total: 0, providers: [] };
  }
}

/**
 * Autocomplete provider names near a zip code
 */
export async function autocompleteProviders(
  query: string,
  zipcode: string,
  type: ProviderType | "Individual,Facility,Group" = "Individual,Facility,Group"
): Promise<Provider[]> {
  if (!CMS_API_KEY) {
    throw new Error("CMS_MARKETPLACE_API_KEY not configured");
  }

  if (query.length < 3) {
    return [];
  }

  try {
    const url = new URL(`${CMS_API_BASE}/providers/autocomplete`);
    url.searchParams.set("q", query);
    url.searchParams.set("zipcode", zipcode);
    url.searchParams.set("type", type);
    url.searchParams.set("apikey", CMS_API_KEY);

    const response = await fetch(url.toString());
    if (!response.ok) {
      throw new Error(`CMS API error: ${response.status}`);
    }

    const data = (await response.json()) as any;
    return (data.providers || []).map((p: any) => ({
      npi: p.npi || "",
      name: p.name || "",
      provider_type: p.provider_type || "Individual",
      specialties: p.specialties || [],
      facility_types: p.facility_types || [],
      accepting: p.accepting || "unknown",
      gender: p.gender || "unknown",
      languages: p.languages || [],
      taxonomy: p.taxonomy || "",
    }));
  } catch (error) {
    console.error("Error autocompleting providers:", error);
    return [];
  }
}

/**
 * Check if providers are covered under specific insurance plans
 */
export async function checkProviderCoverage(
  providerNpis: string[],
  planIds: string[],
  year: number = 2025
): Promise<ProviderCoverageResult[]> {
  if (!CMS_API_KEY) {
    throw new Error("CMS_MARKETPLACE_API_KEY not configured");
  }

  if (providerNpis.length === 0 || planIds.length === 0) {
    return [];
  }

  try {
    const url = new URL(`${CMS_API_BASE}/providers/covered`);
    url.searchParams.set("providerids", providerNpis.join(","));
    url.searchParams.set("planids", planIds.join(","));
    url.searchParams.set("year", year.toString());
    url.searchParams.set("apikey", CMS_API_KEY);

    const response = await fetch(url.toString());
    if (!response.ok) {
      throw new Error(`CMS API error: ${response.status}`);
    }

    const data = (await response.json()) as any;
    return (data.coverage || []).map((item: any) => ({
      npi: item.npi || "",
      plan_id: item.plan_id || "",
      coverage: item.coverage === "Covered" ? "Covered" : "NotCovered",
      addresses: item.addresses || [],
      accepting: item.accepting || "unknown",
    }));
  } catch (error) {
    console.error("Error checking provider coverage:", error);
    return [];
  }
}
