/**
 * CMS Opioid Treatment Program (OTP) Provider Service
 * Data source: https://data.cms.gov/data-api/v1/dataset/f1a8c197-b53d-4c24-9770-aea5d5a97dfb/data
 */

const CMS_OTP_API = "https://data.cms.gov/data-api/v1/dataset/f1a8c197-b53d-4c24-9770-aea5d5a97dfb/data";

export interface OTPProvider {
  npi: string;
  name: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
  effectiveDate: string;
}

interface CMSRawProvider {
  NPI: string;
  "PROVIDER NAME": string;
  "ADDRESS LINE 1": string;
  "ADDRESS LINE 2": string;
  CITY: string;
  STATE: string;
  ZIP: string;
  PHONE: string;
  "MEDICARE ID EFFECTIVE DATE": string;
}

function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return phone;
}

function mapProvider(raw: CMSRawProvider): OTPProvider {
  return {
    npi: raw.NPI?.trim() || "",
    name: raw["PROVIDER NAME"]?.trim() || "",
    address1: raw["ADDRESS LINE 1"]?.trim() || "",
    address2: raw["ADDRESS LINE 2"]?.trim() || "",
    city: raw.CITY?.trim() || "",
    state: raw.STATE?.trim() || "",
    zip: raw.ZIP?.trim() || "",
    phone: formatPhone(raw.PHONE?.trim() || ""),
    effectiveDate: raw["MEDICARE ID EFFECTIVE DATE"]?.trim() || "",
  };
}

export async function searchOTPProviders(params: {
  state?: string;
  city?: string;
  zip?: string;
  size?: number;
}): Promise<OTPProvider[]> {
  const { state, city, zip, size = 20 } = params;

  const url = new URL(CMS_OTP_API);
  url.searchParams.set("size", String(size));

  if (state) url.searchParams.set("filter[STATE]", state.toUpperCase());
  if (city) url.searchParams.set("filter[CITY]", city.toUpperCase());

  const response = await fetch(url.toString());
  if (!response.ok) {
    throw new Error(`CMS API error: ${response.status}`);
  }

  const data: CMSRawProvider[] = await response.json();
  let providers = data.map(mapProvider);

  // Client-side zip filter (CMS API doesn't support partial zip matching well)
  if (zip) {
    const zipPrefix = zip.slice(0, 5);
    providers = providers.filter((p) => p.zip.startsWith(zipPrefix));
  }

  return providers;
}
