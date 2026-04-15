# Healthcare Pricing API Setup Guide

## Overview

This guide walks you through setting up API access for both **Serif Health** (for pricing data) and **pVerify** (for eligibility verification). These two services will power the real healthcare pricing and insurance verification features in HealthCare Navigator.

---

## Part 1: Serif Health API Setup

### What You'll Get
- Real negotiated rates by provider (NPI/EIN)
- In-network status verification across all major carriers
- Market median reimbursement data
- Support for multiple billing scenarios
- Coverage across all 50 states

### How to Get Access

**Step 1: Visit Serif Health**
- Go to https://www.serifhealth.com/products/apis
- Click "Book a Demo" button

**Step 2: Fill Out Demo Request**
- Company name
- Use case (healthcare navigation app)
- Expected API volume
- Preferred contact method

**Step 3: Sales Conversation**
- Serif Health will contact you to discuss your needs
- They'll provide pricing based on your expected usage
- Enterprise pricing model (contact for details)

**Step 4: Get API Credentials**
Once approved, you'll receive:
- API Key / Bearer Token
- API Base URL
- API Documentation access
- Sample API calls

### API Endpoints You'll Use

**Neuron API - Rates**
```
GET /rates
Parameters:
  - procedure_code (CPT/HCPCS code)
  - provider_npi or provider_ein
  - payer_id
  - place_of_service
```

**Neuron API - Distributions & Fair Market Value**
```
GET /distributions
Parameters:
  - procedure_code
  - geography (state/zip)
  - payer_id
```

**Find Care API - Provider Search**
```
GET /providers/search
Parameters:
  - procedure_code
  - geography
  - network_id
  - in_network (true/false)
```

**Provider Directory API - Network Status**
```
GET /providers/{npi}/networks
Parameters:
  - payer_id
```

---

## Part 2: pVerify API Setup

### What You'll Get
- Real-time eligibility verification
- Coverage details (deductibles, out-of-pocket maximums)
- Insurance discovery
- Patient cost estimation
- Support for 270/271 EDI standards and REST API

### How to Get Access

**Step 1: Visit pVerify**
- Go to https://pverify.io/
- Click "Request a Demo" or "Connect with an API Specialist"

**Step 2: Contact Information**
- Phone: (800) 974-2995
- Email: info@pverify.com
- Address: 2522 Chambers Rd Ste 201, Tustin, CA 92780

**Step 3: API Specialist Consultation**
- They'll discuss your use case
- Provide pricing (starting at $99/month for basic plans)
- Discuss integration approach (REST API recommended for mobile apps)

**Step 4: Get API Credentials**
Once approved, you'll receive:
- API Key
- API Base URL
- Sandbox/Test environment access
- API Documentation
- REST API examples

### Pricing Plans

| Plan | Cost | Includes |
|------|------|----------|
| Basic Eligibility | $99/month | Real-time eligibility checks |
| With Estimator | $500+/month | Eligibility + patient cost estimation |
| Enterprise | Custom | All features + dedicated support |

### API Endpoints You'll Use

**Eligibility Verification**
```
POST /eligibility/verify
Body:
  - member_id
  - member_name
  - member_dob
  - payer_id
  - provider_npi
```

**Insurance Discovery**
```
POST /insurance/discover
Body:
  - member_name
  - member_dob
  - member_ssn (optional)
```

**Cost Estimation**
```
POST /estimator
Body:
  - member_id
  - procedure_code
  - provider_npi
  - place_of_service
```

---

## Part 3: Backend Integration Architecture

Once you have both API keys, I'll build:

### 1. Secure Credential Storage
```
Environment Variables:
- SERIF_HEALTH_API_KEY
- SERIF_HEALTH_API_URL
- PVERIFY_API_KEY
- PVERIFY_API_URL
```

### 2. Service Layer (TypeScript)
```
SerifHealthService
├── searchProviders()
├── getRates()
├── getMarketMedian()
└── checkNetworkStatus()

pVerifyService
├── verifyEligibility()
├── discoverInsurance()
├── estimateCost()
└── getCoverageDetails()
```

### 3. tRPC Endpoints
```
router.pricing
├── searchProcedures()
├── compareRates()
└── estimateCost()

router.eligibility
├── verifyInsurance()
├── getCoverageDetails()
└── discoverCarriers()
```

### 4. Data Caching
- Cache pricing data for 24 hours
- Cache eligibility for 1 hour
- Cache provider networks for 7 days

### 5. Frontend Integration
- Insurance carrier selection
- Real-time eligibility check
- Actual pricing display
- Coverage details breakdown

---

## Next Steps

1. **Contact both vendors** using the information above
2. **Provide me with API credentials** once you receive them
3. **I'll implement the backend integration** with secure credential management
4. **We'll test the integration** with real data
5. **Update the frontend** to display real pricing and coverage information

---

## Important Notes

- **Keep API keys secure**: Never commit them to version control
- **Use environment variables**: Store credentials in `.env` file (not in git)
- **Rate limiting**: Both APIs have rate limits; we'll implement caching to stay within limits
- **Testing**: Both services provide sandbox environments for testing
- **Support**: Both vendors provide excellent developer support during integration

---

## Questions?

Once you have API credentials, I can proceed with:
1. Building the backend service layer
2. Creating secure credential management
3. Implementing tRPC endpoints
4. Updating the frontend UI
5. Testing with real data

Let me know when you've contacted both vendors!
