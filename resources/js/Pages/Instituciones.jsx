import { Head } from "@inertiajs/react";
import PulsoLayout from "@/Layouts/PulsoLayout";

export default function Instituciones() {
  return (
    <PulsoLayout title="Gestión de Instituciones">
      <Head title="Instituciones" />

      <div className="bg-white rounded-2xl shadow-sm p-6">
        <h2 className="text-xl font-semibold text-slate-800">
          Instituciones Educativas
        </h2>

        <p className="text-slate-600 mt-2">
          Aquí podrás registrar, editar y visualizar las instituciones educativas.
        </p>

        <div className="mt-6 border border-dashed border-slate-300 rounded-xl p-10 text-center text-slate-400">
          📊 Tabla de instituciones (próximamente)
        </div>
      </div>
    </PulsoLayout>
  );
}