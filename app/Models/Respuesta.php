<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Respuesta extends Model
{
    protected $table = 'respuestas';
    protected $primaryKey = 'id_respuesta';

    protected $fillable = [
        'id_alumno',
        'id_pregunta',
        'respuesta',
    ];

    public $timestamps = true;
}