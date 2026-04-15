export interface Provider {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  distance: number;
  rating: number;
  reviewCount: number;
}

export interface PriceComparison {
  providerId: string;
  procedureName: string;
  insurancePrice: number;
  cashPrice: number;
  savings: number;
  savingsPercentage: number;
}

export interface SearchResult extends Provider, PriceComparison {}

export interface VirtualCareProvider {
  id: string;
  name: string;
  specialty: string;
  category: "telemedicine" | "mental-health" | "specialty-care";
  rating: number;
  reviewCount: number;
  availability: string;
  consultationTypes: ("video" | "phone" | "chat")[];
  price: number;
  bio: string;
  imageUrl?: string;
}

export interface Appointment {
  id: string;
  providerId: string;
  providerName: string;
  dateTime: string;
  type: "video" | "phone" | "chat";
  status: "scheduled" | "completed" | "cancelled";
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  intent?: string;
  pricingResults?: Array<{
    pharmacy: string;
    price: number;
    source: string;
    address?: string;
  }>;
  suggestedActions?: Array<{
    label: string;
    action: string;
  }>;
}
