"use client";

import { useActionState, useMemo, useState } from "react";
import { createAppointmentWithQuote } from "@/lib/actions";
import { computeQuote, type CatalogItemLike } from "@/lib/quote";
import { formatMoney } from "@/lib/format";
import { VEHICLE_SIZES, WORK_TYPES, COVERAGE_OPTIONS, FINISHES } from "@/lib/catalogKeys";

type Catalog = {
  materiales: CatalogItemLike[];
  superficies: CatalogItemLike[];
  zonas: CatalogItemLike[];
  extras: CatalogItemLike[];
};

export default function NuevaCitaForm({ catalog }: { catalog: Catalog }) {
  const [state, formAction, pending] = useActionState(createAppointmentWithQuote, undefined);

  const [coverage, setCoverage] = useState<"FULL" | "PARCIAL">("FULL");
  const [vehicleSize, setVehicleSize] = useState<string>(VEHICLE_SIZES[1].value);
  const [materialKey, setMaterialKey] = useState(catalog.materiales[0]?.key ?? "");
  const [zoneKeys, setZoneKeys] = useState<string[]>([]);
  const [extraKeys, setExtraKeys] = useState<string[]>([]);

  const fullCatalog = useMemo(
    () => [...catalog.materiales, ...catalog.superficies, ...catalog.zonas, ...catalog.extras],
    [catalog],
  );

  const preview = useMemo(
    () =>
      computeQuote(
        { coverage, vehicleSize, materialKey: materialKey || null, zoneKeys, extraKeys },
        fullCatalog,
      ),
    [coverage, vehicleSize, materialKey, zoneKeys, extraKeys, fullCatalog],
  );

  function toggle(list: string[], setList: (v: string[]) => void, key: string) {
    setList(list.includes(key) ? list.filter((k) => k !== key) : [...list, key]);
  }

  return (
    <form action={formAction} className="grid lg:grid-cols-[1fr_380px] gap-6 items-start">
      <div className="space-y-6">
        <Section title="Cliente">
          <Field label="Nombre completo" name="clientName" required />
          <div className="grid grid-cols-2 gap-4">
            <Field label="Teléfono" name="clientPhone" required />
            <Field label="Correo (opcional)" name="clientEmail" type="email" />
          </div>
        </Section>

        <Section title="Vehículo">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Marca" name="vehicleBrand" required />
            <Field label="Modelo" name="vehicleModel" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Año (opcional)" name="vehicleYear" type="number" />
            <Field label="Color actual (opcional)" name="vehicleColor" />
          </div>
          <SelectField
            label="Tamaño del vehículo"
            name="vehicleSize"
            value={vehicleSize}
            onChange={setVehicleSize}
            options={VEHICLE_SIZES.map((s) => ({ value: s.value, label: s.label }))}
          />
        </Section>

        <Section title="Cita">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Fecha y hora" name="date" type="datetime-local" required />
          </div>
          <TextAreaField label="Notas internas (opcional)" name="notes" />
        </Section>

        <Section title="Qué busca el cliente">
          <SelectField
            label="Tipo de trabajo"
            name="workType"
            defaultValue={WORK_TYPES[0].value}
            options={WORK_TYPES.map((w) => ({ value: w.value, label: w.label }))}
          />

          <div>
            <p className="text-sm font-medium mb-2">Cobertura</p>
            <div className="flex gap-4">
              {COVERAGE_OPTIONS.map((opt) => (
                <label key={opt.value} className="flex items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name="coverage"
                    value={opt.value}
                    checked={coverage === opt.value}
                    onChange={() => setCoverage(opt.value)}
                  />
                  {opt.label}
                </label>
              ))}
            </div>
          </div>

          <SelectField
            label="Material / calidad"
            name="materialKey"
            value={materialKey}
            onChange={setMaterialKey}
            options={catalog.materiales.map((m) => ({
              value: m.key,
              label: `${m.label} — ${formatMoney(m.price)}/m²`,
            }))}
          />

          {coverage === "PARCIAL" && (
            <div>
              <p className="text-sm font-medium mb-2">Zonas a cubrir</p>
              <div className="grid grid-cols-2 gap-2">
                {catalog.zonas.map((z) => (
                  <label key={z.key} className="flex items-center gap-2 text-sm rounded-md border border-border px-3 py-2">
                    <input
                      type="checkbox"
                      name="zoneKeys"
                      value={z.key}
                      checked={zoneKeys.includes(z.key)}
                      onChange={() => toggle(zoneKeys, setZoneKeys, z.key)}
                    />
                    <span className="flex-1">{z.label}</span>
                    <span className="text-muted text-xs">{formatMoney(z.price)}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          <SelectField
            label="Acabado deseado (opcional)"
            name="finish"
            options={[{ value: "", label: "Sin definir" }, ...FINISHES.map((f) => ({ value: f, label: f }))]}
          />

          <div>
            <p className="text-sm font-medium mb-2">Extras</p>
            <div className="grid grid-cols-2 gap-2">
              {catalog.extras.map((e) => (
                <label key={e.key} className="flex items-center gap-2 text-sm rounded-md border border-border px-3 py-2">
                  <input
                    type="checkbox"
                    name="extraKeys"
                    value={e.key}
                    checked={extraKeys.includes(e.key)}
                    onChange={() => toggle(extraKeys, setExtraKeys, e.key)}
                  />
                  <span className="flex-1">{e.label}</span>
                  <span className="text-muted text-xs">{formatMoney(e.price)}</span>
                </label>
              ))}
            </div>
          </div>

          <TextAreaField
            label="Referencias / colores / inspiración del cliente (opcional)"
            name="designNotes"
          />
        </Section>

        {state?.error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
            {state.error}
          </p>
        )}
      </div>

      <div className="lg:sticky lg:top-6 space-y-4">
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="font-medium mb-1">Cotización estimada</h2>
          <p className="text-xs text-muted mb-4">
            Se genera con el tarifario porque no hay un paquete fijo para esta combinación. Podrás editarla
            después de crear la cita.
          </p>

          {preview.items.length === 0 ? (
            <p className="text-sm text-muted">Selecciona material y cobertura para ver el estimado.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {preview.items.map((item, i) => (
                <li key={i} className="flex justify-between gap-2">
                  <span className="text-foreground/80">{item.description}</span>
                  <span className="font-medium shrink-0">{formatMoney(item.total)}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-4 pt-4 border-t border-border space-y-1 text-sm">
            <div className="flex justify-between text-muted">
              <span>Subtotal</span>
              <span>{formatMoney(preview.subtotal)}</span>
            </div>
            <div className="flex justify-between text-muted">
              <span>IVA ({Math.round(preview.taxRate * 100)}%)</span>
              <span>{formatMoney(preview.taxTotal)}</span>
            </div>
            <div className="flex justify-between text-base font-semibold pt-1">
              <span>Total</span>
              <span>{formatMoney(preview.total)}</span>
            </div>
          </div>

          {preview.warnings.length > 0 && (
            <ul className="mt-3 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-3 py-2 space-y-1">
              {preview.warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          )}
        </div>

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-md bg-brand px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-dark transition-colors disabled:opacity-60"
        >
          {pending ? "Guardando..." : "Crear cita y cotización"}
        </button>
      </div>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-card p-5 space-y-4">
      <h2 className="font-medium">{title}</h2>
      {children}
    </div>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="block text-sm">
      <span className="block mb-1 font-medium">
        {label} {required && <span className="text-brand">*</span>}
      </span>
      <input
        name={name}
        type={type}
        required={required}
        className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand"
      />
    </label>
  );
}

function TextAreaField({ label, name }: { label: string; name: string }) {
  return (
    <label className="block text-sm">
      <span className="block mb-1 font-medium">{label}</span>
      <textarea
        name={name}
        rows={3}
        className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand"
      />
    </label>
  );
}

function SelectField({
  label,
  name,
  value,
  defaultValue,
  onChange,
  options,
}: {
  label: string;
  name: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="block text-sm">
      <span className="block mb-1 font-medium">{label}</span>
      <select
        name={name}
        value={onChange ? value : undefined}
        defaultValue={onChange ? undefined : defaultValue}
        onChange={onChange ? (e) => onChange(e.target.value) : undefined}
        className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}
