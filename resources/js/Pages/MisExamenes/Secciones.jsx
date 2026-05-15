import { Link, router } from "@inertiajs/react";
import { useState } from "react";
import PulsoLayout from "@/Layouts/PulsoLayout";

const estadoStyles = {
  borrador: "bg-amber-100 text-amber-700",
  en_proceso: "bg-blue-100 text-blue-700",
  enviado: "bg-emerald-100 text-emerald-700",
};

const opcionesSeccion = [
  "A",
  "B",
  "C",
  "D",
  "E",
  "F",
  "G",
  "H",
  "I",
  "J",
  "K",
  "L",
  "UNICA",
];

export default function Secciones({
  id_examen_colegio,
  secciones = [],
  nombre_examen,
}) {
  const [modalCrearOpen, setModalCrearOpen] = useState(false);
  const [nombreSeccion, setNombreSeccion] = useState("");
  const [guardandoSeccion, setGuardandoSeccion] = useState(false);
  const [errorSeccion, setErrorSeccion] = useState("");

  const [modalEnviarOpen, setModalEnviarOpen] = useState(false);
  const [seccionSeleccionada, setSeccionSeleccionada] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const [modalEliminarAbierto, setModalEliminarAbierto] = useState(false);
  const [seccionAEliminar, setSeccionAEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);

  const abrirModalCrear = () => {
    setNombreSeccion("");
    setErrorSeccion("");
    setModalCrearOpen(true);
  };


 const abrirModalEliminar = (id_seccion) => {
    setSeccionAEliminar(id_seccion);
    setModalEliminarAbierto(true);
  };

  const cerrarModalEliminar = () => {
    if (eliminando) return;
    setModalEliminarAbierto(false);
    setSeccionAEliminar(null);
  };

  const confirmarEliminar = () => {
    if (!seccionAEliminar) return;

    setEliminando(true);

    router.delete(
      `/mis-examenes/${id_examen_colegio}/secciones/${seccionAEliminar}`,
      {
        preserveScroll: true,
        onSuccess: () => {
          setModalEliminarAbierto(false);
          setSeccionAEliminar(null);
        },
        onFinish: () => {
          setEliminando(false);
        },
      }
    );
  };

  const cerrarModalCrear = () => {
    if (guardandoSeccion) return;
    setModalCrearOpen(false);
    setNombreSeccion("");
    setErrorSeccion("");
  };

  const crearSeccion = () => {
    if (!nombreSeccion) {
      setErrorSeccion("Debe seleccionar una sección.");
      return;
    }

    setGuardandoSeccion(true);
    setErrorSeccion("");

    router.post(
      `/mis-examenes/${id_examen_colegio}/secciones`,
      {
        nombre_seccion: nombreSeccion,
      },
      {
        preserveScroll: true,
        onError: (errors) => {
          setErrorSeccion(
            errors?.nombre_seccion || "No se pudo crear la sección."
          );
        },
        onFinish: () => {
          setGuardandoSeccion(false);
        },
        onSuccess: () => {
          setModalCrearOpen(false);
          setNombreSeccion("");
          setErrorSeccion("");
        },
      }
    );
  };

  const eliminarSeccion = (id_seccion) => {
    if (!confirm("¿Estás seguro de eliminar esta sección? Esta acción no se puede deshacer.")) {
      return;
    }

    router.delete(
      `/mis-examenes/${id_examen_colegio}/secciones/${id_seccion}`,
      {
        preserveScroll: true,
      }
    );
  };


  const abrirModalEnviar = (seccion) => {
    setSeccionSeleccionada(seccion);
    setModalEnviarOpen(true);
  };

  const cerrarModalEnviar = () => {
    if (enviando) return;
    setModalEnviarOpen(false);
    setSeccionSeleccionada(null);
  };

  const confirmarEnvio = () => {
    if (!seccionSeleccionada) return;

    setEnviando(true);

    router.post(
      `/mis-examenes/${id_examen_colegio}/secciones/${seccionSeleccionada.id_seccion}/enviar`,
      {},
      {
        preserveScroll: true,
        onFinish: () => {
          setEnviando(false);
          setModalEnviarOpen(false);
          setSeccionSeleccionada(null);
        },
      }
    );
  };

  const renderEstado = (estado) => {
    if (!estado) return "Sin estado";
    return estado === "en_proceso"
      ? "En proceso"
      : estado.charAt(0).toUpperCase() + estado.slice(1);
  };

  return (
    <PulsoLayout>
      <div className="p-4 sm:p-6">
        <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <h1 className="text-xl font-bold text-slate-800 sm:text-2xl">
                {nombre_examen || "Gestión de secciones"}
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Lista de secciones registradas para este examen.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              {/* <input
                type="text"
                placeholder="Buscar sección..."
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-72"
              /> */}
              <button
                onClick={() => window.history.back()}
                className="inline-flex items-center justify-center rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                Volver
              </button>
              <button
                onClick={abrirModalCrear}
                className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Crear sección
              </button>
            </div>
          </div>

          <div className="hidden overflow-x-auto lg:block">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-6 py-4 text-left font-semibold">Sección</th>
                  <th className="px-6 py-4 text-left font-semibold">Nivel</th>
                  <th className="px-6 py-4 text-left font-semibold">Grado</th>
                  <th className="px-6 py-4 text-left font-semibold">
                    Cantidad de alumnos
                  </th>
                  <th className="px-6 py-4 text-left font-semibold">Estado</th>
                  <th className="px-6 py-4 text-left font-semibold">Acciones</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200">
                {secciones.length > 0 ? (
                  secciones.map((seccion) => {
                    const bloqueado = seccion.estado === "enviado";

                    return (
                      <tr key={seccion.id_seccion} className="hover:bg-slate-50/70">
                        <td className="px-6 py-4">
                          <div className="font-semibold text-slate-800">
                            Sección {seccion.nombre_seccion}
                          </div>
                          <div className="text-xs text-slate-500">
                            Código: {seccion.codigo || `SEC-${seccion.id_seccion}`}
                          </div>
                        </td>

                        <td className="px-6 py-4 text-slate-700">
                          {seccion.nivel || "Primaria"}
                        </td>

                        <td className="px-6 py-4 text-slate-700">
                          {seccion.grado || "Segundo"}
                        </td>

                        <td className="px-6 py-4 text-slate-700">
                          {seccion.total_alumnos ?? 0}
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                              estadoStyles[seccion.estado] ||
                              "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {renderEstado(seccion.estado)}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              onClick={() => abrirModalEliminar(seccion.id_seccion)}
                              className="rounded-xl border border-red-300 px-4 py-2 text-center text-sm font-medium text-red-600 transition hover:bg-red-50"
                            >
                              Eliminar
                            </button>

                              {bloqueado ? (
                                <button
                                  disabled
                                  className="cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-4 py-2 text-center text-sm font-medium text-slate-400"
                                >
                                  Editar bloqueado
                                </button>
                              ) : (
                                <Link
                                  href={`/mis-examenes/${id_examen_colegio}/secciones/${seccion.id_seccion}/edit`}
                                  className="rounded-xl bg-blue-600 px-4 py-2 text-center text-sm font-medium text-white transition hover:bg-blue-700"
                                >
                                  Editar
                                </Link>
                              )}

                            {bloqueado ? (
                              <span className="inline-flex rounded-lg bg-emerald-100 px-3 py-2 text-xs font-semibold text-emerald-700">
                                Enviado
                              </span>
                            ) : (
                              <button
                                onClick={() => abrirModalEnviar(seccion)}
                                className="rounded-lg bg-slate-800 px-3 py-2 text-xs font-medium text-white transition hover:bg-slate-900"
                              >
                                Enviar
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center text-slate-500">
                      Aún no se han creado secciones para este examen.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="grid gap-4 p-4 lg:hidden sm:p-6">
            {secciones.length > 0 ? (
              secciones.map((seccion) => {
                const bloqueado = seccion.estado === "enviado";

                return (
                  <div
                    key={seccion.id_seccion}
                    className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="text-base font-bold text-slate-800">
                          Sección {seccion.nombre_seccion}
                        </h2>
                        <p className="mt-1 text-xs text-slate-500">
                          Código: {seccion.codigo || `SEC-${seccion.id_seccion}`}
                        </p>
                      </div>

                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                          estadoStyles[seccion.estado] ||
                          "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {renderEstado(seccion.estado)}
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-slate-500">Nivel</p>
                        <p className="font-medium text-slate-800">
                          {seccion.nivel || "Primaria"}
                        </p>
                      </div>

                      <div>
                        <p className="text-slate-500">Grado</p>
                        <p className="font-medium text-slate-800">
                          {seccion.grado || "Segundo"}
                        </p>
                      </div>

                      <div className="col-span-2">
                        <p className="text-slate-500">Cantidad de alumnos</p>
                        <p className="font-medium text-slate-800">
                          {seccion.total_alumnos ?? 0}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
                      <button
                        onClick={() => abrirModalEliminar(seccion.id_seccion)}
                        className="rounded-xl border border-red-300 px-4 py-2 text-center text-sm font-medium text-red-600 transition hover:bg-red-50"
                      >
                        Eliminar
                      </button>

                      {bloqueado ? (
                        <button
                          disabled
                          className="cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-4 py-2 text-center text-sm font-medium text-slate-400"
                        >
                          Editar bloqueado
                        </button>
                      ) : (
                        <Link
                          href={`/mis-examenes/${id_examen_colegio}/secciones/${seccion.id_seccion}/edit`}
                          className="rounded-xl bg-blue-600 px-4 py-2 text-center text-sm font-medium text-white transition hover:bg-blue-700"
                        >
                          Editar
                        </Link>
                        
                      )}

                      {bloqueado ? (
                        <span className="inline-flex items-center justify-center rounded-xl bg-emerald-100 px-4 py-2 text-center text-sm font-semibold text-emerald-700">
                          Enviado
                        </span>
                      ) : (
                        <button
                          onClick={() => abrirModalEnviar(seccion)}
                          className="rounded-xl bg-slate-800 px-4 py-2 text-center text-sm font-medium text-white transition hover:bg-slate-900"
                        >
                          Enviar
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                <p className="text-sm text-slate-500">
                  Aún no se han creado secciones para este examen.
                </p>

                <button
                  onClick={abrirModalCrear}
                  className="mt-4 inline-flex rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  Crear primera sección
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {modalCrearOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-100">
              <svg
                className="h-7 w-7 text-blue-600"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 4v16m8-8H4"
                />
              </svg>
            </div>

            <div className="mt-4 text-center">
              <h2 className="text-xl font-bold text-slate-800">
                Crear nueva sección
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Seleccione la sección que desea registrar para este examen.
              </p>
            </div>

            <div className="mt-6">
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Sección
              </label>

              <select
                value={nombreSeccion}
                onChange={(e) => setNombreSeccion(e.target.value)}
                className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              >
                <option value="">Seleccione una sección</option>
                {opcionesSeccion.map((opcion) => (
                  <option key={opcion} value={opcion}>
                    {opcion}
                  </option>
                ))}
              </select>

              {errorSeccion && (
                <p className="mt-2 text-sm font-medium text-red-600">
                  {errorSeccion}
                </p>
              )}
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={cerrarModalCrear}
                disabled={guardandoSeccion}
                className="flex-1 rounded-xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancelar
              </button>

              <button
                onClick={crearSeccion}
                disabled={guardandoSeccion}
                className="flex-1 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {guardandoSeccion ? "Guardando..." : "Crear sección"}
              </button>
            </div>
          </div>
        </div>
      )}

      {modalEnviarOpen && (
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
                ¿Está seguro de enviar la información?
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                La sección{" "}
                <span className="font-semibold text-slate-700">
                  {seccionSeleccionada?.nombre_seccion}
                </span>{" "}
                será marcada como enviada y ya no podrá modificar las respuestas
                posteriormente.
              </p>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={cerrarModalEnviar}
                disabled={enviando}
                className="flex-1 rounded-xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancelar
              </button>

              <button
                onClick={confirmarEnvio}
                disabled={enviando}
                className="flex-1 rounded-xl bg-slate-800 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {enviando ? "Enviando..." : "Sí, enviar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {modalEliminarAbierto && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
    <div
      className={`w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl transition-all duration-300 ${
        modalEliminarAbierto
          ? "scale-100 opacity-100"
          : "scale-95 opacity-0"
      }`}
    >
      <div className="flex flex-col items-center text-center">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-2xl text-red-600">
                  !
                </div>

                <h2 className="text-lg font-bold text-slate-800">
                  Confirmar eliminación
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  ¿Estás seguro de eliminar esta sección? Esta acción no se puede
                  deshacer.
                </p>

                <div className="mt-6 flex w-full gap-3">
                  <button
                    onClick={cerrarModalEliminar}
                    disabled={eliminando}
                    className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Cancelar
                  </button>

                  <button
                    onClick={confirmarEliminar}
                    disabled={eliminando}
                    className="flex-1 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {eliminando ? "Eliminando..." : "Sí, eliminar"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
    </PulsoLayout>
  );
}