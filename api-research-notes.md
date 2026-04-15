# GoodRx and TrumpRx API Research

## GoodRx API

**Status:** Requires API key application and approval

**Key Findings:**
- GoodRx has a V2 API suite for accessing real-time prescription pricing
- API requires authentication with API key
- Request parameters must be signed
- Returns JSON responses
- Includes Coupon API for drug database queries
- Application process: Fill out form at goodrx.com/developer/apply
- Response time: 72 business hours
- API is for real-time user-driven requests (not for caching data)

**Endpoints (from search results):**
- Coupon API - query drug database and retrieve coupon adjudication info
- Pricing API - real-time prescription pricing
- Discount information API

**Access:** Blocked by CAPTCHA when trying to view documentation directly

## TrumpRx

**Status:** Government website, no public API found

**Key Findings:**
- Launched February 5, 2026 by Trump administration
- Website: trumprx.gov
- Displays discounted drug pricing offers using Most-Favored-Nation pricing
- Does NOT sell or dispense drugs directly
- Patients access drugs through instructions on the website (coupon codes for pharmacies or manufacturer sites)
- Focuses on brand-name drugs with cash payment discounts
- No API documentation found - appears to be a consumer-facing website only

**Pricing Model:**
- Shows comparison between original price and TrumpRx Most-Favored-Nation price
- Example: Wegovy Pill $149/mo vs $1,349 original (93% off)
- Provides coupon codes to use at participating pharmacies

## Alternative Approaches

Since both GoodRx and TrumpRx require special access/approval:

1. **GoodRx:** Apply for API key (72 hour wait)
2. **TrumpRx:** No API available - would need to scrape website or wait for API release
3. **Alternative APIs:**
   - FDB MedKnowledge Drug Database
   - Medi-Span Price Rx
   - DatabaseRX (ConnectureDRX)

## Recommendation

For immediate implementation:
1. Create placeholder integration that shows both GoodRx and TrumpRx pricing options
2. Apply for GoodRx API key
3. Monitor TrumpRx for API release
4. In the meantime, use mock data that reflects realistic pricing from both sources
5. Add disclaimer that pricing is estimated and users should verify at pharmacy
