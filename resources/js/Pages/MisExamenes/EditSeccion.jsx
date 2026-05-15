import { router } from "@inertiajs/react";
import { useMemo, useState } from "react";
import PulsoLayout from "@/Layouts/PulsoLayout";
import * as XLSX from "xlsx";

export default function EditSeccion({
  nombre_examen,
  seccion,
  preguntas = [],
  alumnosIniciales = [],
}) {
  const preguntasValidas = useMemo(() => {
    return Array.isArray(preguntas) ? preguntas : [];
  }, [preguntas]);

  const normalizarAlumnos = (lista) => {
    return (Array.isArray(lista) ? lista : []).map((alumno) => {
      const respuestasBase = {};

      preguntasValidas.forEach((pregunta) => {
        respuestasBase[pregunta.id_pregunta] =
          alumno?.respuestas?.[pregunta.id_pregunta] ?? "";
      });

      return {
        id_alumno: alumno?.id_alumno ?? null,
        nombre_completo: alumno?.nombre_completo ?? "",
        respuestas: respuestasBase,
      };
    });
  };

  const [alumnos, setAlumnos] = useState(normalizarAlumnos(alumnosIniciales));
  const [guardando, setGuardando] = useState(false);
  const [mostrarModalExito, setMostrarModalExito] = useState(false);

  const importarExcel = (e) => {
    const archivo = e.target.files[0];
    if (!archivo) return;

    const lector = new FileReader();

    lector.onload = (evento) => {
      const data = new Uint8Array(evento.target.result);
      const workbook = XLSX.read(data, { type: "array" });
      const hoja = workbook.Sheets[workbook.SheetNames[0]];
      const filas = XLSX.utils.sheet_to_json(hoja, { defval: "" });

      const alumnosImportados = filas.map((fila) => {
        const respuestas = {};

        preguntasValidas.forEach((pregunta, index) => {
          const clavePregunta = `P${index + 1}`;
          respuestas[pregunta.id_pregunta] = String(fila[clavePregunta] || "")
            .trim()
            .toUpperCase();
        });

        return {
          id_alumno: null,
          nombre_completo:
            fila.Alumno ||
            fila.alumno ||
            fila.NOMBRE ||
            fila.Nombre ||
            fila.nombre_completo ||
            "",
          respuestas,
        };
      });

      setAlumnos(alumnosImportados);
    };

    lector.readAsArrayBuffer(archivo);
  };



  const agregarAlumno = () => {
    const respuestas = {};

    preguntasValidas.forEach((pregunta) => {
      respuestas[pregunta.id_pregunta] = "";
    });

    setAlumnos((prev) => [
      ...prev,
      {
        id_alumno: null,
        nombre_completo: "",
        respuestas,
      },
    ]);
  };

  const actualizarNombre = (index, valor) => {
    setAlumnos((prev) => {
      const copia = [...prev];
      copia[index] = {
        ...copia[index],
        nombre_completo: valor,
      };
      return copia;
    });
  };

  const actualizarRespuesta = (index, idPregunta, valor) => {
    setAlumnos((prev) => {
      const copia = [...prev];
      copia[index] = {
        ...copia[index],
        respuestas: {
          ...copia[index].respuestas,
          [idPregunta]: valor,
        },
      };
      return copia;
    });
  };

  const eliminarFila = (index) => {
    setAlumnos((prev) => prev.filter((_, i) => i !== index));
  };

  const guardar = () => {
    const alumnosLimpios = alumnos.map((alumno) => ({
      id_alumno: alumno.id_alumno,
      nombre_completo: alumno.nombre_completo?.trim() ?? "",
      respuestas: alumno.respuestas ?? {},
    }));

    setGuardando(true);

    router.post(
      `/mis-examenes/${seccion.id_examen_colegio}/secciones/${seccion.id_seccion}/guardar-respuestas`,
      { alumnos: alumnosLimpios },
      {
        preserveScroll: true,
        onSuccess: () => {
          setMostrarModalExito(true);
        },
        onError: () => {
          alert("Ocurrió un error al guardar los datos.");
        },
        onFinish: () => {
          setGuardando(false);
        },
      }
    );
  };

  return (
    <PulsoLayout>
      <div className="p-4 sm:p-6">
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 bg-gradient-to-r from-slate-50 to-white p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-2xl font-bold text-slate-800">
                  {nombre_examen}
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  Sección {seccion.nombre_seccion}
                </p>
              </div>

              <button
                onClick={() => router.get(`/mis-examenes/${seccion.id_examen_colegio}/secciones`)}
                className="inline-flex items-center justify-center rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                Volver
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 p-6">
            <button
              onClick={agregarAlumno}
              className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Agregar alumno
            </button>

            <button
              onClick={guardar}
              disabled={guardando}
              className="inline-flex items-center justify-center rounded-xl bg-slate-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {guardando ? "Guardando..." : "Guardar cambios"}
            </button>
            <input
              type="file"
              id="importarExcel"
              accept=".xlsx,.xls"
              onChange={importarExcel}
              className="hidden"
            />
            <label
              htmlFor="importarExcel"
              className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              Importar Excel
            </label>
          </div>

          <div className="overflow-x-auto px-6 pb-6">
            <table className="min-w-full border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-600">
                  <th className="border border-slate-200 px-4 py-3 text-left">
                    Alumno
                  </th>

                  {preguntasValidas.map((pregunta, i) => (
                    <th
                      key={pregunta.id_pregunta}
                      className="border border-slate-200 px-3 py-3 text-center"
                    >
                      P{i + 1}
                    </th>
                  ))}

                  <th className="border border-slate-200 px-4 py-3 text-center">
                    Acción
                  </th>
                </tr>
              </thead>

              <tbody>
                {alumnos.map((alumno, index) => (
                  <tr key={alumno.id_alumno ?? `nuevo-${index}`} className="hover:bg-slate-50/60">
                    <td className="border border-slate-200 px-3 py-2">
                      <input
                        type="text"
                        value={alumno.nombre_completo}
                        onChange={(e) => actualizarNombre(index, e.target.value)}
                        className="w-64 rounded-lg border border-slate-300 px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        placeholder="Nombre del alumno"
                      />
                    </td>

                    {preguntasValidas.map((pregunta) => (
                      <td
                        key={pregunta.id_pregunta}
                        className="border border-slate-200 px-2 py-2"
                      >
                        <select
                          value={alumno.respuestas?.[pregunta.id_pregunta] || ""}
                          onChange={(e) =>
                            actualizarRespuesta(index, pregunta.id_pregunta, e.target.value)
                          }
                          className="w-16 rounded-lg border border-slate-300 px-2 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        >
                          <option value=""></option>
                          <option value="A">A</option>
                          <option value="B">B</option>
                          <option value="C">C</option>
                          <option value="D">D</option>
                        </select>
                      </td>
                    ))}

                    <td className="border border-slate-200 px-3 py-2 text-center">
                      <button
                        onClick={() => eliminarFila(index)}
                        className="rounded-lg border border-red-300 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50"
                      >
                        Quitar
                      </button>
                    </td>
                  </tr>
                ))}

                {alumnos.length === 0 && (
                  <tr>
                    <td
                      colSpan={preguntasValidas.length + 2}
                      className="border border-slate-200 px-4 py-10 text-center text-slate-500"
                    >
                      Aún no hay alumnos registrados en esta sección.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {guardando && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex flex-col items-center text-center">
              <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600"></div>
              <h2 className="text-lg font-bold text-slate-800">Guardando</h2>
              <p className="mt-2 text-sm text-slate-500">
                Espere un momento, se están guardando los datos...
              </p>
            </div>
          </div>
        </div>
      )}

      {mostrarModalExito && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex flex-col items-center text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-2xl text-green-600">
                ✓
              </div>
              <h2 className="text-lg font-bold text-slate-800">
                Guardado correctamente
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Los datos se guardaron satisfactoriamente.
              </p>

              <button
                onClick={() => setMostrarModalExito(false)}
                className="mt-5 inline-flex items-center justify-center rounded-xl bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700"
              >
                Aceptar
              </button>
            </div>
          </div>
        </div>
      )}
    </PulsoLayout>
  );
}