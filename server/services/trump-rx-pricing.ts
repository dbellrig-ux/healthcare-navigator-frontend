import axios from "axios";

export interface TrumpRxMedication {
  name: string;
  genericName: string;
  trumpPrice: number;
  originalPrice: number | null;
  discount: number | null;
}

const TRUMP_RX_MEDICATIONS: TrumpRxMedication[] = [
  { name: "Cetrotide®", genericName: "cetrorelix", trumpPrice: 22.50, originalPrice: 316.12, discount: 93 },
  { name: "Wegovy® Pill", genericName: "semaglutide", trumpPrice: 149.00, originalPrice: 1349.02, discount: 89 },
  { name: "Bevespi®", genericName: "glycopyrrolate/formoterol", trumpPrice: 51.00, originalPrice: 458.05, discount: 89 },
  { name: "Wegovy® Pen", genericName: "semaglutide", trumpPrice: 199.00, originalPrice: 1349.02, discount: 85 },
  { name: "Duavee®", genericName: "conjugated estrogens/bazedoxifene", trumpPrice: 30.30, originalPrice: 202.00, discount: 85 },
  { name: "Toviaz®", genericName: "fesoterodine", trumpPrice: 43.50, originalPrice: 290.00, discount: 85 },
  { name: "Gonal F®", genericName: "follitropin alfa", trumpPrice: 168.00, originalPrice: 966.04, discount: 83 },
  { name: "Ozempic® Pen", genericName: "semaglutide", trumpPrice: 199.00, originalPrice: 1027.51, discount: 81 },
  { name: "Eucrisa®", genericName: "crisaborole", trumpPrice: 158.48, originalPrice: 792.40, discount: 80 },
  { name: "Zepbound®", genericName: "tirzepatide", trumpPrice: 299.00, originalPrice: 1087.00, discount: 72 },
  { name: "Xigduo® XR", genericName: "dapagliflozin/metformin", trumpPrice: 181.59, originalPrice: 599.72, discount: 70 },
  { name: "Ovidrel®", genericName: "choriogonadotropin alfa", trumpPrice: 84.00, originalPrice: 251.84, discount: 67 },
  { name: "Prempro®", genericName: "conjugated estrogens/medroxyprogesterone", trumpPrice: 98.84, originalPrice: 254.30, discount: 61 },
  { name: "Airsupra®", genericName: "beclomethasone/formoterol", trumpPrice: 201.00, originalPrice: 503.93, discount: 60 },
  { name: "Abrilada®", genericName: "adalimumab-afzb", trumpPrice: 207.60, originalPrice: 519.00, discount: 60 },
  { name: "Genotropin®", genericName: "somatropin", trumpPrice: 89.67, originalPrice: 224.14, discount: 60 },
  { name: "Estring®", genericName: "estradiol", trumpPrice: 249.00, originalPrice: 577.18, discount: 57 },
  { name: "Protonix®", genericName: "pantoprazole", trumpPrice: 200.10, originalPrice: 447.28, discount: 55 },
  { name: "Premarin®", genericName: "conjugated estrogens", trumpPrice: 99.00, originalPrice: 217.86, discount: 55 },
  { name: "Pristiq®", genericName: "desvenlafaxine", trumpPrice: 200.10, originalPrice: 435.00, discount: 54 },
  { name: "Xeljanz®", genericName: "tofacitinib", trumpPrice: 1518.00, originalPrice: 3204.00, discount: 53 },
  { name: "Farxiga®", genericName: "dapagliflozin", trumpPrice: 181.59, originalPrice: 377.82, discount: 52 },
  { name: "Levoxyl®", genericName: "levothyroxine", trumpPrice: 35.10, originalPrice: 72.00, discount: 51 },
  { name: "Cortef®", genericName: "hydrocortisone", trumpPrice: 45.00, originalPrice: 91.80, discount: 51 },
  { name: "Colestid®", genericName: "colestipol", trumpPrice: 67.20, originalPrice: 135.60, discount: 50 },
  { name: "Zarontin®", genericName: "ethosuximide", trumpPrice: 71.10, originalPrice: 143.46, discount: 50 },
  { name: "Chantix®", genericName: "varenicline", trumpPrice: 94.34, originalPrice: 189.74, discount: 50 },
  { name: "Ngenla®", genericName: "somatrogon", trumpPrice: 2217.00, originalPrice: 4434.20, discount: 50 },
  { name: "Nicotrol®", genericName: "nicotine", trumpPrice: 271.16, originalPrice: 542.34, discount: 50 },
  { name: "Cytomel®", genericName: "liothyronine", trumpPrice: 6.00, originalPrice: 12.00, discount: 50 },
  { name: "Diflucan®", genericName: "fluconazole", trumpPrice: 14.06, originalPrice: 28.12, discount: 50 },
  { name: "Lopid®", genericName: "gemfibrozil", trumpPrice: 39.60, originalPrice: 79.20, discount: 50 },
  { name: "Medrol®", genericName: "methylprednisolone", trumpPrice: 3.15, originalPrice: 6.30, discount: 50 },
  { name: "Premarin® Vaginal Cream", genericName: "conjugated estrogens", trumpPrice: 236.65, originalPrice: 473.30, discount: 50 },
  { name: "Tikosyn®", genericName: "dofetilide", trumpPrice: 336.00, originalPrice: 672.00, discount: 50 },
  { name: "Vfend®", genericName: "voriconazole", trumpPrice: 306.98, originalPrice: 613.96, discount: 50 },
  { name: "Viracept®", genericName: "nelfinavir", trumpPrice: 607.20, originalPrice: 1214.40, discount: 50 },
  { name: "Zyvox®", genericName: "linezolid", trumpPrice: 122.74, originalPrice: 245.48, discount: 50 },
  { name: "Azulfidine®", genericName: "sulfasalazine", trumpPrice: 99.60, originalPrice: 199.20, discount: 50 },
  { name: "Azulfidine® En Tabs", genericName: "sulfasalazine", trumpPrice: 130.80, originalPrice: 261.60, discount: 50 },
  { name: "Cleocin®", genericName: "clindamycin", trumpPrice: 36.56, originalPrice: 73.12, discount: 50 },
  { name: "Zavzpret®", genericName: "zavegepant", trumpPrice: 594.84, originalPrice: 1189.65, discount: 50 },
  { name: "Insulin Lispro", genericName: "insulin lispro", trumpPrice: 25.00, originalPrice: null, discount: null },
];

export async function getTrumpRxPrice(
  medicationName: string
): Promise<TrumpRxMedication | null> {
  const medication = TRUMP_RX_MEDICATIONS.find(
    (m) =>
      m.name.toLowerCase().includes(medicationName.toLowerCase()) ||
      m.genericName.toLowerCase().includes(medicationName.toLowerCase())
  );
  return medication || null;
}

export async function getAllTrumpRxMedications(): Promise<TrumpRxMedication[]> {
  return TRUMP_RX_MEDICATIONS;
}

export function calculateTrumpRxSavings(
  trumpPrice: number,
  otherPrice: number
): number {
  return Math.max(0, otherPrice - trumpPrice);
}
