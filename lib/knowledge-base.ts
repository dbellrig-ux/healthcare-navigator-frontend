/**
 * Knowledge Base System
 * Stores and searches healthcare articles for the AI to reference
 */

export interface KnowledgeArticle {
  id: string;
  title: string;
  content: string;
  category: "insurance" | "medications" | "procedures" | "conditions" | "wellness" | "pricing";
  tags: string[];
  source?: string; // URL or source attribution
  createdAt: string;
  updatedAt?: string;
}

// Default knowledge base articles
const DEFAULT_ARTICLES: KnowledgeArticle[] = [
  {
    id: "cash-vs-insurance",
    title: "Cash vs Insurance: When to Pay Out of Pocket",
    content: `Cash prices for medications and procedures are often 30-40% cheaper than insurance rates. This is because:
- Insurance involves administrative overhead and delayed payments
- Providers prefer immediate cash payment
- You can often still file for deductible credit even when paying cash

When to choose cash:
- Your copay is higher than the cash price
- You haven't met your deductible yet
- The medication is not on your insurance formulary
- You want to avoid prior authorization delays

When to use insurance:
- Your copay is lower than the cash price
- You have a low deductible
- The medication is covered at a good tier level
- You want to count toward your out-of-pocket maximum`,
    category: "pricing",
    tags: ["cash", "insurance", "copay", "deductible", "pricing"],
    source: "Healthcare Navigator",
    createdAt: new Date().toISOString(),
  },
  {
    id: "generic-vs-brand",
    title: "Generic vs Brand Name Medications",
    content: `Generic medications are chemically identical to brand-name drugs but cost significantly less (usually 80-90% cheaper).

Why generics are cheaper:
- Brand companies spend billions on R&D and marketing
- Generic makers only need to prove bioequivalence
- No marketing costs for generics
- Multiple generic manufacturers compete on price

Are generics as good as brand names?
- Yes! FDA requires bioequivalence
- Same active ingredients
- Same strength and dosage form
- Same quality standards

When brand names might be necessary:
- Rare cases where the inactive ingredients matter
- Some extended-release formulations work differently
- Your doctor specifically recommends it
- Insurance won't cover the generic

Tip: Always ask your doctor or pharmacist about generic alternatives to save money.`,
    category: "medications",
    tags: ["generic", "brand", "cost", "savings"],
    source: "Healthcare Navigator",
    createdAt: new Date().toISOString(),
  },
  {
    id: "insurance-tiers",
    title: "Understanding Insurance Formulary Tiers",
    content: `Insurance plans organize medications into tiers, each with different copay amounts:

Tier 1 (Generic):
- Lowest copay ($5-15)
- Generic medications
- First-line treatments
- Most cost-effective option

Tier 2 (Preferred Brand):
- Medium copay ($20-40)
- Brand-name drugs preferred by the insurance company
- Often have generic alternatives available
- Good balance of cost and effectiveness

Tier 3 (Non-Preferred):
- Higher copay ($40-60)
- Brand drugs not on preferred list
- May require prior authorization
- Usually have cheaper alternatives

Tier 4 (Specialty):
- Highest copay ($100+) or percentage-based
- Expensive medications (biologics, injectables)
- Often require prior authorization and step therapy
- May need to use specialty pharmacies

Tip: Ask your pharmacist if there's a lower-tier alternative that would work for you.`,
    category: "insurance",
    tags: ["formulary", "tier", "copay", "coverage"],
    source: "Healthcare Navigator",
    createdAt: new Date().toISOString(),
  },
  {
    id: "drug-interactions",
    title: "Common Drug Interactions to Watch For",
    content: `Some medications can interact dangerously. Here are common ones:

Warfarin (blood thinner) + NSAIDs (Ibuprofen, Naproxen):
- Risk: Increased bleeding
- Solution: Use acetaminophen instead

SSRIs (antidepressants) + Tramadol:
- Risk: Serotonin syndrome
- Symptoms: Agitation, confusion, rapid heart rate
- Solution: Talk to your doctor before combining

Metformin + Alcohol:
- Risk: Lactic acidosis
- Solution: Limit alcohol consumption

ACE Inhibitors (Lisinopril) + Potassium supplements:
- Risk: High potassium levels
- Solution: Monitor potassium levels regularly

Always tell your doctor and pharmacist about ALL medications you take, including supplements and over-the-counter drugs.`,
    category: "medications",
    tags: ["interactions", "safety", "warnings"],
    source: "Healthcare Navigator",
    createdAt: new Date().toISOString(),
  },
  {
    id: "deductible-explained",
    title: "How Insurance Deductibles Work",
    content: `A deductible is the amount you must pay out of pocket before your insurance starts paying.

Example:
- Your deductible: $1,500
- You pay the first $1,500 of medical costs
- After $1,500 is met, insurance starts paying

Key points:
- Deductibles reset each year (usually January 1)
- Some preventive care is covered before deductible is met
- Copays and coinsurance still apply after deductible
- Out-of-pocket maximum includes deductible

Strategy:
- If you haven't met your deductible, paying cash might be cheaper
- Track your deductible progress throughout the year
- Plan major procedures strategically

Example scenario:
- Deductible: $1,500, you've paid $1,200
- You need a $500 medication
- Paying cash ($45) is cheaper than your copay ($50)`,
    category: "insurance",
    tags: ["deductible", "out-of-pocket", "insurance"],
    source: "Healthcare Navigator",
    createdAt: new Date().toISOString(),
  },
];

