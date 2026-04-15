/**
 * Booking Types - Shared types for appointment booking flows
 */

export type ConsultationType = "video" | "phone" | "chat";
export type PaymentMethod = "insurance" | "cash" | "card";
export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled";

export interface TimeSlot {
  id: string;
  date: string; // ISO date string
  time: string; // HH:MM format
  available: boolean;
  duration: number; // minutes
}

export interface BookingDetails {
  id: string;
  providerId: string;
  providerName: string;
  serviceType: "telemedicine" | "mental_health";
  consultationType: ConsultationType;
  date: string;
  time: string;
  duration: number;
  price: number;
  paymentMethod: PaymentMethod;
  status: BookingStatus;
  createdAt: string;
  confirmedAt?: string;
  completedAt?: string;
  notes?: string;
  joinUrl?: string; // Video call link
  phoneNumber?: string; // For phone consultations
}

export interface BookingState {
  selectedProvider: string | null;
  selectedDate: string | null;
  selectedTime: string | null;
  consultationType: ConsultationType | null;
  paymentMethod: PaymentMethod | null;
  notes: string;
  step: "provider" | "date_time" | "consultation" | "payment" | "review" | "confirmation";
}

export interface AvailabilityResponse {
  providerId: string;
  dates: {
    [date: string]: TimeSlot[];
  };
}

export interface BookingConfirmation {
  bookingId: string;
  provider: {
    id: string;
    name: string;
    specialty?: string;
  };
  appointment: {
    date: string;
    time: string;
    duration: number;
    type: ConsultationType;
  };
  pricing: {
    amount: number;
    method: PaymentMethod;
    insurance?: {
      copay: number;
      deductibleMet: boolean;
    };
  };
  joinDetails: {
    url?: string;
    phoneNumber?: string;
    instructions: string;
  };
  cancellationPolicy: string;
}
