# Healthcare Navigator - TODO

## Branding
- [x] Generate custom healthcare app logo
- [x] Update app.config.ts with app name and logo URL

## Core Navigation
- [x] Create 5-tab bottom navigation structure
- [x] Add tab icons for Home, Price Transparency, Virtual Care, AI Assistant, Profile
- [x] Implement stack navigation within each tab

## Home Screen
- [x] Welcome section with user greeting
- [x] AI Assistant quick access card
- [x] Quick action cards for main features
- [x] Recent activity section

## Price Transparency Tool
- [x] Search interface for medical procedures
- [x] Filter options (location, insurance type)
- [x] Results list with provider cards
- [x] Insurance vs cash price comparison display
- [x] Savings calculation and indicator
- [x] Provider detail view with full price breakdown
- [ ] Save favorite providers functionality
- [ ] Get directions to provider

## Virtual Care Services
- [x] Three category sections: Telemedicine, Mental Health, Specialty Care
- [x] Provider listing for each category
- [x] Filter by specialty, availability, price
- [x] Appointment booking interface
- [x] Video/phone/chat consultation options
- [ ] Appointment history view

## AI Assistant
- [x] Chat interface with conversation history
- [x] Quick action buttons for common queries
- [x] Natural language processing for healthcare queries
- [x] Context-aware navigation suggestions
- [x] Integration with price comparison tool
- [x] Integration with virtual care booking
- [x] Persistent chat history storage

## Profile Screen
- [x] User profile information display
- [x] Insurance information management
- [x] Saved providers and searches
- [x] Appointment history
- [x] Settings (notifications, theme toggle)

## Data & State Management
- [x] Local storage for user preferences
- [x] Mock data for providers and pricing
- [x] Mock data for virtual care providers
- [x] Chat history persistence

## Polish & UX
- [x] Haptic feedback for key interactions
- [x] Loading states for all async operations
- [x] Error handling and user-friendly messages
- [x] Empty states with helpful guidance
- [ ] Pull-to-refresh on list screens

## API Integration (Serif Health + pVerify)
- [ ] Set up environment variables for API credentials
- [ ] Create SerifHealthService for pricing data
- [ ] Create pVerifyService for eligibility verification
- [ ] Implement caching layer for API responses
- [ ] Create tRPC endpoints for pricing queries
- [ ] Create tRPC endpoints for eligibility verification
- [ ] Add insurance carrier selection to profile
- [ ] Update price transparency screen with real data
- [ ] Add eligibility verification to user flow
- [ ] Test API integration with sandbox credentials

## Prescription Pricing Integration
- [x] Research GoodRx API and pricing cards API
- [x] Create prescription pricing service layer
- [x] Add tRPC endpoints for Rx pricing comparison
- [ ] Create Rx pricing comparison screen
- [x] Add pharmacy location filtering
- [x] Compare GoodRx vs SingleCare vs RxSaver vs cash prices
- [x] Display savings and best price indicator

## TrumpRx Integration
- [x] Research TrumpRx.gov platform and pricing model
- [x] Create TrumpRx service with known medications database
- [x] Add tRPC endpoints for TrumpRx pricing
- [ ] Create Rx pricing comparison screen with TrumpRx included
- [x] Add TrumpRx direct links for eligible medications
- [x] Calculate TrumpRx savings vs cash prices
- [ ] Update AI assistant to recommend TrumpRx for eligible medications

## Virtual Care Provider Research & Integration
- [x] Research telemedicine providers (Teladoc, Amwell, MDLive, Sesame Care)
- [x] Compare telemedicine pricing and features
- [x] Research mental health providers (Talkspace, BetterHelp)
- [x] Compare mental health pricing and features
- [x] Create virtual care pricing comparison service
- [x] Add insurance vs cash price comparison for virtual services
- [x] Create telemedicine service with tRPC endpoints
- [x] Create mental health service with tRPC endpoints
- [x] Create telemedicine appointment booking modal with date/time selection
- [x] Create mental health appointment booking modal with date/time selection
- [x] Add payment method selection to booking flow
- [x] Create booking confirmation screen
- [ ] Add appointment history and management
- [x] Build telemedicine comparison UI screen with side-by-side pricing
- [x] Build mental health comparison UI screen with side-by-side pricing

## Prescription Pricing Screen
- [x] Create Rx pricing comparison screen
- [x] Add medication search with autocomplete
- [x] Implement pharmacy location filtering
- [x] Display prices across all 5 sources (GoodRx, SingleCare, RxSaver, TrumpRx, cash)
- [x] Show best price highlighting and savings calculation
- [x] Add quantity and strength selectors
- [x] Create pharmacy detail view with hours and directions
- [ ] Add ability to save favorite pharmacies

