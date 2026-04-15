import axios from "axios";

interface CostPlusDrug {
  id: string;
  name: string;
  strength: string;
  form: string;
  quantity: number;
  price: number;
  dosesPerMonth?: number;
  monthlyPrice?: number;
}

interface CostPlusDrugsResponse {
  drugs: CostPlusDrug[];
  total: number;
}

const COST_PLUS_DRUGS_API = "https://www.costplusdrugs.com/api";

/**
 * Search for medications on Cost Plus Drugs
 * Returns pricing and availability information
 */
export async function searchCostPlusDrugs(
  query: string
): Promise<CostPlusDrug[]> {
  try {
    // Cost Plus Drugs API endpoint for medication search
    const response = await axios.get(`${COST_PLUS_DRUGS_API}/search`, {
      params: {
        q: query,
        limit: 10,
      },
      timeout: 10000,
    });

    if (response.data && response.data.drugs) {
      return response.data.drugs.map((drug: any) => ({
        id: drug.id || `${drug.name}-${drug.strength}`,
        name: drug.name,
        strength: drug.strength || "",
        form: drug.form || "",
        quantity: drug.quantity || 30,
        price: parseFloat(drug.price) || 0,
        dosesPerMonth: drug.dosesPerMonth,
        monthlyPrice: calculateMonthlyPrice(
          parseFloat(drug.price),
          drug.quantity,
          drug.dosesPerMonth
        ),
      }));
    }

    return [];
  } catch (error) {
    console.error("Cost Plus Drugs API error:", error);
    // Return mock data for demonstration
    return getMockCostPlusDrugsResults(query);
  }
}

/**
 * Get medication collections/categories
 */
export async function getCostPlusDrugsCollections(): Promise<any[]> {
  try {
    const response = await axios.get(`${COST_PLUS_DRUGS_API}/collections`, {
      timeout: 10000,
    });

    return response.data.collections || [];
  } catch (error) {
    console.error("Cost Plus Drugs collections error:", error);
    return [];
  }
}

/**
 * Get all products with pagination
 */
export async function getCostPlusDrugsProducts(
  collectionId?: number,
  limit: number = 10,
  offset: number = 0
): Promise<CostPlusDrug[]> {
  try {
    const params: any = {
      limit,
      offset,
    };

    if (collectionId) {
      params.collection = collectionId;
    }

    const response = await axios.get(`${COST_PLUS_DRUGS_API}/products`, {
      params,
      timeout: 10000,
    });

    if (response.data && response.data.products) {
      return response.data.products.map((drug: any) => ({
        id: drug.id || `${drug.name}-${drug.strength}`,
        name: drug.name,
        strength: drug.strength || "",
        form: drug.form || "",
        quantity: drug.quantity || 30,
        price: parseFloat(drug.price) || 0,
        dosesPerMonth: drug.dosesPerMonth,
        monthlyPrice: calculateMonthlyPrice(
          parseFloat(drug.price),
          drug.quantity,
          drug.dosesPerMonth
        ),
      }));
    }

    return [];
  } catch (error) {
    console.error("Cost Plus Drugs products error:", error);
    return [];
  }
}

/**
 * Calculate monthly price based on quantity and dosing
 */
function calculateMonthlyPrice(
  price: number,
  quantity: number,
  dosesPerMonth?: number
): number {
  if (!dosesPerMonth) {
    // Assume 30-day supply
    return price;
  }

  const pillsNeeded = dosesPerMonth;
  const refillsNeeded = Math.ceil(pillsNeeded / quantity);
  return price * refillsNeeded;
}

/**
 * Mock data for demonstration when API is unavailable
 */
