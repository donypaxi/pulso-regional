<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\ExamenColegioController;
use App\Http\Controllers\ExamenController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ReporteController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| contains the "web" middleware group. Now create something great!
|
*/

Route::get('/', function () {
    return Inertia::render('Auth/Login');
});

Route::post('/login', [AuthController::class, 'login'])->name('login');

//cerrar sesión
Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth');

Route::get('/dashboard', function () {
    return Inertia::render('Dashboard');
})->middleware(['auth', 'role:1,2,3']);

Route::get('/evaluaciones', [ExamenController::class, 'index'])
    ->middleware(['auth', 'role:1,2,3']);

Route::get('/evaluaciones/create', [ExamenController::class, 'create'])
    ->middleware(['auth', 'role:1,2,3']);

Route::post('/evaluaciones', [ExamenController::class, 'store'])
    ->middleware(['auth', 'role:1,2,3']);

Route::get('/evaluaciones/{id_examen}/configurar', [ExamenController::class, 'configurar'])
    ->middleware(['auth', 'role:1'])
    ->name('evaluaciones.configurar');

Route::post('/evaluaciones/{id_examen}/preguntas', [ExamenController::class, 'guardarPreguntas'])
    ->middleware(['auth', 'role:1'])
    ->name('evaluaciones.guardarPreguntas');

Route::post(
        '/mis-examenes/{id_examen_colegio}/secciones/{id_seccion}/guardar-respuestas',[ExamenColegioController::class, 'guardarRespuestasSeccion'])
    ->middleware(['auth', 'role:3'])
    ->name('evaluaciones.guardarRespuestasSeccion');




Route::get('/instituciones', function () {
    return Inertia::render('Instituciones');
})->middleware(['auth', 'role:1,2']);

Route::get('/docentes', function () {
    return Inertia::render('Docentes');
})->middleware(['auth', 'role:1,2']);

Route::get('/usuarios', function () {
    return Inertia::render('Usuarios');
})->middleware(['auth', 'role:1']);

Route::get('/configuraciones', function () {
    return Inertia::render('Configuraciones');
})->middleware(['auth', 'role:1']);

Route::get('/mis-examenes', [ExamenColegioController::class, 'index'])
    ->middleware(['auth', 'role:3']);

Route::post('/mis-examenes/iniciar/{id_examen}', [ExamenColegioController::class, 'iniciar'])
    ->middleware(['auth', 'role:3']);

// secciones

Route::get('/mis-examenes/{id_examen_colegio}/secciones', [ExamenColegioController::class, 'secciones'])
    ->middleware(['auth', 'role:3']);

Route::post('/mis-examenes/{id_examen_colegio}/secciones', [ExamenColegioController::class, 'guardarSeccion'])
    ->middleware(['auth', 'role:3']);

Route::get('/mis-examenes/{id_examen_colegio}/secciones/create', [ExamenColegioController::class, 'createSeccion'])
    ->middleware(['auth', 'role:3']);

Route::get('/mis-examenes/{id_examen_colegio}/secciones/{id_seccion}/edit',[ExamenColegioController::class, 'editSeccion'])
    ->middleware(['auth', 'role:1,2,3'])
    ->name('mis-examenes.secciones.edit');

Route::post('/mis-examenes/{id_examen_colegio}/secciones/{id_seccion}/guardar-respuestas', [ExamenColegioController::class, 'guardarRespuestasSeccion'])
    ->middleware(['auth', 'role:3']);

Route::delete('/mis-examenes/{id_examen_colegio}/secciones/{id_seccion}', [ExamenColegioController::class, 'eliminarSeccion'])
    ->middleware(['auth', 'role:3']);

Route::post('/mis-examenes/{id_examen_colegio}/secciones/{id_seccion}/enviar', [ExamenColegioController::class, 'enviarSeccion'])
    ->middleware(['auth', 'role:3']);

Route::post('/evaluaciones/{id_examen}/toggle-estado', [ExamenController::class, 'toggleEstado'])
    ->middleware(['auth', 'role:1']);


Route::get('/reportes', [ReporteController::class, 'index'])
    ->middleware(['auth', 'role:1,2,3'])
    ->name('reportes.index');
    
Route::get(
    '/mis-examenes/{id_examen_colegio}/secciones/{id_seccion}/reporte-alumnos',
    [ReporteController::class, 'reportePorAlumno']
)->middleware(['auth', 'role:1,2,3'])->name('reportes.alumnos');

Route::delete('/evaluaciones/{id_examen}', [ExamenController::class, 'destroy'])
    ->name('evaluaciones.destroy');