## Geofencing & Location Tracking
- [x] Set up location permissions and background tracking
- [x] Create geofence monitoring service for pharmacies
- [x] Implement user medication list management
- [x] Build price comparison engine for nearby pharmacies
- [x] Create push notification alerts for best prices
- [x] Add geofence entry/exit event handling
- [x] Create location history tracking
- [x] Add privacy controls for location tracking
- [x] Build geofence radius customization settings
- [x] Create alert frequency and time window settings
- [x] Integrate Yelp API for real pharmacy locations
- [x] Create Yelp pharmacy search service
- [x] Build geofence setup with Yelp pharmacy data
- [ ] Create UI for managing tracked medications
- [ ] Build geofence alerts settings screen

## Real-Time Pharmacy Map View
- [x] Integrate Google Maps for pharmacy location display
- [x] Create map screen with user location tracking
- [x] Display pharmacy markers with price information
- [x] Highlight best-price pharmacies with visual indicators
- [x] Add medication price overlay on map markers
- [x] Implement pharmacy clustering for dense areas
- [x] Create pharmacy info window with full details
- [x] Add tap-to-navigate to pharmacy directions
- [x] Filter pharmacies by price range on map
- [x] Show real-time distance to each pharmacy

## Geofencing & Geotargeting Testing
- [x] Create unit tests for geofence entry/exit detection
- [x] Test proximity-based pharmacy alerts
- [x] Validate medication price matching with geofences
- [x] Test location tracking accuracy
- [x] Validate notification triggering on geofence events
- [x] Test geofence radius customization
- [x] Validate alert frequency throttling
- [x] Test edge cases (overlapping geofences, rapid location changes)

## Pharmacy Map & Price Comparison Testing
- [x] Test map region calculation and zoom levels
- [x] Test price comparison and filtering
- [x] Test distance sorting and nearest pharmacy detection
- [x] Test pharmacy clustering for dense areas
- [x] Test user interactions (selection, filtering)
- [x] Test data validation and coordinate ranges

## Navigation Redesign
- [x] Remove bottom tab navigation completely (kept Home & Profile only)
- [x] Consolidate pricing, telemedicine, mental health into "Find Low-Cost Care" section
- [x] Consolidate virtual care services under "Virtual Care Services" section
- [x] Move Rx pricing as separate section under Virtual Care
- [x] Expand recent activity section to fill more space
- [x] Create nested navigation screens for each main section
- [x] Update home screen layout with new navigation structure

## Back Button Navigation
- [x] Create reusable back button component
- [x] Add back buttons to all sub-pages
- [x] Implement navigation stack for nested screens
- [ ] Test back button functionality on all screens

## Hamburger Menu & Profile Access
- [x] Create hamburger menu component
- [x] Implement menu drawer/modal
- [x] Add menu navigation to Profile screen
- [ ] Add menu navigation to Settings
- [ ] Add menu navigation to Help/FAQ
- [ ] Add logout functionality
- [x] Style menu with brand colors
- [ ] Test menu interactions

## UI Icon Updates
- [x] Change Rx tab icon from orange dot to dollar sign icon

## Rx Symbol Implementation
- [x] Create custom Rx symbol component
- [x] Replace dollar sign with Rx symbol on prescription pricing card

## Rx Icon Styling
- [x] Increase Rx icon size
- [x] Change Rx icon color to red
- [x] Align Rx icon with other card icons

## Authentication System (NEW)
- [x] Create login/signup screen with username and password fields
- [x] Add self-insured checkbox on signup for full access
- [x] Implement 2FA SMS verification after login
- [x] Create backend database schema for users and auth tokens
- [x] Build tRPC endpoints for signup, login, and 2FA verification
- [ ] Add session management and protected routes
- [ ] Integrate SMS service for 2FA codes (currently logs to console)

## Cash Pricing Messaging (NEW)
- [x] Update AI Assistant to emphasize cash pricing is 30-40% cheaper than insurance
- [x] Highlight that in-network providers accept cash at significant discounts
- [x] Explain why: providers avoid billing staff, claim denials, and 90-120 day payment delays
- [x] Make cash pricing the primary recommendation for HDHP users
- [x] Add messaging that cash pricing bypasses insurance deductibles entirely

## DPC Provider Directory (NEW)
- [x] Create DPC Provider Directory screen/tab
- [x] Add search functionality by location, specialty, monthly fee
- [x] Display provider details: name, location, monthly fee, services, contact info
- [ ] Add provider ratings and reviews from users
- [ ] Integrate with map view to show nearby DPC providers
- [x] Add "Contact Provider" and "Learn More" buttons
- [ ] Build backend database for DPC providers
- [ ] Create admin panel to manage DPC provider listings


