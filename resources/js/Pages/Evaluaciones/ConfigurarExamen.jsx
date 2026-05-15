import { Link, router } from "@inertiajs/react";
import { useState } from "react";
import PulsoLayout from "@/Layouts/PulsoLayout";

export default function ConfigurarExamen({
  examen,
  nombre_examen,
  preguntas: preguntasIniciales = [],
  competencias = [],
  capacidades = [],
}) {
  const generarPreguntas = (cantidad) => {
    const arr = [];
    for (let i = 1; i <= cantidad; i++) {
      arr.push({
        numero_pregunta: i,
        id_competencia: "",
        id_capacidad: "",
        clave_correcta: "",
        puntaje: "",
      });
    }
    return arr;
  };

  const [preguntas, setPreguntas] = useState(
    preguntasIniciales.length > 0
      ? preguntasIniciales.map((pregunta) => ({
          numero_pregunta: pregunta.numero_pregunta,
          id_competencia: pregunta.id_competencia ?? "",
          id_capacidad: pregunta.id_capacidad ?? "",
          clave_correcta: pregunta.clave_correcta ?? "",
          puntaje: pregunta.puntaje ?? "",
        }))
      : generarPreguntas(Number(examen?.cantidad_preguntas || 0))
  );

  const [guardando, setGuardando] = useState(false);

  const [modalAdvertencia, setModalAdvertencia] = useState(false);
  const [mensajeAdvertencia, setMensajeAdvertencia] = useState("");

  const [modalGuardado, setModalGuardado] = useState(false);
  const [estadoGuardado, setEstadoGuardado] = useState("idle");
  const [mensajeGuardado, setMensajeGuardado] = useState("");

  const agregarPregunta = () => {
    setPreguntas([
      ...preguntas,
      {
        numero_pregunta: preguntas.length + 1,
        id_competencia: "",
        id_capacidad: "",
        clave_correcta: "",
        puntaje: "",
      },
    ]);
  };

  const quitarPregunta = (index) => {
    const copia = [...preguntas];
    copia.splice(index, 1);

    const renumeradas = copia.map((item, i) => ({
      ...item,
      numero_pregunta: i + 1,
    }));

    setPreguntas(renumeradas);
  };

  const actualizarCampo = (index, campo, valor) => {
    const copia = [...preguntas];
    copia[index][campo] = valor;

    if (campo === "id_competencia") {
      copia[index].id_capacidad = "";
    }

    setPreguntas(copia);
  };

  const guardarConfiguracion = () => {
    const hayIncompletas = preguntas.some(
      (pregunta) =>
        !pregunta.numero_pregunta ||
        !pregunta.id_competencia ||
        !pregunta.id_capacidad ||
        !pregunta.clave_correcta ||
        pregunta.puntaje === "" ||
        Number(pregunta.puntaje) < 0
    );

    if (hayIncompletas) {
      setMensajeAdvertencia(
        "Debe completar todos los campos de cada pregunta, incluido el puntaje, antes de guardar la configuración."
      );
      setModalAdvertencia(true);
      return;
    }

    setGuardando(true);
    setModalGuardado(true);
    setEstadoGuardado("loading");
    setMensajeGuardado("Guardando configuración del examen...");

    router.post(
      `/evaluaciones/${examen.id_examen}/preguntas`,
      {
        preguntas: preguntas.map((pregunta) => ({
          ...pregunta,
          puntaje: parseInt(pregunta.puntaje),
        })),
      },
      {
        preserveScroll: true,
        onSuccess: () => {
          setEstadoGuardado("success");
          setMensajeGuardado(
            "La configuración del examen se guardó correctamente."
          );

          setTimeout(() => {
            setModalGuardado(false);
            setEstadoGuardado("idle");
            setMensajeGuardado("");
          }, 2000);
        },
        onError: () => {
          setEstadoGuardado("error");
          setMensajeGuardado("Ocurrió un error al guardar la configuración.");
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
        <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 p-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-800">
                {nombre_examen}
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Configuración de preguntas del examen
              </p>
            </div>

            <Link
              href="/evaluaciones"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 19l-7-7 7-7"
                />
              </svg>
              Volver
            </Link>
          </div>

          <div className="flex flex-wrap gap-3 p-6">
            <button
              onClick={agregarPregunta}
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Agregar pregunta
            </button>

            <button
              onClick={guardarConfiguracion}
              disabled={guardando}
              className="rounded-xl bg-slate-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {guardando ? "Guardando..." : "Guardar configuración"}
            </button>
          </div>

          <div className="overflow-x-auto px-6 pb-6">
            <table className="min-w-full border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-600">
                  <th className="border border-slate-200 px-4 py-3 text-center">
                    N°
                  </th>
                  <th className="border border-slate-200 px-4 py-3 text-left">
                    Competencia
                  </th>
                  <th className="border border-slate-200 px-4 py-3 text-left">
                    Capacidad
                  </th>
                  <th className="border border-slate-200 px-4 py-3 text-center">
                    Clave correcta
                  </th>
                  <th className="border border-slate-200 px-4 py-3 text-center">
                    Puntaje
                  </th>
                  <th className="border border-slate-200 px-4 py-3 text-center">
                    Acción
                  </th>
                </tr>
              </thead>

              <tbody>
                {preguntas.map((pregunta, index) => {
                  const capacidadesFiltradas = capacidades.filter(
                    (capacidad) =>
                      String(capacidad.id_competencia) ===
                      String(pregunta.id_competencia)
                  );

                  return (
                    <tr key={index}>
                      <td className="border border-slate-200 px-4 py-2 text-center font-semibold">
                        {pregunta.numero_pregunta}
                      </td>

                      <td className="border border-slate-200 px-3 py-2">
                        <select
                          value={pregunta.id_competencia}
                          onChange={(e) =>
                            actualizarCampo(index, "id_competencia", e.target.value)
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
                        >
                          <option value="">Seleccione</option>
                          {competencias.map((competencia) => (
                            <option
                              key={competencia.id_competencia}
                              value={competencia.id_competencia}
                            >
                              {competencia.nombre_competencia}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="border border-slate-200 px-3 py-2">
                        <select
                          value={pregunta.id_capacidad}
                          onChange={(e) =>
                            actualizarCampo(index, "id_capacidad", e.target.value)
                          }
                          disabled={!pregunta.id_competencia}
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 disabled:bg-slate-100 disabled:text-slate-400"
                        >
                          <option value="">
                            {pregunta.id_competencia
                              ? "Seleccione"
                              : "Primero elija competencia"}
                          </option>
                          {capacidadesFiltradas.map((capacidad) => (
                            <option
                              key={capacidad.id_capacidad}
                              value={capacidad.id_capacidad}
                            >
                              {capacidad.nombre_capacidad}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="border border-slate-200 px-3 py-2">
                        <select
                          value={pregunta.clave_correcta}
                          onChange={(e) =>
                            actualizarCampo(index, "clave_correcta", e.target.value)
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
                        >
                          <option value="">Seleccione</option>
                          <option value="A">A</option>
                          <option value="B">B</option>
                          <option value="C">C</option>
                          <option value="D">D</option>
                        </select>
                      </td>

                      <td className="border border-slate-200 px-3 py-2">
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={pregunta.puntaje}
                          onChange={(e) => {
                            const valor = e.target.value;

                            if (valor === "" || Number(valor) >= 0) {
                              actualizarCampo(index, "puntaje", valor);
                            }
                          }}
                          placeholder="0"
                          className="w-24 rounded-lg border border-slate-300 px-3 py-2 text-center outline-none focus:border-blue-500"
                        />
                      </td>

                      <td className="border border-slate-200 px-3 py-2 text-center">
                        <button
                          onClick={() => quitarPregunta(index)}
                          className="rounded-lg border border-red-300 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50"
                        >
                          Quitar
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {preguntas.length === 0 && (
                  <tr>
                    <td
                      colSpan="6"
                      className="border border-slate-200 px-4 py-10 text-center text-slate-500"
                    >
                      Aún no se han configurado preguntas para este examen.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {modalAdvertencia && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100">
              <svg
                className="h-7 w-7 text-amber-600"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v4m0 4h.01M10.29 3.86l-7.5 13A1 1 0 003.66 18h16.68a1 1 0 00.87-1.5l-7.5-13a1 1 0 00-1.74 0z"
                />
              </svg>
            </div>

            <div className="mt-4 text-center">
              <h2 className="text-xl font-bold text-slate-800">
                Campos incompletos
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                {mensajeAdvertencia}
              </p>
            </div>

            <div className="mt-6">
              <button
                onClick={() => setModalAdvertencia(false)}
                className="w-full rounded-xl bg-slate-800 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-900"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}

      {modalGuardado && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex flex-col items-center justify-center text-center">
              {estadoGuardado === "loading" && (
                <>
                  <div className="mb-4 h-14 w-14 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600"></div>
                  <h2 className="text-xl font-bold text-slate-800">
                    Guardando configuración
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    {mensajeGuardado}
                  </p>
                </>
              )}

              {estadoGuardado === "success" && (
                <>
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100">
                    <svg
                      className="h-7 w-7 text-emerald-600"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                  <h2 className="text-xl font-bold text-slate-800">
                    ¡Guardado exitosamente!
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    {mensajeGuardado}
                  </p>
                </>
              )}

              {estadoGuardado === "error" && (
                <>
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
                    <svg
                      className="h-7 w-7 text-red-600"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </div>
                  <h2 className="text-xl font-bold text-slate-800">
                    Ocurrió un error
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    {mensajeGuardado}
                  </p>

                  <button
                    onClick={() => {
                      setModalGuardado(false);
                      setEstadoGuardado("idle");
                      setMensajeGuardado("");
                    }}
                    className="mt-6 w-full rounded-xl bg-slate-800 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-900"
                  >
                    Cerrar
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </PulsoLayout>
  );
}