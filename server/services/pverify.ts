import axios, { AxiosInstance } from "axios";
import {
  pVerifyEligibilityResponse,
  pVerifyEstimation,
  CoverageDetails,
  EligibilityResult,
} from "../../lib/api-types";
import { cache, cacheKeys, CACHE_TTL } from "../cache";

/**
 * pVerify API Service
 * Handles all interactions with pVerify eligibility and estimation APIs
 */
export class pVerifyService {
  private client: AxiosInstance;
  private apiKey: string;
  private apiUrl: string;

  constructor(apiKey?: string, apiUrl?: string) {
    this.apiKey = apiKey || process.env.PVERIFY_API_KEY || "";
    this.apiUrl = apiUrl || process.env.PVERIFY_API_URL || "https://api.pverify.com";

    if (!this.apiKey) {
      console.warn("PVERIFY_API_KEY not configured. pVerify API calls will fail.");
    }

    this.client = axios.create({
      baseURL: this.apiUrl,
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      timeout: 30000,
    });
  }

  /**
   * Verify real-time eligibility for a member
   */
  async verifyEligibility(
    memberId: string,
    memberName: string,
    memberDob: string,
    payerId: string,
    providerNpi?: string
  ): Promise<EligibilityResult> {
    const cacheKey = cacheKeys.pverifyEligibility(memberId, payerId);

    // Check cache first
    const cached = cache.get<EligibilityResult>(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const response = await this.client.post("/eligibility/verify", {
        member_id: memberId,
        member_name: memberName,
        member_dob: memberDob,
        payer_id: payerId,
        provider_npi: providerNpi,
      });

      const result: EligibilityResult = {
        memberId,
        active: response.data.active === true,
        coverage: this.parseCoverageData(response.data.coverage),
        verificationTimestamp: new Date().toISOString(),
      };

      cache.set(cacheKey, result, CACHE_TTL.ELIGIBILITY);
      return result;
    } catch (error) {
      console.error("Error verifying eligibility:", error);
      throw new Error("Failed to verify eligibility");
    }
  }

  /**
   * Discover insurance carriers for a member
   */
  async discoverInsurance(
    memberName: string,
    memberDob: string,
    memberSsn?: string
  ): Promise<any[]> {
    try {
      const response = await this.client.post("/insurance/discover", {
        member_name: memberName,
        member_dob: memberDob,
        member_ssn: memberSsn,
      });

      return response.data.carriers || [];
    } catch (error) {
      console.error("Error discovering insurance:", error);
      throw new Error("Failed to discover insurance carriers");
    }
  }

  /**
   * Estimate patient cost for a procedure
   */
  async estimateCost(
    memberId: string,
    procedureCode: string,
    providerNpi: string,
    placeOfService?: string
  ): Promise<pVerifyEstimation> {
    const cacheKey = cacheKeys.pverifyEstimation(memberId, procedureCode);

    // Check cache first
    const cached = cache.get<pVerifyEstimation>(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const response = await this.client.post("/estimator", {
        member_id: memberId,
        procedure_code: procedureCode,
        provider_npi: providerNpi,
        place_of_service: placeOfService,
      });

      const estimation: pVerifyEstimation = {
        memberId,
        procedureCode,
        procedureName: response.data.procedure_name || "",
        providerNpi,
        providerName: response.data.provider_name || "",
        estimatedCost: response.data.estimated_cost || 0,
        patientResponsibility: response.data.patient_responsibility || 0,
        deductibleApplicable: response.data.deductible_applicable === true,
        coinsurancePercentage: response.data.coinsurance_percentage || 0,
        copay: response.data.copay || 0,
      };

      cache.set(cacheKey, estimation, CACHE_TTL.ELIGIBILITY);
      return estimation;
    } catch (error) {
      console.error("Error estimating cost:", error);
      throw new Error("Failed to estimate cost");
    }
  }

  /**
   * Get coverage details for a member
   */
  async getCoverageDetails(memberId: string, payerId: string): Promise<CoverageDetails[]> {
    try {
      const result = await this.verifyEligibility(memberId, "", "", payerId);
      return result.coverage;
    } catch (error) {
      console.error("Error getting coverage details:", error);
      throw error;
    }
  }

  /**
   * Parse coverage data from pVerify response
   */
  private parseCoverageData(coverageData: any): CoverageDetails[] {
    if (!coverageData) {
      return [];
    }

    if (Array.isArray(coverageData)) {
      return coverageData.map((c) => ({
        payerName: c.payer_name || "",
        planName: c.plan_name || "",
        groupNumber: c.group_number || "",
        effectiveDate: c.effective_date || "",
        terminationDate: c.termination_date,
        deductible: c.deductible || 0,
        deductibleMet: c.deductible_met || 0,
        outOfPocketMax: c.out_of_pocket_max || 0,
        outOfPocketMet: c.out_of_pocket_met || 0,
        copay: c.copay || 0,
        coinsurance: c.coinsurance || 0,
        inNetwork: c.in_network !== false,
        active: c.active === true,
      }));
    }

    return [
      {
        payerName: coverageData.payer_name || "",
        planName: coverageData.plan_name || "",
        groupNumber: coverageData.group_number || "",
        effectiveDate: coverageData.effective_date || "",
        terminationDate: coverageData.termination_date,
        deductible: coverageData.deductible || 0,
        deductibleMet: coverageData.deductible_met || 0,
        outOfPocketMax: coverageData.out_of_pocket_max || 0,
        outOfPocketMet: coverageData.out_of_pocket_met || 0,
        copay: coverageData.copay || 0,
        coinsurance: coverageData.coinsurance || 0,
        inNetwork: coverageData.in_network !== false,
        active: coverageData.active === true,
      },
    ];
  }

  /**
   * Clear cache (useful for testing)
   */
  clearCache(): void {
    cache.clear();
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<boolean> {
    try {
      const response = await this.client.get("/health");
      return response.status === 200;
    } catch (error) {
      console.error("pVerify API health check failed:", error);
      return false;
    }
  }
}

// Singleton instance
export const pverifyService = new pVerifyService();
