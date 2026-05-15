import { router, usePage } from "@inertiajs/react";
import { useMemo, useState, useRef, useEffect } from "react";
import PulsoLayout from "@/Layouts/PulsoLayout";
import ReporteBarChart from "@/Components/ReporteBarChart";

export default function Index() {
  const { props } = usePage();

  const user = props.auth?.user;
  const [generando, setGenerando] = useState(false);
  const filtrosIniciales = props.filtrosIniciales || {};

   const [filtros, setFiltros] = useState({
    year: filtrosIniciales.year || "",
    school_id: filtrosIniciales.school_id || "",
    distrito: filtrosIniciales.distrito || "",
    gestion: filtrosIniciales.gestion || "",
    nivel: filtrosIniciales.nivel || "",
    area: filtrosIniciales.area || "",
    grado: filtrosIniciales.grado || "",
    fase: filtrosIniciales.fase || "",
  });

  const colegios = props.colegios || [];
  const areas = props.areas || [];
  const detalleCompetencias = props.detalleCompetencias || [];
  const distritos = props.distritos || [];

  const colegiosFiltrados = colegios.filter((colegio) => {
    const coincideDistrito =
      !filtros.distrito ||
      colegio.distrito?.toLowerCase() === filtros.distrito.toLowerCase();

    const gestion = colegio.gestion?.toLowerCase() || "";

    const coincideGestion =
      !filtros.gestion ||
      (filtros.gestion === "PUBLICA" && gestion.includes("pública")) ||
      (filtros.gestion === "PRIVADA" && gestion === "privada");

    return coincideDistrito && coincideGestion;
  });
  const esDirector = user?.id_role === 3;

  const kpis = props.kpis || {};
  const tabla = props.tabla || [];
  const grafico = props.grafico || [];

 

  const [tipoReporte, setTipoReporte] = useState(
    filtrosIniciales.tipoReporte || "general"
  );

  const opcionesTipoReporte = useMemo(() => {
    if (esDirector) {
      return [
        { value: "alumno", label: "Por alumno" },
        { value: "seccion", label: "Por sección" },
        { value: "general", label: "Todo el colegio" },
      ];
    }

    return [
      { value: "alumno", label: "Por alumno" },
      { value: "seccion", label: "Por sección" },
      { value: "general", label: "Por colegio" },
    ];
  }, [esDirector]);

  const handleFiltroChange = (e) => {
    const { name, value } = e.target;

    setFiltros((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleGenerarReporte = () => {
    setGenerando(true);

    router.get(
      route("reportes.index"),
      {
        ...filtros,
        tipoReporte,
      },
      {
        preserveState: true,
        replace: true,
        onFinish: () => {
          setGenerando(false);
        },
      }
    );
  };

  const handleLimpiar = () => {
    const nuevosFiltros = {
      year: "",
      school_id: "",
      distrito: "",
      gestion: "",
      nivel: "",
      area: "",
      grado: "",
      fase: "",
    };

    setFiltros(nuevosFiltros);
    setTipoReporte("general");

    router.get(
      route("reportes.index"),
      {
        ...nuevosFiltros,
        tipoReporte: "general",
      },
      {
        preserveState: true,
        replace: true,
      }
    );
  };

  return (
    <PulsoLayout>
      <div className="p-4 sm:p-6">
        <div className="space-y-6">
          <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 p-6">
              <h2 className="text-lg font-semibold text-slate-800">
                Filtros del reporte
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Selecciona los criterios para generar el reporte.
              </p>
            </div>

            <div className="grid gap-4 p-6 sm:grid-cols-2 xl:grid-cols-5">
              <SelectField
                label="Año"
                name="year"
                value={filtros.year}
                onChange={handleFiltroChange}
                options={[
                  { value: "", label: "Todos" },
                  { value: "2025", label: "2025" },
                  { value: "2026", label: "2026" },
                ]}
              />

              <SelectField
                label="Tipo de reporte"
                name="tipoReporte"
                value={tipoReporte}
                onChange={(e) => setTipoReporte(e.target.value)}
                options={opcionesTipoReporte}
              />

              <SelectField
                label="Nivel"
                name="nivel"
                value={filtros.nivel}
                onChange={handleFiltroChange}
                options={[
                  { value: "", label: "Todos" },
                  { value: "Primaria", label: "Primaria" },
                  { value: "Secundaria", label: "Secundaria" },
                ]}
              />

              <SelectField
                label="Área"
                name="area"
                value={filtros.area}
                onChange={handleFiltroChange}
                options={[
                  { value: "", label: "Todas" },
                  ...areas.map((area) => ({
                    value: area.id_area,
                    label: area.nombre_area,
                  })),
                ]}
              />

              <SelectField
                label="Grado"
                name="grado"
                value={filtros.grado}
                onChange={handleFiltroChange}
                options={[
                  { value: "", label: "Todos" },
                  { value: "Segundo", label: "2°" },
                  { value: "Cuarto", label: "4°" },
                  { value: "Sexto", label: "6°" },
                ]}
              />

              <SelectField
                label="Fase"
                name="fase"
                value={filtros.fase}
                onChange={handleFiltroChange}
                options={[
                  { value: "", label: "Todas" },
                  { value: "Entrada", label: "Entrada" },
                  { value: "Proceso", label: "Proceso" },
                  { value: "Salida", label: "Salida" },
                ]}
              />
              {!esDirector && (
                  <>
                    <SelectField
                      label="Distrito"
                      name="distrito"
                      value={filtros.distrito}
                      onChange={(e) =>
                        setFiltros((prev) => ({
                          ...prev,
                          distrito: e.target.value,
                          school_id: "",
                        }))
                      }
                      options={[
                        { value: "", label: "Todos" },
                        ...distritos.map((item) => ({
                          value: item.distrito,
                          label: item.distrito,
                        })),
                      ]}
                    />

                    <SelectField
                      label="Gestión"
                      name="gestion"
                      value={filtros.gestion}
                      onChange={(e) =>
                        setFiltros((prev) => ({
                          ...prev,
                          gestion: e.target.value,
                          school_id: "",
                        }))
                      }
                      options={[
                        { value: "", label: "Todas" },
                        { value: "PUBLICA", label: "Públicas" },
                        { value: "PRIVADA", label: "Privadas" },
                      ]}
                    />

                    <AutocompleteColegio
                      colegios={colegiosFiltrados}
                      value={filtros.school_id}
                      onChange={(value) =>
                        setFiltros((prev) => ({
                          ...prev,
                          school_id: value,
                        }))
                      }
                    />
                  </>
                )}
            </div>

            <div className="flex flex-col gap-3 border-t border-slate-200 p-6 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={handleLimpiar}
                className="rounded-2xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Limpiar filtros
              </button>

              <button
                type="button"
                onClick={handleGenerarReporte}
                disabled={generando}
                className="rounded-2xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {generando ? "Generando..." : "Generar reporte"}
              </button>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 p-6">
              <h2 className="text-lg font-semibold text-slate-800">
                Resultado general
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Resultado consolidado según los filtros seleccionados.
              </p>
            </div>

            <div className="grid gap-6 p-6 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <div className="flex min-h-[350px] items-center justify-center">
                  {grafico.length > 0 ? (
                    <ReporteBarChart data={grafico} />
                  ) : (
                    <p className="text-sm text-slate-500">
                      No hay datos disponibles para mostrar la gráfica.
                    </p>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-700">
                  Resumen general
                </h3>

                <div className="space-y-3">
                  <ResumenCompetencia
                    label="Previo al Inicio"
                    cantidad={calcularCantidad(kpis.previoInicio, kpis.totalEvaluados)}
                    porcentaje={kpis.previoInicio ?? 0}
                    color="bg-rose-100 text-rose-700"
                  />

                  <ResumenCompetencia
                    label="En Inicio"
                    cantidad={calcularCantidad(kpis.enInicio, kpis.totalEvaluados)}
                    porcentaje={kpis.enInicio ?? 0}
                    color="bg-orange-100 text-orange-700"
                  />

                  <ResumenCompetencia
                    label="En Proceso"
                    cantidad={calcularCantidad(kpis.enProceso, kpis.totalEvaluados)}
                    porcentaje={kpis.enProceso ?? 0}
                    color="bg-amber-100 text-amber-700"
                  />

                  <ResumenCompetencia
                    label="Adecuado"
                    cantidad={calcularCantidad(kpis.adecuado, kpis.totalEvaluados)}
                    porcentaje={kpis.adecuado ?? 0}
                    color="bg-emerald-100 text-emerald-700"
                  />

                  <div className="mt-5 border-t border-slate-200 pt-4">
                    <div className="flex items-center justify-between text-sm font-semibold text-slate-700">
                      <span>Total evaluados</span>
                      <span>{kpis.totalEvaluados ?? 0}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {detalleCompetencias.map((competencia) => (
            <div
              key={competencia.id_competencia}
              className="rounded-3xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="border-b border-slate-200 p-6">
                <h2 className="text-lg font-semibold text-slate-800">
                  {competencia.nombre_competencia}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Resultado específico por competencia.
                </p>
              </div>

              <div className="grid gap-6 p-6 lg:grid-cols-3">
                <div className="lg:col-span-2">
                  <div className="flex min-h-[350px] items-center justify-center">
                    {competencia.grafico?.length > 0 ? (
                      <ReporteBarChart data={competencia.grafico} />
                    ) : (
                      <p className="text-sm text-slate-500">
                        No hay datos para esta competencia.
                      </p>
                    )}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-700">
                    Resumen
                  </h3>

                  <div className="space-y-3">
                    <ResumenCompetencia
                      label="Previo al Inicio"
                      cantidad={calcularCantidad(
                        competencia.resumen?.previoInicio,
                        competencia.resumen?.totalEvaluados
                      )}
                      porcentaje={competencia.resumen?.previoInicio ?? 0}
                      color="bg-rose-100 text-rose-700"
                    />

                    <ResumenCompetencia
                      label="En Inicio"
                      cantidad={calcularCantidad(
                        competencia.resumen?.enInicio,
                        competencia.resumen?.totalEvaluados
                      )}
                      porcentaje={competencia.resumen?.enInicio ?? 0}
                      color="bg-orange-100 text-orange-700"
                    />

                    <ResumenCompetencia
                      label="En Proceso"
                      cantidad={calcularCantidad(
                        competencia.resumen?.enProceso,
                        competencia.resumen?.totalEvaluados
                      )}
                      porcentaje={competencia.resumen?.enProceso ?? 0}
                      color="bg-amber-100 text-amber-700"
                    />

                    <ResumenCompetencia
                      label="Adecuado"
                      cantidad={calcularCantidad(
                        competencia.resumen?.adecuado,
                        competencia.resumen?.totalEvaluados
                      )}
                      porcentaje={competencia.resumen?.adecuado ?? 0}
                      color="bg-emerald-100 text-emerald-700"
                    />

                    <div className="mt-5 border-t border-slate-200 pt-4">
                      <div className="flex items-center justify-between text-sm font-semibold text-slate-700">
                        <span>Total evaluados</span>
                        <span>{competencia.resumen?.totalEvaluados ?? 0}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}

          <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 p-6">
              <h2 className="text-lg font-semibold text-slate-800">
                Tabla de resultados
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Resultados por competencias y logro obtenido.
              </p>
            </div>

            <div className="overflow-x-auto p-6">
              <table className="min-w-full border-separate border-spacing-y-2">
                <thead>
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Nombre
                    </th>

                    {tabla?.[0]?.competencias?.map((competencia) => (
                      <th
                        key={competencia.id_competencia}
                        className="min-w-[220px] px-4 py-3 text-center text-[11px] font-semibold text-slate-500"
                      >
                        <div className="mx-auto max-w-[220px] leading-5">
                          {competencia.nombre_competencia}
                        </div>
                      </th>
                    ))}

                    <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Logro obtenido
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {tabla.length > 0 ? (
                    tabla.map((item, index) => (
                      <tr key={index} className="rounded-2xl bg-slate-50">
                        <td className="px-4 py-3 text-sm font-medium text-slate-700">
                          {item.nombre}
                        </td>

                        {item.competencias?.map((competencia) => (
                          <td
                            key={competencia.id_competencia}
                            className="px-4 py-3 text-center text-sm text-slate-700"
                            title={competencia.nombre_competencia}
                          >
                            <div className="font-semibold text-slate-800">
                              {competencia.promedio}%
                            </div>

                            <div className="mt-2 flex justify-center">
                              <span
                                className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getColorByNivel(
                                  competencia.logro
                                )}`}
                              >
                                {competencia.logro}
                              </span>
                            </div>
                          </td>
                        ))}

                        <td className="px-4 py-3 text-center text-sm">
                          <div className="font-semibold text-slate-800">
                            {item.promedio}%
                          </div>

                          <div className="mt-2 flex justify-center">
                            <span
                              className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getColorByNivel(
                                item.logro
                              )}`}
                            >
                              {item.logro}
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="20"
                        className="px-4 py-10 text-center text-sm text-slate-500"
                      >
                        No se encontraron resultados para los filtros seleccionados.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      {generando && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl">
            <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600"></div>

            <h2 className="text-lg font-bold text-slate-800">
              Generando reporte
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Espere un momento, se están procesando los resultados...
            </p>
          </div>
        </div>
      )}
    </PulsoLayout>
  );
}

function SelectField({ label, name, value, onChange, options }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>

      <select
        name={name}
        value={value}
        onChange={onChange}
        className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function ResumenCompetencia({ label, cantidad, porcentaje, color }) {
  return (
    <div className="rounded-xl bg-white p-3 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-slate-700">{label}</span>

        <span className={`rounded-full px-2 py-1 text-xs font-semibold ${color}`}>
          {Number(porcentaje ?? 0).toFixed(2)}%
        </span>
      </div>

      <div className="mt-2 text-xs text-slate-500">
        {cantidad ?? 0} estudiantes
      </div>
    </div>
  );
}

function calcularCantidad(porcentaje, total) {
  const p = Number(porcentaje ?? 0);
  const t = Number(total ?? 0);

  return Math.round((p * t) / 100);
}

function getColorByNivel(nivel) {
  switch (nivel) {
    case "Previo al Inicio":
      return "bg-rose-100 text-rose-700";
    case "En Inicio":
      return "bg-orange-100 text-orange-700";
    case "En Proceso":
      return "bg-amber-100 text-amber-700";
    case "Adecuado":
      return "bg-emerald-100 text-emerald-700";
    default:
      return "bg-slate-100 text-slate-700";
  }
}

function AutocompleteColegio({ colegios, value, onChange }) {
  const [search, setSearch] = useState("");
  const [showOptions, setShowOptions] = useState(false);
  const contenedorRef = useRef(null);

  useEffect(() => {
    const cerrarAlHacerClickAfuera = (e) => {
      if (
        contenedorRef.current &&
        !contenedorRef.current.contains(e.target)
      ) {
        setShowOptions(false);
      }
    };

    document.addEventListener("mousedown", cerrarAlHacerClickAfuera);

    return () => {
      document.removeEventListener("mousedown", cerrarAlHacerClickAfuera);
    };
  }, []);

  const filtered = colegios.filter((c) =>
    c.school.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelect = (colegio) => {
    setSearch(colegio.school);
    onChange(colegio.id_school);
    setShowOptions(false);
  };

  return (
    <div ref={contenedorRef} className="relative">
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        Colegio
      </label>

      <input
        type="text"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setShowOptions(true);
        }}
        onFocus={() => setShowOptions(true)}
        placeholder="Buscar colegio..."
        className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />

      {showOptions && (
        <div className="absolute z-20 mt-2 max-h-60 w-full overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-lg">
          <div
            onClick={() => {
              setSearch("Todos");
              onChange("");
              setShowOptions(false);
            }}
            className="cursor-pointer px-4 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-50"
          >
            Todos
          </div>

          {filtered.length > 0 ? (
            filtered.map((colegio) => (
              <div
                key={colegio.id_school}
                onClick={() => handleSelect(colegio)}
                className="cursor-pointer px-4 py-2 text-sm hover:bg-blue-50"
              >
                {colegio.school}
              </div>
            ))
          ) : (
            <div className="px-4 py-2 text-sm text-slate-500">
              No encontrado
            </div>
          )}
        </div>
      )}
    </div>
  );
}