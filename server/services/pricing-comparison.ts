/**
 * Pricing Comparison Service
 * Calculates personalized pricing based on user's insurance plan
 * Compares cash vs insurance pricing to help users find the lowest cost option
 */

export interface PricingComparison {
  procedureCode: string;
  procedureName: string;
  provider: {
    name: string;
    npi: string;
    address: string;
    inNetwork: boolean;
  };
  pricing: {
    cashPrice: number;
    insurancePrice: number;
    copay: number;
    coinsurance: number;
    deductibleApplicable: boolean;
    estimatedPatientResponsibility: number;
    savings: number;
    savingsPercent: number;
    recommendation: "cash" | "insurance";
  };
}

export interface InsurancePlan {
  deductible: number;
  outOfPocketMax: number;
  copay?: number;
  coinsurance?: number;
  yearToDateSpent: number;
}

/**
 * Calculate patient responsibility for insurance-based care
 */
export function calculateInsuranceResponsibility(
  insurancePrice: number,
  plan: InsurancePlan
): {
  copay: number;
  coinsurance: number;
  deductibleRemaining: number;
  totalResponsibility: number;
} {
  const deductibleRemaining = Math.max(0, plan.deductible - plan.yearToDateSpent);
  
  // If deductible hasn't been met, patient pays deductible first
  if (deductibleRemaining > 0) {
    const deductibleApplied = Math.min(deductibleRemaining, insurancePrice);
    const remainingPrice = insurancePrice - deductibleApplied;
    
    // After deductible, apply coinsurance
    const coinsurancePercent = plan.coinsurance || 20; // Default 20% coinsurance
    const coinsuranceAmount = (remainingPrice * coinsurancePercent) / 100;
    
    return {
      copay: 0,
      coinsurance: coinsuranceAmount,
      deductibleRemaining: deductibleApplied,
      totalResponsibility: deductibleApplied + coinsuranceAmount,
    };
  }
  
  // Deductible is met, apply copay or coinsurance
  if (plan.copay) {
    return {
      copay: plan.copay,
      coinsurance: 0,
      deductibleRemaining: 0,
      totalResponsibility: plan.copay,
    };
  }
  
  // Apply coinsurance
  const coinsurancePercent = plan.coinsurance || 20;
  const coinsuranceAmount = (insurancePrice * coinsurancePercent) / 100;
  
  return {
    copay: 0,
    coinsurance: coinsuranceAmount,
    deductibleRemaining: 0,
    totalResponsibility: coinsuranceAmount,
  };
}

/**
 * Compare cash vs insurance pricing
 */
export function comparePricing(
  cashPrice: number,
  insurancePrice: number,
  plan: InsurancePlan
): PricingComparison["pricing"] {
  const insuranceResponsibility = calculateInsuranceResponsibility(insurancePrice, plan);
  const estimatedPatientResponsibility = insuranceResponsibility.totalResponsibility;
  
  // Determine which option is cheaper
  const savings = estimatedPatientResponsibility - cashPrice;
  const savingsPercent = estimatedPatientResponsibility > 0 
    ? (savings / estimatedPatientResponsibility) * 100 
    : 0;
  
  const recommendation = cashPrice < estimatedPatientResponsibility ? "cash" : "insurance";
  
  return {
    cashPrice,
    insurancePrice,
    copay: insuranceResponsibility.copay,
    coinsurance: insuranceResponsibility.coinsurance,
    deductibleApplicable: insuranceResponsibility.deductibleRemaining > 0,
    estimatedPatientResponsibility,
    savings: Math.max(0, savings),
    savingsPercent: Math.max(0, savingsPercent),
    recommendation,
  };
}

/**
 * Format pricing for display
 */
export function formatPriceForDisplay(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

/**
 * Get pricing breakdown explanation
 */
export function getPricingExplanation(pricing: PricingComparison["pricing"]): string {
  if (pricing.recommendation === "cash") {
    return `Cash price of ${formatPriceForDisplay(pricing.cashPrice)} saves you ${formatPriceForDisplay(pricing.savings)} (${pricing.savingsPercent.toFixed(0)}%) compared to insurance.`;
  }
  
  if (pricing.deductibleApplicable) {
    return `Insurance requires ${formatPriceForDisplay(pricing.copay + pricing.coinsurance)} after deductible. Cash price is ${formatPriceForDisplay(pricing.cashPrice)}.`;
  }
  
  return `Insurance copay/coinsurance: ${formatPriceForDisplay(pricing.estimatedPatientResponsibility)}. Cash price: ${formatPriceForDisplay(pricing.cashPrice)}.`;
}

/**
 * Calculate facility fee impact
 * Facility fees can vary significantly between providers for the same procedure
 */
export function calculateFacilityFeeImpact(
  basePrice: number,
  facilityFeePercent: number
): {
  facilityFee: number;
  totalPrice: number;
  impactPercent: number;
} {
  const facilityFee = (basePrice * facilityFeePercent) / 100;
  const totalPrice = basePrice + facilityFee;
  
  return {
    facilityFee,
    totalPrice,
    impactPercent: facilityFeePercent,
  };
}

/**
 * Find lowest cost provider
 */
export function findLowestCostProvider(
  providers: Array<{
    name: string;
    npi: string;
    cashPrice: number;
    facilityFeePercent: number;
    inNetwork: boolean;
  }>,
  plan: InsurancePlan
): {
  provider: (typeof providers)[0];
  totalCost: number;
  savings: number;
} {
  let lowestCost = Infinity;
  let lowestProvider = providers[0];
  
  providers.forEach((provider) => {
    const facilityImpact = calculateFacilityFeeImpact(
      provider.cashPrice,
      provider.facilityFeePercent
    );
    
    if (facilityImpact.totalPrice < lowestCost) {
      lowestCost = facilityImpact.totalPrice;
      lowestProvider = provider;
    }
  });
  
  const avgCost = providers.reduce((sum, p) => {
    const impact = calculateFacilityFeeImpact(p.cashPrice, p.facilityFeePercent);
    return sum + impact.totalPrice;
  }, 0) / providers.length;
  
  return {
    provider: lowestProvider,
    totalCost: lowestCost,
    savings: avgCost - lowestCost,
  };
}