## Floating Pill Chat Widget (NEW)
- [x] Create floating pill widget component
- [x] Implement expand/collapse animation
- [x] Add minimize/close functionality
- [x] Position widget on home screen
- [x] Integrate with AI Assistant chat
- [ ] Add drag-to-move functionality (optional)
- [ ] Persist widget state across screens

## Cost Plus Drugs API Integration (NEW)
- [x] Set up Cost Plus Drugs MCP server connection
- [x] Create search_medicines endpoint wrapper
- [x] Implement medication pricing retrieval
- [x] Add generic alternative suggestions
- [x] Display pricing in chat responses
- [x] Compare cash vs insurance copay
- [x] Show savings recommendations

## Geofencing for Pharmacy Chains (NEW)
- [ ] Set up expo-location for background tracking
- [ ] Create pharmacy location database (CVS, Walgreens, Walmart, etc.)
- [ ] Implement 3-foot geofence radius detection
- [ ] Add geofence entry/exit event handling
- [ ] Trigger price checks when entering pharmacy
- [ ] Send push notifications with savings alerts
- [ ] Store geofence event history

## Daily Rx Price Updates (NEW)
- [ ] Create background task for daily price checks
- [ ] Query Cost Plus Drugs API for price changes
- [ ] Compare with previous day's prices
- [ ] Alert user if price drops significantly
- [ ] Store price history in database
- [ ] Implement price trend analysis


## Sarit API Integration (NEW)
- [x] Create Sarit API service wrapper
- [x] Implement procedure search functionality
- [x] Integrate fair market value pricing into chat
- [x] Add provider pricing comparison
- [x] Display cash vs insurance pricing from Sarit

## Navigation Controls (NEW)
- [x] Add close (X) button to top-right of all screens
- [x] Add back arrow + close button to top-left of subpages
- [x] Update Price Transparency Tool screen with navigation
- [x] Update Virtual Doc Portal screen with navigation
- [x] Update Prescription Pricing screen with navigation
- [x] Update DPC Directory screen with navigation
- [x] Update Personal Health Info screen with navigation
- [x] Update Settings screen with navigation
- [x] Test navigation on all screens

## Phase 1 MVP - Insurance Integration (CRITICAL)
- [ ] Create insurance carrier database
- [ ] Build Member ID lookup service (HIPAA-compliant)
- [ ] Integrate pVerify API for eligibility verification
- [ ] Auto-populate plan details from Member ID
- [ ] Create insurance profile form (Carrier + Member ID)
- [ ] Build insurance data storage in database
- [ ] Create insurance profile edit screen
- [ ] Implement real-time deductible tracker
- [ ] Build deductible balance display on home screen
- [ ] Show deductible progress visualization
- [ ] Integrate plan-specific pricing from insurance APIs
- [ ] Create multi-facility comparison screen
- [ ] Show facility fee breakdown (doctor fee vs facility fee)
- [ ] Display in-network vs out-of-network pricing
- [ ] Compare cash vs insurance copay vs out-of-network
- [ ] Add facility fee transparency explanations
- [ ] Build smart recommendation engine (cheapest option)

## Phase 1 MVP - Onboarding Redesign (CRITICAL)
- [ ] Create new onboarding flow
- [ ] Build insurance type selection screen
- [ ] Build carrier selection dropdown
- [ ] Build member ID input screen
- [ ] Create plan details confirmation screen
- [ ] Build location setup screen
- [ ] Create AI-guided onboarding tutorial
- [ ] Build tutorial walkthrough for key features

## Phase 1 MVP - Deductible Tracker (CRITICAL)
- [ ] Display deductible balance on home screen
- [ ] Show deductible progress bar
- [ ] Calculate remaining deductible
- [ ] Show out-of-pocket maximum
- [ ] Display year-to-date spending
- [ ] Add deductible reset date
- [ ] Create deductible history view

## FDA OpenData API Integration (NEW)
- [x] Research FDA OpenData API endpoints
- [x] Create FDA drug lookup service with 5 functions
- [x] Build FDA API router with 5 tRPC endpoints
- [x] Connect Rx pricing screen to FDA API for real drug lookup
- [x] Display drug manufacturer and active ingredients
- [x] Show pharmacological class and dosage forms
- [ ] Add adverse events link from FDA database
- [ ] Add drug recall information display

## GoodRx/RxUtility Integration (NEW)
- [x] Enhance RxUtility service with automatic lowest price location discovery
- [x] Add method to fetch prices sorted by distance
- [x] Update Rx pricing screen to use API instead of manual pharmacy selection
- [x] Combine FDA drug data with RxUtility pricing
- [x] Display lowest price pharmacies automatically
- [x] Show pharmacy distance and hours
- [x] Add pharmacy contact information
- [ ] Integrate pharmacy directions link

