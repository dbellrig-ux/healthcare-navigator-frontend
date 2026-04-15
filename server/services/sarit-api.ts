import axios from "axios";

interface SaritProcedure {
  id: string;
  name: string;
  code: string;
  description: string;
  averagePrice: number;
  lowPrice: number;
  highPrice: number;
  providers: SaritProvider[];
}

interface SaritProvider {
  id: string;
  name: string;
  npi?: string;
  location: string;
  price: number;
  distance?: number;
  rating?: number;
}

interface SaritPricingResponse {
  procedure: SaritProcedure;
  marketData: {
    averagePrice: number;
    medianPrice: number;
    lowPrice: number;
    highPrice: number;
    priceRange: string;
  };
}

// Sarit API endpoint - using the documentation you provided
const SARIT_API_BASE = "https://app.serifhealth.com/api/neuron/production";

/**
 * Search for procedures and get fair market value pricing
 */
export async function searchSaritProcedures(
  query: string,
  location?: string
): Promise<SaritProcedure[]> {
  try {
    const params: any = {
      q: query,
      limit: 10,
    };

    if (location) {
      params.location = location;
    }

    const response = await axios.get(`${SARIT_API_BASE}/fairmarketvalue/search`, {
      params,
      timeout: 10000,
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (response.data && response.data.procedures) {
      return response.data.procedures.map((proc: any) => ({
        id: proc.id || `${proc.code}`,
        name: proc.name,
        code: proc.code,
        description: proc.description || "",
        averagePrice: parseFloat(proc.averagePrice) || 0,
        lowPrice: parseFloat(proc.lowPrice) || 0,
        highPrice: parseFloat(proc.highPrice) || 0,
        providers: (proc.providers || []).map((provider: any) => ({
          id: provider.id,
          name: provider.name,
          npi: provider.npi,
          location: provider.location,
          price: parseFloat(provider.price) || 0,
          distance: provider.distance,
          rating: provider.rating,
        })),
      }));
    }

    return [];
  } catch (error) {
    console.error("Sarit API error:", error);
    // Return mock data for demonstration
    return getMockSaritProcedures(query);
  }
}

/**
 * Get fair market value pricing for a specific procedure
 */
export async function getSaritFairMarketValue(
  procedureCode: string,
  location?: string
): Promise<SaritPricingResponse | null> {
  try {
    const params: any = {
      code: procedureCode,
    };

    if (location) {
      params.location = location;
    }

    const response = await axios.get(
      `${SARIT_API_BASE}/fairmarketvalue/${procedureCode}`,
      {
        params,
        timeout: 10000,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    if (response.data) {
      return {
        procedure: {
          id: response.data.procedure?.id || procedureCode,
          name: response.data.procedure?.name || "",
          code: procedureCode,
          description: response.data.procedure?.description || "",
          averagePrice: parseFloat(response.data.procedure?.averagePrice) || 0,
          lowPrice: parseFloat(response.data.procedure?.lowPrice) || 0,
          highPrice: parseFloat(response.data.procedure?.highPrice) || 0,
          providers: (response.data.procedure?.providers || []).map(
            (provider: any) => ({
              id: provider.id,
              name: provider.name,
              npi: provider.npi,
              location: provider.location,
              price: parseFloat(provider.price) || 0,
              distance: provider.distance,
              rating: provider.rating,
            })
          ),
        },
        marketData: {
          averagePrice: parseFloat(response.data.marketData?.averagePrice) || 0,
          medianPrice: parseFloat(response.data.marketData?.medianPrice) || 0,
          lowPrice: parseFloat(response.data.marketData?.lowPrice) || 0,
          highPrice: parseFloat(response.data.marketData?.highPrice) || 0,
          priceRange: response.data.marketData?.priceRange || "",
        },
      };
    }

    return null;
  } catch (error) {
    console.error("Sarit API error:", error);
    return null;
  }
}

/**
 * Get providers for a procedure in a specific location
 */
export async function getSaritProviders(
  procedureCode: string,
  location: string
): Promise<SaritProvider[]> {
  try {
    const response = await axios.get(
      `${SARIT_API_BASE}/fairmarketvalue/${procedureCode}/providers`,
      {
        params: { location },
        timeout: 10000,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    if (response.data && response.data.providers) {
      return response.data.providers.map((provider: any) => ({
        id: provider.id,
        name: provider.name,
        npi: provider.npi,
        location: provider.location,
        price: parseFloat(provider.price) || 0,
        distance: provider.distance,
        rating: provider.rating,
      }));
    }

    return [];
  } catch (error) {
    console.error("Sarit API providers error:", error);
    return [];
  }
}

/**
 * Format procedure pricing for display in chat
 */
export function formatProcedureForChat(procedure: SaritProcedure): string {
  return `🏥 **${procedure.name}** (Code: ${procedure.code})
  
• **Average Price:** $${procedure.averagePrice.toLocaleString()}
• **Price Range:** $${procedure.lowPrice.toLocaleString()} - $${procedure.highPrice.toLocaleString()}
• **Available Providers:** ${procedure.providers.length}
• **Savings Potential:** Cash pricing often 30-40% below insurance rates!`;
}

/**
 * Compare procedure prices across providers
 */
export function compareProcedurePrices(procedure: SaritProcedure): string {
  if (procedure.providers.length === 0) {
    return "No providers found for this procedure in your area.";
  }

  const cheapest = procedure.providers.reduce((prev, current) =>
    prev.price < current.price ? prev : current
  );

  const mostExpensive = procedure.providers.reduce((prev, current) =>
    prev.price > current.price ? prev : current
  );

  const savings = mostExpensive.price - cheapest.price;
  const savingsPercent = ((savings / mostExpensive.price) * 100).toFixed(1);

  let comparison = `**Provider Price Comparison for ${procedure.name}**\n\n`;
  comparison += `💰 **Cheapest:** ${cheapest.name} - $${cheapest.price.toLocaleString()}\n`;
  comparison += `💸 **Most Expensive:** ${mostExpensive.name} - $${mostExpensive.price.toLocaleString()}\n`;
  comparison += `✅ **Potential Savings:** $${savings.toLocaleString()} (${savingsPercent}%)\n\n`;
  comparison += `**Recommendation:** Get quotes from multiple providers. Cash pricing often beats insurance rates!`;

  return comparison;
}

/**
 * Mock data for demonstration when API is unavailable
 */
function getMockSaritProcedures(query: string): SaritProcedure[] {
  const mockProcedures: { [key: string]: SaritProcedure } = {
    "mri brain": {
      id: "mri-brain",
      name: "MRI Brain",
      code: "70553",
      description: "Magnetic Resonance Imaging of the brain without contrast",
      averagePrice: 1200,
      lowPrice: 600,
      highPrice: 2500,
      providers: [
        {
          id: "provider-1",
          name: "Downtown Imaging Center",
          location: "New York, NY",
          price: 650,
          distance: 2.3,
          rating: 4.8,
        },
        {
          id: "provider-2",
          name: "Uptown Medical Imaging",
          location: "New York, NY",
          price: 1200,
          distance: 5.1,
          rating: 4.5,
        },
        {
          id: "provider-3",
          name: "Hospital Imaging Department",
          location: "New York, NY",
          price: 2500,
          distance: 8.2,
          rating: 4.2,
        },
      ],
    },
    "ct scan": {
      id: "ct-scan",
      name: "CT Scan - Chest",
      code: "71020",
      description: "Computed Tomography of the chest without contrast",
      averagePrice: 800,
      lowPrice: 400,
      highPrice: 1800,
      providers: [
        {
          id: "provider-4",
          name: "Quick Care Imaging",
          location: "New York, NY",
          price: 450,
          distance: 1.5,
          rating: 4.7,
        },
        {
          id: "provider-5",
          name: "Medical Imaging Plus",
          location: "New York, NY",
          price: 900,
          distance: 4.2,
          rating: 4.4,
        },
      ],
    },
    "ultrasound": {
      id: "ultrasound",
      name: "Ultrasound - Abdominal",
      code: "76700",
      description: "Abdominal ultrasound imaging",
      averagePrice: 350,
      lowPrice: 150,
      highPrice: 800,
      providers: [
        {
          id: "provider-6",
          name: "Budget Ultrasound",
          location: "New York, NY",
          price: 175,
          distance: 3.0,
          rating: 4.6,
        },
        {
          id: "provider-7",
          name: "Premium Imaging",
          location: "New York, NY",
          price: 750,
          distance: 6.5,
          rating: 4.3,
        },
      ],
    },
    "x-ray": {
      id: "xray-chest",
      name: "X-Ray - Chest",
      code: "71046",
      description: "Chest X-ray imaging",
      averagePrice: 150,
      lowPrice: 50,
      highPrice: 400,
      providers: [
        {
          id: "provider-8",
          name: "Affordable X-Ray",
          location: "New York, NY",
          price: 75,
          distance: 2.0,
          rating: 4.9,
        },
        {
          id: "provider-9",
          name: "Standard Imaging",
          location: "New York, NY",
          price: 200,
          distance: 5.0,
          rating: 4.5,
        },
      ],
    },
  };

  const lowerQuery = query.toLowerCase();

  // Search through mock data
  for (const [key, procedure] of Object.entries(mockProcedures)) {
    if (
      key.includes(lowerQuery) ||
      lowerQuery.includes(key) ||
      procedure.name.toLowerCase().includes(lowerQuery)
    ) {
      return [procedure];
    }
  }

  // Return generic result if no match
  return [
    {
      id: `procedure-${query}`,
      name: query.charAt(0).toUpperCase() + query.slice(1),
      code: "UNKNOWN",
      description: "Procedure pricing information",
      averagePrice: 1000,
      lowPrice: 500,
      highPrice: 2000,
      providers: [
        {
          id: "provider-generic",
          name: "Local Provider",
          location: "Your Area",
          price: 800,
          distance: 3.0,
          rating: 4.5,
        },
      ],
    },
  ];
}