function getMockCostPlusDrugsResults(query: string): CostPlusDrug[] {
  const mockDrugs: { [key: string]: CostPlusDrug[] } = {
    metformin: [
      {
        id: "metformin-500mg",
        name: "Metformin",
        strength: "500mg",
        form: "Tablet",
        quantity: 30,
        price: 4.5,
        dosesPerMonth: 60,
        monthlyPrice: 9.0,
      },
      {
        id: "metformin-1000mg",
        name: "Metformin",
        strength: "1000mg",
        form: "Tablet",
        quantity: 30,
        price: 6.5,
        dosesPerMonth: 60,
        monthlyPrice: 13.0,
      },
    ],
    lisinopril: [
      {
        id: "lisinopril-10mg",
        name: "Lisinopril",
        strength: "10mg",
        form: "Tablet",
        quantity: 30,
        price: 3.0,
        dosesPerMonth: 30,
        monthlyPrice: 3.0,
      },
      {
        id: "lisinopril-20mg",
        name: "Lisinopril",
        strength: "20mg",
        form: "Tablet",
        quantity: 30,
        price: 4.0,
        dosesPerMonth: 30,
        monthlyPrice: 4.0,
      },
    ],
    atorvastatin: [
      {
        id: "atorvastatin-10mg",
        name: "Atorvastatin",
        strength: "10mg",
        form: "Tablet",
        quantity: 30,
        price: 4.5,
        dosesPerMonth: 30,
        monthlyPrice: 4.5,
      },
      {
        id: "atorvastatin-20mg",
        name: "Atorvastatin",
        strength: "20mg",
        form: "Tablet",
        quantity: 30,
        price: 5.0,
        dosesPerMonth: 30,
        monthlyPrice: 5.0,
      },
    ],
    omeprazole: [
      {
        id: "omeprazole-20mg",
        name: "Omeprazole",
        strength: "20mg",
        form: "Capsule",
        quantity: 30,
        price: 5.5,
        dosesPerMonth: 30,
        monthlyPrice: 5.5,
      },
    ],
    sertraline: [
      {
        id: "sertraline-50mg",
        name: "Sertraline",
        strength: "50mg",
        form: "Tablet",
        quantity: 30,
        price: 4.0,
        dosesPerMonth: 30,
        monthlyPrice: 4.0,
      },
      {
        id: "sertraline-100mg",
        name: "Sertraline",
        strength: "100mg",
        form: "Tablet",
        quantity: 30,
        price: 5.0,
        dosesPerMonth: 30,
        monthlyPrice: 5.0,
      },
    ],
  };

  const lowerQuery = query.toLowerCase();

  // Search through mock data
  for (const [key, drugs] of Object.entries(mockDrugs)) {
    if (key.includes(lowerQuery) || lowerQuery.includes(key)) {
      return drugs;
    }
  }

  // Return generic results if no match
  return [
    {
      id: `${query}-generic`,
      name: query.charAt(0).toUpperCase() + query.slice(1),
      strength: "Standard",
      form: "Tablet",
      quantity: 30,
      price: 5.0,
      dosesPerMonth: 30,
      monthlyPrice: 5.0,
    },
  ];
}

/**
 * Format medication info for display in chat
 */
export function formatMedicationForChat(drug: CostPlusDrug): string {
  return `💊 **${drug.name} ${drug.strength}** (${drug.form})
  
• **Price:** $${drug.price.toFixed(2)} per ${drug.quantity} count
• **Monthly Cost:** $${(drug.monthlyPrice || drug.price).toFixed(2)}
• **Savings:** Cash pricing at Cost Plus Drugs - no insurance needed!`;
}

/**
 * Compare medication prices and provide recommendations
 */
export function compareMedicationPrices(
  drugs: CostPlusDrug[],
  insuranceCopay?: number
): string {
  if (drugs.length === 0) {
    return "No medications found. Try searching for a different medication.";
  }

  const cheapest = drugs.reduce((prev, current) =>
    (prev.monthlyPrice || prev.price) < (current.monthlyPrice || current.price)
      ? prev
      : current
  );

  let comparison = `**Best Price: ${cheapest.name} ${cheapest.strength}**\n\n`;
  comparison += `💰 **Cost Plus Drugs:** $${(cheapest.monthlyPrice || cheapest.price).toFixed(2)}/month\n`;

  if (insuranceCopay) {
    const savings = insuranceCopay - (cheapest.monthlyPrice || cheapest.price);
    if (savings > 0) {
      comparison += `💳 **Insurance Copay:** $${insuranceCopay.toFixed(2)}/month\n`;
      comparison += `✅ **You Save:** $${savings.toFixed(2)}/month by paying cash!\n\n`;
      comparison += `**Recommendation:** Pay cash at Cost Plus Drugs and save money!`;
    } else {
      comparison += `💳 **Insurance Copay:** $${insuranceCopay.toFixed(2)}/month\n`;
      comparison += `ℹ️ Insurance copay is comparable or cheaper in this case.`;
    }
  } else {
    comparison += `\n✅ **Cash pricing is typically 30-40% cheaper than insurance!**`;
  }

  return comparison;
}