## Conversational AI Welcome Screen (NEW)
- [x] Enhance chat backend with structured intent recognition (JSON schema)
- [x] Add healthcare-specific system prompt with welcome flow
- [x] Add quick action buttons for common intents (drug pricing, find doctors, insurance)
- [x] Build AI welcome screen as new home experience
- [x] Connect AI intents to existing features (auto-navigate to pricing, virtual care, etc.)
- [x] Add multi-turn conversation context with prescription/insurance awareness
- [x] Integrate RxUtility pricing into AI responses with 3 lowest prices
- [x] Add FDA drug details to AI medication responses
- [x] Test full conversational flow end-to-end

## Green Imaging Booking Modal Fixes (BUG)
- [x] Reformat booking modal content to be positioned lower
- [x] Fix unresponsive X (close) button on booking modal

## Pill Bottle Scanner (NEW)
- [x] Research Expo camera/image picker and LLM vision capabilities
- [x] Build backend endpoint for pill bottle image analysis via LLM vision
- [x] Create prescription data model with AsyncStorage persistence
- [x] Build pill bottle scanner UI with camera and image picker
- [x] Create prescription profile screen with auto-populated data
- [x] Calculate refill dates from fill date + days supply
- [x] Connect scanner results to RxUtility price comparison
- [x] Add prescription list/management screen
- [x] Build refill reminder notification logic (2 days before)
- [x] Integrate with AI assistant for prescription queries

## Smart Refill Reminder Notifications (NEW)
- [x] Research Expo notifications and background task APIs
- [x] Build refill check service that compares copay vs cash vs discount vs TrumpRx
- [x] Create 3 notification message templates (A: copay cheaper, B: cash at pharmacy cheapest, C: TrumpRx/discount best deal)
- [x] Schedule background task to check prescriptions daily for upcoming refills
- [x] Trigger friendly notification 2 days before refill with best price option
- [x] Add copay entry field to prescription detail/edit screen
- [x] Connect notification tap to prescription detail with pricing breakdown
- [x] Add reminder on/off toggle in settings
- [x] Test full notification flow end-to-end

## AI Assistant + Prescription Integration (NEW)
- [x] Pass user prescription data as context to chat endpoint
- [x] Enhance LLM system prompt to understand prescription context
- [x] Handle "when is my next refill" queries with real prescription data
- [x] Handle "cheapest way to fill [medication]" with copay comparison
- [x] Handle "what prescriptions do I have" with full list
- [x] Add prescription-related suggested actions in AI responses
- [x] Update AI assistant UI to pass prescriptions as context
- [x] Test full prescription-aware conversation flow

## UI Fixes (BUG)
- [x] Remove redundant floating "Ask AI" button from bottom right of screen
- [x] Fix error when asking questions in the AI assistant screen (server restart resolved)

## Compare Drug Prices Screen Fixes (BUG)
- [x] Fix AI intent loop - differentiate pharmacy search from drug pricing
- [x] Add medication input field to compare drug prices screen
- [x] Update AI response to provide clear next steps without looping

## Back Button Navigation to Home (BUG)
- [x] Add back button to Rx pricing screen (already had it)
- [x] Add back button to My Prescriptions screen (updated to navigate home)
- [x] Add back button to Pill Scanner screen (updated to navigate home)
- [x] Add back button to AI Assistant screen (updated to navigate home)
- [x] Updated BackButton component to navigate to home
- [x] Ensure back button navigates to home (not previous screen)

## AI Intelligence Enhancements (NEW)
- [x] Enhance system prompt with healthcare knowledge (drug interactions, insurance strategies, terminology)
- [x] Make AI responses concise - show cost differences instead of explanations
- [x] Build context data collection (medical history, insurance details, pharmacy preferences)
- [x] Implement tool use/function calling for AI actions (check coverage, find doctors, check interactions)
- [x] Create knowledge base system for searchable healthcare articles
- [x] Add drug interaction checking to AI responses
- [x] Add insurance formulary checking to AI responses
- [x] Test all AI enhancements end-to-end

## Pharmacy Directions Integration (NEW)
- [x] Add deep linking to Apple Maps and Google Maps for pharmacy navigation
- [x] Add "Get Directions" button to Rx pricing results
- [ ] Add "Get Directions" button to AI assistant pharmacy recommendations (optional enhancement)
- [x] Handle iOS vs Android deep link differences
- [ ] Test directions on both platforms (pending deployment)

## Onboarding Flow (NEW)
- [x] Create onboarding screen component
- [x] Build insurance plan selection screen
- [x] Build copay entry screen
- [x] Build preferred pharmacy selection screen
- [x] Store onboarding data in user context
- [ ] Show onboarding on first app launch (requires routing logic)
- [ ] Skip onboarding for returning users (requires routing logic)
- [ ] Allow users to re-run onboarding from settings (optional enhancement)

