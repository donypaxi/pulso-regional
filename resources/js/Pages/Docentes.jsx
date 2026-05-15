import { Head } from "@inertiajs/react";
import PulsoLayout from "@/Layouts/PulsoLayout";

export default function Docentes() {
  return (
    <PulsoLayout title="Gestión de Docentes">
      <Head title="Docentes" />

      <div className="bg-white rounded-2xl shadow-sm p-6">
        <h2 className="text-xl font-semibold text-slate-800">
          Gestión de Docentes
        </h2>

        <p className="text-slate-600 mt-2">
          Administra los docentes registrados en el sistema.
        </p>

        <div className="mt-6 border border-dashed border-slate-300 rounded-xl p-10 text-center text-slate-400">
          👨‍🏫 Tabla de docentes (próximamente)
        </div>
      </div>
    </PulsoLayout>
  );
}