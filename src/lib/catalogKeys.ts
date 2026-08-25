// Claves estables del catálogo de precios (tarifario), usadas por el cotizador
// y por los formularios. Los labels y precios son editables en /tarifario;
// estas claves NO deben cambiar sin actualizar también los `key` en la BD.

export const VEHICLE_SIZES = [
  { value: "COMPACTO", label: "Compacto / Hatchback" },
  { value: "SEDAN", label: "Sedán" },
  { value: "SUV_PICKUP", label: "SUV / Pickup" },
  { value: "VAN_GRANDE", label: "Van / Camioneta grande" },
] as const;

export const SURFACE_KEY_BY_SIZE: Record<string, string> = {
  COMPACTO: "superficie_compacto",
  SEDAN: "superficie_sedan",
  SUV_PICKUP: "superficie_suv_pickup",
  VAN_GRANDE: "superficie_van_grande",
};

export const WORK_TYPES = [
  { value: "WRAP_COMPLETO", label: "Wrap completo (cambio de color)" },
  { value: "WRAP_PARCIAL", label: "Wrap parcial / acentos" },
  { value: "PPF", label: "Protección de pintura (PPF)" },
  { value: "DECORACION", label: "Decoración / rotulado comercial" },
  { value: "OTRO", label: "Otro / no está seguro" },
] as const;

export const COVERAGE_OPTIONS = [
  { value: "FULL", label: "Cobertura total del vehículo" },
  { value: "PARCIAL", label: "Solo algunas zonas" },
] as const;

export const FINISHES = [
  "Mate",
  "Brillante",
  "Satinado",
  "Cromado",
  "Cambio de color a definir",
] as const;