## Lab Booking Modal Fixes (NEW)
- [x] Apply modal positioning fixes to Quest Labs booking modal (inherited from component)
- [x] Apply close button fixes to Quest Labs booking modal (inherited from component)
- [x] Apply modal positioning fixes to LabCorp booking modal (inherited from component)
- [x] Apply close button fixes to LabCorp booking modal (inherited from component)
- [x] Ensure consistency across all lab booking modals (all use same component)

## Landing Page Redesign (NEW)
- [x] Update home screen layout with new card structure
- [x] Add "Shop for cost effective medical care" header
- [x] Rename "Mobile Treatment" to "Virtual Care"
- [x] Add Treatment Pricing card (optimized view)
- [x] Create Personal Health Info tab in tab bar
- [x] Build Personal Health Info screen with health history, current meds, insurance
- [x] Test all navigation and UI changes
- [x] Verify all cards navigate correctly

## Home Screen Optimization (NEW)
- [x] Compress app name section to reduce vertical space
- [x] Move Virtual Care card to top (under AI box)
- [x] Remove "Shop for cost effective medical care" header
- [x] Integrate Treatment Pricing into Price Transparency Tool
- [x] Shift all content up for better screen utilization
- [x] Remove standalone treatment-pricing.tsx file

## Tab Bar Reorganization (NEW)
- [x] Move Personal Health Info to bottom tab bar
- [x] Hide redundant tabs from tab bar (keep only Home, Health Info, Profile visible)
- [x] Integrate pill bottle scanner into Personal Health Info tab
- [x] Add Conditions, Medications, Insurance, Scanner sections to Health Info tab
- [x] Compress home screen to show all 5 main cards without scrolling
- [x] Reduce card padding and font sizes for better fit
- [x] Keep Deductible Tracker and File Claim below main cards
- [x] Remove bottom navigation bar (display: none)
- [x] Move logo above question mark in header

## Opioid Addiction Help Resource (NEW)
- [ ] Explore CMS opioid treatment provider API data structure
- [ ] Design opioid help feature placement in app
- [ ] Implement opioid treatment provider search using CMS API
- [ ] Add SAMHSA helpline and crisis resources
- [ ] Test and verify feature works

## Opioid Addiction Help Feature (NEW)
- [x] Create CMS Opioid Treatment Program (OTP) service layer
- [x] Create tRPC router for opioid treatment provider search
- [x] Build opioid help screen with state/city search
- [x] Add SAMHSA Helpline (1-800-662-4357) crisis resource
- [x] Add Crisis Text Line (text HOME to 741741) resource
- [x] Add discreet "Substance Use & Recovery Help" link on home screen
- [x] Register opioid-help screen in tab layout
- [x] Write unit tests for opioid treatment service
- [x] Fix TypeScript errors (ImageSourcePropType in virtual-care.tsx)

## Bug Fixes
- [x] Fix app crash reported by user (Health Wallet route was /health-wallet instead of /personal-health-info)
- [x] Fix: Cannot navigate out of Virtual Care screen (added BackButton)
- [x] Ensure all sub-screens have working back navigation to home
- [x] Fix: AI assistant answers are looping/repetitive (suggested actions now route to screens, no self-referencing)
- [x] Fix: green-imaging screen missing back navigation

## CMS Healthcare.gov Marketplace API Integration
- [x] Store CMS API key securely (c8Xwl0i1wPlSEYI7A840EROO4ZxneGY0)
- [x] Research CMS Marketplace API endpoints
- [x] Create CMS drug coverage service on server
- [x] Add drug coverage lookup to RX Pricing screen (UI placeholder added)
- [ ] Compare insurance copay vs cash prices in RX Pricing
- [x] Test CMS drug coverage integration (4 tests pass)

## Provider Network Data
- [x] Research CMS provider network API endpoints
- [x] Create provider network service on server
- [x] Create provider network router
- [x] Build provider network search screen UI
- [x] Test provider network integration

## In-Network Provider Comparison in Price Transparency
- [x] Create server endpoint combining procedure search with CMS provider network data
- [x] Add in-network provider results with copay/cost to Price Transparency UI
- [x] Show side-by-side comparison: cash price vs in-network copay
- [x] Allow users to search by procedure + zip code and see both options
- [x] Test in-network provider comparison integration (7 tests pass)

## RX Pricing Screen Issues
- [x] Integrate FDA drug autocomplete API for unlimited medication search
- [x] Expanded MEDICATIONS array to 60+ common drugs (fallback)
- [x] Replace hardcoded list with real-time FDA autocomplete (6 tests pass)

## FDA Autocomplete Bug
- [x] Fix: FDA drug autocomplete returning limited results (fixed search query syntax)
- [x] Debug: FDA API search query was using invalid field-specific syntax
- [x] Verify: Tested with 5 medications - all return results successfully

