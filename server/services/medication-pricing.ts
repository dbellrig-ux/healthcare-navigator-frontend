import medicationPricingData from "@/server/data/medication-pricing.json";

export interface MedicationPrice {
  name: string;
  dosage: string;
  form: string;
  quantity: number;
  prices: {
    costplus: number | null;
    goodrx: number | null;
    trumprx: number | null;
    retail: number;
  };
  savings: {
    costplus: number | null;
    goodrx: number | null;
    trumprx: number | null;
  };
}

export interface MedicationPriceWithCopay extends MedicationPrice {
  copayAmount?: number;
  copayComparison?: {
    copayPrice: number;
    cashPrice: number;
    savingsByCash: number;
    savingsByInsurance: number;
    recommendedOption: "cash" | "copay";
  };
}

export interface PharmacyPricing {
  source: "costplus" | "goodrx" | "trumprx";
  sourceName: string;
  price: number;
  savings: number;
  isBestPrice: boolean;
}

/**
 * Get pricing for a specific medication from all sources
 */
export async function getMedicationPricing(
  medicationName: string
): Promise<MedicationPrice | null> {
  const medication = medicationPricingData.find(
    (med) => med.name.toLowerCase() === medicationName.toLowerCase()
  );

  return medication || null;
}

/**
 * Get all available medications with pricing
 */
export async function getAllMedicationPricing(): Promise<MedicationPrice[]> {
  return medicationPricingData;
}

/**
 * Compare prices across all sources and return sorted by best price
 * Optionally include copay comparison if copay amount is provided
 */
export async function comparePrices(
  medicationName: string,
  copayAmount?: number
): Promise<PharmacyPricing[]> {
  const medication = await getMedicationPricing(medicationName);

  if (!medication) {
    return [];
  }

  const pricings: PharmacyPricing[] = [];

  // Add Cost Plus pricing if available
  if (medication.prices.costplus !== null) {
    pricings.push({
      source: "costplus",
      sourceName: "Cost Plus Drugs",
      price: medication.prices.costplus,
      savings: medication.savings.costplus || 0,
      isBestPrice: false,
    });
  }

  // Add GoodRx pricing if available
  if (medication.prices.goodrx !== null) {
    pricings.push({
      source: "goodrx",
      sourceName: "GoodRx",
      price: medication.prices.goodrx,
      savings: medication.savings.goodrx || 0,
      isBestPrice: false,
    });
  }

  // Add TrumpRx pricing if available
  if (medication.prices.trumprx !== null) {
    pricings.push({
      source: "trumprx",
      sourceName: "TrumpRx",
      price: medication.prices.trumprx,
      savings: medication.savings.trumprx || 0,
      isBestPrice: false,
    });
  }

  // Sort by price (lowest first)
  pricings.sort((a, b) => a.price - b.price);

  // Mark the best price (considering copay if provided)
  if (pricings.length > 0) {
    if (copayAmount !== undefined && copayAmount > 0) {
      // If copay is provided, compare copay vs cash prices
      const bestCashPrice = pricings[0].price;
      pricings[0].isBestPrice = copayAmount > bestCashPrice; // Cash is better if cheaper than copay
    } else {
      pricings[0].isBestPrice = true;
    }
  }

  return pricings;
}

/**
 * Get the best price for a medication across all sources
 */
export async function getBestPrice(
  medicationName: string,
  copayAmount?: number
): Promise<PharmacyPricing | null> {
  const pricings = await comparePrices(medicationName, copayAmount);
  return pricings.length > 0 ? pricings[0] : null;
}

/**
 * Calculate copay vs cash comparison for a medication
 */
export async function calculateCopayComparison(
  medicationName: string,
  copayAmount: number
): Promise<{
  copayPrice: number;
  cashPrice: number;
  savingsByCash: number;
  savingsByInsurance: number;
  recommendedOption: "cash" | "copay";
} | null> {
  const medication = await getMedicationPricing(medicationName);
  if (!medication) return null;

  // Get best cash price from all sources
  const pricings = await comparePrices(medicationName);
  const bestCashPrice = pricings.length > 0 ? pricings[0].price : medication.prices.retail;

  const savingsByCash = Math.max(0, copayAmount - bestCashPrice);
  const savingsByInsurance = Math.max(0, medication.prices.retail - copayAmount);

  return {
    copayPrice: copayAmount,
    cashPrice: bestCashPrice,
    savingsByCash,
    savingsByInsurance,
    recommendedOption: bestCashPrice < copayAmount ? "cash" : "copay",
  };
}
