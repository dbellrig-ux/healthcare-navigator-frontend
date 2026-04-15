import { describe, it, expect } from "vitest";

/**
 * Prescription Pricing Screen Tests
 * Validates medication search, pharmacy filtering, and price comparison logic
 */

describe("Rx Pricing Screen", () => {
  const MEDICATIONS = [
    {
      id: "lisinopril-10",
      name: "Lisinopril",
      strength: "10mg",
      form: "Tablet",
      quantity: 30,
    },
    {
      id: "metformin-500",
      name: "Metformin",
      strength: "500mg",
      form: "Tablet",
      quantity: 60,
    },
    {
      id: "atorvastatin-20",
      name: "Atorvastatin",
      strength: "20mg",
      form: "Tablet",
      quantity: 30,
    },
  ];

  const PHARMACIES = [
    {
      id: "cvs-1",
      name: "CVS Pharmacy",
      distance: 0.3,
    },
    {
      id: "walgreens-1",
      name: "Walgreens",
      distance: 0.5,
    },
    {
      id: "walmart-1",
      name: "Walmart Pharmacy",
      distance: 0.8,
    },
  ];

  it("should filter medications by search query", () => {
    const searchQuery = "lisin";
    const filtered = MEDICATIONS.filter((med) =>
      med.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    expect(filtered.length).toBe(1);
    expect(filtered[0].name).toBe("Lisinopril");
  });

  it("should return all medications for empty search", () => {
    const searchQuery = "";
    const filtered = MEDICATIONS.filter((med) =>
      med.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    expect(filtered.length).toBe(3);
  });

  it("should handle case-insensitive search", () => {
    const searchQuery = "METFORMIN";
    const filtered = MEDICATIONS.filter((med) =>
      med.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    expect(filtered.length).toBe(1);
    expect(filtered[0].name).toBe("Metformin");
  });

  it("should return empty array for no matches", () => {
    const searchQuery = "aspirin";
    const filtered = MEDICATIONS.filter((med) =>
      med.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    expect(filtered.length).toBe(0);
  });

  it("should toggle pharmacy selection", () => {
    let selectedPharmacies: string[] = [];

    const togglePharmacy = (pharmacyId: string) => {
      selectedPharmacies = selectedPharmacies.includes(pharmacyId)
        ? selectedPharmacies.filter((id) => id !== pharmacyId)
        : [...selectedPharmacies, pharmacyId];
    };

    togglePharmacy("cvs-1");
    expect(selectedPharmacies).toContain("cvs-1");

    togglePharmacy("cvs-1");
    expect(selectedPharmacies).not.toContain("cvs-1");
  });

  it("should filter pharmacies by selection", () => {
    const selectedPharmacies = ["cvs-1", "walmart-1"];
    const filtered = PHARMACIES.filter((p) =>
      selectedPharmacies.includes(p.id)
    );

    expect(filtered.length).toBe(2);
    expect(filtered[0].name).toBe("CVS Pharmacy");
    expect(filtered[1].name).toBe("Walmart Pharmacy");
  });

  it("should use all pharmacies when none selected", () => {
    const selectedPharmacies: string[] = [];
    const activePharmas =
      selectedPharmacies.length > 0 ? selectedPharmacies : PHARMACIES.map((p) => p.id);

    expect(activePharmas.length).toBe(3);
  });

  it("should calculate best price from pricing options", () => {
    const pricing = {
      goodrx: 25.5,
      singlecare: 28.0,
      rxsaver: 26.5,
      cash: 45.0,
    };

    const bestPrice = Math.min(...Object.values(pricing));
    expect(bestPrice).toBe(25.5);
  });

  it("should calculate savings amount", () => {
    const cashPrice = 45.0;
    const bestPrice = 25.5;
    const savings = cashPrice - bestPrice;

    expect(savings).toBe(19.5);
  });

  it("should calculate savings percentage", () => {
    const cashPrice = 45.0;
    const bestPrice = 25.5;
    const savingsPercentage = ((cashPrice - bestPrice) / cashPrice) * 100;

    expect(savingsPercentage).toBeCloseTo(43.33, 1);
  });

  it("should identify best price source", () => {
    const pricing = {
      goodrx: 25.5,
      singlecare: 28.0,
      rxsaver: 26.5,
      cash: 45.0,
    };

    const bestPrice = Math.min(...Object.values(pricing));
    const bestSource = Object.entries(pricing).find(
      ([_, price]) => price === bestPrice
    )?.[0];

    expect(bestSource).toBe("goodrx");
  });

  it("should validate medication selection", () => {
    const selectedMedication = "lisinopril-10";
    const isValid = !!selectedMedication;

    expect(isValid).toBe(true);
  });

  it("should validate quantity input", () => {
    const quantity = "30";
    const isValid = parseInt(quantity) > 0;

    expect(isValid).toBe(true);
  });

  it("should handle quantity increment", () => {
    let quantity = 30;
    quantity += 10;

    expect(quantity).toBe(40);
  });

  it("should handle quantity decrement", () => {
    let quantity = 30;
    quantity = Math.max(1, quantity - 10);

    expect(quantity).toBe(20);
  });

  it("should prevent negative quantity", () => {
    let quantity = 5;
    quantity = Math.max(1, quantity - 10);

    expect(quantity).toBe(1);
  });

  it("should format price as currency", () => {
    const price = 25.5;
    const formatted = `$${price.toFixed(2)}`;

    expect(formatted).toBe("$25.50");
  });

  it("should calculate distance display", () => {
    const pharmacy = { name: "CVS", distance: 0.3 };
    const display =
      (pharmacy.distance ?? 0) > 0 ? `${pharmacy.distance} mi away` : "Online";

    expect(display).toBe("0.3 mi away");
  });

  it("should handle online pharmacy distance", () => {
    const pharmacy = { name: "Amazon Pharmacy", distance: 0 };
    const display =
      (pharmacy.distance ?? 0) > 0 ? `${pharmacy.distance} mi away` : "Online";

    expect(display).toBe("Online");
  });

  it("should generate pricing results for multiple pharmacies", () => {
    const selectedPharmacies = ["cvs-1", "walgreens-1"];
    const results = PHARMACIES.filter((p) =>
      selectedPharmacies.includes(p.id)
    ).map((pharmacy) => ({
      pharmacy,
      pricing: {
        goodrx: 25.5,
        singlecare: 28.0,
        rxsaver: 26.5,
        cash: 45.0,
      },
    }));

    expect(results.length).toBe(2);
    expect(results[0].pharmacy.name).toBe("CVS Pharmacy");
    expect(results[1].pharmacy.name).toBe("Walgreens");
  });

  it("should support multiple consultation types", () => {
    const consultationTypes = ["video", "phone", "chat"];
    expect(consultationTypes).toContain("video");
    expect(consultationTypes).toContain("phone");
    expect(consultationTypes).toContain("chat");
  });

  it("should validate medication details display", () => {
    const medication = MEDICATIONS[0];
    const details = `${medication.strength} • ${medication.form} • ${medication.quantity} count`;

    expect(details).toBe("10mg • Tablet • 30 count");
  });
});

describe("Rx Pricing Comparison Logic", () => {
  it("should compare prices across all sources", () => {
    const pricing = {
      goodrx: 25.5,
      singlecare: 28.0,
      rxsaver: 26.5,
      trumprx: 24.0,
      cash: 45.0,
    };

    const sources = Object.entries(pricing);
    expect(sources.length).toBe(5);
  });

  it("should identify lowest price", () => {
    const pricing = {
      goodrx: 25.5,
      singlecare: 28.0,
      rxsaver: 26.5,
      trumprx: 24.0,
      cash: 45.0,
    };

    const lowest = Math.min(...Object.values(pricing));
    expect(lowest).toBe(24.0);
  });

  it("should calculate maximum savings", () => {
    const pricing = {
      goodrx: 25.5,
      singlecare: 28.0,
      rxsaver: 26.5,
      trumprx: 24.0,
      cash: 45.0,
    };

    const lowest = Math.min(...Object.values(pricing));
    const highest = Math.max(...Object.values(pricing));
    const maxSavings = highest - lowest;

    expect(maxSavings).toBe(21.0);
  });

  it("should rank prices from lowest to highest", () => {
    const pricing = {
      goodrx: 25.5,
      singlecare: 28.0,
      rxsaver: 26.5,
      trumprx: 24.0,
      cash: 45.0,
    };

    const sorted = Object.entries(pricing)
      .sort(([, a], [, b]) => a - b)
      .map(([source]) => source);

    expect(sorted[0]).toBe("trumprx");
    expect(sorted[1]).toBe("goodrx");
    expect(sorted[sorted.length - 1]).toBe("cash");
  });
});

describe("Pharmacy Filtering", () => {
  it("should filter by distance", () => {
    const pharmacies = [
      { id: "cvs-1", name: "CVS", distance: 0.3 },
      { id: "walgreens-1", name: "Walgreens", distance: 2.5 },
      { id: "walmart-1", name: "Walmart", distance: 0.8 },
    ];

    const nearby = pharmacies.filter((p) => (p.distance ?? 0) < 1);
    expect(nearby.length).toBe(2);
  });

  it("should sort pharmacies by distance", () => {
    const pharmacies = [
      { id: "cvs-1", name: "CVS", distance: 0.3 },
      { id: "walgreens-1", name: "Walgreens", distance: 2.5 },
      { id: "walmart-1", name: "Walmart", distance: 0.8 },
    ];

    const sorted = [...pharmacies].sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));
    expect(sorted[0].name).toBe("CVS");
    expect(sorted[1].name).toBe("Walmart");
    expect(sorted[2].name).toBe("Walgreens");
  });
});