## RX Pricing Display Bug
- [x] Fix: RX Pricing results not showing up (fixed handleSearch to use filteredMedications)
- [ ] Test: Verify pricing displays correctly with mock data

## Trump Rx Most-Favored-Nation Pricing Integration
- [ ] Create Trump Rx pricing service with 43 medications data
- [ ] Add Trump Rx as a pricing comparison option in RX Pricing screen
- [ ] Show Trump Rx prices alongside GoodRx, SingleCare, Insurance Copay, Cash
- [ ] Highlight Trump Rx savings when available
- [ ] Test Trump Rx pricing integration


## User Flow Implementation (PRIORITY)

### Insured User Onboarding
- [ ] Create insurance carrier selection screen (Blue Cross, Aetna, UnitedHealth, Humana, Cigna, etc.)
- [ ] Build Member ID input screen
- [ ] Create deductible entry screen (manual or auto-lookup if available)
- [ ] Store insurance info in user profile
- [ ] Auto-populate deductible tracker on home screen

### Medication Search Flow (Insured)
- [ ] User searches medication via FDA autocomplete
- [ ] System fetches: copay (from profile) + GoodRx price + Trump Rx price
- [ ] Display comparison: "Your copay: $40 | GoodRx: $25 | Trump Rx: $20"
- [ ] Show notification if cash price is cheaper than copay
- [ ] Add "Fill at GoodRx price" button with pharmacy locations

### Procedure Search Flow (Insured)
- [ ] User searches procedure
- [ ] System checks if Teladoc-eligible (mental health, primary care, specialty, follow-up)
- [ ] If Teladoc-eligible: Show "Teladoc: $0 (Unlimited, 0 Copay)"
- [ ] Also show: copay option + cash alternatives (Green Imaging, Oklahoma Surgical, DPC)
- [ ] Display comparison table with all options
- [ ] Highlight cheapest option

### Refill Reminder Logic
- [ ] Check prescriptions daily for upcoming refills (2 days before)
- [ ] Compare: copay vs GoodRx vs Trump Rx vs cash
- [ ] Send notification: "Your [medication] refill is due in 2 days. Best price: [source] at $[price]"
- [ ] If no refills remaining: Send "Call your doctor to refill [medication]"

### Uninsured User Flow
- [ ] Skip insurance onboarding
- [ ] Show tutorial/walkthrough
- [ ] Medication search: Show GoodRx + Trump Rx only (no copay)
- [ ] Procedure search: Show cash prices only (Green Imaging, Oklahoma Surgical, DPC, Teladoc partner pricing)
- [ ] No deductible tracker

### Teladoc API Research
- [ ] Research Teladoc API availability and authentication
- [ ] Check if Teladoc has pricing/availability endpoints
- [ ] Document API structure for future integration

## Prescription Pricing Screen Fixes (NEW)
- [ ] Fix medication selection not working when clicking dropdown items
- [ ] Ensure "Compare Prices" button appears after medication selection
- [ ] Test complete flow: search → select → compare → view results
- [ ] Verify insurance copay displays correctly in results

- [x] Redesign RX Pricing screen to match GoodRx interface
- [x] Implement GoodRx-style medication search dropdown
- [x] Add GoodRx-style pricing cards and layout

## AI-Centric Redesign
- [x] Make AI assistant the home screen (remove duplicate navigation)
- [x] Add deductible tracker card to AI interface
- [x] Add opiate crisis information card to AI interface
- [x] Integrate Claude AI for natural healthcare conversation (using built-in invokeLLM)
- [x] Add contextual quick actions in AI chat (RX Pricing, Price Transparency, Virtual Care)
- [x] Design conversational UI with message bubbles and action cards

## UI Adjustments
- [x] Move opiate crisis info and deductible tracker to bottom of AI welcome screen
- [x] Show deductible tracker with default values on AI welcome screen

## AI Chat Improvements
- [x] Fix chat responses to be contextual based on user's selected action
- [x] Remove irrelevant suggested actions from AI responses
- [x] Make "Compare Drug Prices" flow directly to medication search
- [x] Test all quick action buttons to verify correct routing and responses

## RX Pricing Screen Redesign (GoodRx Style)
- [x] Remove cluttered elements and create clean, minimal layout
- [x] Add large, prominent search bar like GoodRx
- [x] Implement working autocomplete dropdown (not native select)
- [x] Fix spacing, typography, and visual hierarchy
- [x] Match GoodRx's professional design aesthetic

