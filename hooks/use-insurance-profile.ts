import { useQuery } from "@tanstack/react-query";
import { trpc } from "@/lib/trpc";

/**
 * Hook to retrieve the current user's active insurance profile
 * Returns copay, deductible, carrier, Member ID, and other plan details
 */
export function useInsuranceProfile() {
  const { data: insuranceProfile, isLoading, error } = trpc.user.getInsuranceProfile.useQuery();

  return {
    profile: insuranceProfile,
    isLoading,
    error,
    hasCopay: insuranceProfile?.copay ? insuranceProfile.copay > 0 : false,
    copay: insuranceProfile?.copay ?? 0,
    deductible: insuranceProfile?.deductible ?? 0,
    carrier: insuranceProfile?.carrierName ?? "Unknown",
    memberID: insuranceProfile?.memberID ?? "",
    planType: insuranceProfile?.planType ?? "Unknown",
  };
}
