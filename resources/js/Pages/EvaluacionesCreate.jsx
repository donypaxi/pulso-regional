import { Link, useForm } from "@inertiajs/react";
import Sidebar from "@/Components/Sidebar";
import { useState } from "react";

export default function EvaluacionesCreate({
  areas = [],
  niveles = [],
  grados = [],
  etapas = [],
  years = [],
  estados = [],
}) {
  const [open, setOpen] = useState(false);

  // useForm de Inertia maneja inputs, errores y envío
  const { data, setData, post, processing, errors } = useForm({
    id_area: "",
    id_nivel: "",
    id_grado: "",
    id_etapa: "",
    id_year: "",
    id_examen_estado: 1,
    cantidad_preguntas: "",
  });

  const areasFiltradas = areas.filter((area) => {
    if (!data.id_nivel) return true;

    const nivelSeleccionado = niveles.find(
      (nivel) => String(nivel.id_nivel) === String(data.id_nivel)
    );

    if (!nivelSeleccionado) return true;

    if (nivelSeleccionado.nombre_nivel === "Primaria") {
      return ["LECTURA", "MATEMÁTICA"].includes(area.nombre_area);
    }

    return true;
  });


  const submit = (e) => {
    e.preventDefault();
    post("/evaluaciones");
  };

  return (
    <div className="min-h-screen bg-slate-100 lg:flex">
      <Sidebar open={open} setOpen={setOpen} />

      <main className="flex-1 min-w-0">
        <div className="flex items-center justify-between border-b bg-white px-4 py-4 lg:hidden">
          <h1 className="text-xl font-bold text-slate-800">Crear Examen</h1>
          <button
            onClick={() => setOpen(true)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700"
          >
            Menú
          </button>
        </div>

        <div className="hidden border-b bg-white px-6 py-5 lg:block">
          <h1 className="text-3xl font-bold text-slate-800">Crear Examen</h1>
        </div>

        <div className="p-4 sm:p-6">
          <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6">
              <h2 className="text-2xl font-semibold text-slate-800">
                Nuevo examen
              </h2>
              <p className="mt-2 text-slate-600">
                Selecciona los datos del examen que deseas registrar.
              </p>
            </div>

            <form onSubmit={submit} className="space-y-6">
            {errors.duplicado && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-medium text-rose-700 shadow-sm">
                  {errors.duplicado}
                </div>
              )}


              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

               <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Nivel
                </label>
                <select
                  value={data.id_nivel}
                  onChange={(e) => {
                    setData("id_nivel", e.target.value);
                    setData("id_area", "");
                  }}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-700 focus:border-blue-500 focus:outline-none"
                >
                  <option value="">Seleccione un nivel</option>
                  {niveles.map((nivel) => (
                    <option key={nivel.id_nivel} value={nivel.id_nivel}>
                      {nivel.nombre_nivel}
                    </option>
                  ))}
                </select>
                {errors.id_nivel && (
                  <p className="mt-1 text-sm text-red-600">{errors.id_nivel}</p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Área
                </label>
                <select
                  value={data.id_area}
                  onChange={(e) => setData("id_area", e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-700 focus:border-blue-500 focus:outline-none"
                >
                  <option value="">Seleccione un área</option>
                  {areasFiltradas.map((area) => (
                    <option key={area.id_area} value={area.id_area}>
                      {area.nombre_area}
                    </option>
                  ))}
                </select>
                {errors.id_area && (
                  <p className="mt-1 text-sm text-red-600">{errors.id_area}</p>
                )}
              </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Grado
                  </label>
                  <select
                    value={data.id_grado}
                    onChange={(e) => setData("id_grado", e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-700 focus:border-blue-500 focus:outline-none"
                  >
                    <option value="">Seleccione un grado</option>
                    {grados.map((grado) => (
                      <option key={grado.id_grado} value={grado.id_grado}>
                        {grado.nombre_grado}
                      </option>
                    ))}
                  </select>
                  {errors.id_grado && (
                    <p className="mt-1 text-sm text-red-600">{errors.id_grado}</p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Etapa
                  </label>
                  <select
                    value={data.id_etapa}
                    onChange={(e) => setData("id_etapa", e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-700 focus:border-blue-500 focus:outline-none"
                  >
                    <option value="">Seleccione una etapa</option>
                    {etapas.map((etapa) => (
                      <option key={etapa.id_etapa} value={etapa.id_etapa}>
                        {etapa.nombre_etapa}
                      </option>
                    ))}
                  </select>
                  {errors.id_etapa && (
                    <p className="mt-1 text-sm text-red-600">{errors.id_etapa}</p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Año
                  </label>
                  <select
                    value={data.id_year}
                    onChange={(e) => setData("id_year", e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-700 focus:border-blue-500 focus:outline-none"
                  >
                    <option value="">Seleccione un año</option>
                    {years.map((year) => (
                      <option key={year.id_year} value={year.id_year}>
                        {year.nombre_year}
                      </option>
                    ))}
                  </select>
                  {errors.id_year && (
                    <p className="mt-1 text-sm text-red-600">{errors.id_year}</p>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Cantidad de preguntas
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={data.cantidad_preguntas}
                    onChange={(e) => setData("cantidad_preguntas", e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-2"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Estado
                  </label>
                  <select
                    value={data.id_examen_estado}
                    onChange={(e) =>
                      setData("id_examen_estado", e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-700 focus:border-blue-500 focus:outline-none"
                  >
                    <option value="">Seleccione un estado</option>
                    {estados.map((estado) => (
                      <option
                        key={estado.id_examen_estado}
                        value={estado.id_examen_estado}
                      >
                        {estado.nombre_examen_estado}
                      </option>
                    ))}
                  </select>
                  {errors.id_examen_estado && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.id_examen_estado}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-3 pt-4 sm:flex-row">
                <Link
                  href="/evaluaciones"
                  className="inline-flex items-center justify-center rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  Cancelar
                </Link>

                <button
                  type="submit"
                  disabled={processing}
                  className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {processing ? "Guardando..." : "Guardar examen"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}