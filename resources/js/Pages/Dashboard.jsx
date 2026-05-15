import { Head } from "@inertiajs/react";
import PulsoLayout from "@/Layouts/PulsoLayout";

export default function Dashboard() {
  return (
    <PulsoLayout title="Dashboard Global">
      <Head title="Dashboard" />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <h3 className="text-sm text-slate-500">Instituciones</h3>
          <p className="text-3xl font-bold text-slate-800 mt-2">0</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-5">
          <h3 className="text-sm text-slate-500">Docentes</h3>
          <p className="text-3xl font-bold text-slate-800 mt-2">0</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-5">
          <h3 className="text-sm text-slate-500">Evaluaciones</h3>
          <p className="text-3xl font-bold text-slate-800 mt-2">0</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-5">
          <h3 className="text-sm text-slate-500">Usuarios</h3>
          <p className="text-3xl font-bold text-slate-800 mt-2">0</p>
        </div>
      </div>
    </PulsoLayout>
  );
}