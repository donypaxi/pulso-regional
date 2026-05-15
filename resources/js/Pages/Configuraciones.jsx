import { Head } from "@inertiajs/react";
import PulsoLayout from "@/Layouts/PulsoLayout";

export default function Configuraciones() {
  return (
    <PulsoLayout title="Configuraciones">
      <Head title="Configuraciones" />

      <div className="bg-white rounded-2xl shadow-sm p-6">
        <h2 className="text-xl font-semibold text-slate-800">
          Configuración del Sistema
        </h2>

        <p className="text-slate-600 mt-2">
          Ajustes generales del sistema Pulso Regional.
        </p>

        <div className="mt-6 border border-dashed border-slate-300 rounded-xl p-10 text-center text-slate-400">
          ⚙️ Opciones de configuración (próximamente)
        </div>
      </div>
    </PulsoLayout>
  );
}