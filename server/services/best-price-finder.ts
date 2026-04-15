/**
 * Unified Best Price Finder Service
 * 
 * Consolidates all pricing sources into a single service that queries in priority order:
 * 1. Telehealth (0 copay for insured users with Teladoc)
 * 2. Green Imaging (for imaging procedures)
 * 3. Oklahoma Surgical Center (for surgical procedures)
 * 4. DPC Directory (for primary care)
 * 5. Cash prices (GoodRx for meds, public benchmarks for procedures)
 */

import { z } from "zod";

export interface PriceOption {
  source: "teladoc" | "green_imaging" | "oklahoma_surgical" | "dpc" | "goodrx" | "trump_rx" | "cash";
  serviceName: string;
  price: number;
  copay?: number;
  savings?: number;
  isInsured: boolean;
  notes?: string;
}

export interface BestPriceResult {
  service: string;
  bestOption: PriceOption;
  allOptions: PriceOption[];
  userMessage: string;
}

/**
 * Find the best price for a medication
 */
export async function findBestMedicationPrice(
  medicationName: string,
  userInsuranceStatus: "insured" | "uninsured",
  userCopay?: number
): Promise<BestPriceResult> {
  const options: PriceOption[] = [];

  // For insured users, include copay option
  if (userInsuranceStatus === "insured" && userCopay) {
    options.push({
      source: "cash",
      serviceName: "Insurance Copay",
      price: userCopay,
      copay: userCopay,
      isInsured: true,
    });
  }

  // Add GoodRx and Trump Rx options (available to all)
  // TODO: Call actual GoodRx API
  // TODO: Call actual Trump Rx service
  
  // Sort by price and return best option
  const bestOption = options.reduce((best, current) =>
    current.price < best.price ? current : best
  );

  return {
    service: medicationName,
    bestOption,
    allOptions: options.sort((a, b) => a.price - b.price),
    userMessage: `Best price for ${medicationName}: $${bestOption.price} via ${bestOption.source}`,
  };
}

/**
 * Find the best price for a procedure
 */
export async function findBestProcedurePrice(
  procedureName: string,
  userInsuranceStatus: "insured" | "uninsured",
  userCopay?: number,
  location?: string
): Promise<BestPriceResult> {
  const options: PriceOption[] = [];

  // Check if procedure is telehealth-eligible
  const telehealth_eligible_procedures = [
    "mental health",
    "therapy",
    "psychiatry",
    "primary care",
    "follow-up",
    "consultation",
  ];
  
  const isTelehealth = telehealth_eligible_procedures.some(p =>
    procedureName.toLowerCase().includes(p)
  );

  if (isTelehealth && userInsuranceStatus === "insured") {
    // Teladoc 0 copay for insured users
    options.push({
      source: "teladoc",
      serviceName: "Teladoc (Unlimited, 0 Copay)",
      price: 0,
      copay: 0,
      isInsured: true,
      notes: "Unlimited primary care, specialty care, and mental health visits",
    });
  }

  // Check if procedure is imaging
  if (procedureName.toLowerCase().includes("imaging") || 
      procedureName.toLowerCase().includes("mri") ||
      procedureName.toLowerCase().includes("ct") ||
      procedureName.toLowerCase().includes("xray")) {
    // TODO: Query Green Imaging rates
    options.push({
      source: "green_imaging",
      serviceName: "Green Imaging",
      price: 150, // placeholder
      isInsured: false,
      notes: "Negotiated cash rate",
    });
  }

  // Check if procedure is surgical
  if (procedureName.toLowerCase().includes("surgery") ||
      procedureName.toLowerCase().includes("surgical")) {
    // TODO: Query Oklahoma Surgical Center rates
    options.push({
      source: "oklahoma_surgical",
      serviceName: "Oklahoma Surgical Center",
      price: 2500, // placeholder
      isInsured: false,
      notes: "Negotiated cash rate",
    });
  }

  // Check if procedure is primary care
  if (procedureName.toLowerCase().includes("primary care") ||
      procedureName.toLowerCase().includes("checkup")) {
    // TODO: Query DPC Directory
    options.push({
      source: "dpc",
      serviceName: "Direct Primary Care",
      price: 50, // typical monthly DPC fee
      isInsured: false,
      notes: "Monthly membership includes unlimited visits",
    });
  }

  // For insured users, include copay option
  if (userInsuranceStatus === "insured" && userCopay) {
    options.push({
      source: "cash",
      serviceName: "Insurance Copay",
      price: userCopay,
      copay: userCopay,
      isInsured: true,
    });
  }

  // Sort by price and return best option
  const bestOption = options.reduce((best, current) =>
    current.price < best.price ? current : best
  );

  return {
    service: procedureName,
    bestOption,
    allOptions: options.sort((a, b) => a.price - b.price),
    userMessage: `Best price for ${procedureName}: $${bestOption.price} via ${bestOption.source}`,
  };
}

/**
 * Get Teladoc benefits for insured users
 */
export function getTeladocBenefits(userInsuranceStatus: "insured" | "uninsured") {
  if (userInsuranceStatus === "uninsured") {
    return null;
  }

  return {
    source: "teladoc",
    primaryCare: { visits: "Unlimited", copay: 0 },
    specialtyCare: { visits: "Unlimited", copay: 0 },
    mentalHealth: { visits: "Unlimited", copay: 0 },
    message: "You have unlimited Teladoc visits with 0 copay for primary care, specialty care, and mental health.",
  };
}
