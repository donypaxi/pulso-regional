<?php

namespace App\Http\Controllers;

use App\Models\Alumno;
use App\Models\NivelLogro;
use App\Models\Pregunta;
use App\Models\Respuesta;
use App\Models\Seccion;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class ReporteController extends Controller
{
    private function obtenerNivelLogro($porcentaje)
    {
        return NivelLogro::where('porcentaje_min', '<=', $porcentaje)
            ->where('porcentaje_max', '>=', $porcentaje)
            ->orderBy('orden', 'asc')
            ->first();
    }

    public function reportePorAlumno($id_examen_colegio, $id_seccion)
    {
        $seccion = \App\Models\Seccion::with([
            'examenColegio.examen.area',
            'examenColegio.examen.nivel',
            'examenColegio.examen.grado',
            'examenColegio.examen.etapa',
            'examenColegio.examen.year',
        ])
            ->where('id_seccion', $id_seccion)
            ->where('id_examen_colegio', $id_examen_colegio)
            ->firstOrFail();

        $examen = $seccion->examenColegio->examen;

        $nombreExamen =
            $examen->area->nombre_area . ' - ' .
            $examen->nivel->nombre_nivel . ' - ' .
            $examen->grado->nombre_grado . ' - ' .
            $examen->etapa->nombre_etapa . ' - ' .
            $examen->year->nombre_year;

        $preguntas = \App\Models\Pregunta::with('competencia')
            ->where('id_examen', $examen->id_examen)
            ->orderBy('numero_pregunta', 'asc')
            ->get();

        $competencias = $preguntas
            ->groupBy('id_competencia')
            ->map(function ($grupo) {
                $primera = $grupo->first();

                return [
                    'id_competencia' => $primera->id_competencia,
                    'nombre_competencia' => optional($primera->competencia)->nombre_competencia ?? 'Sin competencia',
                    'puntaje_maximo' => (int) $grupo->sum('puntaje'),
                ];
            })
            ->values();

        $alumnos = \App\Models\Alumno::where('id_seccion', $id_seccion)
            ->orderBy('nombre_completo', 'asc')
            ->get();

        $reporte = $alumnos->map(function ($alumno) use ($preguntas, $competencias) {
            $respuestas = \App\Models\Respuesta::where('id_alumno', $alumno->id_alumno)
                ->get()
                ->keyBy('id_pregunta');

            $detalleCompetencias = [];
            $puntajeTotalObtenido = 0;
            $puntajeTotalMaximo = 0;

            foreach ($competencias as $competencia) {
                $preguntasCompetencia = $preguntas->where('id_competencia', $competencia['id_competencia']);

                $puntajeObtenido = 0;
                $puntajeMaximo = (int) $preguntasCompetencia->sum('puntaje');

                foreach ($preguntasCompetencia as $pregunta) {
                    $respuestaAlumno = $respuestas->get($pregunta->id_pregunta);

                    if (
                        $respuestaAlumno &&
                        $respuestaAlumno->respuesta === $pregunta->clave_correcta
                    ) {
                        $puntajeObtenido += (int) $pregunta->puntaje;
                    }
                }

                $porcentaje = $puntajeMaximo > 0
                    ? round(($puntajeObtenido / $puntajeMaximo) * 100, 2)
                    : 0;

                $nivel = $this->obtenerNivelLogro($porcentaje);

                $detalleCompetencias[] = [
                    'id_competencia' => $competencia['id_competencia'],
                    'nombre_competencia' => $competencia['nombre_competencia'],
                    'puntaje_obtenido' => $puntajeObtenido,
                    'puntaje_maximo' => $puntajeMaximo,
                    'porcentaje' => $porcentaje,
                    'nivel_logro' => $nivel ? $nivel->nombre_nivel : '-',
                ];

                $puntajeTotalObtenido += $puntajeObtenido;
                $puntajeTotalMaximo += $puntajeMaximo;
            }

            $porcentajeTotal = $puntajeTotalMaximo > 0
                ? round(($puntajeTotalObtenido / $puntajeTotalMaximo) * 100, 2)
                : 0;

            $nivelTotal = $this->obtenerNivelLogro($porcentajeTotal);

            return [
                'id_alumno' => $alumno->id_alumno,
                'nombre_alumno' => $alumno->nombre_completo,
                'competencias' => $detalleCompetencias,
                'total' => [
                    'puntaje_obtenido' => $puntajeTotalObtenido,
                    'puntaje_maximo' => $puntajeTotalMaximo,
                    'porcentaje' => $porcentajeTotal,
                    'nivel_logro' => $nivelTotal ? $nivelTotal->nombre_nivel : '-',
                ],
            ];
        });

        return \Inertia\Inertia::render('Reportes/ReportePorAlumno', [
            'nombre_examen' => $nombreExamen,
            'seccion' => $seccion,
            'competencias' => $competencias,
            'reporte' => $reporte,
        ]);
    }
    public function index(Request $request)
    {
        $user = auth()->user();

        $filtros = [
            'tipoReporte' => $request->get('tipoReporte', 'general'),
            'year'        => $request->get('year', ''),
            'nivel'       => $request->get('nivel', ''),
            'school_id'   => $request->get('school_id', ''),
            'area'        => $request->get('area', ''),
            'grado'       => $request->get('grado', ''),
            'distrito'    => $request->get('distrito', ''),
            'gestion'     => $request->get('gestion', ''),
            'fase'        => $request->get('fase', ''),
        ];

        $colegios = DB::table('schools')
            ->select('id_school', 'school', 'distrito', 'gestion')
            ->orderBy('school')
            ->get();

        $areas = DB::table('areas')
            ->select('id_area', 'nombre_area')
            ->orderBy('nombre_area')
            ->get();

        $distritos = DB::table('schools')
            ->whereNotNull('distrito')
            ->where('distrito', '<>', '')
            ->select('distrito')
            ->distinct()
            ->orderBy('distrito')
            ->get();

        $tieneFiltros = $request->hasAny([
            'year',
            'nivel',
            'area',
            'grado',
            'fase',
            'school_id',
            'distrito',
            'gestion',
        ]);

        if (!$tieneFiltros) {
            return Inertia::render('Reportes/Index', [
                'filtrosIniciales'   => $filtros,
                'colegios'           => $colegios,
                'distritos'          => $distritos,
                'areas'              => $areas,
                'kpis'               => [],
                'tabla'              => [],
                'grafico'            => [],
                'detalleCompetencias'=> [],
                'tieneFiltros'       => false,
            ]);
        }

        $baseQuery = $this->buildBaseQuery($request, $user);

        $kpis = $this->getKpis(clone $baseQuery);
        $tabla = $this->getTablaConCompetencias($request, $user, $filtros['tipoReporte']);
        $grafico = $this->getGrafico(clone $baseQuery, $filtros['tipoReporte']);
        $detalleCompetencias = $this->getDetalleCompetencias($request, $user);

        return Inertia::render('Reportes/Index', [
            'filtrosIniciales'    => $filtros,
            'colegios'            => $colegios,
            'distritos'           => $distritos,
            'areas'               => $areas,
            'kpis'                => $kpis,
            'tabla'               => $tabla,
            'grafico'             => $grafico,
            'detalleCompetencias' => $detalleCompetencias,
            'tieneFiltros'        => true,
        ]);
    }

    private function buildBaseQuery(Request $request, $user)
    {
        
        $query = DB::table('respuestas as r')
            ->join('alumnos as al', 'al.id_alumno', '=', 'r.id_alumno')
            ->join('secciones as s', 's.id_seccion', '=', 'al.id_seccion')
            ->join('examen_colegio as ec', 'ec.id_examen_colegio', '=', 's.id_examen_colegio')
            ->join('examens as e', 'e.id_examen', '=', 'ec.id_examen')
            ->join('preguntas as p', 'p.id_pregunta', '=', 'r.id_pregunta')
            ->join('areas as a', 'a.id_area', '=', 'e.id_area')
            ->join('nivels as n', 'n.id_nivel', '=', 'e.id_nivel')
            ->join('grados as g', 'g.id_grado', '=', 'e.id_grado')
            ->join('etapas as et', 'et.id_etapa', '=', 'e.id_etapa')
            ->join('years as y', 'y.id_year', '=', 'e.id_year')
            ->join('schools as sc', 'sc.id_school', '=', 'ec.id_school')
            ->leftJoin('competencias as c', 'c.id_competencia', '=', 'p.id_competencia')
            ->select(
                'al.id_alumno',
                'al.nombre_completo',
                's.id_seccion',
                's.nombre_seccion',
                'sc.id_school',
                'sc.school',
                'a.nombre_area',
                'n.nombre_nivel',
                'g.nombre_grado',
                'et.nombre_etapa',
                'y.nombre_year',
                DB::raw("SUM(CASE WHEN r.respuesta = p.clave_correcta THEN p.puntaje ELSE 0 END) as puntaje_obtenido"),
                DB::raw("SUM(p.puntaje) as puntaje_total")
            )
            ->groupBy(
                'al.id_alumno',
                'al.nombre_completo',
                's.id_seccion',
                's.nombre_seccion',
                'sc.id_school',
                'sc.school',
                'a.nombre_area',
                'n.nombre_nivel',
                'g.nombre_grado',
                'et.nombre_etapa',
                    'y.nombre_year'
            );
        
        
        if ($request->filled('year')) {
            $query->where('y.nombre_year', $request->year);
        }
        if ($request->filled('school_id')) {
            $query->where('sc.id_school', $request->school_id);
        }
        if ($request->filled('distrito')) {
            $query->where('sc.distrito', $request->distrito);
        }

        if ($request->filled('gestion')) {

            if ($request->gestion === 'PUBLICA') {

                $query->where(function ($q) {
                    $q->where('sc.gestion', 'Pública de gestión directa')
                    ->orWhere('sc.gestion', 'Pública de gestión privada');
                });

            } elseif ($request->gestion === 'PRIVADA') {

                $query->where('sc.gestion', 'Privada');
            }
        }

        if ($request->filled('nivel')) {
            $query->where('n.nombre_nivel', $request->nivel);
        }

        if ($request->filled('area')) {
            $query->where('a.id_area', $request->area);
        }

        if ($request->filled('grado')) {
            $query->where('g.nombre_grado', $request->grado);
        }

        if ($request->filled('fase')) {
            $query->where('et.nombre_etapa', $request->fase);
        }

        // Si es director, solo ve su colegio
        if ((int) $user->id_role === 3) {
            $schoolId = DB::table('school_personal')
                ->where('id_personal', $user->id_personal)
                ->where('activo', 1)
                ->value('id_school');

            if ($schoolId) {
                $query->where('sc.id_school', $schoolId);
            } else {
                // Si no tiene colegio asignado, no mostrar nada
                $query->whereRaw('1 = 0');
            }
        }

        return $query;
    }

    private function buildBaseQueryPorCompetencia(Request $request, $user)
    {
        $query = $this->buildBaseQuery($request, $user);

        if ($request->filled('competencia_detalle')) {
            $query->where('p.id_competencia', $request->competencia_detalle);
        }

        return $query;
    }

    private function getKpis($query)
    {
        $rows = $query->get();

        $totalEvaluados = $rows->count();

        $promedioGeneral = $totalEvaluados > 0
            ? round($rows->avg(function ($row) {
                return $row->puntaje_total > 0
                    ? ($row->puntaje_obtenido / $row->puntaje_total) * 100
                    : 0;
            }), 2)
            : 0;

        $nivelesDb = DB::table('niveles_logro')
            ->orderBy('orden')
            ->get();

        $niveles = [];

        foreach ($nivelesDb as $nivel) {
            $niveles[$nivel->nombre_nivel] = 0;
        }

        foreach ($rows as $row) {
            $porcentaje = $row->puntaje_total > 0
                ? ($row->puntaje_obtenido / $row->puntaje_total) * 100
                : 0;

            $nivelNombre = $this->calcularNivelLogro($porcentaje);

            if (isset($niveles[$nivelNombre])) {
                $niveles[$nivelNombre]++;
            }
        }

        $nivelPredominante = $totalEvaluados > 0
            ? collect($niveles)->sortDesc()->keys()->first()
            : null;

        return [
            'totalEvaluados'    => $totalEvaluados,
            'promedioGeneral'   => $promedioGeneral,
            'previoInicio'      => $totalEvaluados > 0 && isset($niveles['Previo al Inicio']) ? round(($niveles['Previo al Inicio'] / $totalEvaluados) * 100, 1) : 0,
            'enInicio'          => $totalEvaluados > 0 && isset($niveles['En Inicio']) ? round(($niveles['En Inicio'] / $totalEvaluados) * 100, 1) : 0,
            'enProceso'         => $totalEvaluados > 0 && isset($niveles['En Proceso']) ? round(($niveles['En Proceso'] / $totalEvaluados) * 100, 1) : 0,
            'adecuado'          => $totalEvaluados > 0 && isset($niveles['Adecuado']) ? round(($niveles['Adecuado'] / $totalEvaluados) * 100, 1) : 0,
            'nivelPredominante' => $nivelPredominante,
        ];
    }

    private function getTabla($query, $tipoReporte)
    {
        $rows = $query->get();

        if ($tipoReporte === 'alumno') {
            return $rows->map(function ($row) {
                $promedio = $row->puntaje_total > 0
                    ? round(($row->puntaje_obtenido / $row->puntaje_total) * 100, 2)
                    : 0;

                return [
                    'nombre'   => $row->nombre_completo,
                    'nivel'    => $row->nombre_nivel,
                    'area'     => $row->nombre_area,
                    'grado'    => $row->nombre_grado,
                    'fase'     => $row->nombre_etapa,
                    'promedio' => $promedio,
                    'logro'    => $this->calcularNivelLogro($promedio),
                ];
            })->values();
        }

        if ($tipoReporte === 'seccion') {
            return $rows->groupBy(function ($item) {
                return $item->id_seccion;
            })->map(function ($grupo) {
                $first = $grupo->first();

                $promedio = round($grupo->avg(function ($row) {
                    return $row->puntaje_total > 0
                        ? ($row->puntaje_obtenido / $row->puntaje_total) * 100
                        : 0;
                }), 2);

                return [
                    'nombre'   => $first->nombre_seccion,
                    'nivel'    => $first->nombre_nivel,
                    'area'     => $first->nombre_area,
                    'grado'    => $first->nombre_grado,
                    'fase'     => $first->nombre_etapa,
                    'promedio' => $promedio,
                    'logro'    => $this->calcularNivelLogro($promedio),
                ];
            })->values();
        }

        // general = por colegio
        return $rows->groupBy(function ($item) {
            return $item->id_school;
        })->map(function ($grupo) {
            $first = $grupo->first();

            $promedio = round($grupo->avg(function ($row) {
                return $row->puntaje_total > 0
                    ? ($row->puntaje_obtenido / $row->puntaje_total) * 100
                    : 0;
            }), 2);

            return [
                'nombre'   => $first->school,
                'nivel'    => $first->nombre_nivel,
                'area'     => $first->nombre_area,
                'grado'    => $first->nombre_grado,
                'fase'     => $first->nombre_etapa,
                'promedio' => $promedio,
                'logro'    => $this->calcularNivelLogro($promedio),
            ];
        })->values();
    }

    private function getGrafico($query, $tipoReporte)
    {
        $rows = $query->get();

        if ($tipoReporte === 'general') {
            $total = $rows->count();

            $niveles = [
                'Previo al Inicio' => 0,
                'En Inicio' => 0,
                'En Proceso' => 0,
                'Adecuado' => 0,
            ];

            foreach ($rows as $row) {
                $porcentaje = $row->puntaje_total > 0
                    ? ($row->puntaje_obtenido / $row->puntaje_total) * 100
                    : 0;

                $nivel = $this->calcularNivelLogro($porcentaje);

                if (isset($niveles[$nivel])) {
                    $niveles[$nivel]++;
                }
            }

            return collect($niveles)->map(function ($cantidad, $nivel) use ($total) {
                return [
                    'label' => $nivel,
                    'value' => $total > 0 ? round(($cantidad / $total) * 100, 1) : 0,
                    'nivel' => $nivel,
                ];
            })->values();
        }

        $tabla = $this->getTabla($query, $tipoReporte);

        return collect($tabla)->map(function ($item) {
            return [
                'label' => $item['nombre'],
                'value' => $item['promedio'],
                'nivel' => $item['logro'],
            ];
        })->values();
    }

    private function getTablaConCompetencias(Request $request, $user, $tipoReporte)
    {
        $competencias = DB::table('preguntas as p')
            ->join('competencias as c', 'c.id_competencia', '=', 'p.id_competencia')
            ->join('examens as e', 'e.id_examen', '=', 'p.id_examen')
            ->join('areas as a', 'a.id_area', '=', 'e.id_area')
            ->join('nivels as n', 'n.id_nivel', '=', 'e.id_nivel')
            ->join('grados as g', 'g.id_grado', '=', 'e.id_grado')
            ->join('etapas as et', 'et.id_etapa', '=', 'e.id_etapa')
            ->join('years as y', 'y.id_year', '=', 'e.id_year')
            ->select('c.id_competencia', 'c.nombre_competencia')
            ->distinct();

        if ($request->filled('year')) $competencias->where('y.nombre_year', $request->year);
        if ($request->filled('nivel')) $competencias->where('n.nombre_nivel', $request->nivel);
        if ($request->filled('area')) $competencias->where('a.id_area', $request->area);
        if ($request->filled('grado')) $competencias->where('g.nombre_grado', $request->grado);
        if ($request->filled('fase')) $competencias->where('et.nombre_etapa', $request->fase);

        $competencias = $competencias->orderBy('c.nombre_competencia')->get();

        $tablaGeneral = $this->getTabla($this->buildBaseQuery($request, $user), $tipoReporte);

        return $tablaGeneral->map(function ($item) use ($competencias, $request, $user, $tipoReporte) {
            $detalle = [];

            foreach ($competencias as $competencia) {
                $requestCompetencia = $request->duplicate();
                $requestCompetencia->merge([
                    'competencia_detalle' => $competencia->id_competencia,
                ]);

                $query = $this->buildBaseQueryPorCompetencia($requestCompetencia, $user);
                $tablaCompetencia = $this->getTabla($query, $tipoReporte);

                $filaCompetencia = collect($tablaCompetencia)->firstWhere('nombre', $item['nombre']);

                $detalle[] = [
                    'id_competencia' => $competencia->id_competencia,
                    'nombre_competencia' => $competencia->nombre_competencia,
                    'promedio' => $filaCompetencia['promedio'] ?? 0,
                    'logro' => $filaCompetencia['logro'] ?? 'Sin nivel',
                ];
            }

            $item['competencias'] = $detalle;

            return $item;
        })->values();
    }

    private function getDetalleCompetencias(Request $request, $user)
    {
        $queryCompetencias = DB::table('preguntas as p')
            ->join('competencias as c', 'c.id_competencia', '=', 'p.id_competencia')
            ->join('examens as e', 'e.id_examen', '=', 'p.id_examen')
            ->join('areas as a', 'a.id_area', '=', 'e.id_area')
            ->join('nivels as n', 'n.id_nivel', '=', 'e.id_nivel')
            ->join('grados as g', 'g.id_grado', '=', 'e.id_grado')
            ->join('etapas as et', 'et.id_etapa', '=', 'e.id_etapa')
            ->join('years as y', 'y.id_year', '=', 'e.id_year')
            ->select(
                'c.id_competencia',
                'c.nombre_competencia',
                'c.id_area'
            )
            ->distinct();

        if ($request->filled('year')) {
            $queryCompetencias->where('y.nombre_year', $request->year);
        }

        if ($request->filled('nivel')) {
            $queryCompetencias->where('n.nombre_nivel', $request->nivel);
        }

        if ($request->filled('area')) {
            $queryCompetencias->where('a.id_area', $request->area);
        }

        if ($request->filled('grado')) {
            $queryCompetencias->where('g.nombre_grado', $request->grado);
        }

        if ($request->filled('fase')) {
            $queryCompetencias->where('et.nombre_etapa', $request->fase);
        }

        $competencias = $queryCompetencias
            ->orderBy('c.nombre_competencia')
            ->get();

        $resultado = [];

        foreach ($competencias as $competencia) {
            $requestCompetencia = $request->duplicate();

            $requestCompetencia->merge([
                'competencia_detalle' => $competencia->id_competencia,
            ]);

            $query = $this->buildBaseQueryPorCompetencia($requestCompetencia, $user);

            $rows = $query->get();

            if ($rows->isEmpty()) {
                continue;
            }

            $kpis = $this->getKpis(clone $query);

            $grafico = collect([
                [
                    'label' => 'Previo al Inicio',
                    'value' => $kpis['previoInicio'] ?? 0,
                    'nivel' => 'Previo al Inicio',
                ],
                [
                    'label' => 'En Inicio',
                    'value' => $kpis['enInicio'] ?? 0,
                    'nivel' => 'En Inicio',
                ],
                [
                    'label' => 'En Proceso',
                    'value' => $kpis['enProceso'] ?? 0,
                    'nivel' => 'En Proceso',
                ],
                [
                    'label' => 'Adecuado',
                    'value' => $kpis['adecuado'] ?? 0,
                    'nivel' => 'Adecuado',
                ],
            ])->values();

            $resultado[] = [
                'id_competencia' => $competencia->id_competencia,
                'nombre_competencia' => $competencia->nombre_competencia,
                'grafico' => $grafico,
                'resumen' => [
                    'previoInicio' => $kpis['previoInicio'] ?? 0,
                    'enInicio' => $kpis['enInicio'] ?? 0,
                    'enProceso' => $kpis['enProceso'] ?? 0,
                    'adecuado' => $kpis['adecuado'] ?? 0,
                    'nivelPredominante' => $kpis['nivelPredominante'] ?? '--',
                    'totalEvaluados' => $kpis['totalEvaluados'] ?? 0,
                ],
            ];
        }

        return $resultado;
    }


    private function calcularNivelLogro($porcentaje)
    {
        $nivel = DB::table('niveles_logro')
            ->where('porcentaje_min', '<=', $porcentaje)
            ->where('porcentaje_max', '>=', $porcentaje)
            ->orderBy('orden')
            ->first();

        return $nivel ? $nivel->nombre_nivel : 'Sin nivel';
    }




}