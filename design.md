# Healthcare Navigator - Mobile App Design

## Design Philosophy

This app follows **Apple Human Interface Guidelines (HIG)** to feel like a first-party iOS health app. The design prioritizes **one-handed usage**, **clarity**, and **accessibility** for users navigating healthcare services.

## Color Palette

- **Primary**: Medical blue (#0066CC) - trust, professionalism, healthcare
- **Success**: Green (#22C55E) - positive health outcomes, savings
- **Warning**: Amber (#F59E0B) - important notices
- **Error**: Red (#EF4444) - urgent alerts
- **Background**: White (light) / Dark gray (dark mode)
- **Surface**: Light gray cards for content separation

## Screen List

### 1. Home Screen (Tab 1)
**Primary Content:**
- Welcome message with user's name (if logged in)
- AI Assistant quick access card with greeting
- Quick action cards:
  - "Find Low-Cost Care" (price transparency)
  - "Virtual Care Services" (telemedicine)
  - "Talk to AI Assistant"
- Recent activity/saved searches

**Functionality:**
- Navigate to price comparison tool
- Navigate to virtual care services
- Open AI chat assistant
- View saved providers/searches

### 2. Price Transparency Screen (Tab 2)
**Primary Content:**
- Search bar for procedures/services
- Filter options (location, insurance type)
- Results list showing:
  - Procedure name
  - Provider name and location
  - Insurance price vs Cash price comparison
  - Savings indicator
  - Provider rating
- Detailed view with full breakdown

**Functionality:**
- Search medical procedures
- Compare insurance vs cash prices
- Filter by location, insurance carrier
- Save favorite providers
- Get directions to provider
- AI assistant help for understanding prices

### 3. Virtual Care Screen (Tab 3)
**Primary Content:**
- Three main service categories:
  1. **Telemedicine** - General health consultations
  2. **Mental Health** - Therapy and counseling
  3. **Specialty Care** - Specialist consultations
- Each category shows:
  - Available providers
  - Wait times
  - Consultation types (video, phone, chat)
  - Pricing information
- Appointment booking interface

**Functionality:**
- Browse available virtual care providers
- Filter by specialty, availability, price
- Book appointments
- Join video/phone consultations
- View appointment history
- AI assistant for provider recommendations

### 4. AI Assistant Screen (Tab 4)
**Primary Content:**
- Chat interface with AI assistant
- Conversation history
- Quick action buttons:
  - "Find affordable care"
  - "Book virtual appointment"
  - "Understand my insurance"
  - "Compare prices"
- Context-aware suggestions

**Functionality:**
- Natural language queries about healthcare
- Navigate to relevant services
- Explain insurance coverage
- Recommend providers
- Answer healthcare questions
- Persistent chat history

### 5. Profile Screen (Tab 5)
**Primary Content:**
- User profile information
- Insurance information
- Saved providers and searches
- Appointment history
- Settings (notifications, theme)

**Functionality:**
- Manage profile
- Add/edit insurance information
- View saved items
- Access appointment history
- Configure app settings

## Key User Flows

### Flow 1: Finding Low-Cost Care
1. User taps "Find Low-Cost Care" on Home screen
2. Price Transparency screen opens
3. User searches for a procedure (e.g., "MRI scan")
4. Results show insurance price vs cash price for local providers
5. User taps a provider to see detailed breakdown
6. User can save provider or get directions

### Flow 2: Booking Virtual Care
1. User taps "Virtual Care Services" on Home screen
2. Virtual Care screen opens with three categories
3. User selects "Telemedicine"
4. List of available providers appears
5. User selects a provider and time slot
6. Booking confirmation sheet appears
7. Appointment is scheduled

### Flow 3: AI-Assisted Navigation
1. User opens AI Assistant tab
2. User asks "I need an affordable dermatologist"
3. AI analyzes request and suggests:
   - Virtual specialty care options
   - Local providers with price comparison
4. User taps suggestion to navigate to relevant screen
5. AI provides context-specific guidance

### Flow 4: Price Comparison
1. User searches for "Physical therapy" in Price Transparency
2. Results show multiple providers
3. Each card displays:
   - Insurance estimated cost: $150
   - Cash price: $95
   - Savings: $55 (37% cheaper with cash)
4. User taps to see full breakdown with deductible info
5. AI assistant explains why cash might be better

## Layout Patterns

### Cards
- Rounded corners (12px)
- Subtle shadows for elevation
- Clear hierarchy with bold titles
- Icon + text for quick scanning

### Lists
- Swipe actions for save/delete
- Pull-to-refresh for updates
- Infinite scroll for long lists
- Empty states with helpful guidance

### Navigation
- Bottom tab bar (5 tabs max)
- Stack navigation within each tab
- Modal sheets for forms/details
- Clear back navigation

### Forms
- Large touch targets (44pt minimum)
- Clear labels above inputs
- Inline validation
- Prominent submit buttons

## Accessibility
- VoiceOver support for all interactive elements
- Dynamic Type support for text scaling
- High contrast mode compatibility
- Haptic feedback for important actions
- Clear focus indicators

## Platform Considerations
- iOS-style navigation patterns
- Native-feeling animations (subtle, fast)
- System fonts (SF Pro)
- Respect system dark mode preference
- Safe area handling for notch/home indicator
