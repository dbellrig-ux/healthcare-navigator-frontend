# GoodRx-Inspired RX Pricing Redesign

## Key Design Elements to Implement

### 1. Search Interface
- **Large, prominent search bar** at the top of the screen
- **Clean white background** with subtle border
- **Autocomplete dropdown** that appears directly below the input
- **Medication suggestions** with drug name, strength, and form clearly displayed
- **Clickable dropdown items** that work reliably on web and mobile

### 2. Dropdown Behavior
- Simple `<select>` element or native picker for mobile
- For web: Use a proper HTML `<datalist>` or custom dropdown with proper event handling
- Dropdown items should be large touch targets (min 44px height)
- Clear visual feedback on hover/press

### 3. Pricing Display
- **Card-based layout** with pharmacy logos
- **Large, bold price** as the primary focus
- **Savings badge** showing discount amount
- **Distance indicator** for each pharmacy
- **"Get Prices" or "View Details" button** on each card

### 4. Layout Structure
```
[Search Bar with Icon]
[Autocomplete Dropdown - if typing]

[Selected Medication Display]
- Drug name, strength, form
- Quantity selector

[Pricing Cards Grid]
- Pharmacy Logo | Price | Savings
- Distance | Get Coupon Button
```

### 5. Color Scheme
- Primary: GoodRx yellow/gold (#FFB81C)
- Success/Savings: Green (#22C55E)
- Background: White/Light gray
- Text: Dark gray for readability

### 6. Interaction Improvements
- Use native HTML select for medication dropdown on web
- Add keyboard support (Enter to select first result)
- Add "Popular medications" quick-select buttons
- Clear visual states for loading, empty, and error

## Implementation Strategy
1. Replace custom dropdown with native select element for web compatibility
2. Add medication quick-select buttons below search
3. Redesign pricing cards with larger, clearer layout
4. Add pharmacy logos and distance indicators
5. Implement savings badges
