import { SearchResult, VirtualCareProvider } from "./types";

export const MOCK_PROCEDURES = [
  "MRI Scan",
  "CT Scan",
  "X-Ray",
  "Blood Test",
  "Physical Therapy",
  "Ultrasound",
  "Colonoscopy",
  "Mammogram",
  "EKG",
  "Annual Physical",
];

export const MOCK_SEARCH_RESULTS: SearchResult[] = [
  {
    id: "1",
    name: "City Medical Center",
    address: "123 Main St",
    city: "San Francisco",
    state: "CA",
    zipCode: "94102",
    distance: 1.2,
    rating: 4.5,
    reviewCount: 342,
    providerId: "1",
    procedureName: "MRI Scan",
    insurancePrice: 2500,
    cashPrice: 850,
    savings: 1650,
    savingsPercentage: 66,
  },
  {
    id: "2",
    name: "Downtown Imaging Center",
    address: "456 Oak Ave",
    city: "San Francisco",
    state: "CA",
    zipCode: "94103",
    distance: 2.5,
    rating: 4.8,
    reviewCount: 567,
    providerId: "2",
    procedureName: "MRI Scan",
    insurancePrice: 2800,
    cashPrice: 750,
    savings: 2050,
    savingsPercentage: 73,
  },
  {
    id: "3",
    name: "Bay Area Diagnostics",
    address: "789 Pine St",
    city: "San Francisco",
    state: "CA",
    zipCode: "94104",
    distance: 3.1,
    rating: 4.3,
    reviewCount: 198,
    providerId: "3",
    procedureName: "MRI Scan",
    insurancePrice: 2600,
    cashPrice: 900,
    savings: 1700,
    savingsPercentage: 65,
  },
  {
    id: "4",
    name: "Pacific Health Imaging",
    address: "321 Market St",
    city: "San Francisco",
    state: "CA",
    zipCode: "94105",
    distance: 4.2,
    rating: 4.6,
    reviewCount: 423,
    providerId: "4",
    procedureName: "MRI Scan",
    insurancePrice: 2400,
    cashPrice: 800,
    savings: 1600,
    savingsPercentage: 67,
  },
  {
    id: "5",
    name: "Wellness Medical Group",
    address: "555 California St",
    city: "San Francisco",
    state: "CA",
    zipCode: "94106",
    distance: 5.0,
    rating: 4.4,
    reviewCount: 289,
    providerId: "5",
    procedureName: "MRI Scan",
    insurancePrice: 2700,
    cashPrice: 825,
    savings: 1875,
    savingsPercentage: 69,
  },
  {
    id: "green-imaging-1",
    name: "Green Imaging",
    address: "Multiple Locations",
    city: "Nationwide",
    state: "USA",
    zipCode: "00000",
    distance: 0,
    rating: 4.7,
    reviewCount: 1250,
    providerId: "green-imaging",
    procedureName: "MRI Scan",
    insurancePrice: 1600,
    cashPrice: 390,
    savings: 1210,
    savingsPercentage: 76,
  },
];

// Green Imaging pricing for different procedures
export const GREEN_IMAGING_PROCEDURES: Record<string, Omit<SearchResult, 'id' | 'name' | 'address' | 'city' | 'state' | 'zipCode' | 'distance' | 'rating' | 'reviewCount' | 'providerId'>> = {
  "MRI Scan": { procedureName: "MRI Scan", insurancePrice: 1600, cashPrice: 390, savings: 1210, savingsPercentage: 76 },
  "CT Scan": { procedureName: "CT Scan", insurancePrice: 1000, cashPrice: 250, savings: 750, savingsPercentage: 75 },
  "X-Ray": { procedureName: "X-Ray", insurancePrice: 150, cashPrice: 50, savings: 100, savingsPercentage: 67 },
  "Ultrasound": { procedureName: "Ultrasound", insurancePrice: 500, cashPrice: 150, savings: 350, savingsPercentage: 70 },
  "Mammogram": { procedureName: "Mammogram", insurancePrice: 300, cashPrice: 120, savings: 180, savingsPercentage: 60 },
};

