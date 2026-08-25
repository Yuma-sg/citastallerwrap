import Link from "next/link";
import { getAppointments } from "@/lib/data";
import { formatDate, formatMoney, APPOINTMENT_STATUS_LABELS, STATUS_COLORS } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function CitasPage() {
  const appointments = await getAppointments();

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Citas</h1>
          <p className="text-muted text-sm mt-1">{appointments.length} citas registradas.</p>
        </div>
        <Link
          href="/citas/nueva"
          className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark transition-colors"
        >
          + Nueva cita
        </Link>
      </div>

      <div className="rounded-xl border border-border bg-card overflow-hidden">
        {appointments.length === 0 ? (
          <p className="px-5 py-10 text-sm text-muted text-center">
            No hay citas todavía.{" "}
            <Link href="/citas/nueva" className="text-brand-dark hover:underline">
              Registra la primera
            </Link>
            .
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted">
                  <th className="px-5 py-3 font-medium">Fecha</th>
                  <th className="px-5 py-3 font-medium">Cliente</th>
                  <th className="px-5 py-3 font-medium">Vehículo</th>
                  <th className="px-5 py-3 font-medium">Trabajo</th>
                  <th className="px-5 py-3 font-medium">Cotización</th>
                  <th className="px-5 py-3 font-medium">Estatus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {appointments.map((a) => (
                  <tr key={a.id} className="hover:bg-black/[0.02] transition-colors">
                    <td className="px-5 py-3">
                      <Link href={`/citas/${a.id}`} className="block">
                        {formatDate(a.date)}
                      </Link>
                    </td>
                    <td className="px-5 py-3">
                      <Link href={`/citas/${a.id}`} className="block">
                        {a.client.name}
                      </Link>
                    </td>
                    <td className="px-5 py-3">
                      <Link href={`/citas/${a.id}`} className="block">
                        {a.vehicle.brand} {a.vehicle.model}
                      </Link>
                    </td>
                    <td className="px-5 py-3">
                      <Link href={`/citas/${a.id}`} className="block">
                        {a.workType}
                      </Link>
                    </td>
                    <td className="px-5 py-3">
                      <Link href={`/citas/${a.id}`} className="block font-medium">
                        {a.quote ? formatMoney(a.quote.total) : "—"}
                      </Link>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full ${STATUS_COLORS[a.status]}`}>
                        {APPOINTMENT_STATUS_LABELS[a.status]}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
