/**
 * NPI Registry Service
 * Integrates with the CMS NPPES NPI Registry API v2.1 for real provider data.
 * Free public API — no API key required.
 * Endpoint: https://npiregistry.cms.hhs.gov/api/?version=2.1
 */

const NPI_API_BASE = "https://npiregistry.cms.hhs.gov/api/?version=2.1";

export interface NPIProvider {
  npi: string;
  name: string;
  firstName?: string;
  lastName?: string;
  credential?: string;
  specialty: string;
  taxonomyCode?: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
  fax?: string;
  gender?: string;
  isOrganization: boolean;
  otherSpecialties: string[];
  practiceLocationAddress?: string;
}

interface NPIApiResult {
  result_count: number;
  results: Array<{
    number: number;
    enumeration_type: string;
    basic: {
      first_name?: string;
      last_name?: string;
      organization_name?: string;
      credential?: string;
      gender?: string;
      name_prefix?: string;
      enumeration_date?: string;
      last_updated?: string;
    };
    addresses: Array<{
      address_purpose: string;
      address_1: string;
      address_2?: string;
      city: string;
      state: string;
      postal_code: string;
      telephone_number?: string;
      fax_number?: string;
    }>;
    taxonomies: Array<{
      code: string;
      taxonomy_group?: string;
      desc: string;
      state?: string;
      license?: string;
      primary: boolean;
    }>;
  }>;
}

function formatPhone(phone?: string): string {
  if (!phone) return "";
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return phone;
}

function parseNPIResult(result: NPIApiResult["results"][0]): NPIProvider {
  const isOrg = result.enumeration_type === "NPI-2";
  const practiceAddr = result.addresses?.find(
    (a) => a.address_purpose === "LOCATION"
  ) || result.addresses?.[0];

  const primaryTaxonomy = result.taxonomies?.find((t) => t.primary) || result.taxonomies?.[0];
  const otherTaxonomies = result.taxonomies?.filter((t) => !t.primary) || [];

  const name = isOrg
    ? result.basic.organization_name || "Unknown Organization"
    : [result.basic.name_prefix, result.basic.first_name, result.basic.last_name, result.basic.credential]
        .filter(Boolean)
        .join(" ");

  return {
    npi: String(result.number),
    name,
    firstName: result.basic.first_name,
    lastName: result.basic.last_name,
    credential: result.basic.credential,
    specialty: primaryTaxonomy?.desc || "General Practice",
    taxonomyCode: primaryTaxonomy?.code,
    address: [practiceAddr?.address_1, practiceAddr?.address_2].filter(Boolean).join(", "),
    city: practiceAddr?.city || "",
    state: practiceAddr?.state || "",
    zip: practiceAddr?.postal_code?.slice(0, 5) || "",
    phone: formatPhone(practiceAddr?.telephone_number),
    fax: formatPhone(practiceAddr?.fax_number),
    gender: result.basic.gender,
    isOrganization: isOrg,
    otherSpecialties: otherTaxonomies.map((t) => t.desc),
    practiceLocationAddress: practiceAddr
      ? `${practiceAddr.address_1}${practiceAddr.address_2 ? ", " + practiceAddr.address_2 : ""}, ${practiceAddr.city}, ${practiceAddr.state} ${practiceAddr.postal_code?.slice(0, 5)}`
      : undefined,
  };
}

/**
 * Search NPI Registry by provider name
 */
export async function searchByName(
  firstName: string,
  lastName: string,
  options?: {
    state?: string;
    city?: string;
    limit?: number;
  }
): Promise<NPIProvider[]> {
  const params = new URLSearchParams({
    version: "2.1",
    enumeration_type: "NPI-1",
    first_name: firstName.trim(),
    last_name: lastName.trim(),
    limit: String(options?.limit || 20),
  });
  if (options?.state) params.append("state", options.state);
  if (options?.city) params.append("city", options.city);

  try {
    const response = await fetch(`${NPI_API_BASE}&${params.toString()}`);
    if (!response.ok) throw new Error(`NPI API error: ${response.status}`);
    const data: NPIApiResult = await response.json();
    return (data.results || []).map(parseNPIResult);
  } catch (error) {
    console.error("NPI search by name failed:", error);
    return [];
  }
}

