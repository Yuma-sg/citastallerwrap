import { getCatalogByCategory } from "@/lib/data";
import NuevaCitaForm from "@/components/NuevaCitaForm";

export const dynamic = "force-dynamic";

export default async function NuevaCitaPage() {
  const catalog = await getCatalogByCategory();

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Nueva cita</h1>
        <p className="text-muted text-sm mt-1">
          Captura los datos del cliente y lo que busca. Si el trabajo no corresponde a un paquete fijo, la
          cotización se arma automáticamente con el tarifario.
        </p>
      </div>
      <NuevaCitaForm catalog={catalog} />
    </div>
  );
}
