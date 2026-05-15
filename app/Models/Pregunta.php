<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Pregunta extends Model
{
    protected $table = 'preguntas';
    protected $primaryKey = 'id_pregunta';

    protected $fillable = [
        'id_examen',
        'numero_pregunta',
        'id_competencia',
        'id_capacidad',
        'clave_correcta',
        'puntaje',
        'enunciado',
    ];
    public function examenColegio()
    {
        return $this->belongsTo(ExamenColegio::class, 'id_examen_colegio', 'id_examen_colegio');
    }
}