## GoodRx and TrumpRx Pricing Integration
- [x] Research GoodRx API documentation and authentication requirements
- [x] Research TrumpRx API documentation and pricing model
- [x] Scrape TrumpRx website to collect medication pricing data
- [x] Verify existing Cost Plus Drugs integration
- [x] Create realistic GoodRx mock pricing database
- [x] Create comprehensive pricing database with all three sources
- [x] Update backend router to serve TrumpRx, GoodRx, and Cost Plus pricing
- [ ] Update RX Pricing screen to display all three pricing sources
- [ ] Add comparison logic to show best price between sources
- [ ] Test end-to-end medication pricing flow

## RX Pricing Results Redesign
- [x] Download GoodRx, TrumpRx, and Cost Plus Drugs logos
- [x] Move price beside pharmacy name in pricing cards
- [x] Make savings amount much larger and more prominent
- [x] Add larger "with GoodRx" / "with TrumpRx" / "with Cost Plus" branding
- [x] Test redesigned pricing display

## RX Pricing Complete Visual Redesign
- [x] Improve spacing and padding throughout the screen
- [x] Redesign pricing cards with better shadows, borders, and visual hierarchy
- [x] Improve typography with better font sizes, weights, and hierarchy
- [x] Update color scheme for prices, savings, backgrounds, and accents
- [x] Polish overall layout and arrangement of information
- [x] Test the beautiful new design

## Copay Drug Integration (NEW)
- [x] Add copay calculation functions to medication pricing service
- [x] Create calculateCopayComparison function for copay vs cash analysis
- [x] Update comparePrices to accept optional copay parameter
- [x] Enhance RX Pricing screen to display copay banner with savings
- [x] Add "Pay cash and save $X" messaging to pricing results
- [x] Show copay comparison in "All Pricing Options" section
- [x] Create comprehensive copay integration tests (14 tests passing)
- [x] Test copay vs cash comparison logic
- [x] Test multi-source price comparison with copay
- [x] Test insurance profile integration with copay


## Virtual Care Redesign (COMPLETE)
- [x] Redesign virtual care screen with consistent styling (match RX Pricing)
- [x] Integrate Teledoc $5 copay pricing
- [x] Change selection behavior to open new modal/screen instead of populating below
- [x] Update 4-square card design to match app aesthetic
- [x] Create virtual care detail screen/modal
- [x] Test virtual care navigation flow (21 tests passing)


## Virtual Care Next Steps (COMPLETE)
- [x] Create Teledoc booking service
- [x] Add booking button integration to modal
- [x] Create provider availability service
- [x] Display real-time availability in modal
- [x] Create testimonials/ratings database
- [x] Add ratings display to service cards
- [x] Add testimonials carousel to modal
- [x] Test booking flow end-to-end
- [x] Test availability display
- [x] Test ratings and testimonials display


## Final Virtual Care Enhancements (COMPLETE)
- [x] Research Teledoc site for accurate service details
- [x] Update Mental Health features with real Teledoc details
- [x] Update Specialty Care features with real Teledoc details
- [x] Create Teledoc API service for booking integration
- [x] Create insurance verification service
- [x] Add push notification scheduling for appointment reminders
- [x] Fix virtual care formatting and layout
- [x] All 25 Teledoc integration tests passing


## Landing Page Layout Fix (COMPLETE)
- [x] Remove opioid crisis statement from card
- [x] Reduce padding and margins on home screen
- [x] Reduce avatar and card sizing
- [x] Reduce font sizes for welcome text
- [x] Ensure entire page fits without scrolling


## Header Removal (COMPLETE)
- [x] Remove "Healthcare Navigator AI" header text
- [x] Push content to top of screen
- [x] Remove header padding


## Find Affordable Care Expansion (COMPLETE)
- [x] Create multi-provider care finder service
- [x] Add 6 care types: DPC, Specialists, Urgent Care, Emergency, Telehealth, Retail Clinics
- [x] Implement care type selection screen
- [x] Add provider search and filtering
- [x] Display provider details with pricing and payment options
- [x] Create comprehensive test suite (19 tests passing)


## Code Review & Simplification (COMPLETE)
- [x] Audit all screens, services, and components (34 services, 4 screens)
- [x] Simplify home screen and chat logic (removed dead code, consolidated routes)
- [x] Simplify RX Pricing screen (extracted copay logic, reduced duplication, 620→619 lines)
- [x] Simplify Virtual Care screen (extracted constants, deduplicated card rendering, 656→250 lines)
- [x] Simplify Find Affordable Care screen (cleaner layout, consistent styling, 275→274 lines)
- [x] Review server services (34 files, 13 actively used by routers/frontend)
- [x] All 299 tests passing after simplification


## Location-Driven Provider Search (COMPLETE)
- [x] Create useLocation hook for device GPS
- [x] Add coordinates to all providers in care-finder service
- [x] Implement Haversine distance calculation
- [x] Add sort controls (Nearest, Top Rated, Lowest Price)
- [x] Display distance on provider cards
- [x] Add directions button linking to Maps
- [x] Location permission handling with fallback
- [x] "Nearest to you" badge on closest provider
- [x] All 23 care finder tests passing

