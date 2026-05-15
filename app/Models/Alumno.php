<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Alumno extends Model
{
    protected $table = 'alumnos';
    protected $primaryKey = 'id_alumno';

    protected $fillable = [
        'id_seccion',
        'nombre_completo',
    ];

    public function respuestas()
    {
        return $this->hasMany(Respuesta::class, 'id_alumno');
    }
}