/**
 * Virtual Care Types
 * Defines types for telemedicine and mental health services
 */

export type TeleMedicineProvider = "teladoc" | "amwell" | "mdlive" | "sesame_care";
export type MentalHealthProvider = "talkspace" | "betterhelp";

export interface PricingOption {
  type: "insurance" | "cash";
  price: number;
  copay?: number;
  coinsurance?: number;
  deductibleApplicable?: boolean;
  description: string;
}

export interface VirtualCareService {
  id: string;
  provider: TeleMedicineProvider | MentalHealthProvider;
  serviceType: "telemedicine" | "mental_health";
  name: string;
  description: string;
  
  // Pricing
  pricing: {
    insurance: PricingOption;
    cash: PricingOption;
    bestOption: "insurance" | "cash";
    savings: number;
    savingsPercentage: number;
  };
  
  // Service details
  availability: string;
  estimatedWaitTime: string;
  specialties?: string[];
  features: string[];
  
  // Contact
  website: string;
  phone?: string;
}

export interface TelemedicineProvider {
  id: TeleMedicineProvider;
  name: string;
  description: string;
  cashPrice: number;
  insurancePrice: number;
  insuranceCopay: number;
  website: string;
  availability: string;
  waitTime: string;
  features: string[];
  specialties: string[];
}

export interface MentalHealthServiceOption {
  id: MentalHealthProvider;
  name: string;
  description: string;
  
  // Pricing tiers
  pricing: {
    weekly: {
      cash: number;
      insurance: number;
      insuranceCopay: number;
    };
    monthly?: {
      cash: number;
      insurance: number;
      insuranceCopay: number;
    };
  };
  
  // Services
  therapyTypes: string[];
  psychiatryAvailable: boolean;
  medicationManagement: boolean;
  
  // Details
  website: string;
  providerCount: number;
  specializations: string[];
  features: string[];
  
  // Ratings
  rating: number;
  reviewCount: number;
}

export interface VirtualCareComparison {
  serviceType: "telemedicine" | "mental_health";
  options: VirtualCareService[];
  userInsurance?: string;
  estimatedCost?: number;
  bestOption?: VirtualCareService;
}

export interface AppointmentBooking {
  id: string;
  provider: TeleMedicineProvider | MentalHealthProvider;
  serviceType: "telemedicine" | "mental_health";
  scheduledTime: Date;
  duration: number; // in minutes
  price: number;
  paymentMethod: "insurance" | "cash";
  status: "scheduled" | "completed" | "cancelled";
}

export interface ProviderReview {
  id: string;
  providerId: TeleMedicineProvider | MentalHealthProvider;
  rating: number;
  comment: string;
  date: Date;
  verified: boolean;
}
