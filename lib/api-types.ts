/**
 * Types for Serif Health API responses
 */
export interface SerifHealthRate {
  procedureCode: string;
  procedureName: string;
  providerNpi: string;
  providerName: string;
  payerId: string;
  payerName: string;
  negotiatedRate: number;
  placeOfService: string;
  effectiveDate: string;
  terminationDate?: string;
}

export interface SerifHealthDistribution {
  procedureCode: string;
  procedureName: string;
  geography: string;
  payerId: string;
  payerName: string;
  minRate: number;
  maxRate: number;
  medianRate: number;
  meanRate: number;
  percentile25: number;
  percentile75: number;
  sampleSize: number;
}

export interface SerifHealthProvider {
  npi: string;
  ein: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  specialty: string;
  networks: {
    payerId: string;
    payerName: string;
    inNetwork: boolean;
  }[];
}

export interface SerifHealthSearchResult {
  providers: SerifHealthProvider[];
  rates: SerifHealthRate[];
  distributions: SerifHealthDistribution[];
}

/**
 * Types for pVerify API responses
 */
export interface pVerifyMember {
  memberId: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
}

export interface pVerifyCoverage {
  memberId: string;
  payerId: string;
  payerName: string;
  planName: string;
  groupNumber: string;
  effectiveDate: string;
  terminationDate?: string;
  deductible: number;
  deductibleMet: number;
  outOfPocketMax: number;
  outOfPocketMet: number;
  copay: number;
  coinsurance: number;
  inNetwork: boolean;
}

export interface pVerifyEligibilityResponse {
  member: pVerifyMember;
  coverage: pVerifyCoverage[];
  active: boolean;
  verificationTimestamp: string;
}

export interface pVerifyEstimation {
  memberId: string;
  procedureCode: string;
  procedureName: string;
  providerNpi: string;
  providerName: string;
  estimatedCost: number;
  patientResponsibility: number;
  deductibleApplicable: boolean;
  coinsurancePercentage: number;
  copay: number;
}

/**
 * Combined response types for frontend
 */
export interface PricingResult {
  procedure: string;
  procedureCode: string;
  provider: {
    npi: string;
    name: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    specialty: string;
  };
  inNetwork: boolean;
  negotiatedRate: number;
  marketMedian: number;
  marketMin: number;
  marketMax: number;
  estimatedPatientCost: number;
  deductible: number;
  deductibleMet: number;
  outOfPocketMax: number;
  outOfPocketMet: number;
  coinsurance: number;
  copay: number;
}

export interface CoverageDetails {
  payerName: string;
  planName: string;
  groupNumber: string;
  effectiveDate: string;
  terminationDate?: string;
  deductible: number;
  deductibleMet: number;
  outOfPocketMax: number;
  outOfPocketMet: number;
  copay: number;
  coinsurance: number;
  inNetwork: boolean;
  active: boolean;
}

export interface EligibilityResult {
  memberId: string;
  active: boolean;
  coverage: CoverageDetails[];
  verificationTimestamp: string;
}
