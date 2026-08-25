import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL no está definido.");
}
const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

const materials = [
  { key: "vinil_estandar", label: "Vinil de corte estándar", price: 650, sortOrder: 1 },
  { key: "vinil_premium", label: "Vinil cast premium (3M / Avery)", price: 950, sortOrder: 2 },
  { key: "vinil_color_change", label: "Cambio de color cast premium", price: 1050, sortOrder: 3 },
  { key: "vinil_perforado", label: "Vinil perforado (micro-perforado)", price: 850, sortOrder: 4 },
  { key: "ppf", label: "PPF - Película de protección de pintura", price: 2400, sortOrder: 5 },
];

const surfaces = [
  { key: "superficie_compacto", label: "Compacto / Hatchback", price: 9, sortOrder: 1 },
  { key: "superficie_sedan", label: "Sedán", price: 11, sortOrder: 2 },
  { key: "superficie_suv_pickup", label: "SUV / Pickup", price: 15, sortOrder: 3 },
  { key: "superficie_van_grande", label: "Van / Camioneta grande", price: 20, sortOrder: 4 },
];

const zones = [
  { key: "zona_cofre", label: "Cofre / capot", price: 2800, sortOrder: 1 },
  { key: "zona_techo", label: "Techo", price: 2600, sortOrder: 2 },
  { key: "zona_cajuela", label: "Cajuela / defensa trasera", price: 2200, sortOrder: 3 },
  { key: "zona_puertas", label: "Juego de puertas (4)", price: 5800, sortOrder: 4 },
  { key: "zona_espejos", label: "Espejos laterales", price: 700, sortOrder: 5 },
  { key: "zona_defensas", label: "Defensas (del. y tras.)", price: 1800, sortOrder: 6 },
  { key: "zona_faldones", label: "Faldones / estribos", price: 1400, sortOrder: 7 },
  { key: "zona_franja", label: "Franja / acento lateral", price: 1200, sortOrder: 8 },
];

const extras = [
  { key: "extra_diseno", label: "Diseño gráfico personalizado", price: 1800, sortOrder: 1 },
  { key: "extra_desmontaje", label: "Desmontaje/montaje de molduras y sensores", price: 900, sortOrder: 2 },
  { key: "extra_pulido", label: "Pulido y descontaminación de pintura previa", price: 1200, sortOrder: 3 },
  { key: "extra_urgencia", label: "Servicio urgente (menos de 48h)", price: 1500, sortOrder: 4 },
  { key: "extra_garantia", label: "Garantía extendida a 3 años", price: 1000, sortOrder: 5 },
];

async function upsertAll(
  items: { key: string; label: string; price: number; sortOrder: number }[],
  category: "MATERIAL" | "SUPERFICIE" | "ZONA" | "EXTRA",
  unit: string,
) {
  for (const item of items) {
    await prisma.catalogItem.upsert({
      where: { key: item.key },
      create: { ...item, category, unit },
      update: { label: item.label, price: item.price, sortOrder: item.sortOrder },
    });
  }
}

async function main() {
  await upsertAll(materials, "MATERIAL", "m2");
  await upsertAll(surfaces, "SUPERFICIE", "m2");
  await upsertAll(zones, "ZONA", "pieza");
  await upsertAll(extras, "EXTRA", "servicio");
  console.log("Tarifario sembrado correctamente.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
