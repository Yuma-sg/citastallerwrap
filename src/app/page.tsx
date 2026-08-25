import Link from "next/link";
import { getAppointments, getDashboardStats } from "@/lib/data";
import { formatDate, formatMoney, APPOINTMENT_STATUS_LABELS, STATUS_COLORS } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [stats, appointments] = await Promise.all([getDashboardStats(), getAppointments()]);
  const proximas = appointments
    .filter((a) => a.status !== "CANCELADA" && a.status !== "COMPLETADA")
    .slice(0, 6);

  const tiles = [
    { label: "Citas totales", value: stats.total },
    { label: "Citas hoy", value: stats.hoy },
    { label: "Pendientes por confirmar", value: stats.pendientes },
    { label: "Cotizaciones en borrador", value: stats.cotizacionesBorrador },
  ];

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-muted text-sm mt-1">Resumen de citas y cotizaciones de Carflow.</p>
        </div>
        <Link
          href="/citas/nueva"
          className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark transition-colors"
        >
          + Nueva cita
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {tiles.map((tile) => (
          <div key={tile.label} className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs text-muted">{tile.label}</p>
            <p className="mt-2 text-2xl font-semibold">{tile.value}</p>
          </div>
        ))}
        <div className="col-span-2 rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted">Ingreso en cotizaciones aprobadas</p>
          <p className="mt-2 text-2xl font-semibold text-emerald-600">
            {formatMoney(stats.ingresoAprobado)}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h2 className="font-medium">Próximas citas</h2>
          <Link href="/citas" className="text-sm text-brand-dark hover:underline">
            Ver todas
          </Link>
        </div>
        {proximas.length === 0 ? (
          <p className="px-5 py-8 text-sm text-muted text-center">
            Aún no hay citas registradas. Crea la primera desde &quot;Nueva cita&quot;.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {proximas.map((a) => (
              <li key={a.id}>
                <Link
                  href={`/citas/${a.id}`}
                  className="flex items-center justify-between gap-4 px-5 py-3 hover:bg-black/[0.02] transition-colors"
                >
                  <div className="min-w-0">
                    <p className="font-medium truncate">
                      {a.client.name} — {a.vehicle.brand} {a.vehicle.model}
                    </p>
                    <p className="text-xs text-muted">{formatDate(a.date)}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    {a.quote && <span className="text-sm font-medium">{formatMoney(a.quote.total)}</span>}
                    <span className={`text-xs px-2 py-1 rounded-full ${STATUS_COLORS[a.status]}`}>
                      {APPOINTMENT_STATUS_LABELS[a.status]}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
