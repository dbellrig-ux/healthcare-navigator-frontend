import { describe, it, expect } from "vitest";

// Replicate the getSuggestedActions function from server/routers.ts for testing
function getSuggestedActions(intentType: string, hasPrescriptions: boolean = false): Array<{ label: string; action: string }> {
  switch (intentType) {
    case "drug_pricing":
      return [
        { label: "Find nearby pharmacies", action: "find_pharmacy" },
        { label: "Check procedure costs", action: "procedure_pricing" },
        ...(hasPrescriptions ? [{ label: "View my prescriptions", action: "prescription_query" }] : [{ label: "Find a doctor", action: "find_doctor" }]),
      ];
    case "find_pharmacy":
      return [
        { label: "Compare drug prices", action: "drug_pricing" },
        { label: "Find a doctor", action: "find_doctor" },
        ...(hasPrescriptions ? [{ label: "View my prescriptions", action: "prescription_query" }] : [{ label: "Book virtual visit", action: "virtual_care" }]),
      ];
    case "prescription_query":
      return [
        { label: "Compare drug prices", action: "drug_pricing" },
        { label: "Scan a pill bottle", action: "pill_scanner" },
        { label: "Find nearby pharmacies", action: "find_pharmacy" },
      ];
    case "refill_reminder":
      return [
        { label: "View my prescriptions", action: "prescription_query" },
        { label: "Compare drug prices", action: "drug_pricing" },
        { label: "Scan a pill bottle", action: "pill_scanner" },
      ];
    case "procedure_pricing":
      return [
        { label: "Find providers near me", action: "find_doctor" },
        { label: "Check insurance coverage", action: "insurance_question" },
        { label: "Compare drug prices", action: "drug_pricing" },
      ];
    case "find_doctor":
      return [
        { label: "Book virtual visit", action: "virtual_care" },
        { label: "Check procedure costs", action: "procedure_pricing" },
        { label: "Compare drug prices", action: "drug_pricing" },
      ];
    case "virtual_care":
      return [
        { label: "Find in-person doctor", action: "find_doctor" },
        { label: "Compare drug prices", action: "drug_pricing" },
        { label: "Check procedure costs", action: "procedure_pricing" },
      ];
    case "insurance_question":
      return [
        { label: "Compare cash vs insurance", action: "drug_pricing" },
        { label: "Find in-network doctors", action: "find_doctor" },
        { label: "Book virtual visit", action: "virtual_care" },
      ];
    default:
      return [
        { label: "Compare drug prices", action: "drug_pricing" },
        { label: "Find a pharmacy", action: "find_pharmacy" },
        ...(hasPrescriptions ? [{ label: "My prescriptions", action: "prescription_query" }] : [{ label: "Find affordable care", action: "find_doctor" }]),
      ];
  }
}

// All action types that route to screens in handleSuggestedAction
const routedActions = [
  "drug_pricing", "prescription_query", "pill_scanner", "find_pharmacy",
  "find_doctor", "virtual_care", "insurance_question", "procedure_pricing",
  "refill_reminder",
];

const allIntentTypes = [
  "drug_pricing", "find_pharmacy", "prescription_query", "refill_reminder",
  "procedure_pricing", "find_doctor", "virtual_care", "insurance_question",
  "general",
];

describe("getSuggestedActions - no self-referencing loops", () => {
  allIntentTypes.forEach((intentType) => {
    it(`"${intentType}" should never suggest itself as an action`, () => {
      const actions = getSuggestedActions(intentType);
      const selfReferencing = actions.filter((a) => a.action === intentType);
      expect(selfReferencing).toEqual([]);
    });

    it(`"${intentType}" should return 3 actions`, () => {
      const actions = getSuggestedActions(intentType);
      expect(actions.length).toBe(3);
    });

    it(`"${intentType}" should have all actions routed to screens`, () => {
      const actions = getSuggestedActions(intentType);
      actions.forEach((action) => {
        expect(routedActions).toContain(action.action);
      });
    });
  });

  it("should also work with hasPrescriptions=true", () => {
    allIntentTypes.forEach((intentType) => {
      const actions = getSuggestedActions(intentType, true);
      const selfReferencing = actions.filter((a) => a.action === intentType);
      expect(selfReferencing).toEqual([]);
      expect(actions.length).toBe(3);
    });
  });
});
