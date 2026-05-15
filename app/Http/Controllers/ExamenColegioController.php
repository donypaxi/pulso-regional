<?php

namespace App\Http\Controllers;

use App\Models\Alumno;
use App\Models\Examen;
use App\Models\ExamenColegio;
use App\Models\Pregunta;
use App\Models\Respuesta;
use App\Models\SchoolPersonal;
use App\Models\Seccion;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class ExamenColegioController extends Controller
{
    public function index(Request $request)
    {
        // Usuario logueado
        $user = $request->user();

        // Del usuario sacamos su id_personal
        $idPersonal = $user->id_personal ?? null;

        // Buscamos en school_personal el colegio ACTIVO al que pertenece ese personal
        $schoolPersonal = SchoolPersonal::where('id_personal', $idPersonal)
            ->where('activo', 1)
            ->first();

        // Si existe relación activa, obtenemos el id del colegio
        $idSchool = $schoolPersonal->id_school ?? null;

        // Si el usuario no tiene colegio asignado, devolvemos lista vacía
        if (!$idSchool) {
            return Inertia::render('MisExamenes', [
                'examens' => []
            ]);
        }

        // Buscamos qué niveles tiene ese colegio en schools_nivels
        // Ejemplo: primaria = 1, secundaria = 2
        $nivelesDelColegio = DB::table('schools_nivels')
            ->where('id_school', $idSchool)
            ->pluck('id_nivel')
            ->toArray();

        // Si el colegio no tiene niveles asignados, devolvemos vacío
        if (empty($nivelesDelColegio)) {
            return Inertia::render('MisExamenes', [
                'examens' => []
            ]);
        }

        // Traemos solo exámenes:
        // 1. Activados
        // 2. Que pertenezcan a los niveles del colegio
        $examens = Examen::with([
            'area',
            'nivel',
            'grado',
            'etapa',
            'year',
            'estadoExamen'
        ])
        ->whereIn('id_nivel', $nivelesDelColegio)
        ->whereHas('estadoExamen', function ($query) {
            $query->where('nombre_examen_estado', 'Activado');
        })
        ->orderByDesc('id_examen')
        ->get()
        ->map(function ($examen) use ($idSchool) {

            // Armamos textos para mostrar en la card
            $area   = $examen->area->nombre_area ?? '';
            $nivel  = $examen->nivel->nombre_nivel ?? '';
            $grado  = $examen->grado->nombre_grado ?? '';
            $etapa  = $examen->etapa->nombre_etapa ?? '';
            $year   = $examen->year->nombre_year ?? '';

            // Verificamos si ese colegio ya inició ese examen
            $registro = ExamenColegio::where('id_examen', $examen->id_examen)
                ->where('id_school', $idSchool)
                ->first();

            return [
                'id_examen' => $examen->id_examen,
                'nombre' => trim("$area - $nivel - $grado - $etapa - $year", ' -'),
                'area' => $area,
                'nivel' => $nivel,
                'grado' => $grado,
                'etapa' => $etapa,
                'year' => $year,
                'estado_registro' => $registro->estado ?? null,
                'id_examen_colegio' => $registro->id_examen_colegio ?? null,
            ];
        });

        return Inertia::render('MisExamenes', [
            'examens' => $examens
        ]);
    }

    public function iniciar(Request $request, $id_examen)
    {
        // Usuario logueado
        $user = $request->user();

        // Sacamos su id_personal
        $idPersonal = $user->id_personal ?? null;

        // Buscamos el colegio activo en school_personal
        $schoolPersonal = SchoolPersonal::where('id_personal', $idPersonal)
            ->where('activo', 1)
            ->first();

        $idSchool = $schoolPersonal->id_school ?? null;

        // Si no tiene colegio, no puede iniciar registro
        if (!$idSchool) {
            return back()->withErrors([
                'general' => 'El usuario no tiene colegio asignado.'
            ]);
        }

        // Verificamos si ya existe un registro para ese examen y ese colegio
        $existe = ExamenColegio::where('id_examen', $id_examen)
            ->where('id_school', $idSchool)
            ->first();

        // Si no existe, lo creamos en estado borrador
        if (!$existe) {
            ExamenColegio::create([
                'id_examen' => $id_examen,
                'id_school' => $idSchool,
                'id_user' => $user->id,
                'estado' => 'borrador',
                'fecha_inicio' => now(),
                'fecha_envio' => null,
            ]);
        }

        return redirect('/mis-examenes');
    }

    public function secciones($id_examen_colegio)
    {
        $registro = ExamenColegio::with('examen.area', 'examen.nivel', 'examen.grado', 'examen.etapa', 'examen.year')
            ->where('id_examen_colegio', $id_examen_colegio)
            ->firstOrFail();

        $examen = $registro->examen;

        $nombreExamen = 
            $examen->area->nombre_area . ' - ' .
            $examen->nivel->nombre_nivel . ' - ' .
            $examen->grado->nombre_grado . ' - ' .
            $examen->etapa->nombre_etapa . ' - ' .
            $examen->year->nombre_year;

        $secciones = Seccion::where('id_examen_colegio', $id_examen_colegio)
            ->withCount(['alumnos as total_alumnos'])
            ->orderBy('nombre_seccion', 'asc')
            ->get();

        return Inertia::render('MisExamenes/Secciones', [
            'id_examen_colegio' => $id_examen_colegio,
            'secciones' => $secciones,
            'nombre_examen' => $nombreExamen,
        ]);
    }

    public function guardarSeccion(Request $request, $id_examen_colegio)
    {
        $request->validate([
            'nombre_seccion' => [
                'required',
                'string',
                'in:A,B,C,D,E,F,G,H,I,J,K,L,UNICA',
                'unique:secciones,nombre_seccion,NULL,id_seccion,id_examen_colegio,' . $id_examen_colegio,
            ],
        ], [
            'nombre_seccion.required' => 'Debe seleccionar una sección.',
            'nombre_seccion.in' => 'La sección seleccionada no es válida.',
            'nombre_seccion.unique' => 'La sección seleccionada ya fue registrada para este examen.',
        ]);

        Seccion::create([
            'id_examen_colegio' => $id_examen_colegio,
            'nombre_seccion' => $request->nombre_seccion,
            'estado' => 'BORRADOR',
            'total_alumnos' => 0,
        ]);

        return redirect()->back()->with('success', 'Sección creada correctamente.');
    }
  
    public function enviarSeccion($id_examen_colegio, $id_seccion)
    {
        $seccion = Seccion::where('id_examen_colegio', $id_examen_colegio)
            ->where('id_seccion', $id_seccion)
            ->firstOrFail();

        $seccion->estado = 'enviado';
        $seccion->save();

        return redirect()->back()->with('success', 'La sección fue enviada correctamente.');
    }

    public function editSeccion($id_examen_colegio, $id_seccion)
    {
        $registro = ExamenColegio::with('examen.area', 'examen.nivel', 'examen.grado', 'examen.etapa', 'examen.year')
            ->where('id_examen_colegio', $id_examen_colegio)
            ->firstOrFail();

        $seccion = Seccion::where('id_seccion', $id_seccion)
            ->where('id_examen_colegio', $id_examen_colegio)
            ->firstOrFail();

        $examen = $registro->examen;

        $nombreExamen =
            $examen->area->nombre_area . ' - ' .
            $examen->nivel->nombre_nivel . ' - ' .
            $examen->grado->nombre_grado . ' - ' .
            $examen->etapa->nombre_etapa . ' - ' .
            $examen->year->nombre_year;

        $preguntas = Pregunta::where('id_examen', $examen->id_examen)
            ->orderBy('numero_pregunta', 'asc')
            ->get(['id_pregunta', 'numero_pregunta']);

        $alumnos = Alumno::where('id_seccion', $seccion->id_seccion)
            ->get();

        $alumnosIniciales = $alumnos->map(function ($alumno) use ($preguntas) {
            $respuestas = Respuesta::where('id_alumno', $alumno->id_alumno)
                ->pluck('respuesta', 'id_pregunta')
                ->toArray();

            $respuestasFormateadas = [];

            foreach ($preguntas as $pregunta) {
                $respuestasFormateadas[$pregunta->id_pregunta] = $respuestas[$pregunta->id_pregunta] ?? '';
            }

            return [
                'id_alumno' => $alumno->id_alumno,
                'nombre_completo' => $alumno->nombre_completo,
                'respuestas' => $respuestasFormateadas,
            ];
        });

        return Inertia::render('MisExamenes/EditSeccion', [
            'nombre_examen' => $nombreExamen,
            'seccion' => $seccion,
            'preguntas' => $preguntas,
            'alumnosIniciales' => $alumnosIniciales,
        ]);
    }

    public function eliminarSeccion($id_examen_colegio, $id_seccion)
    {
        $seccion = Seccion::where('id_seccion', $id_seccion)
            ->where('id_examen_colegio', $id_examen_colegio)
            ->firstOrFail();

        // Si una sección tiene alumnos y respuestas relacionadas, primero elimina el detalle
        $alumnos = Alumno::where('id_seccion', $seccion->id_seccion)->get();

        foreach ($alumnos as $alumno) {
            Respuesta::where('id_alumno', $alumno->id_alumno)->delete();
        }

        Alumno::where('id_seccion', $seccion->id_seccion)->delete();

        $seccion->delete();

        return back()->with('success', 'Sección eliminada correctamente.');
    }

    public function guardarRespuestasSeccion(Request $request, $id_examen_colegio, $id_seccion)
    {
        $request->validate([
            'alumnos' => 'required|array',
        ]);

        DB::transaction(function () use ($request, $id_examen_colegio, $id_seccion) {
            $seccion = Seccion::where('id_seccion', $id_seccion)
                ->where('id_examen_colegio', $id_examen_colegio)
                ->firstOrFail();

            $idsAlumnosEnviados = [];

            foreach ($request->alumnos as $alumnoData) {
                $nombreCompleto = trim($alumnoData['nombre_completo'] ?? '');

                if ($nombreCompleto === '') {
                    continue;
                }

                $alumno = null;

                if (!empty($alumnoData['id_alumno'])) {
                    $alumno = Alumno::where('id_alumno', $alumnoData['id_alumno'])
                        ->where('id_seccion', $seccion->id_seccion)
                        ->first();
                }

                if ($alumno) {
                    $alumno->update([
                        'nombre_completo' => $nombreCompleto,
                    ]);
                } else {
                    $alumno = Alumno::create([
                        'id_seccion' => $seccion->id_seccion,
                        'nombre_completo' => $nombreCompleto,
                    ]);
                }

                $idsAlumnosEnviados[] = $alumno->id_alumno;
                $idsPreguntasProcesadas = [];

                if (isset($alumnoData['respuestas']) && is_array($alumnoData['respuestas'])) {
                    foreach ($alumnoData['respuestas'] as $idPregunta => $respuestaMarcada) {
                        $idPregunta = (int) $idPregunta;
                        $respuestaMarcada = trim((string) $respuestaMarcada);

                        if ($idPregunta <= 0) {
                            continue;
                        }

                        // Si viene vacío, guardar como BLANCO
                        if ($respuestaMarcada === '') {
                            $respuestaMarcada = 'BLANCO';
                        }

                        Respuesta::updateOrCreate(
                            [
                                'id_alumno' => $alumno->id_alumno,
                                'id_pregunta' => $idPregunta,
                            ],
                            [
                                'respuesta' => $respuestaMarcada,
                            ]
                        );

                        $idsPreguntasProcesadas[] = $idPregunta;
                    }
                }

                // Elimina respuestas antiguas de preguntas que ya no llegaron en el envío
                if (!empty($idsPreguntasProcesadas)) {
                    Respuesta::where('id_alumno', $alumno->id_alumno)
                        ->whereNotIn('id_pregunta', $idsPreguntasProcesadas)
                        ->delete();
                } else {
                    Respuesta::where('id_alumno', $alumno->id_alumno)->delete();
                }
            }

            $alumnosAEliminar = Alumno::where('id_seccion', $seccion->id_seccion)
                ->when(!empty($idsAlumnosEnviados), function ($query) use ($idsAlumnosEnviados) {
                    $query->whereNotIn('id_alumno', $idsAlumnosEnviados);
                }, function ($query) {
                    $query->whereRaw('1 = 1');
                })
                ->get();

            foreach ($alumnosAEliminar as $alumnoEliminar) {
                Respuesta::where('id_alumno', $alumnoEliminar->id_alumno)->delete();
                $alumnoEliminar->delete();
            }
        });

        return back()->with('success', 'Datos guardados correctamente');
    }   
}