import { Link, router } from "@inertiajs/react";
import Sidebar from "@/Components/Sidebar";
import { useState } from "react";

export default function MisExamenes({ examens = [] }) {
  const [open, setOpen] = useState(false);

  const iniciarRegistro = (idExamen) => {
    router.post(`/mis-examenes/iniciar/${idExamen}`);
  };

  return (
    <div className="min-h-screen bg-slate-100 lg:flex">
      <Sidebar open={open} setOpen={setOpen} />

      <main className="flex-1 min-w-0">
        {/* Header móvil */}
        <div className="flex items-center justify-between border-b bg-white px-4 py-4 lg:hidden">
          <h1 className="text-xl font-bold text-slate-800">Mis Exámenes</h1>
          <button
            onClick={() => setOpen(true)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700"
          >
            Menú
          </button>
        </div>

        {/* Header desktop */}
        <div className="hidden border-b bg-white px-6 py-5 lg:block">
          <h1 className="text-3xl font-bold text-slate-800">Mis Exámenes</h1>
        </div>

        <div className="p-4 sm:p-6">
          {/* Tarjeta superior */}
          <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-semibold text-slate-800">
              Exámenes disponibles
            </h2>
            <p className="mt-2 text-slate-600">
              Aquí podrás ver los exámenes activos y comenzar el registro de tu institución.
            </p>
          </div>

          {/* Cabecera */}
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="text-xl font-semibold text-slate-800">
              Lista de exámenes activos
            </h3>

            <span className="inline-flex w-fit rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 shadow-sm">
              Total: {examens.length}
            </span>
          </div>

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
                    <p>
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
                    </p>

                    <p>
                      <span className="font-semibold text-slate-700">Estado de registro:</span>{" "}
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                          examen.estado_registro === "enviado"
                            ? "bg-emerald-100 text-emerald-700"
                            : examen.estado_registro === "borrador"
                            ? "bg-amber-100 text-amber-700"
                            : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {examen.estado_registro || "No iniciado"}
                      </span>
                    </p>
                  </div>

                  <div className="mt-5 flex gap-3">
                    {!examen.estado_registro && (
                      <button
                        onClick={() => iniciarRegistro(examen.id_examen)}
                        className="flex-1 rounded-xl bg-blue-600 px-4 py-2 text-center text-sm font-medium text-white transition hover:bg-blue-700"
                      >
                        Iniciar registro
                      </button>
                    )}

                    {examen.estado_registro === "borrador" && (
  <>
                        <Link
                          href={`/mis-examenes/${examen.id_examen_colegio}/secciones`}
                          className="flex-1 rounded-xl bg-slate-800 px-4 py-2 text-center text-sm font-medium text-white transition hover:bg-slate-900"
                        >
                          Continuar
                        </Link>

                        <button
                          className="flex-1 rounded-xl border border-red-300 px-4 py-2 text-center text-sm font-medium text-red-600 transition hover:bg-red-50"
                        >
                          Eliminar
                        </button>
                      </>
                    )}

                    {examen.estado_registro === "enviado" && (
                      <Link
                        href={`/mis-examenes/${examen.id_examen_colegio}`}
                        className="flex-1 rounded-xl border border-slate-300 px-4 py-2 text-center text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                      >
                        Ver enviado
                      </Link>
                    )}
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
                No hay exámenes activos disponibles
              </h4>

              <p className="mt-2 text-sm text-slate-500">
                Cuando el administrador active exámenes, aparecerán aquí.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}