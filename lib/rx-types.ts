/**
 * Types for prescription pricing APIs
 */

export interface Medication {
  name: string;
  strength: string;
  quantity: number;
  form: string;
  ndc?: string;
  genericName?: string;
}

export interface Pharmacy {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string;
  distance?: number;
  latitude?: number;
  longitude?: number;
}

export interface RxPrice {
  source: "goodrx" | "singlecare" | "rxsaver" | "cash" | "copay" | "manufacturer";
  price: number;
  couponCode?: string;
  couponAvailable: boolean;
  discountPercentage?: number;
}

export interface RxPricingResult {
  medication: Medication;
  pharmacy: Pharmacy;
  prices: {
    goodrx?: RxPrice;
    singlecare?: RxPrice;
    rxsaver?: RxPrice;
    cash?: RxPrice;
    copay?: RxPrice;
    manufacturer?: RxPrice;
  };
  bestPrice: number;
  bestOption: "goodrx" | "singlecare" | "rxsaver" | "cash" | "copay" | "manufacturer";
  savings: number;
  savingsPercentage: number;
}

export interface RxSearchResult {
  medication: Medication;
  results: RxPricingResult[];
  totalPharmacies: number;
  averagePrice: number;
}

export interface CopayInfo {
  medication: string;
  manufacturer: string;
  copayAmount?: number;
  couponCode?: string;
  expirationDate?: string;
  restrictions?: string;
}

export interface CashCardInfo {
  cardName: "goodrx" | "singlecare" | "rxsaver" | "other";
  price: number;
  pharmacy: string;
  discountPercentage: number;
}

/**
 * RxUtility API Response Types
 */
export interface RxUtilityPricingResponse {
  medication: {
    name: string;
    strength: string;
    quantity: number;
    form: string;
  };
  pharmacy: {
    id: string;
    name: string;
    address: string;
    distance: number;
  };
  prices: {
    goodrx_price?: number;
    singlecare_price?: number;
    rxsaver_price?: number;
    cash_price: number;
    copay_price?: number;
  };
  best_price: number;
  best_option: string;
  savings: number;
  coupon_available: boolean;
}

export interface RxUtilityCopayResponse {
  medication: string;
  manufacturer: string;
  copay_amount?: number;
  coupon_code?: string;
  expiration_date?: string;
  restrictions?: string;
}

export interface RxUtilityCashCardResponse {
  card_name: string;
  price: number;
  pharmacy: string;
  discount_percentage: number;
}

/**
 * Frontend Component Props
 */
export interface RxSearchProps {
  onSearch: (medication: string, quantity: number, location: string) => void;
  loading: boolean;
}

export interface RxPriceComparisonProps {
  result: RxSearchResult;
  onSelectPharmacy: (pharmacy: Pharmacy) => void;
  onSelectPrice: (pricing: RxPricingResult) => void;
}

export interface RxPriceCardProps {
  pricing: RxPricingResult;
  onSelect: () => void;
}
