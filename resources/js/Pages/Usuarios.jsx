import { Head } from "@inertiajs/react";
import PulsoLayout from "@/Layouts/PulsoLayout";

export default function Usuarios() {
  return (
    <PulsoLayout title="Usuarios">
      <Head title="Usuarios" />

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">
              Gestión de Usuarios
            </h2>
            <p className="text-slate-500 mt-1">
              Administra los accesos y roles del sistema.
            </p>
          </div>

          <button className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium">
            Nuevo usuario
          </button>
        </div>

        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
          <div className="text-4xl mb-3">👤</div>
          <div className="text-lg font-semibold text-slate-700">
            Tabla de usuarios
          </div>
          <div className="text-slate-500 mt-1">
            Aquí podrás listar, crear y editar usuarios.
          </div>
        </div>
      </div>
    </PulsoLayout>
  );
}