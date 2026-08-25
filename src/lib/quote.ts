import { SURFACE_KEY_BY_SIZE } from "@/lib/catalogKeys";

export type CatalogItemLike = {
  key: string;
  category: "MATERIAL" | "SUPERFICIE" | "ZONA" | "EXTRA";
  label: string;
  price: number;
  unit: string;
  active: boolean;
};

export type QuoteLineItem = {
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  total: number;
};

export type QuoteInput = {
  coverage: "FULL" | "PARCIAL";
  vehicleSize: string;
  materialKey: string | null;
  zoneKeys: string[];
  extraKeys: string[];
  taxRate?: number;
};

export type ComputedQuote = {
  items: QuoteLineItem[];
  subtotal: number;
  taxRate: number;
  taxTotal: number;
  total: number;
  warnings: string[];
};

const BASE_MATERIAL_KEY = "vinil_estandar";

function round2(n: number) {
  return Math.round(n * 100) / 100;
}

export function computeQuote(input: QuoteInput, catalog: CatalogItemLike[]): ComputedQuote {
  const byKey = new Map(catalog.filter((c) => c.active).map((c) => [c.key, c]));
  const warnings: string[] = [];
  const items: QuoteLineItem[] = [];

  const material = input.materialKey ? byKey.get(input.materialKey) : undefined;
  if (input.materialKey && !material) {
    warnings.push("El material seleccionado ya no está disponible en el tarifario.");
  }

  const baseMaterial = byKey.get(BASE_MATERIAL_KEY);

  if (input.coverage === "FULL") {
    const surfaceKey = SURFACE_KEY_BY_SIZE[input.vehicleSize];
    const surface = surfaceKey ? byKey.get(surfaceKey) : undefined;
    if (!surface) {
      warnings.push("No se encontró la superficie estimada para este tamaño de vehículo.");
    }
    if (material && surface) {
      const quantity = surface.price; // m2 estimados
      const unitPrice = material.price;
      items.push({
        description: `${material.label} — cobertura total (${surface.label}, ~${quantity} m²)`,
        quantity,
        unit: "m2",
        unitPrice,
        total: round2(quantity * unitPrice),
      });
    } else if (!material) {
      warnings.push("Selecciona un material para estimar el costo de cobertura total.");
    }
  } else {
    // PARCIAL: precio por zona, ajustado por el material elegido vs. el material base del tarifario
    const materialMultiplier =
      material && baseMaterial && baseMaterial.price > 0 ? material.price / baseMaterial.price : 1;

    for (const zoneKey of input.zoneKeys) {
      const zone = byKey.get(zoneKey);
      if (!zone) {
        warnings.push(`Una zona seleccionada ya no está disponible en el tarifario (${zoneKey}).`);
        continue;
      }
      const unitPrice = round2(zone.price * materialMultiplier);
      items.push({
        description: zone.label,
        quantity: 1,
        unit: zone.unit,
        unitPrice,
        total: unitPrice,
      });
    }
    if (input.zoneKeys.length === 0) {
      warnings.push("Selecciona al menos una zona para la cobertura parcial.");
    }
  }

  for (const extraKey of input.extraKeys) {
    const extra = byKey.get(extraKey);
    if (!extra) {
      warnings.push(`Un extra seleccionado ya no está disponible en el tarifario (${extraKey}).`);
      continue;
    }
    items.push({
      description: extra.label,
      quantity: 1,
      unit: extra.unit,
      unitPrice: extra.price,
      total: extra.price,
    });
  }

  const subtotal = round2(items.reduce((sum, item) => sum + item.total, 0));
  const taxRate = input.taxRate ?? 0.16;
  const taxTotal = round2(subtotal * taxRate);
  const total = round2(subtotal + taxTotal);

  return { items, subtotal, taxRate, taxTotal, total, warnings };
}
