import React from "react";
import { Link } from "@inertiajs/react";
import PulsoLayout from "@/Layouts/PulsoLayout";

export default function ReportePorAlumno({
  nombre_examen,
  seccion,
  competencias = [],
  reporte = [],
}) {
  const colorNivel = (nivel) => {
    switch (nivel) {
      case "Adecuado":
        return "bg-emerald-100 text-emerald-700";
      case "En proceso":
      case "Proceso":
        return "bg-blue-100 text-blue-700";
      case "En inicio":
      case "Inicio":
        return "bg-amber-100 text-amber-700";
      case "Previo al inicio":
      case "Previo al Inicio":
        return "bg-red-100 text-red-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  return (
    <PulsoLayout>
      <div className="p-4 sm:p-6">
        <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-200 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-800">
                {nombre_examen}
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Reporte por alumno - Sección {seccion.nombre_seccion}
              </p>
            </div>

            <Link
              href="/reportes"
              className="inline-flex items-center justify-center rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
            >
              Volver
            </Link>
          </div>

          <div className="border-b border-slate-200 px-6 py-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {competencias.map((competencia, index) => (
                <div
                  key={competencia.id_competencia}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                >
                  <p className="text-xs font-semibold text-slate-500">
                    C{index + 1}
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {competencia.nombre_competencia}
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    Puntaje máximo: {competencia.puntaje_maximo}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto p-6">
            <table className="min-w-full border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-700">
                  <th
                    rowSpan="2"
                    className="border border-slate-200 px-4 py-3 text-left"
                  >
                    Alumno
                  </th>

                  {competencias.map((competencia, index) => (
                    <th
                      key={competencia.id_competencia}
                      colSpan="2"
                      className="border border-slate-200 px-4 py-3 text-center"
                    >
                      C{index + 1}
                    </th>
                  ))}

                  <th
                    colSpan="2"
                    className="border border-slate-200 px-4 py-3 text-center"
                  >
                    Total
                  </th>
                </tr>

                <tr className="bg-slate-50 text-slate-600">
                  {competencias.map((competencia) => (
                    <React.Fragment key={competencia.id_competencia}>
                      <th className="border border-slate-200 px-4 py-3 text-center">
                        Puntaje
                      </th>
                      <th className="border border-slate-200 px-4 py-3 text-center">
                        Nivel
                      </th>
                    </React.Fragment>
                  ))}

                  <th className="border border-slate-200 px-4 py-3 text-center">
                    Puntaje
                  </th>
                  <th className="border border-slate-200 px-4 py-3 text-center">
                    Nivel
                  </th>
                </tr>
              </thead>

              <tbody>
                {reporte.map((alumno) => (
                  <tr key={alumno.id_alumno} className="hover:bg-slate-50">
                    <td className="border border-slate-200 px-4 py-3 font-medium text-slate-800">
                      {alumno.nombre_alumno}
                    </td>

                    {alumno.competencias.map((comp) => (
                      <React.Fragment key={comp.id_competencia}>
                        <td className="border border-slate-200 px-4 py-3 text-center text-slate-700">
                          <div className="font-semibold">
                            {comp.puntaje_obtenido} / {comp.puntaje_maximo}
                          </div>
                          <div className="text-xs text-slate-500">
                            {comp.porcentaje}%
                          </div>
                        </td>

                        <td className="border border-slate-200 px-4 py-3 text-center">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${colorNivel(
                              comp.nivel_logro
                            )}`}
                          >
                            {comp.nivel_logro}
                          </span>
                        </td>
                      </React.Fragment>
                    ))}

                    <td className="border border-slate-200 px-4 py-3 text-center text-slate-800">
                      <div className="font-bold">
                        {alumno.total.puntaje_obtenido} /{" "}
                        {alumno.total.puntaje_maximo}
                      </div>
                      <div className="text-xs text-slate-500">
                        {alumno.total.porcentaje}%
                      </div>
                    </td>

                    <td className="border border-slate-200 px-4 py-3 text-center">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${colorNivel(
                          alumno.total.nivel_logro
                        )}`}
                      >
                        {alumno.total.nivel_logro}
                      </span>
                    </td>
                  </tr>
                ))}

                {reporte.length === 0 && (
                  <tr>
                    <td
                      colSpan={competencias.length * 2 + 3}
                      className="border border-slate-200 px-4 py-10 text-center text-slate-500"
                    >
                      No hay alumnos registrados para mostrar el reporte.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </PulsoLayout>
  );
}