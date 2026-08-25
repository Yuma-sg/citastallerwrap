import { getCatalogByCategory } from "@/lib/data";
import { updateCatalogItem } from "@/lib/actions";
import type { CatalogItemLike } from "@/lib/quote";

export const dynamic = "force-dynamic";

export default async function TarifarioPage() {
  const catalog = await getCatalogByCategory();

  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Tarifario</h1>
        <p className="text-muted text-sm mt-1">
          Precios base que usa el cotizador cuando un trabajo no corresponde a un paquete fijo. Ajusta los
          precios y desactiva lo que no ofrezcan; los cambios aplican a las próximas cotizaciones.
        </p>
      </div>

      <CatalogGroup
        title="Materiales"
        hint="Precio por m² usado en cobertura total y como referencia para ajustar zonas."
        items={catalog.materiales}
      />
      <CatalogGroup
        title="Superficie estimada por tamaño de vehículo"
        hint="m² estimados de vinil para una cobertura total, según el tamaño del vehículo."
        items={catalog.superficies}
        priceLabel="m²"
      />
      <CatalogGroup title="Zonas (cobertura parcial)" items={catalog.zonas} />
      <CatalogGroup title="Extras" items={catalog.extras} />
    </div>
  );
}

function CatalogGroup({
  title,
  hint,
  items,
  priceLabel,
}: {
  title: string;
  hint?: string;
  items: (CatalogItemLike & { id: string })[];
  priceLabel?: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5 space-y-3">
      <div>
        <h2 className="font-medium">{title}</h2>
        {hint && <p className="text-xs text-muted mt-0.5">{hint}</p>}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-muted border-b border-border">
              <th className="py-2 font-medium">Concepto</th>
              <th className="py-2 font-medium w-32">Precio {priceLabel ? `(${priceLabel})` : ""}</th>
              <th className="py-2 font-medium w-20">Activo</th>
              <th className="py-2 w-16"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {items.map((item) => (
              <tr key={item.id}>
                <td colSpan={4} className="py-2">
                  <form action={updateCatalogItem} className="grid grid-cols-[1fr_9rem_5rem_5rem] gap-2 items-center">
                    <input type="hidden" name="id" value={item.id} />
                    <input
                      name="label"
                      defaultValue={item.label}
                      className="rounded-md border border-border bg-background px-2 py-1.5"
                    />
                    <input
                      name="price"
                      type="number"
                      min={0}
                      step="0.01"
                      defaultValue={item.price}
                      className="rounded-md border border-border bg-background px-2 py-1.5"
                    />
                    <label className="flex items-center justify-center">
                      <input type="checkbox" name="active" defaultChecked={item.active} />
                    </label>
                    <button type="submit" className="text-xs text-brand-dark hover:underline">
                      Guardar
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
