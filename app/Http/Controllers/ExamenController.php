<?php

namespace App\Http\Controllers;

use App\Models\Area;
use App\Models\Capacidad;
use App\Models\Competencia;
use App\Models\Etapa;
use App\Models\EstadoExamen;
use App\Models\Examen;
use App\Models\ExamenColegio;
use App\Models\ExamenColegioSeccion;
use App\Models\Grado;
use App\Models\Nivel;
use App\Models\Pregunta;
use App\Models\SchoolPersonal;
use App\Models\Year;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ExamenController extends Controller
{
    public function index()
    {
        // Traemos los exámenes junto con sus relaciones
        $examens = Examen::with([
            'area',
            'nivel',
            'grado',
            'etapa',
            'year',
            'estadoExamen'
        ])
        ->orderByDesc('id_examen')
        ->get()
        ->map(function ($examen) {

            // Aquí jalamos el texto desde cada tabla relacionada
            // usando tus nuevos nombres de columnas
            $area   = $examen->area->nombre_area ?? '';
            $nivel  = $examen->nivel->nombre_nivel ?? '';
            $grado  = $examen->grado->nombre_grado ?? '';
            $etapa  = $examen->etapa->nombre_etapa ?? '';
            $year   = $examen->year->nombre_year ?? '';
            $estado = $examen->estadoExamen->nombre_examen_estado ?? 'Sin estado';

            return [
                // Campo principal de la tabla examens
                'id_examen' => $examen->id_examen,

                // Nombre armado dinámicamente
                'nombre' => trim("$area - $nivel - $grado - $etapa - $year", ' -'),

                // Datos individuales para mostrarlos en React
                'area' => $area,
                'nivel' => $nivel,
                'grado' => $grado,
                'etapa' => $etapa,
                'year' => $year,
                'estado' => $estado,
            ];
        });

        return Inertia::render('Evaluaciones', [
            'examens' => $examens
        ]);
    }

    public function create()
    {
        // Traemos catálogos para los selects del formulario
        $areas = Area::orderBy('nombre_area')->get([
            'id_area',
            'nombre_area'
        ]);

        $niveles = Nivel::orderBy('nombre_nivel')->get([
            'id_nivel',
            'nombre_nivel'
        ]);

        $grados = Grado::orderBy('nombre_grado')->get([
            'id_grado',
            'nombre_grado'
        ]);

        $etapas = Etapa::orderBy('nombre_etapa')->get([
            'id_etapa',
            'nombre_etapa'
        ]);

        $years = Year::orderBy('nombre_year')->get([
            'id_year',
            'nombre_year'
        ]);

        $estados = EstadoExamen::orderBy('nombre_examen_estado')->get([
            'id_examen_estado',
            'nombre_examen_estado'
        ]);

        return Inertia::render('EvaluacionesCreate', [
            'areas' => $areas,
            'niveles' => $niveles,
            'grados' => $grados,
            'etapas' => $etapas,
            'years' => $years,
            'estados' => $estados,
        ]);
    }

    public function store(Request $request)
    {
        // Validamos lo que envía el formulario
        $request->validate([
            'id_area' => 'required|integer',
            'id_nivel' => 'required|integer',
            'id_grado' => 'required|integer',
            'id_etapa' => 'required|integer',
            'id_year' => 'required|integer',
            'id_examen_estado' => 'required|integer',
            'cantidad_preguntas' => 'required|integer|min:1',
        ], [
            'cantidad_preguntas.required' => 'Debe ingresar la cantidad de preguntas.',
            'cantidad_preguntas.integer' => 'La cantidad de preguntas debe ser numérica.',
            'cantidad_preguntas.min' => 'La cantidad de preguntas debe ser mayor a cero.',
        ]);
        // VALIDAR DUPLICADOS
        $existe = Examen::where('id_area', $request->id_area)
            ->where('id_nivel', $request->id_nivel)
            ->where('id_grado', $request->id_grado)
            ->where('id_etapa', $request->id_etapa)
            ->where('id_year', $request->id_year)
            ->exists();

        if ($existe) {
            return back()->withErrors([
                'duplicado' => 'Ya existe un examen registrado con la misma área, nivel, grado, fase y año.',
            ]);
        }

        // Guardamos el nuevo examen
        Examen::create([
            'id_area' => $request->id_area,
            'id_nivel' => $request->id_nivel,
            'id_grado' => $request->id_grado,
            'id_etapa' => $request->id_etapa,
            'id_year' => $request->id_year,
            'id_examen_estado' => $request->id_examen_estado,
            'cantidad_preguntas' => $request->cantidad_preguntas,
        ]);

        return redirect('/evaluaciones');
    }

    public function iniciar(Request $request, $id_examen)
    {
        $user = $request->user();
        $idPersonal = $user->id_personal ?? null;

        $schoolPersonal = SchoolPersonal::where('id_personal', $idPersonal)
            ->where('activo', 1)
            ->first();

        $idSchool = $schoolPersonal->id_school ?? null;

        if (!$idSchool) {
            return back()->withErrors([
                'general' => 'El usuario no tiene colegio asignado.'
            ]);
        }

        $registro = ExamenColegio::where('id_examen', $id_examen)
            ->where('id_school', $idSchool)
            ->first();

        if (!$registro) {
            $registro = ExamenColegio::create([
                'id_examen' => $id_examen,
                'id_school' => $idSchool,
                'id_user' => $user->id,
                'estado' => 'borrador',
                'fecha_inicio' => now(),
                'fecha_envio' => null,
            ]);
        }

        return redirect("/mis-examenes/{$registro->id_examen_colegio}/secciones");
    }

    public function secciones(Request $request, $id_examen_colegio)
    {
        $registro = ExamenColegio::with([
            'examen.area',
            'examen.nivel',
            'examen.grado',
            'examen.etapa',
            'examen.year',
            'secciones'
        ])->findOrFail($id_examen_colegio);

        $examen = $registro->examen;

        $data = [
            'id_examen_colegio' => $registro->id_examen_colegio,
            'estado' => $registro->estado,
            'nombre' => trim(
                ($examen->area->nombre_area ?? '') . ' - ' .
                ($examen->nivel->nombre_nivel ?? '') . ' - ' .
                ($examen->grado->nombre_grado ?? '') . ' - ' .
                ($examen->etapa->nombre_etapa ?? '') . ' - ' .
                ($examen->year->nombre_year ?? ''),
                ' -'
            ),
            'area' => $examen->area->nombre_area ?? '',
            'nivel' => $examen->nivel->nombre_nivel ?? '',
            'grado' => $examen->grado->nombre_grado ?? '',
            'etapa' => $examen->etapa->nombre_etapa ?? '',
            'year' => $examen->year->nombre_year ?? '',
            'secciones' => $registro->secciones->map(function ($seccion) {
                return [
                    'id_examen_colegio_seccion' => $seccion->id_examen_colegio_seccion,
                    'seccion' => $seccion->seccion,
                    'estado' => $seccion->estado,
                ];
            }),
        ];

        return Inertia::render('MisExamenesSecciones', [
            'registro' => $data
        ]);
    }

    public function guardarSeccion(Request $request, $id_examen_colegio)
    {
        $request->validate([
            'seccion' => 'required|string|max:10',
        ]);

        $existe = ExamenColegioSeccion::where('id_examen_colegio', $id_examen_colegio)
            ->where('seccion', $request->seccion)
            ->exists();

        if ($existe) {
            return back()->withErrors([
                'seccion' => 'La sección ya fue registrada.'
            ]);
        }

        ExamenColegioSeccion::create([
            'id_examen_colegio' => $id_examen_colegio,
            'seccion' => strtoupper($request->seccion),
            'estado' => 'borrador',
        ]);

        return redirect("/mis-examenes/{$id_examen_colegio}/secciones");
    }

    public function configurar($id_examen)
    {
        $examen = Examen::with(['area', 'nivel', 'grado', 'etapa', 'year'])
            ->where('id_examen', $id_examen)
            ->firstOrFail();

        $nombreExamen =
            $examen->area->nombre_area . ' - ' .
            $examen->nivel->nombre_nivel . ' - ' .
            $examen->grado->nombre_grado . ' - ' .
            $examen->etapa->nombre_etapa . ' - ' .
            $examen->year->nombre_year;

        $preguntas = Pregunta::where('id_examen', $id_examen)
            ->orderBy('numero_pregunta')
            ->get();

        $competencias = Competencia::where('id_area', $examen->id_area)
            ->orderBy('nombre_competencia')
            ->get();

        $capacidades = Capacidad::orderBy('nombre_capacidad')->get();

        return Inertia::render('Evaluaciones/ConfigurarExamen', [
            'examen' => $examen,
            'nombre_examen' => $nombreExamen,
            'preguntas' => $preguntas,
            'competencias' => $competencias,
            'capacidades' => $capacidades,
        ]);
    }

    public function guardarPreguntas(Request $request, $id_examen)
    {
        $request->validate([
            'preguntas' => ['required', 'array', 'min:1'],
            'preguntas.*.numero_pregunta' => ['required', 'integer', 'min:1'],
            'preguntas.*.id_competencia' => ['required', 'integer'],
            'preguntas.*.id_capacidad' => ['required', 'integer'],
            'preguntas.*.clave_correcta' => ['required', 'string', 'in:A,B,C,D'],
            'preguntas.*.puntaje' => ['required', 'integer', 'min:0'],
        ], [
            'preguntas.required' => 'Debe registrar al menos una pregunta.',
            'preguntas.*.numero_pregunta.required' => 'El número de pregunta es obligatorio.',
            'preguntas.*.id_competencia.required' => 'Debe seleccionar una competencia.',
            'preguntas.*.id_capacidad.required' => 'Debe seleccionar una capacidad.',
            'preguntas.*.clave_correcta.required' => 'Debe seleccionar la clave correcta.',
            'preguntas.*.clave_correcta.in' => 'La clave correcta debe ser A, B, C o D.',
            'preguntas.*.puntaje.required' => 'Debe ingresar el puntaje de cada pregunta.',
            'preguntas.*.puntaje.integer' => 'El puntaje debe ser un número entero.',
            'preguntas.*.puntaje.min' => 'El puntaje no puede ser negativo.',
        ]);

        $numerosRecibidos = [];

        foreach ($request->preguntas as $pregunta) {
            $numeroPregunta = $pregunta['numero_pregunta'];

            $numerosRecibidos[] = $numeroPregunta;

            Pregunta::updateOrCreate(
                [
                    'id_examen' => $id_examen,
                    'numero_pregunta' => $numeroPregunta,
                ],
                [
                    'id_competencia' => $pregunta['id_competencia'],
                    'id_capacidad' => $pregunta['id_capacidad'],
                    'clave_correcta' => $pregunta['clave_correcta'],
                    'puntaje' => $pregunta['puntaje'],
                ]
            );
        }

        Pregunta::where('id_examen', $id_examen)
            ->whereNotIn('numero_pregunta', $numerosRecibidos)
            ->delete();

        return redirect()->back()->with('success', 'La configuración del examen se guardó correctamente.');
    }

    public function toggleEstado($id_examen)
    {
        $examen = Examen::findOrFail($id_examen);

        // 1 = Activado | 2 = Inactivo
        $nuevoEstado = $examen->id_examen_estado == 1 ? 2 : 1;

        $examen->update([
            'id_examen_estado' => $nuevoEstado
        ]);

        return redirect()->back()->with(
            'success',
            $nuevoEstado == 1
                ? 'El examen fue activado correctamente.'
                : 'El examen fue desactivado correctamente.'
        );
    }

    public function destroy($id_examen)
    {
        $examen = Examen::findOrFail($id_examen);

        // VALIDAR SI YA TIENE REGISTROS
        $tieneRegistros = \App\Models\ExamenColegio::where(
            'id_examen',
            $id_examen
        )->exists();

        if ($tieneRegistros) {
            return back()->withErrors([
                'eliminar' => 'No se puede eliminar el examen porque ya tiene registros asociados.',
            ]);
        }

        // Eliminar preguntas primero
        \App\Models\Pregunta::where('id_examen', $id_examen)->delete();

        // Eliminar examen
        $examen->delete();

        return back()->with([
            'success' => 'Examen eliminado correctamente.',
        ]);
    }

}