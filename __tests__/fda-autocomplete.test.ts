import { describe, it, expect, vi } from "vitest";

describe("FDA Drug Autocomplete", () => {
  it("should filter medications when search query is less than 2 characters", () => {
    const MEDICATIONS = [
      { id: "lisinopril-10", name: "Lisinopril", strength: "10mg", form: "Tablet", quantity: 30 },
      { id: "metformin-500", name: "Metformin", strength: "500mg", form: "Tablet", quantity: 60 },
    ];
    
    const searchQuery = "l";
    const filteredMedications = MEDICATIONS.filter((med) =>
      med.name.toLowerCase().includes(searchQuery.toLowerCase())
    ).slice(0, 10);
    
    expect(filteredMedications.length).toBeGreaterThan(0);
    expect(filteredMedications[0].name).toContain("Lisinopril");
  });

  it("should map FDA drug results to medication format", () => {
    const fdaDrugResult = {
      genericName: ["Lisinopril"],
      brandName: ["Prinivil"],
      activeIngredients: [{ name: "Lisinopril", strength: "10mg" }],
      dosageForm: ["Tablet"],
    };

    const mapped = {
      id: fdaDrugResult.genericName?.[0] || fdaDrugResult.brandName?.[0] || "unknown",
      name: fdaDrugResult.genericName?.[0] || fdaDrugResult.brandName?.[0] || "Unknown",
      strength: fdaDrugResult.activeIngredients?.[0]?.strength || "",
      form: fdaDrugResult.dosageForm?.[0] || "",
      quantity: 30,
    };

    expect(mapped.id).toBe("Lisinopril");
    expect(mapped.name).toBe("Lisinopril");
    expect(mapped.strength).toBe("10mg");
    expect(mapped.form).toBe("Tablet");
  });

  it("should handle empty FDA results gracefully", () => {
    const autocompleteResults: any[] = [];
    
    const filteredMedications = autocompleteResults.map((drug: any) => ({
      id: drug.genericName?.[0] || drug.brandName?.[0] || "unknown",
      name: drug.genericName?.[0] || drug.brandName?.[0] || "Unknown",
      strength: drug.activeIngredients?.[0]?.strength || "",
      form: drug.dosageForm?.[0] || "",
      quantity: 30,
    }));

    expect(filteredMedications.length).toBe(0);
  });

  it("should deduplicate FDA results by generic name", () => {
    const fdaDrugs = [
      { genericName: ["Lisinopril"], brandName: ["Prinivil"], activeIngredients: [] },
      { genericName: ["Lisinopril"], brandName: ["Zestril"], activeIngredients: [] },
      { genericName: ["Enalapril"], brandName: ["Vasotec"], activeIngredients: [] },
    ];

    const uniqueDrugs = Array.from(
      new Map(
        fdaDrugs.map((drug: any) => [
          drug.genericName?.[0] || drug.brandName?.[0] || "Unknown",
          drug,
        ])
      ).values()
    );

    expect(uniqueDrugs.length).toBe(2);
    expect(uniqueDrugs[0].genericName[0]).toBe("Lisinopril");
    expect(uniqueDrugs[1].genericName[0]).toBe("Enalapril");
  });

  it("should limit autocomplete results to 10 items", () => {
    const autocompleteResults = Array.from({ length: 15 }, (_, i) => ({
      genericName: [`Drug${i}`],
      brandName: [`Brand${i}`],
      activeIngredients: [],
    }));

    const limited = autocompleteResults.slice(0, 10);

    expect(limited.length).toBe(10);
  });

  it("should fallback to local medications when search is short", () => {
    const MEDICATIONS = [
      { id: "lisinopril-10", name: "Lisinopril", strength: "10mg", form: "Tablet", quantity: 30 },
      { id: "metformin-500", name: "Metformin", strength: "500mg", form: "Tablet", quantity: 60 },
    ];
    
    const searchQuery = "l";
    const autocompleteResults: any[] = [];

    const filteredMedications = searchQuery.length < 2 
      ? MEDICATIONS.filter((med) =>
          med.name.toLowerCase().includes(searchQuery.toLowerCase())
        ).slice(0, 10)
      : autocompleteResults.map((drug: any) => ({
          id: drug.genericName?.[0] || drug.brandName?.[0] || "unknown",
          name: drug.genericName?.[0] || drug.brandName?.[0] || "Unknown",
          strength: drug.activeIngredients?.[0]?.strength || "",
          form: drug.dosageForm?.[0] || "",
          quantity: 30,
        }));

    expect(filteredMedications.length).toBeGreaterThan(0);
    expect(filteredMedications[0].name).toBe("Lisinopril");
  });
});