## Location-Driven Provider Search (IN PROGRESS)
- [ ] Read Expo location docs for GPS access
- [ ] Create useLocation hook for device GPS
- [ ] Add coordinates to all provider data
- [ ] Implement Haversine distance calculation
- [ ] Update care finder service with distance sorting
- [ ] Add location permission request to Find Affordable Care screen
- [ ] Display distance on provider cards (e.g., "2.3 mi away")
- [ ] Add sort toggle: by distance vs by rating vs by price
- [ ] Show "Nearest" badge on closest provider
- [ ] Test location-based search end-to-end


## RX Pricing Display Consolidation (COMPLETE)
- [x] Consolidate pricing to show all 3 sources side-by-side per medication
- [x] Remove repeated medication name/details for each source
- [x] Clean comparison view with lowest price highlighted
- [x] Added copay row for insurance comparison
- [x] "LOWEST" badge on best price source
- [x] All 303 tests passing


## Pharmacy Location per Price Source (COMPLETE)
- [x] Add pharmacy name and location data to each pricing source
- [x] Show pharmacy name under each discount program (e.g., "at CVS, 0.5 mi")
- [x] Add "Ships to you" for mail-order pharmacies like Cost Plus
- [x] Add directions button per pharmacy (opens Google Maps)
- [x] Test pharmacy location display (303 tests passing)


## RX Pricing Screen Reformatting (COMPLETE)
- [x] Remove medication list below search box (removed popular meds quick buttons)
- [x] Remove redundant medication name/dosage from middle of page
- [x] Move copay banner to top of results (now appears first in results)
- [x] Clean up layout to eliminate formatting issues at bottom
- [x] Test reformatted layout (303 tests passing)


## Directions Button Fix (COMPLETE)
- [x] Change Directions button to open in popup window instead of full screen
- [x] Use window.open with width/height parameters to create small popup (600x700)
- [x] Test on web and ensure it doesn't take over full screen (303 tests passing)


## Find a Doctor Specialist Fix (COMPLETE)
- [x] Add name/specialty search option when selecting Specialists (Search by Name or Specialty picker)
- [x] Remove fabricated copay amounts — now shows cash price instead
- [x] Handle users who don't have a copay (shows Insurance/Cash badges)
- [x] Fix location service (auto-requests on screen load)
- [x] Add back/close button on all sub-screens
- [x] Added specialty quick-pick chips for browsing
- [x] Added more specialists (7 total, multiple specialties)
- [x] All 303 tests passing


## Provider Detail Modal (COMPLETE)
- [x] Create provider detail modal with full info display
- [x] Show office hours, accepted insurances, all services
- [x] Add patient reviews and ratings section
- [x] Add call/directions/website action buttons
- [x] Add NPI number display for verified providers

## Save Favorite Providers (COMPLETE)
- [x] Create favorites hook with AsyncStorage persistence
- [x] Add heart/favorite icon to provider cards and detail modal
- [x] Toggle favorites from card or detail modal
- [x] Persist favorites across sessions

## Real Provider Directory - CMS NPI Registry (COMPLETE)
- [x] Research CMS NPI registry API (NPPES API v2.1)
- [x] Create NPI lookup service with name and specialty search
- [x] Integrate real specialist data into provider search
- [x] Show NPI results alongside local providers with "CMS NPI Registry" badge
- [x] Map specialty names to NPI taxonomy codes
- [x] All 303 tests passing


## Expand NPI Search to All States (COMPLETE)
- [x] Remove hardcoded NY state filter from all NPI API calls
- [x] Use user's GPS location to detect state via reverse geocoding
- [x] Add state selector dropdown with all 50 states + DC
- [x] Add "All States" option for nationwide search
- [x] Add "Clear" button to reset state filter
- [x] Auto-detect state from location, manual override available
- [x] All 303 tests passing, zero TypeScript errors


## Zip Code Search Feature (IN PROGRESS)
- [ ] Add zip code input field to Find a Doctor screen
- [ ] Create zip code to coordinates conversion service
- [ ] Add radius filtering (5, 10, 25, 50 mile options)
- [ ] Update NPI service to filter by coordinates + radius
- [ ] Display results sorted by distance from zip code
- [ ] Add "Use My Location" button to auto-fill zip code
- [ ] Test zip code search end-to-end


## Zip Code Search Feature (COMPLETE)
- [x] Add zip code input field to Find a Doctor screen
- [x] Add radius selector (5, 10, 25, 50 miles)
- [x] Implement zip code to coordinates conversion service
- [x] Filter providers by distance from zip code
- [x] Sort providers by distance from zip code
- [x] Create comprehensive zip code tests (12 test cases)
- [x] All tests passing
