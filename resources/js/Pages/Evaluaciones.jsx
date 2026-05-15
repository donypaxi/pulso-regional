import { Link, router, usePage } from "@inertiajs/react";
import Sidebar from "@/Components/Sidebar";
import { useState } from "react";

export default function Evaluaciones({ examens = [] }) {
  const [open, setOpen] = useState(false);
  const { flash, errors } = usePage().props;

  const cambiarEstado = (id_examen) => {    
      router.post(`/evaluaciones/${id_examen}/toggle-estado`);
  };
  const eliminarExamen = (id_examen) => {
    if (!confirm("¿Deseas eliminar este examen?")) return;

    router.delete(`/evaluaciones/${id_examen}`);
  };

  return (
    <div className="min-h-screen bg-slate-100 lg:flex">
      <Sidebar open={open} setOpen={setOpen} />

      <main className="flex-1 min-w-0">
        {/* Header móvil */}
        <div className="flex items-center justify-between border-b bg-white px-4 py-4 lg:hidden">
          <h1 className="text-xl font-bold text-slate-800">Evaluaciones</h1>

          <button
            onClick={() => setOpen(true)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700"
          >
            Menú
          </button>
        </div>

        {/* Header desktop */}
        <div className="hidden border-b bg-white px-6 py-5 lg:block">
          <h1 className="text-3xl font-bold text-slate-800">Evaluaciones</h1>
        </div>

        <div className="p-4 sm:p-6"> 
          {flash.success && (
            <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-700 shadow-sm">
              {flash.success}
            </div>
          )}

          {errors.eliminar && (
            <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-medium text-rose-700 shadow-sm">
              {errors.eliminar}
            </div>
          )}

          {/* Tarjeta superior */}
          <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-2xl font-semibold text-slate-800">
                  Módulo de Evaluaciones
                </h2>
                <p className="mt-2 text-slate-600">
                  Aquí podrás crear, consultar y gestionar las evaluaciones registradas en el sistema.
                </p>
              </div>

              <Link
                href="/evaluaciones/create"
                className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                + Crear nuevo examen
              </Link>
            </div>
          </div>

          {/* Cabecera */}
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="text-xl font-semibold text-slate-800">
              Exámenes registrados
            </h3>

            <span className="inline-flex w-fit rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 shadow-sm">
              Total: {examens.length}
            </span>
          </div>

          {/* Lista */}
          {examens.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {examens.map((examen) => (
                <div
                  key={examen.id_examen}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div>
                      <h4 className="text-lg font-bold text-slate-800">
                        {examen.nombre || "Examen sin nombre"}
                      </h4>

                      <p className="mt-1 text-sm text-slate-500">
                        Código: {examen.id_examen}
                      </p>
                    </div>

                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                      {examen.year || "-"}
                    </span>
                  </div>

                  <div className="space-y-2 text-sm text-slate-600">
                    {/* <p>
                      <span className="font-semibold text-slate-700">Área:</span>{" "}
                      {examen.area || "-"}
                    </p>

                    <p>
                      <span className="font-semibold text-slate-700">Nivel:</span>{" "}
                      {examen.nivel || "-"}
                    </p>

                    <p>
                      <span className="font-semibold text-slate-700">Grado:</span>{" "}
                      {examen.grado || "-"}
                    </p>

                    <p>
                      <span className="font-semibold text-slate-700">Etapa:</span>{" "}
                      {examen.etapa || "-"}
                    </p> */}

                    <p>
                      <span className="font-semibold text-slate-700">Estado:</span>{" "}
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                          examen.estado === "Activado"
                            ? "bg-emerald-100 text-emerald-700"
                            : examen.estado === "Desactivado"
                            ? "bg-red-100 text-red-700"
                            : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {examen.estado || "Sin estado"}
                      </span>
                    </p>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <Link
                      href={`/evaluaciones/${examen.id_examen}`}
                      className="rounded-xl border border-slate-300 px-4 py-2 text-center text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                    >
                      Ver detalle
                    </Link>

                    <button
                      onClick={() => cambiarEstado(examen.id_examen)}
                      className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
                        examen.estado === "Activado"
                          ? "border border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
                          : "border border-blue-200 bg-blue-50 text-blue-600 hover:bg-blue-100"
                      }`}
                    >
                      {examen.estado === "Activado"
                        ? "Desactivar"
                        : "Activar"}
                    </button>

                    <Link
                      href={`/evaluaciones/${examen.id_examen}/configurar`}
                      className="rounded-xl bg-slate-800 px-4 py-2 text-center text-sm font-medium text-white transition hover:bg-slate-900"
                    >
                      Configurar
                    </Link>

                    <button
                      onClick={() => eliminarExamen(examen.id_examen)}
                      className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-100"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center shadow-sm">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-2xl">
                📘
              </div>

              <h4 className="text-lg font-semibold text-slate-800">
                Aún no hay exámenes registrados
              </h4>

              <p className="mt-2 text-sm text-slate-500">
                Crea tu primera evaluación para comenzar.
              </p>

              <Link
                href="/evaluaciones/create"
                className="mt-5 inline-flex rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Crear nuevo examen
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}