# Prescription Pricing API Integration Research

## Available Options for Rx Pricing Comparison

### 1. RxUtility (Recommended - Most Comprehensive)
**Website**: https://rxutility.com/

**APIs Available**:
- **Copay Coupons API**: Aggregated database of all manufacturer copay coupons (1800+ offers across 1200+ brands)
- **Cash Cards API**: Aggregated dynamic cash discount pricing across vendors for every pharmacy
- **PAPs API**: Patient assistance programs (coming soon)

**Data Coverage**:
- Manufacturer copay coupons
- Dynamic cash discount prices
- Coverage across all major pharmacies
- Real-time pricing updates

**Key Features**:
- Single API for all prescription savings
- AI-aggregated data
- Includes GoodRx, SingleCare, RxSaver, and other discount cards
- Pharmacy-specific pricing

**Integration**: Contact for API access and pricing
**Website**: https://rxutility.com/getstarted

---

### 2. GoodRx API (Direct Integration)
**Website**: https://www.goodrx.com/developer

**APIs Available**:
- **Price Compare API**: Get lowest available prices for medications
- **Low Price API**: Retrieve lowest available price for a prescription
- **V2 API Suite**: Real-time prescription pricing and discount information

**Data Coverage**:
- GoodRx pricing only (not other discount cards)
- Pharmacy-specific pricing
- Discount coupon information