export const MOCK_VIRTUAL_CARE_PROVIDERS: VirtualCareProvider[] = [
  {
    id: "v1",
    name: "Dr. Sarah Johnson",
    specialty: "Family Medicine",
    category: "telemedicine",
    rating: 4.9,
    reviewCount: 234,
    availability: "Available today",
    consultationTypes: ["video", "phone"],
    price: 49,
    bio: "Board-certified family physician with 15 years of experience in primary care and preventive medicine.",
  },
  {
    id: "v2",
    name: "Dr. Michael Chen",
    specialty: "Internal Medicine",
    category: "telemedicine",
    rating: 4.7,
    reviewCount: 189,
    availability: "Available in 2 hours",
    consultationTypes: ["video", "phone", "chat"],
    price: 59,
    bio: "Specializing in chronic disease management and adult primary care with a focus on preventive health.",
  },
  {
    id: "v3",
    name: "Dr. Emily Rodriguez",
    specialty: "Clinical Psychology",
    category: "mental-health",
    rating: 4.8,
    reviewCount: 412,
    availability: "Available tomorrow",
    consultationTypes: ["video"],
    price: 120,
    bio: "Licensed clinical psychologist specializing in anxiety, depression, and stress management with CBT approach.",
  },
  {
    id: "v4",
    name: "Dr. James Williams",
    specialty: "Psychiatry",
    category: "mental-health",
    rating: 4.6,
    reviewCount: 298,
    availability: "Available today",
    consultationTypes: ["video", "phone"],
    price: 150,
    bio: "Board-certified psychiatrist with expertise in medication management and treatment of mood disorders.",
  },
  {
    id: "v5",
    name: "Dr. Lisa Anderson",
    specialty: "Dermatology",
    category: "specialty-care",
    rating: 4.9,
    reviewCount: 567,
    availability: "Available in 3 hours",
    consultationTypes: ["video"],
    price: 89,
    bio: "Dermatologist specializing in acne, eczema, and skin cancer screening with 20 years of experience.",
  },
  {
    id: "v6",
    name: "Dr. Robert Martinez",
    specialty: "Cardiology",
    category: "specialty-care",
    rating: 4.7,
    reviewCount: 345,
    availability: "Available tomorrow",
    consultationTypes: ["video", "phone"],
    price: 129,
    bio: "Interventional cardiologist focusing on heart disease prevention and management of cardiovascular conditions.",
  },
];

export function searchProcedures(query: string): SearchResult[] {
  if (!query || query.length < 2) {
    return [];
  }
  
  // Simulate search by returning mock results with the searched procedure name
  const results = MOCK_SEARCH_RESULTS.map(result => ({
    ...result,
    procedureName: query,
  }));
  
  // Add Green Imaging if available for this procedure
  const greenImagingPricing = GREEN_IMAGING_PROCEDURES[query];
  if (greenImagingPricing) {
    results.push({
      id: "green-imaging-result",
      name: "Green Imaging",
      address: "Multiple Locations",
      city: "Nationwide",
      state: "USA",
      zipCode: "00000",
      distance: 0,
      rating: 4.7,
      reviewCount: 1250,
      providerId: "green-imaging",
      ...greenImagingPricing,
    });
  }

  // Add Quest Diagnostics if it's a lab test
  const questLabTests: { [key: string]: any } = {
    "Blood Test": { cashPrice: 26.10, insurancePrice: 45, savingsPercentage: 42 },
    "Comprehensive Metabolic Panel": { cashPrice: 44.10, insurancePrice: 75, savingsPercentage: 41 },
    "Cholesterol Test": { cashPrice: 53.10, insurancePrice: 90, savingsPercentage: 41 },
    "Thyroid Test": { cashPrice: 44.10, insurancePrice: 75, savingsPercentage: 41 },
  };
  
  if (questLabTests[query]) {
    results.push({
      id: "quest-result",
      name: "Quest Diagnostics",
      address: "2,000+ Locations",
      city: "Nationwide",
      state: "USA",
      zipCode: "00000",
      distance: 0,
      rating: 4.6,
      reviewCount: 5200,
      providerId: "quest",
      procedureName: query,
      cashPrice: questLabTests[query].cashPrice,
      insurancePrice: questLabTests[query].insurancePrice,
      savings: questLabTests[query].insurancePrice - questLabTests[query].cashPrice,
      savingsPercentage: questLabTests[query].savingsPercentage,
    });
  }

  // Add LabCorp if it's a lab test
  const labCorpLabTests: { [key: string]: any } = {
    "Blood Test": { cashPrice: 29.00, insurancePrice: 50, savingsPercentage: 42 },
    "Comprehensive Metabolic Panel": { cashPrice: 49.00, insurancePrice: 80, savingsPercentage: 39 },
    "Cholesterol Test": { cashPrice: 59.00, insurancePrice: 100, savingsPercentage: 41 },
    "Thyroid Test": { cashPrice: 49.00, insurancePrice: 80, savingsPercentage: 39 },
  };
  
  if (labCorpLabTests[query]) {
    results.push({
      id: "labcorp-result",
      name: "LabCorp",
      address: "2,200+ Locations",
      city: "Nationwide",
      state: "USA",
      zipCode: "00000",
      distance: 0,
      rating: 4.5,
      reviewCount: 4800,
      providerId: "labcorp",
      procedureName: query,
      cashPrice: labCorpLabTests[query].cashPrice,
      insurancePrice: labCorpLabTests[query].insurancePrice,
      savings: labCorpLabTests[query].insurancePrice - labCorpLabTests[query].cashPrice,
      savingsPercentage: labCorpLabTests[query].savingsPercentage,
    });
  }
  
  return results;
}

export function getVirtualCareProviders(category?: string): VirtualCareProvider[] {
  if (!category) {
    return MOCK_VIRTUAL_CARE_PROVIDERS;
  }
  return MOCK_VIRTUAL_CARE_PROVIDERS.filter(provider => provider.category === category);
}
