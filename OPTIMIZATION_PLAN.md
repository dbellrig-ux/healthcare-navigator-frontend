# Healthcare Navigator - Optimization Plan

## Goal
Consolidate 5 redundant pricing services into a unified "Best Price Finder" architecture aligned with actual user flows and data sources.

## Current Redundancies to Eliminate
1. **CMS Marketplace API** (resource hog, state-by-state complexity) → Replace with simple admin-managed copay lookup table
2. **CMS Drug Coverage Service** → Merge into unified pricing service
3. **CMS Provider Network Service** → Merge into unified pricing service
4. **Procedure-Provider Search Service** → Merge into unified pricing service
5. **FDA Drug Search** → Keep (good for uninsured users), but consolidate with pricing logic

## New Unified Architecture

### 1. Best Price Finder Service
Single service that queries in priority order:
- **Is it telehealth-eligible?** → Check telehealth partners (Teladoc, Amwell, etc.)
- **Is it imaging?** → Check Green Imaging rates
- **Is it surgery?** → Check Oklahoma Surgical Center rates
- **Is it primary care?** → Check DPC directory
- **Fallback** → Show cash prices (GoodRx for meds, public benchmarks for procedures)

### 2. User Flows to Implement

#### Insured User Flow
1. **Onboarding**: Enter insurance carrier + Member ID
2. **Deductible Tracker**: Auto-populate from simple lookup table (manually maintained)
3. **Add Medications**: Pill scanner or manual entry
4. **Medication Pricing**: Show copay + cash alternatives (GoodRx, Trump Rx)
5. **Procedure Search**: Show copay + in-network + cash alternatives
6. **Telehealth**: Show insurance copay + partner options
7. **Refill Reminders**: 2 days before refill, check for cheaper options

#### Uninsured User Flow
1. **Onboarding**: Skip insurance, show tutorial
2. **Medication Search**: Show GoodRx + Trump Rx prices only
3. **Procedure Search**: Show cash prices only (Green Imaging, Oklahoma Surgical, DPC)
4. **Telehealth**: Show partner pricing only

### 3. Data Sources to Integrate
- [ ] Green Imaging (real negotiated rates for imaging)
- [ ] Oklahoma Surgical Center (real negotiated rates for surgery)
- [ ] DPC Directory (primary care pricing)
- [ ] Telehealth Partners (Teladoc, Amwell, MDLive, etc.) - **WAITING FOR USER INPUT**
- [ ] GoodRx API (cash drug prices)
- [ ] Trump Rx (43 medications)
- [ ] FDA API (drug search + interactions for uninsured)
- [ ] Simple copay lookup table (manually maintained, replaces CMS API)

### 4. Admin Panel Features
- Upload/manage Green Imaging rates
- Upload/manage Oklahoma Surgical Center rates
- Add/edit telehealth partner pricing
- Manage insurance carrier copay lookup table
- View usage statistics

### 5. Database Schema Changes
- Remove: CMS-related tables
- Add: `pricing_sources` table (Green Imaging, Oklahoma Surgical, DPC, Telehealth)
- Add: `insurance_copay_lookup` table (carrier + service type → copay)
- Add: `telehealth_partners` table (partner name + pricing)

### 6. Services to Consolidate/Remove
**Remove:**
- `cms-drug-coverage.ts`
- `cms-provider-network.ts`
- `procedure-provider-search.ts`
- `cms-opioid-treatment.ts` (keep but simplify)

**Keep & Enhance:**
- `best-price-finder.ts` (new unified service)
- `fda-drug-service.ts` (for uninsured users)
- `trump-rx-pricing.ts` (keep as-is)

**Create:**
- `admin-pricing-service.ts` (manage all pricing data)
- `telehealth-partners-service.ts` (new)
- `insurance-copay-lookup.ts` (new)

### 7. UI Changes
- Simplify Price Transparency screen (remove CMS provider network complexity)
- Simplify RX Pricing screen (consolidate all pricing sources)
- Create simple insurance onboarding (no CMS API calls)
- Create deductible tracker (simple lookup table, no real-time CMS calls)
- Add admin panel for managing pricing data

## Expected Credit Savings
- **40% reduction** in API calls (eliminate CMS Marketplace API)
- **30% reduction** in service complexity (consolidate 5 services → 2)
- **20% reduction** in testing (fewer services to test)
- **Total: ~50% credit reduction** for future development

## Timeline
1. Phase 1: Consolidate pricing services (1-2 hours)
2. Phase 2: Remove CMS API, create admin panel (1-2 hours)
3. Phase 3: Refactor user flows (1-2 hours)
4. Phase 4: Test & optimize (1 hour)
5. Phase 5: Integrate telehealth partners (1 hour, pending user input)

**Total: ~5-6 hours of work**