let knowledgeBase: KnowledgeArticle[] = [...DEFAULT_ARTICLES];

/**
 * Search knowledge base for relevant articles
 */
export function searchKnowledgeBase(query: string, limit: number = 3): KnowledgeArticle[] {
  const queryLower = query.toLowerCase();
  const scored = knowledgeBase.map((article) => {
    let score = 0;

    // Title match (highest priority)
    if (article.title.toLowerCase().includes(queryLower)) score += 10;

    // Tag match
    if (article.tags.some((tag) => tag.includes(queryLower))) score += 5;

    // Content match
    if (article.content.toLowerCase().includes(queryLower)) score += 1;

    return { article, score };
  });

  return scored
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.article);
}

/**
 * Get articles by category
 */
export function getArticlesByCategory(
  category: KnowledgeArticle["category"],
  limit: number = 5
): KnowledgeArticle[] {
  return knowledgeBase.filter((a) => a.category === category).slice(0, limit);
}

/**
 * Get article by ID
 */
export function getArticleById(id: string): KnowledgeArticle | undefined {
  return knowledgeBase.find((a) => a.id === id);
}

/**
 * Add a new article to the knowledge base
 */
export function addArticle(article: Omit<KnowledgeArticle, "createdAt">): KnowledgeArticle {
  const newArticle: KnowledgeArticle = {
    ...article,
    createdAt: new Date().toISOString(),
  };
  knowledgeBase.push(newArticle);
  return newArticle;
}

/**
 * Update an existing article
 */
export function updateArticle(id: string, updates: Partial<KnowledgeArticle>): KnowledgeArticle | null {
  const index = knowledgeBase.findIndex((a) => a.id === id);
  if (index === -1) return null;

  knowledgeBase[index] = {
    ...knowledgeBase[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  return knowledgeBase[index];
}

/**
 * Delete an article
 */
export function deleteArticle(id: string): boolean {
  const index = knowledgeBase.findIndex((a) => a.id === id);
  if (index === -1) return false;
  knowledgeBase.splice(index, 1);
  return true;
}

/**
 * Get all articles
 */
export function getAllArticles(): KnowledgeArticle[] {
  return [...knowledgeBase];
}

/**
 * Get suggested articles based on user query
 * Used by AI to provide context-aware information
 */
export function getSuggestedArticles(userMessage: string): string {
  const articles = searchKnowledgeBase(userMessage, 2);
  if (articles.length === 0) return "";

  let result = "\n\n**Relevant Information:**\n";
  articles.forEach((article) => {
    result += `\n**${article.title}**\n${article.content.substring(0, 300)}...\n`;
  });
  return result;
}
