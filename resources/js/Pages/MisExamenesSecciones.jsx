import { Link, useForm } from "@inertiajs/react";
import Sidebar from "@/Components/Sidebar";
import { useState } from "react";

export default function MisExamenesSecciones({ registro }) {
  const [open, setOpen] = useState(false);

  const { data, setData, post, processing, errors, reset } = useForm({
    seccion: "",
  });

  const submit = (e) => {
    e.preventDefault();
    post(`/mis-examenes/${registro.id_examen_colegio}/secciones`, {
      onSuccess: () => reset("seccion"),
    });
  };

  return (
    <div className="min-h-screen bg-slate-100 lg:flex">
      <Sidebar open={open} setOpen={setOpen} />

      <main className="flex-1 min-w-0">
        <div className="flex items-center justify-between border-b bg-white px-4 py-4 lg:hidden">
          <h1 className="text-xl font-bold text-slate-800">Secciones</h1>
          <button
            onClick={() => setOpen(true)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700"
          >
            Menú
          </button>
        </div>

        <div className="hidden border-b bg-white px-6 py-5 lg:block">
          <h1 className="text-3xl font-bold text-slate-800">
            Registro por secciones
          </h1>
        </div>

        <div className="p-4 sm:p-6">
          {/* Resumen del examen */}
          <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div>
                <h2 className="text-2xl font-semibold text-slate-800">
                  {registro.nombre}
                </h2>

                <div className="mt-4 grid grid-cols-1 gap-2 text-sm text-slate-600 md:grid-cols-2">
                  <p><span className="font-semibold text-slate-700">Área:</span> {registro.area}</p>
                  <p><span className="font-semibold text-slate-700">Nivel:</span> {registro.nivel}</p>
                  <p><span className="font-semibold text-slate-700">Grado:</span> {registro.grado}</p>
                  <p><span className="font-semibold text-slate-700">Etapa:</span> {registro.etapa}</p>
                  <p><span className="font-semibold text-slate-700">Año:</span> {registro.year}</p>
                  <p>
                    <span className="font-semibold text-slate-700">Estado:</span>{" "}
                    <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                      {registro.estado}
                    </span>
                  </p>
                </div>
              </div>

              <Link
                href="/mis-examenes"
                className="inline-flex items-center justify-center rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
              >
                Volver
              </Link>
            </div>
          </div>

          {/* Formulario agregar sección */}
          <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-xl font-semibold text-slate-800">
              Agregar sección
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Registra las secciones que participarán en este examen. Ejemplo: A, B, C.
            </p>

            <form onSubmit={submit} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start">
              <div className="flex-1">
                <input
                  type="text"
                  value={data.seccion}
                  onChange={(e) => setData("seccion", e.target.value.toUpperCase())}
                  placeholder="Ejemplo: A"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-700 focus:border-blue-500 focus:outline-none"
                />
                {errors.seccion && (
                  <p className="mt-1 text-sm text-red-600">{errors.seccion}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={processing}
                className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-70"
              >
                {processing ? "Guardando..." : "Agregar sección"}
              </button>
            </form>
          </div>

          {/* Listado de secciones */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xl font-semibold text-slate-800">
                Secciones registradas
              </h3>

              <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-sm text-slate-600">
                Total: {registro.secciones.length}
              </span>
            </div>

            {registro.secciones.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {registro.secciones.map((sec) => (
                  <div
                    key={sec.id_examen_colegio_seccion}
                    className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                  >
                    <h4 className="text-lg font-bold text-slate-800">
                      Sección {sec.seccion}
                    </h4>

                    <p className="mt-2 text-sm text-slate-600">
                      <span className="font-semibold text-slate-700">Estado:</span>{" "}
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                          sec.estado === "enviado"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {sec.estado}
                      </span>
                    </p>

                    <div className="mt-4 flex gap-2">
                      <button
                        className="flex-1 rounded-xl bg-slate-800 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-900"
                      >
                        Continuar
                      </button>

                      <button
                        className="flex-1 rounded-xl border border-red-300 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center">
                <p className="text-slate-600">
                  Aún no has registrado secciones para este examen.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}