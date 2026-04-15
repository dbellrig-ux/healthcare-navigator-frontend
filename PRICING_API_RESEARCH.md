# Healthcare Pricing API Integration Research

## Available Options

### 1. Serif Health (Recommended for comprehensive data)
- **APIs Available**:
  - **Neuron API**: Flagship product for rates, distributions, fair market value
  - **Find Care API**: Provider search by procedure, geography, network
  - **Provider Directory API**: Check network status across payers, EIN/NPI lookups
  - **Custom APIs**: Can build bespoke solutions
  - **MCP Servers**: LLM integration for AI analysis

- **Data Coverage**: 
  - Price transparency data across all states
  - In-network status verification
  - Market median reimbursement
  - Specific negotiated rates by provider (EIN/NPI)
  - Multiple billing scenarios support

- **Integration**: Enterprise-focused, requires demo/sales contact
- **Cost**: Enterprise pricing (contact for details)

### 2. pVerify (Best for real-time eligibility)
- **APIs Available**:
  - Real-time eligibility verification
  - Insurance discovery
  - Patient cost estimation
  - Claim status tracking
  - MBI lookup

- **Data Coverage**: Multiple carriers, real-time verification
- **Cost**: Starting at $99/month, patient estimator free with plans >$500/month
- **Website**: https://pverify.io/

### 3. Eligible (Insurance billing APIs)
- **APIs Available**:
  - Insurance eligibility verification
  - Billing integration
  - Claims processing

- **Website**: https://eligible.com/

### 4. OpenMedPrices
- **APIs Available**: Comprehensive pricing data API
- **Website**: https://openmedprices.com/

### 5. Payerset
- **Focus**: Payer-provider negotiated rates + claims
- **Data Updates**: Quarterly
- **Website**: https://www.payerset.com/

## Recommendation

**For this project, I recommend a two-API approach:**

1. **Serif Health (Neuron + Find Care APIs)** for:
   - Real negotiated rates by provider
   - In-network status verification
   - Market reimbursement data
   - Cost estimation
   - Provider search and navigation

2. **pVerify** for:
   - Real-time eligibility verification
   - Coverage details (deductibles, out-of-pocket max)
   - Insurance discovery
   - Patient cost estimation

## Implementation Strategy

### Backend Architecture
```
Healthcare Navigator
├── API Layer (tRPC)
│   ├── /pricing/search - Search procedures by code
│   ├── /pricing/rates - Get specific provider rates
│   ├── /eligibility/verify - Check real-time eligibility
│   ├── /eligibility/coverage - Get coverage details
│   └── /providers/search - Find providers by specialty
├── Service Layer
│   ├── SerifHealthService - Handles Neuron/FindCare API calls
│   ├── pVerifyService - Handles eligibility verification
│   └── CacheService - Cache pricing/eligibility data
└── Database
    ├── Provider cache
    ├── Pricing cache
    └── User insurance info
```

### Data Flow
1. User enters procedure code + location + insurance info
2. Backend queries Serif Health for:
   - In-network providers
   - Negotiated rates
   - Market median prices
3. Backend queries pVerify for:
   - Real-time eligibility
   - Coverage details
   - Out-of-pocket costs
4. Results combined and returned to frontend
5. Cache results for performance

## Next Steps
1. Contact Serif Health for API access and documentation
2. Sign up for pVerify API
3. Get API credentials and implement backend services
4. Build tRPC endpoints
5. Update frontend to use real data