/**
 * Search NPI Registry by specialty/taxonomy
 */
export async function searchBySpecialty(
  specialty: string,
  options?: {
    state?: string;
    city?: string;
    limit?: number;
    skip?: number;
  }
): Promise<NPIProvider[]> {
  const params = new URLSearchParams({
    version: "2.1",
    enumeration_type: "NPI-1",
    taxonomy_description: specialty.trim(),
    limit: String(options?.limit || 20),
  });
  if (options?.state) params.append("state", options.state);
  if (options?.city) params.append("city", options.city);
  if (options?.skip) params.append("skip", String(options.skip));

  try {
    const response = await fetch(`${NPI_API_BASE}&${params.toString()}`);
    if (!response.ok) throw new Error(`NPI API error: ${response.status}`);
    const data: NPIApiResult = await response.json();
    return (data.results || []).map(parseNPIResult);
  } catch (error) {
    console.error("NPI search by specialty failed:", error);
    return [];
  }
}

/**
 * Look up a single provider by NPI number
 */
export async function lookupByNPI(npi: string): Promise<NPIProvider | null> {
  const params = new URLSearchParams({
    version: "2.1",
    number: npi.trim(),
  });

  try {
    const response = await fetch(`${NPI_API_BASE}&${params.toString()}`);
    if (!response.ok) throw new Error(`NPI API error: ${response.status}`);
    const data: NPIApiResult = await response.json();
    if (data.results && data.results.length > 0) {
      return parseNPIResult(data.results[0]);
    }
    return null;
  } catch (error) {
    console.error("NPI lookup failed:", error);
    return null;
  }
}

/**
 * Search NPI Registry for organizations (hospitals, clinics, etc.)
 */
export async function searchOrganizations(
  name: string,
  options?: {
    state?: string;
    city?: string;
    limit?: number;
  }
): Promise<NPIProvider[]> {
  const params = new URLSearchParams({
    version: "2.1",
    enumeration_type: "NPI-2",
    organization_name: name.trim() + "*",
    limit: String(options?.limit || 20),
  });
  if (options?.state) params.append("state", options.state);
  if (options?.city) params.append("city", options.city);

  try {
    const response = await fetch(`${NPI_API_BASE}&${params.toString()}`);
    if (!response.ok) throw new Error(`NPI API error: ${response.status}`);
    const data: NPIApiResult = await response.json();
    return (data.results || []).map(parseNPIResult);
  } catch (error) {
    console.error("NPI org search failed:", error);
    return [];
  }
}

/** Common taxonomy descriptions for mapping user-friendly specialty names */
export const SPECIALTY_TAXONOMY_MAP: Record<string, string> = {
  "Cardiology": "Cardiovascular Disease",
  "Orthopedics": "Orthopaedic Surgery",
  "Dermatology": "Dermatology",
  "Gastroenterology": "Gastroenterology",
  "Neurology": "Neurology",
  "Endocrinology": "Endocrinology, Diabetes & Metabolism",
  "Pulmonology": "Pulmonary Disease",
  "Rheumatology": "Rheumatology",
  "Oncology": "Medical Oncology",
  "Urology": "Urology",
  "ENT (Ear, Nose & Throat)": "Otolaryngology",
  "Ophthalmology": "Ophthalmology",
  "Allergy & Immunology": "Allergy & Immunology",
  "Psychiatry": "Psychiatry",
  "OB/GYN": "Obstetrics & Gynecology",
  "Pediatrics": "Pediatrics",
  "Sports Medicine": "Sports Medicine",
  "Family Medicine": "Family Medicine",
  "Internal Medicine": "Internal Medicine",
};
