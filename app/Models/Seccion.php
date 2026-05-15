<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Seccion extends Model
{
    protected $table = 'secciones';
    protected $primaryKey = 'id_seccion';

    protected $fillable = [
        'id_examen_colegio',
        'nombre_seccion',
        'estado',
        'total_alumnos',
    ];

    public function examenColegio()
    {
        return $this->belongsTo(ExamenColegio::class, 'id_examen_colegio', 'id_examen_colegio');
    }

    public function alumnos()
    {
        return $this->hasMany(Alumno::class, 'id_seccion', 'id_seccion');
    }
}