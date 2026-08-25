import { notFound } from "next/navigation";
import { getAppointmentById, getCatalog } from "@/lib/data";
import { formatDate, formatMoney } from "@/lib/format";
import { VEHICLE_SIZES, WORK_TYPES, COVERAGE_OPTIONS } from "@/lib/catalogKeys";
import { AppointmentStatus, QuoteStatus } from "@/components/AppointmentStatusControls";
import QuoteItemsEditor from "@/components/QuoteItemsEditor";

function labelFor(list: readonly { value: string; label: string }[], value: string | null | undefined) {
  return list.find((i) => i.value === value)?.label ?? value ?? "—";
}

export default async function CitaDetallePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [appointment, catalog] = await Promise.all([getAppointmentById(id), getCatalog()]);

  if (!appointment) notFound();

  const catalogByKey = new Map(catalog.map((c) => [c.key, c.label]));
  const zoneKeys: string[] = appointment.zones ? JSON.parse(appointment.zones) : [];
  const extraKeys: string[] = appointment.extras ? JSON.parse(appointment.extras) : [];

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {appointment.client.name} — {appointment.vehicle.brand} {appointment.vehicle.model}
          </h1>
          <p className="text-muted text-sm mt-1">{formatDate(appointment.date)}</p>
        </div>
        <AppointmentStatus appointmentId={appointment.id} status={appointment.status} />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="rounded-xl border border-border bg-card p-5 space-y-3">
          <h2 className="font-medium">Cliente</h2>
          <dl className="text-sm grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
            <Row label="Nombre" value={appointment.client.name} />
            <Row label="Teléfono" value={appointment.client.phone} />
            <Row label="Correo" value={appointment.client.email || "—"} />
          </dl>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 space-y-3">
          <h2 className="font-medium">Vehículo</h2>
          <dl className="text-sm grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
            <Row label="Marca / modelo" value={`${appointment.vehicle.brand} ${appointment.vehicle.model}`} />
            <Row label="Año" value={appointment.vehicle.year ? String(appointment.vehicle.year) : "—"} />
            <Row label="Color actual" value={appointment.vehicle.color || "—"} />
            <Row label="Tamaño" value={labelFor(VEHICLE_SIZES, appointment.vehicle.size)} />
          </dl>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 space-y-3 md:col-span-2">
          <h2 className="font-medium">Qué busca el cliente</h2>
          <dl className="text-sm grid sm:grid-cols-2 gap-x-6 gap-y-1.5">
            <Row label="Tipo de trabajo" value={labelFor(WORK_TYPES, appointment.workType)} />
            <Row label="Cobertura" value={labelFor(COVERAGE_OPTIONS, appointment.coverage)} />
            <Row
              label="Material"
              value={appointment.material ? catalogByKey.get(appointment.material) ?? appointment.material : "—"}
            />
            <Row label="Acabado" value={appointment.finish || "—"} />
            {appointment.coverage === "PARCIAL" && (
              <Row
                label="Zonas"
                value={zoneKeys.map((k) => catalogByKey.get(k) ?? k).join(", ") || "—"}
              />
            )}
            <Row
              label="Extras"
              value={extraKeys.map((k) => catalogByKey.get(k) ?? k).join(", ") || "—"}
            />
          </dl>
          {(appointment.designNotes || appointment.notes) && (
            <div className="pt-2 border-t border-border space-y-2 text-sm">
              {appointment.designNotes && (
                <p>
                  <span className="font-medium">Referencias del cliente: </span>
                  {appointment.designNotes}
                </p>
              )}
              {appointment.notes && (
                <p>
                  <span className="font-medium">Notas internas: </span>
                  {appointment.notes}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {appointment.quote && (
        <div className="rounded-xl border border-border bg-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-medium">Cotización</h2>
            <QuoteStatus
              quoteId={appointment.quote.id}
              appointmentId={appointment.id}
              status={appointment.quote.status}
            />
          </div>

          <QuoteItemsEditor
            quoteId={appointment.quote.id}
            appointmentId={appointment.id}
            items={appointment.quote.items}
          />

          <div className="pt-3 border-t border-border space-y-1 text-sm max-w-xs ml-auto">
            <div className="flex justify-between text-muted">
              <span>Subtotal</span>
              <span>{formatMoney(appointment.quote.subtotal)}</span>
            </div>
            <div className="flex justify-between text-muted">
              <span>IVA ({Math.round(appointment.quote.taxRate * 100)}%)</span>
              <span>{formatMoney(appointment.quote.total - appointment.quote.subtotal)}</span>
            </div>
            <div className="flex justify-between text-base font-semibold pt-1">
              <span>Total</span>
              <span>{formatMoney(appointment.quote.total)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <>
      <dt className="text-muted whitespace-nowrap">{label}</dt>
      <dd>{value}</dd>
    </>
  );
}