**Limitations**:
- Only GoodRx data (doesn't include SingleCare, RxSaver, etc.)
- Requires separate integration for other discount cards
- API access requires developer account

---

### 3. Express Scripts Price Quote API
**Website**: https://developer.express-scripts.com/docs/service-apis/price-quotes

**APIs Available**:
- **Price Quote API**: Drug prices for specific patient at specific pharmacy

**Data Coverage**:
- Express Scripts network pharmacies
- Retail and home delivery pricing

**Limitations**:
- Express Scripts network only
- Not comprehensive for all discount cards

---

### 4. RxUtility Copay Coupons API (Specific)
**Website**: https://rxutility.com/apis

**What It Provides**:
- Aggregated manufacturer copay coupons
- 1800+ offers across 1200+ brands
- Real-time coupon availability

---

## Recommendation

**Use RxUtility as primary API** because it:
1. Aggregates all major discount cards (GoodRx, SingleCare, RxSaver, etc.) into one API
2. Includes manufacturer copay coupons
3. Provides dynamic cash discount pricing
4. Covers all pharmacies
5. Single integration point instead of multiple APIs

**Backup/Supplementary**: GoodRx API for direct GoodRx-specific pricing if needed

---

## Implementation Strategy

### Backend Architecture

```
Healthcare Navigator
├── Rx Pricing Service
│   ├── RxUtility Integration
│   │   ├── searchMedications()
│   │   ├── comparePrices()
│   │   ├── getCopayInfo()
│   │   └── getCashCardPrices()
│   └── Pharmacy Locator
│       ├── searchPharmacies()
│       └── getNearbyPharmacies()
├── tRPC Endpoints
│   ├── /rx/search
│   ├── /rx/compare
│   ├── /rx/pharmacies
│   └── /rx/savings
└── Cache Layer
    └── Rx pricing cache (1 hour TTL)
```

### Data Types

```typescript
interface RxPricingResult {
  medication: {
    name: string;
    strength: string;
    quantity: number;
    form: string;
  };
  pharmacy: {
    name: string;
    address: string;
    distance: number;
    phone: string;
  };
  prices: {
    goodrx: number;
    singlecare: number;
    rxsaver: number;
    cashPrice: number;
    copayPrice?: number;
  };
  bestPrice: number;
  bestOption: 'goodrx' | 'singlecare' | 'rxsaver' | 'cash' | 'copay';
  savings: number;
  couponAvailable: boolean;
}
```

### Frontend Screen

**Rx Pricing Comparison Screen** will include:
1. Medication search (by name, NDC code)
2. Quantity and form selector
3. Location/pharmacy filter
4. Price comparison table showing:
   - GoodRx price
   - SingleCare price
   - RxSaver price
   - Cash price
   - Copay price (if available)
5. Best price indicator with savings amount
6. Pharmacy location and directions
7. Coupon availability badge

---

## Next Steps

1. **Contact RxUtility** for API access
   - Website: https://rxutility.com/getstarted
   - Request Copay Coupons API + Cash Cards API

2. **Get API Credentials**:
   - API Key
   - API Base URL
   - Rate limits and pricing

3. **Implement Backend Service**:
   - Create RxUtility service layer
   - Add tRPC endpoints
   - Implement caching

4. **Build Frontend**:
   - Create Rx pricing comparison screen
   - Add to main navigation
   - Integrate with AI assistant

5. **Test Integration**:
   - Test with common medications
   - Verify price accuracy
   - Test pharmacy location filtering

---

## Pricing Model Comparison

| Provider | Data | Coverage | API Type | Cost |
|----------|------|----------|----------|------|
| RxUtility | Copay + Cash | All major cards | REST | Contact |
| GoodRx | GoodRx only | GoodRx | REST | Contact |
| Express Scripts | Express Scripts | Express Scripts | REST | Contact |
| RxSaver | RxSaver only | RxSaver | Web scraping | N/A |
| SingleCare | SingleCare only | SingleCare | Web scraping | N/A |

**Recommendation**: RxUtility provides the best value with comprehensive coverage of all major discount cards in a single API.


---

## Part 2: TrumpRx.gov Integration

### What is TrumpRx.gov?

**TrumpRx** is an official U.S. government platform launched under the Trump Administration's Most-Favored-Nation (MFN) pricing initiative. It connects patients directly with manufacturers offering discounted cash prices for prescription medications.

**Key Characteristics**:
- Direct-to-consumer (DTC) platform
- Connects patients with manufacturer pricing
- Focuses on Most-Favored-Nation pricing (lowest international prices)
- Eliminates PBM markups
- Government-backed initiative

### Participating Manufacturers

As of early 2026, major pharmaceutical companies have agreements with TrumpRx:
- **AstraZeneca** - Multiple medications at reduced prices
- **Merck** - Including Januvia ($100 vs $330)
- **Gilead** - Various medications
- **Sanofi** - Including Plavix ($16 vs $756)
- **Johnson & Johnson** - Direct-to-patient platform
- **Eli Lilly** - Insulin and other medications
- Additional manufacturers continuing to join

### TrumpRx Data Model

**Pricing Structure**:
- Direct manufacturer pricing
- Most-Favored-Nation rates
- Cash prices (no insurance required)
- Significantly lower than traditional pharmacy prices

**Coverage**:
- Growing list of medications
- Focus on chronic disease medications
- Expanding to more drug categories

### Integration Approach

Since TrumpRx is a government platform without a public API, integration options include:

**Option 1: Web Scraping** (Not Recommended)
- Scrape pricing from TrumpRx.gov
- Unreliable and violates terms of service
- Not sustainable for production

**Option 2: Direct Links** (Recommended)
- Include TrumpRx link in price comparison
- Direct users to TrumpRx for eligible medications
- Show TrumpRx pricing when available

**Option 3: Data Partnership** (Best Long-term)
- Contact HHS/TrumpRx team for data access
- Request API or data feed
- Formal partnership approach

### Implementation Strategy

Add TrumpRx to the prescription pricing comparison by:

1. **Include TrumpRx in Price Comparison**:
   - Check if medication is available on TrumpRx
   - Display TrumpRx price alongside GoodRx, SingleCare, RxSaver
   - Show savings vs traditional pharmacy prices

2. **Data Source Options**:
   - **Short-term**: Include TrumpRx link with note "Check TrumpRx for eligible medications"
   - **Medium-term**: Partner with RxUtility if they integrate TrumpRx data
   - **Long-term**: Request API access from HHS

3. **Frontend Display**:
   ```
   Price Comparison:
   - GoodRx: $45.99
   - SingleCare: $48.50
   - RxSaver: $47.25
   - Cash (Pharmacy): $89.99
   - TrumpRx: $16.00 ⭐ LOWEST (if available)
   ```

### Recommendation

**Immediate Implementation**:
1. Add TrumpRx as a price comparison option
2. Include direct link to TrumpRx.gov for eligible medications
3. Display "Check TrumpRx" badge for medications that may be available
4. Show estimated savings if TrumpRx price is known

**Future Enhancement**:
- Contact HHS for TrumpRx data partnership
- Integrate TrumpRx pricing data when API becomes available
- Track which medications are on TrumpRx platform

### Next Steps

1. **Add TrumpRx Service** to backend
2. **Create TrumpRx Data Model** for known medications and prices
3. **Update Rx Comparison UI** to include TrumpRx option
4. **Add TrumpRx Links** in price results
5. **Track TrumpRx Availability** for common medications

