/**
 * Care Finder Service
 * Provides access to multiple types of healthcare providers with location-based sorting.
 * NOTE: No fabricated copay amounts — copay depends on user's insurance plan.
 * We show cash prices where available and whether the provider accepts insurance.
 */

export type CareType = "dpc" | "specialist" | "urgent_care" | "emergency" | "telehealth" | "retail_clinic";
export type SortBy = "distance" | "rating" | "price";
export type SpecialistSearchMode = "name" | "specialty";

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface HealthcareProvider {
  id: string;
  name: string;
  type: CareType;
  location: string;
  address?: string;
  phone: string;
  website?: string;
  rating: number;
  reviews: number;
  hours?: string;
  acceptsInsurance: boolean;
  acceptsCash: boolean;
  avgWaitTime?: number;
  specialties?: string[];
  services: string[];
  monthlyFee?: number;
  cashPrice?: number; // cash price for visit (no insurance)
  acceptedInsurances?: string[];
  coords: Coordinates;
  distance?: number; // miles from user, calculated at runtime
}

// Haversine formula: calculate distance between two lat/lng points in miles
export function calculateDistance(from: Coordinates, to: Coordinates): number {
  const R = 3958.8;
  const dLat = ((to.latitude - from.latitude) * Math.PI) / 180;
  const dLon = ((to.longitude - from.longitude) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((from.latitude * Math.PI) / 180) *
      Math.cos((to.latitude * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export function sortProviders(providers: HealthcareProvider[], sortBy: SortBy): HealthcareProvider[] {
  const sorted = [...providers];
  switch (sortBy) {
    case "distance":
      return sorted.sort((a, b) => (a.distance ?? 9999) - (b.distance ?? 9999));
    case "rating":
      return sorted.sort((a, b) => b.rating - a.rating);
    case "price":
      return sorted.sort((a, b) => {
        const priceA = a.monthlyFee ?? a.cashPrice ?? 9999;
        const priceB = b.monthlyFee ?? b.cashPrice ?? 9999;
        return priceA - priceB;
      });
    default:
      return sorted;
  }
}

export function attachDistances(
  providers: HealthcareProvider[],
  userLocation: Coordinates
): HealthcareProvider[] {
  return providers.map((p) => ({
    ...p,
    distance: p.type === "telehealth" ? 0 : calculateDistance(userLocation, p.coords),
  }));
}

// Available specialties for search
export const SPECIALTIES = [
  "Cardiology",
  "Orthopedics",
  "Dermatology",
  "Gastroenterology",
  "Neurology",
  "Endocrinology",
  "Pulmonology",
  "Rheumatology",
  "Oncology",
  "Urology",
  "ENT (Ear, Nose & Throat)",
  "Ophthalmology",
  "Allergy & Immunology",
  "Psychiatry",
  "OB/GYN",
  "Pediatrics",
  "Sports Medicine",
];

// --- Provider Data ---

const mockDPCProviders: HealthcareProvider[] = [
  {
    id: "dpc-1",
    name: "Synergy Health DPC",
    type: "dpc",
    location: "New York, NY",
    address: "123 Health St, New York, NY 10001",
    phone: "(212) 555-0123",
    website: "synergyhealthdpc.com",
    rating: 4.8,
    reviews: 156,
    hours: "Mon-Fri 8am-6pm, Sat 9am-2pm",
    acceptsInsurance: false,
    acceptsCash: true,
    services: ["Primary Care", "Preventive Care", "Chronic Disease Management", "Virtual Consultations"],
    monthlyFee: 99,
    coords: { latitude: 40.7484, longitude: -73.9967 },
  },
  {
    id: "dpc-2",
    name: "Direct Care Plus",
    type: "dpc",
    location: "Brooklyn, NY",
    address: "456 Care Ave, Brooklyn, NY 11201",
    phone: "(718) 555-0456",
    website: "directcareplus.com",
    rating: 4.6,
    reviews: 89,
    hours: "Mon-Fri 8am-5pm, Sat 10am-1pm",
    acceptsInsurance: false,
    acceptsCash: true,
    services: ["Primary Care", "Lab Tests", "Minor Procedures", "Wellness Programs"],
    monthlyFee: 79,
    coords: { latitude: 40.6892, longitude: -73.9857 },
  },
  {
    id: "dpc-3",
    name: "Atlas Direct Primary Care",
    type: "dpc",
    location: "Jersey City, NJ",
    address: "789 Liberty Ave, Jersey City, NJ 07302",
    phone: "(201) 555-0789",
    website: "atlasdpc.com",
    rating: 4.7,
    reviews: 112,
    hours: "Mon-Fri 7am-7pm",
    acceptsInsurance: false,
    acceptsCash: true,
    services: ["Primary Care", "Urgent Visits", "Telehealth", "Lab Work", "Chronic Care"],
    monthlyFee: 89,
    coords: { latitude: 40.7178, longitude: -74.0431 },
  },
  {
    id: "dpc-4",
    name: "Harlem Family DPC",
    type: "dpc",
    location: "Harlem, NY",
    address: "321 Malcolm X Blvd, New York, NY 10027",
    phone: "(212) 555-0321",
    rating: 4.5,
    reviews: 67,
    hours: "Mon-Sat 8am-6pm",
    acceptsInsurance: false,
    acceptsCash: true,
    services: ["Family Medicine", "Pediatrics", "Women's Health", "Preventive Care"],
    monthlyFee: 75,
    coords: { latitude: 40.8075, longitude: -73.9455 },
  },
];

const mockSpecialists: HealthcareProvider[] = [
  {
    id: "spec-1",
    name: "Dr. Sarah Chen, MD",
    type: "specialist",
    location: "Midtown, NY",
    address: "789 Medical Plaza, New York, NY 10016",
    phone: "(212) 555-0789",
    rating: 4.9,
    reviews: 234,
    hours: "Mon-Fri 9am-5pm",
    acceptsInsurance: true,
    acceptsCash: true,
    specialties: ["Cardiology", "Preventive Cardiology"],
    services: ["Consultations", "EKG", "Stress Tests", "Echocardiograms"],
    cashPrice: 250,
    acceptedInsurances: ["Blue Cross", "Aetna", "United Healthcare"],
    coords: { latitude: 40.7459, longitude: -73.9780 },
  },
  {
    id: "spec-2",
    name: "Dr. James Wilson, MD",
    type: "specialist",
    location: "Upper East Side, NY",
    address: "321 Park Ave, New York, NY 10021",
    phone: "(212) 555-0321",
    rating: 4.7,
    reviews: 189,
    hours: "Mon-Fri 8am-4pm, Wed 8am-7pm",
    acceptsInsurance: true,
    acceptsCash: true,
    specialties: ["Orthopedics", "Sports Medicine"],
    services: ["Joint Consultations", "X-rays", "MRI Referrals", "Physical Therapy"],
    cashPrice: 275,
    acceptedInsurances: ["Blue Cross", "Cigna", "Humana"],
    coords: { latitude: 40.7694, longitude: -73.9634 },
  },
  {
    id: "spec-3",
    name: "Dr. Maria Lopez, MD",
    type: "specialist",
    location: "SoHo, NY",
    address: "55 Spring St, New York, NY 10012",
    phone: "(212) 555-0055",
    rating: 4.8,
    reviews: 312,
    hours: "Mon-Thu 9am-6pm, Fri 9am-3pm",
    acceptsInsurance: true,
    acceptsCash: true,
    specialties: ["Dermatology", "Cosmetic Dermatology"],
    services: ["Skin Exams", "Mole Removal", "Acne Treatment", "Psoriasis Care"],
    cashPrice: 200,
    acceptedInsurances: ["Blue Cross", "Aetna", "Cigna"],
    coords: { latitude: 40.7234, longitude: -73.9984 },
  },
  {
    id: "spec-4",
    name: "Dr. Robert Kim, MD",
    type: "specialist",
    location: "Midtown East, NY",
    address: "425 E 61st St, New York, NY 10065",
    phone: "(212) 555-0425",
    rating: 4.6,
    reviews: 178,
    hours: "Mon-Fri 8am-5pm",
    acceptsInsurance: true,
    acceptsCash: true,
    specialties: ["Gastroenterology"],
    services: ["Colonoscopy", "Endoscopy", "IBS Treatment", "Liver Disease"],
    cashPrice: 300,
    acceptedInsurances: ["Blue Cross", "Aetna", "United Healthcare", "Cigna"],
    coords: { latitude: 40.7630, longitude: -73.9612 },
  },
  {
    id: "spec-5",
    name: "Dr. Angela Martinez, MD",
    type: "specialist",
    location: "Greenwich Village, NY",
    address: "120 W 12th St, New York, NY 10011",
    phone: "(212) 555-0120",
    rating: 4.8,
    reviews: 256,
    hours: "Mon-Fri 9am-6pm",
    acceptsInsurance: true,
    acceptsCash: true,
    specialties: ["Neurology"],
    services: ["Headache Treatment", "Epilepsy Care", "Nerve Studies", "MS Management"],
    cashPrice: 325,
    acceptedInsurances: ["Blue Cross", "Aetna", "United Healthcare"],
    coords: { latitude: 40.7352, longitude: -73.9988 },
  },
  {
    id: "spec-6",
    name: "Dr. David Park, MD",
    type: "specialist",
    location: "Murray Hill, NY",
    address: "200 E 33rd St, New York, NY 10016",
    phone: "(212) 555-0200",
    rating: 4.5,
    reviews: 145,
    hours: "Mon-Thu 8am-5pm, Fri 8am-3pm",
    acceptsInsurance: true,
    acceptsCash: true,
    specialties: ["Endocrinology"],
    services: ["Diabetes Management", "Thyroid Disorders", "Hormone Therapy", "Metabolic Care"],
    cashPrice: 275,
    acceptedInsurances: ["Blue Cross", "Cigna", "Humana", "Aetna"],
    coords: { latitude: 40.7453, longitude: -73.9800 },
  },
  {
    id: "spec-7",
    name: "Dr. Lisa Thompson, MD",
    type: "specialist",
    location: "Upper West Side, NY",
    address: "300 W 72nd St, New York, NY 10023",
    phone: "(212) 555-0300",
    rating: 4.7,
    reviews: 198,
    hours: "Mon-Fri 9am-5pm",
    acceptsInsurance: true,
    acceptsCash: true,
    specialties: ["Allergy & Immunology"],
    services: ["Allergy Testing", "Immunotherapy", "Asthma Management", "Food Allergy Care"],
    cashPrice: 225,
    acceptedInsurances: ["Blue Cross", "Aetna", "United Healthcare", "Cigna"],
    coords: { latitude: 40.7785, longitude: -73.9803 },
  },
];

const mockUrgentCare: HealthcareProvider[] = [
  {
    id: "uc-1",
    name: "CityMD Urgent Care",
    type: "urgent_care",
    location: "Chelsea, NY",
    address: "555 W 23rd St, New York, NY 10011",
    phone: "(212) 555-0555",
    rating: 4.5,
    reviews: 412,
    hours: "Daily 8am-10pm",
    acceptsInsurance: true,
    acceptsCash: true,
    avgWaitTime: 15,
    services: ["Minor Injuries", "Cold & Flu", "Strep Tests", "X-rays", "Stitches", "Vaccinations"],
    cashPrice: 200,
    acceptedInsurances: ["Blue Cross", "Aetna", "United Healthcare", "Cigna"],
    coords: { latitude: 40.7465, longitude: -74.0014 },
  },
  {
    id: "uc-2",
    name: "GoHealth Urgent Care",
    type: "urgent_care",
    location: "Williamsburg, NY",
    address: "888 Bedford Ave, Brooklyn, NY 11205",
    phone: "(718) 555-0888",
    rating: 4.4,
    reviews: 356,
    hours: "Daily 7am-11pm",
    acceptsInsurance: true,
    acceptsCash: true,
    avgWaitTime: 20,
    services: ["Acute Illness", "Minor Fractures", "Wound Care", "Lab Tests", "Flu Shots"],
    cashPrice: 225,
    acceptedInsurances: ["Blue Cross", "United Healthcare", "Humana"],
    coords: { latitude: 40.6943, longitude: -73.9535 },
  },
  {
    id: "uc-3",
    name: "AFC Urgent Care",
    type: "urgent_care",
    location: "Hoboken, NJ",
    address: "100 Washington St, Hoboken, NJ 07030",
    phone: "(201) 555-0100",
    rating: 4.6,
    reviews: 278,
    hours: "Mon-Fri 8am-8pm, Sat-Sun 9am-5pm",
    acceptsInsurance: true,
    acceptsCash: true,
    avgWaitTime: 12,
    services: ["Walk-in Care", "Physicals", "Drug Testing", "Occupational Health", "Pediatric Urgent Care"],
    cashPrice: 175,
    acceptedInsurances: ["Blue Cross", "Aetna", "Cigna", "United Healthcare"],
    coords: { latitude: 40.7440, longitude: -74.0324 },
  },
];

const mockEmergencyRooms: HealthcareProvider[] = [
  {
    id: "er-1",
    name: "NYU Langone ER",
    type: "emergency",
    location: "Kips Bay, NY",
    address: "550 First Ave, New York, NY 10016",
    phone: "(212) 263-5550",
    rating: 4.3,
    reviews: 1204,
    hours: "24/7",
    acceptsInsurance: true,
    acceptsCash: true,
    avgWaitTime: 45,
    services: ["Emergency Care", "Trauma", "Cardiac Care", "Stroke Care", "Surgery"],
    acceptedInsurances: ["Blue Cross", "Aetna", "United Healthcare", "Cigna", "Humana"],
    coords: { latitude: 40.7421, longitude: -73.9741 },
  },
  {
    id: "er-2",
    name: "Mount Sinai ER",
    type: "emergency",
    location: "Upper East Side, NY",
    address: "1 Gustave L. Levy Pl, New York, NY 10029",
    phone: "(212) 241-6500",
    rating: 4.2,
    reviews: 987,
    hours: "24/7",
    acceptsInsurance: true,
    acceptsCash: true,
    avgWaitTime: 50,
    services: ["Emergency Medicine", "Trauma Center", "ICU", "Pediatric ER"],
    acceptedInsurances: ["Blue Cross", "United Healthcare", "Cigna", "Aetna"],
    coords: { latitude: 40.7900, longitude: -73.9526 },
  },
  {
    id: "er-3",
    name: "Brooklyn Methodist ER",
    type: "emergency",
    location: "Park Slope, NY",
    address: "506 6th St, Brooklyn, NY 11215",
    phone: "(718) 780-3000",
    rating: 4.1,
    reviews: 654,
    hours: "24/7",
    acceptsInsurance: true,
    acceptsCash: true,
    avgWaitTime: 40,
    services: ["Emergency Care", "Pediatric ER", "Cardiac Care", "Stroke Center"],
    acceptedInsurances: ["Blue Cross", "Aetna", "United Healthcare", "Humana"],
    coords: { latitude: 40.6706, longitude: -73.9793 },
  },
];

const mockTelehealth: HealthcareProvider[] = [
  {
    id: "th-1",
    name: "Teladoc Health",
    type: "telehealth",
    location: "Virtual — Available Nationwide",
    phone: "1-800-TELADOC",
    website: "teladoc.com",
    rating: 4.6,
    reviews: 5234,
    hours: "24/7",
    acceptsInsurance: true,
    acceptsCash: true,
    services: ["Video Consultations", "Phone Consultations", "Mental Health", "Dermatology", "Prescriptions"],
    cashPrice: 75,
    acceptedInsurances: ["Blue Cross", "Aetna", "United Healthcare", "Cigna", "Humana"],
    coords: { latitude: 0, longitude: 0 },
  },
  {
    id: "th-2",
    name: "Doctor on Demand",
    type: "telehealth",
    location: "Virtual — Available Nationwide",
    phone: "1-855-DOC-ONDEMAND",
    website: "doctorondemand.com",
    rating: 4.5,
    reviews: 3421,
    hours: "24/7",
    acceptsInsurance: true,
    acceptsCash: true,
    services: ["Video Visits", "Behavioral Health", "Urgent Care", "Dermatology"],
    cashPrice: 89,
    acceptedInsurances: ["Blue Cross", "United Healthcare", "Cigna"],
    coords: { latitude: 0, longitude: 0 },
  },
];

const mockRetailClinics: HealthcareProvider[] = [
  {
    id: "rc-1",
    name: "CVS MinuteClinic",
    type: "retail_clinic",
    location: "Union Square, NY",
    address: "21 E 14th St, New York, NY 10003",
    phone: "(212) 555-2222",
    rating: 4.4,
    reviews: 678,
    hours: "Mon-Sun 8am-8pm",
    acceptsInsurance: true,
    acceptsCash: true,
    avgWaitTime: 10,
    services: ["Cold & Flu", "Vaccinations", "Strep Tests", "Blood Pressure Checks", "Minor Injuries"],
    cashPrice: 99,
    acceptedInsurances: ["Blue Cross", "Aetna", "United Healthcare"],
    coords: { latitude: 40.7355, longitude: -73.9910 },
  },
  {
    id: "rc-2",
    name: "Walgreens Healthcare Clinic",
    type: "retail_clinic",
    location: "Times Square, NY",
    address: "1471 Broadway, New York, NY 10036",
    phone: "(212) 555-3333",
    rating: 4.3,
    reviews: 542,
    hours: "Mon-Sun 9am-9pm",
    acceptsInsurance: true,
    acceptsCash: true,
    avgWaitTime: 12,
    services: ["Immunizations", "Wellness Visits", "Acute Illness", "Flu Shots"],
    cashPrice: 109,
    acceptedInsurances: ["Blue Cross", "United Healthcare", "Cigna"],
    coords: { latitude: 40.7580, longitude: -73.9855 },
  },
  {
    id: "rc-3",
    name: "Duane Reade Walk-In Clinic",
    type: "retail_clinic",
    location: "Lower East Side, NY",
    address: "100 Delancey St, New York, NY 10002",
    phone: "(212) 555-4444",
    rating: 4.2,
    reviews: 321,
    hours: "Mon-Sat 8am-9pm, Sun 9am-7pm",
    acceptsInsurance: true,
    acceptsCash: true,
    avgWaitTime: 8,
    services: ["Flu Shots", "Strep Tests", "Minor Burns", "Ear Infections", "UTI Treatment"],
    cashPrice: 89,
    acceptedInsurances: ["Blue Cross", "Aetna", "United Healthcare", "Cigna"],
    coords: { latitude: 40.7188, longitude: -73.9880 },
  },
];

// --- Public API ---

export async function searchProviders(
  careType: CareType,
  userLocation?: Coordinates,
  sortBy: SortBy = "distance"
): Promise<HealthcareProvider[]> {
  let providers: HealthcareProvider[];

  switch (careType) {
    case "dpc":
      providers = [...mockDPCProviders];
      break;
    case "specialist":
      providers = [...mockSpecialists];
      break;
    case "urgent_care":
      providers = [...mockUrgentCare];
      break;
    case "emergency":
      providers = [...mockEmergencyRooms];
      break;
    case "telehealth":
      providers = [...mockTelehealth];
      break;
    case "retail_clinic":
      providers = [...mockRetailClinics];
      break;
    default:
      providers = [];
  }

  if (userLocation) {
    providers = attachDistances(providers, userLocation);
  }

  return sortProviders(providers, sortBy);
}

/** Search specialists by name or specialty */
export async function searchSpecialists(
  query: string,
  mode: SpecialistSearchMode,
  userLocation?: Coordinates,
  sortBy: SortBy = "distance"
): Promise<HealthcareProvider[]> {
  let results = [...mockSpecialists];
  const q = query.toLowerCase().trim();

  if (q) {
    if (mode === "name") {
      results = results.filter((p) => p.name.toLowerCase().includes(q));
    } else {
      results = results.filter(
        (p) =>
          p.specialties?.some((s) => s.toLowerCase().includes(q)) ||
          p.services.some((s) => s.toLowerCase().includes(q))
      );
    }
  }

  if (userLocation) {
    results = attachDistances(results, userLocation);
  }

  return sortProviders(results, sortBy);
}

export async function getAllProviderTypes(): Promise<
  Array<{ type: CareType; label: string; icon: string; description: string; count: number }>
> {
  return [
    {
      type: "dpc",
      label: "Direct Primary Care",
      icon: "favorite",
      description: "Affordable monthly membership for unlimited primary care",
      count: mockDPCProviders.length,
    },
    {
      type: "specialist",
      label: "Specialists",
      icon: "medical-services",
      description: "Find specialists by name or specialty",
      count: mockSpecialists.length,
    },
    {
      type: "urgent_care",
      label: "Urgent Care",
      icon: "schedule",
      description: "Quick care for non-emergency issues",
      count: mockUrgentCare.length,
    },
    {
      type: "emergency",
      label: "Emergency Rooms",
      icon: "local-hospital",
      description: "24/7 emergency medical services",
      count: mockEmergencyRooms.length,
    },
    {
      type: "telehealth",
      label: "Telehealth",
      icon: "videocam",
      description: "Virtual consultations from home",
      count: mockTelehealth.length,
    },
    {
      type: "retail_clinic",
      label: "Retail Clinics",
      icon: "storefront",
      description: "Quick visits at CVS, Walgreens, and more",
      count: mockRetailClinics.length,
    },
  ];
}

export async function getProvidersByType(
  careType: CareType,
  userLocation?: Coordinates,
  sortBy: SortBy = "distance"
): Promise<HealthcareProvider[]> {
  return searchProviders(careType, userLocation, sortBy);
}
